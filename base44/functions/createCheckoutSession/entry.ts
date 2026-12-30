import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { computeFees } from '../../shared/fees.ts';
import { getSettings, baseUrl, addBusinessDays, notifyAdmins } from '../../shared/settings.ts';

// Separate Charges & Transfers Checkout:
// Ticket funds settle on Café con Worship's Stripe balance (settlement_mode: 'platform_held')
// and are transferred to the host's Stripe Connect Express account ONLY 3-5 business days
// after verified event completion via releaseHostPayout (protecting attendees from non-delivery fraud).
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });

    const { gatheringId, qty = 1, name, email, phone = '', source = 'platform', locale = 'en', origin, waiverName } = body;
    const q = Math.max(1, Math.min(10, Math.floor(Number(qty) || 1)));
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();
    if (!gatheringId || !cleanName || !/^\S+@\S+\.\S+$/.test(cleanEmail)) {
      return Response.json({ error: 'Missing required attendee details' }, { status: 400 });
    }

    const db = base44.asServiceRole.entities;
    const g = await db.Gathering.get(String(gatheringId));
    if (!g || !['published', 'upcoming'].includes(g.status || '') || !(g.price_cents > 0)) {
      return Response.json({ error: 'This gathering is not currently bookable' }, { status: 400 });
    }
    if (g.is_sample) return Response.json({ error: 'Sample gatherings cannot be booked' }, { status: 400 });
    if (new Date(g.starts_at) <= new Date()) return Response.json({ error: 'This gathering has already started' }, { status: 400 });

    const settings = await getSettings(db);

    // Host trust & risk checks before accepting paid ticket money
    const [hostAcctRes, hostVerRes] = await Promise.all([
      db.ConnectAccount.filter({ user_id: g.created_by_id }, { limit: 1 }),
      db.HostVerification.filter({ user_id: g.created_by_id }, { limit: 1 }).catch(() => ({ items: [] })),
    ]);
    const hostAcct = hostAcctRes.items?.[0] || null;
    const hostVer = hostVerRes.items?.[0] || null;

    if (hostAcct?.payouts_paused || hostVer?.status === 'suspended' || hostVer?.status === 'restricted' || hostVer?.status === 'rejected') {
      return Response.json({ error: 'Ticket sales are temporarily paused for this host' }, { status: 403 });
    }

    if (g.capacity) {
      const sold = await db.Booking.aggregate({
        query: { gathering_id: g.id, status: { $in: ['paid', 'checked_in'] } },
        sum: 'qty',
      });
      if ((sold.rows?.[0]?.sum_qty || 0) + q > g.capacity) {
        return Response.json({ error: 'Sold out' }, { status: 409 });
      }
    }

    // New organizer sales volume cap protection (Section 8.5)
    const isApprovedHost = hostVer?.status === 'approved';
    const capCents = Number(settings.new_host_sales_limit_cents) || 0;
    if (!isApprovedHost && capCents > 0) {
      const currentVol = await db.Booking.aggregate({
        query: { host_id: g.created_by_id, status: { $in: ['paid', 'checked_in'] } },
        sum: 'subtotal_cents',
      });
      const projected = (currentVol.rows?.[0]?.sum_subtotal_cents || 0) + g.price_cents * q;
      if (projected > capCents) {
        await notifyAdmins(
          base44,
          `[RISK REVIEW] New Host Sales Cap Reached: ${g.title}`,
          `Host ${g.host_name} (${g.created_by_id}) hit the new-organizer sales review cap ($${(capCents / 100).toFixed(2)}) on gathering "${g.title}" (${g.id}). Review host verification before approving higher ticket volume.`
        );
        return Response.json({ error: 'Ticket sales for this gathering are undergoing routine host verification review. Please try again shortly.' }, { status: 403 });
      }
    }

    // Guest checkout rate-limit guard
    const hourAgo = new Date(Date.now() - 3600_000).toISOString();
    const [byEmail, byGathering] = await Promise.all([
      db.Booking.count({ guest_email: cleanEmail, status: 'pending', created_date: { $gte: hourAgo } }),
      db.Booking.count({ gathering_id: g.id, status: 'pending', created_date: { $gte: hourAgo } }),
    ]);
    if (byEmail >= 5 || byGathering >= 50) {
      return Response.json({ error: 'Too many checkout attempts. Please try again later.' }, { status: 429 });
    }

    const needsWaiver = !!(g.waiver_en || g.waiver_es || g.requires_parental_waiver);
    if (needsWaiver && !String(waiverName || '').trim()) {
      return Response.json({ error: 'Signed waiver is required for this gathering' }, { status: 400 });
    }

    let memberId = '';
    try { const u = await base44.auth.me(); memberId = u?.id || ''; } catch { memberId = ''; }

    let waiveConsumerFee = false;
    if (memberId && settings.members_waive_service_fee) {
      const { items: mine } = await db.Membership.filter({ user_id: memberId, status: { $in: ['active', 'past_due'] } }, { limit: 5 });
      const keys = mine.map((m) => m.plan);
      const waiving = keys.length ? (await db.Plan.filter({ key: { $in: keys }, waives_fees: true }, { limit: 1 })).items : [];
      if (waiving.length) waiveConsumerFee = true;
    }

    const fees = computeFees(g.price_cents * q, settings, { waiveConsumerFee });
    const src = source === 'host_link' ? 'host_link' : 'platform';
    const lang = locale === 'es' ? 'es' : 'en';

    // Always use Separate Charges & Transfers (platform_held) so funds stay safe until 3-5 business days after verified completion
    const booking = await db.Booking.create({
      gathering_id: g.id,
      host_id: g.created_by_id,
      member_id: memberId,
      guest_name: cleanName.slice(0, 120),
      guest_email: cleanEmail,
      guest_phone: String(phone || '').trim().slice(0, 40),
      qty: q,
      subtotal_cents: fees.subtotalCents,
      consumer_fee_cents: fees.consumerFeeCents,
      processing_fee_cents: fees.processingFeeCents,
      discovery_fee_cents: fees.discoveryFeeCents,
      host_net_cents: fees.hostNetCents,
      total_cents: fees.totalCents,
      source: src,
      settlement_mode: 'platform_held',
      status: 'pending',
      dispute_status: 'none',
      locale: lang,
      unsub_token: crypto.randomUUID(),
      ...(needsWaiver ? { waiver_signed_name: String(waiverName).trim().slice(0, 120), waiver_signed_at: new Date().toISOString() } : {}),
    });

    // Stamp planned payout eligibility date on Gathering if unset
    if (!g.payout_eligible_at && g.ends_at) {
      const eligibleDate = addBusinessDays(g.ends_at, settings.payout_delay_business_days || 4).toISOString();
      await db.Gathering.update(g.id, { payout_eligible_at: eligibleDate, payout_status: g.payout_status || 'holding' }).catch(() => {});
    }

    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const base = baseUrl(origin);
    const transferGroup = `gathering_${g.id}`;

    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        customer_email: cleanEmail,
        locale: lang,
        expires_at: Math.floor(Date.now() / 1000) + 1800,
        line_items: [
          { quantity: q, price_data: { currency: 'usd', unit_amount: g.price_cents, product_data: { name: g.title } } },
          { quantity: 1, price_data: { currency: 'usd', unit_amount: fees.consumerFeeCents, product_data: { name: lang === 'es' ? 'Cargo por servicio' : 'Service fee' } } },
        ].filter((l) => l.price_data.unit_amount > 0),
        success_url: `${base}/checkout/success?booking=${booking.id}`,
        cancel_url: `${base}/gatherings/${g.id}`,
        metadata: {
          base44_app_id: secrets.get('BASE44_APP_ID'),
          booking_id: booking.id,
          gathering_id: g.id,
          host_id: g.created_by_id,
          settlement_mode: 'platform_held',
        },
        payment_intent_data: {
          transfer_group: transferGroup,
          metadata: {
            base44_app_id: secrets.get('BASE44_APP_ID'),
            booking_id: booking.id,
            gathering_id: g.id,
            host_id: g.created_by_id,
            settlement_mode: 'platform_held',
          },
        },
      },
      { idempotencyKey: `ccw_checkout_${booking.id}` }
    );

    await db.Booking.update(booking.id, {
      stripe_session_id: session.id,
      ...(session.payment_intent ? { stripe_payment_intent_id: String(session.payment_intent) } : {}),
    });

    return Response.json({ url: session.url, bookingId: booking.id, settlementMode: 'platform_held' });
  } catch (error) {
    console.error('createCheckoutSession', error);
    return Response.json({ error: error?.message || 'Unable to start checkout' }, { status: 500 });
  }
}
