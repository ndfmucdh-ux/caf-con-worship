import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { computeFees } from '../../shared/fees.ts';
import { getSettings, baseUrl } from '../../shared/settings.ts';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const { gatheringId, qty = 1, name, email, phone = '', source = 'platform', locale = 'en', origin, waiverName } = await req.json();
    const q = Math.max(1, Math.min(10, Math.floor(Number(qty) || 1)));
    if (!gatheringId || !name?.trim() || !/^\S+@\S+\.\S+$/.test(email || '')) return Response.json({ error: 'Missing details' }, { status: 400 });
    const db = base44.asServiceRole.entities;
    const g = await db.Gathering.get(gatheringId);
    if (!g || g.status !== 'published' || !(g.price_cents > 0)) return Response.json({ error: 'Not bookable' }, { status: 400 });
    if (new Date(g.starts_at) <= new Date()) return Response.json({ error: 'Already started' }, { status: 400 });
    if (g.capacity) {
      const sold = await db.Booking.aggregate({ query: { gathering_id: g.id, status: { $in: ['paid', 'checked_in'] } }, sum: 'qty' });
      if ((sold.rows?.[0]?.sum_qty || 0) + q > g.capacity) return Response.json({ error: 'Sold out' }, { status: 409 });
    }
    // Abuse guard for guest checkout: cap unpaid checkout attempts per email and per gathering
    const hourAgo = new Date(Date.now() - 3600_000).toISOString();
    const [byEmail, byGathering] = await Promise.all([
      db.Booking.count({ guest_email: email.toLowerCase(), status: 'pending', created_date: { $gte: hourAgo } }),
      db.Booking.count({ gathering_id: g.id, status: 'pending', created_date: { $gte: hourAgo } }),
    ]);
    if (byEmail >= 5 || byGathering >= 50) return Response.json({ error: 'Too many checkout attempts. Please try again later.' }, { status: 429 });
    const needsWaiver = !!(g.waiver_en || g.waiver_es);
    if (needsWaiver && !waiverName?.trim()) return Response.json({ error: 'Waiver required' }, { status: 400 });
    const src = source === 'host_link' ? 'host_link' : 'platform';
    const settings = await getSettings(db);
    const fees = computeFees(g.price_cents * q, settings);
    let memberId = '';
    try { const u = await base44.auth.me(); memberId = u?.id || ''; } catch { memberId = ''; }
    if (memberId && settings.members_waive_service_fee) {
      // Member perk: no service fee on tickets, for plans that include it
      const { items: mine } = await db.Membership.filter({ user_id: memberId, status: { $in: ['active', 'past_due'] } }, { limit: 5 });
      const keys = mine.map((m) => m.plan);
      const waiving = keys.length ? (await db.Plan.filter({ key: { $in: keys }, waives_fees: true }, { limit: 1 })).items : [];
      if (waiving.length) { fees.totalCents -= fees.consumerFeeCents; fees.consumerFeeCents = 0; }
    }
    const { items: acct } = await db.ConnectAccount.filter({ user_id: g.created_by_id, charges_enabled: true }, { limit: 1 });
    const connect = acct[0] && fees.hostNetCents > 0 && fees.totalCents - fees.hostNetCents > 0 ? { application_fee_amount: fees.totalCents - fees.hostNetCents, transfer_data: { destination: acct[0].stripe_account_id } } : null;
    const booking = await db.Booking.create({ gathering_id: g.id, host_id: g.created_by_id, member_id: memberId, guest_name: name.trim(), guest_email: email.toLowerCase(), guest_phone: phone, qty: q, subtotal_cents: fees.subtotalCents, consumer_fee_cents: fees.consumerFeeCents, processing_fee_cents: fees.processingFeeCents, discovery_fee_cents: fees.discoveryFeeCents, host_net_cents: fees.hostNetCents, total_cents: fees.totalCents, source: src, status: 'pending', locale: locale === 'es' ? 'es' : 'en', unsub_token: crypto.randomUUID(), ...(needsWaiver ? { waiver_signed_name: waiverName.trim(), waiver_signed_at: new Date().toISOString() } : {}) });
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const base = baseUrl(origin);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: email,
      locale: locale === 'es' ? 'es' : 'en',
      line_items: [
        { quantity: q, price_data: { currency: 'usd', unit_amount: g.price_cents, product_data: { name: g.title } } },
        { quantity: 1, price_data: { currency: 'usd', unit_amount: fees.consumerFeeCents, product_data: { name: locale === 'es' ? 'Cargo por servicio' : 'Service fee' } } },
      ].filter((l) => l.price_data.unit_amount > 0),
      success_url: `${base}/checkout/success?booking=${booking.id}`,
      cancel_url: `${base}/gatherings/${g.id}`,
      metadata: { base44_app_id: secrets.get('BASE44_APP_ID'), booking_id: booking.id },
      ...(connect ? { payment_intent_data: connect } : {}),
    });
    await db.Booking.update(booking.id, { stripe_session_id: session.id });
    return Response.json({ url: session.url });
  } catch (error) {
    console.error('createCheckoutSession', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}