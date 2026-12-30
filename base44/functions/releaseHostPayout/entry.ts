import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { getSettings, addBusinessDays } from '../../shared/settings.ts';

// Delayed Organizer Payout Release (Separate Charges & Transfers)
// Releases net ticket earnings to the host's Stripe Connect Express account ONLY AFTER:
//   1. Gathering end time + configured delay (default 4 business days) has elapsed (or Admin explicitly overrides)
//   2. Gathering is NOT canceled or under_review and payout is NOT paused
//   3. Zero open RefundRequests, active DisputeCases, or unresolved Incidents
//   4. Host has Stripe Connect Express payouts_enabled === true and not paused
//   5. Sums ONLY unsettled platform_held bookings (!payout_id && !stripe_transfer_id) — zero double-counting!
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Admin authorization required' }, { status: 403 });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });

    const { gatheringId, overrideDelay = false, note = '' } = body;
    if (!gatheringId) return Response.json({ error: 'gatheringId is required' }, { status: 400 });

    const db = base44.asServiceRole.entities;
    const settings = await getSettings(db);
    const g = await db.Gathering.get(String(gatheringId));
    if (!g) return Response.json({ error: 'Gathering not found' }, { status: 404 });

    if (['cancelled', 'canceled', 'under_review', 'draft', 'pending_approval'].includes(g.status || '')) {
      return Response.json({ error: `Cannot release payout while gathering status is "${g.status}"` }, { status: 400 });
    }
    if (g.payout_paused) {
      return Response.json({ error: 'Payouts are currently paused for this gathering' }, { status: 400 });
    }

    const eligibleAt = g.payout_eligible_at
      ? new Date(g.payout_eligible_at)
      : addBusinessDays(g.ends_at || g.starts_at, settings.payout_delay_business_days || 4);

    if (!overrideDelay && new Date() < eligibleAt) {
      return Response.json(
        { error: `Payout is held until ${eligibleAt.toISOString().slice(0, 10)} (${settings.payout_delay_business_days || 4} business days post-event)` },
        { status: 400 }
      );
    }

    // Verify zero open disputes, refund requests, or unresolved incidents
    const [openRefunds, openDisputes, openIncidents] = await Promise.all([
      db.RefundRequest.count({ gathering_id: g.id, status: { $in: ['requested', 'approved'] } }).catch(() => 0),
      db.DisputeCase.count({ gathering_id: g.id, status: { $in: ['needs_response', 'under_review', 'warning_needs_response'] } }).catch(() => 0),
      db.Incident.count({ gathering_id: g.id, status: { $in: ['open', 'reviewing'] } }).catch(() => 0),
    ]);
    if (openRefunds > 0 || openDisputes > 0 || openIncidents > 0) {
      return Response.json(
        { error: `Payout blocked: ${openRefunds} open refund(s), ${openDisputes} active dispute(s), ${openIncidents} unresolved report(s).` },
        { status: 409 }
      );
    }

    const { items: accts } = await db.ConnectAccount.filter({ user_id: g.created_by_id }, { limit: 1 });
    const hostAcct = accts?.[0];
    if (!hostAcct || !hostAcct.payouts_enabled || hostAcct.payouts_paused) {
      return Response.json({ error: 'Host Stripe Connect account is not active or is paused' }, { status: 400 });
    }

    // Select ONLY unsettled platform_held paid bookings (never double-pay connect_split bookings!)
    const { items: allPaid } = await db.Booking.filter(
      { gathering_id: g.id, status: { $in: ['paid', 'checked_in', 'no_show'] } },
      { limit: 500 }
    );
    const eligibleBookings = (allPaid || []).filter(
      (b) => (b.settlement_mode || 'platform_held') === 'platform_held' && !b.payout_id && !b.stripe_transfer_id && (b.host_net_cents || 0) > 0
    );

    if (!eligibleBookings.length) {
      return Response.json({ error: 'No unsettled platform-held bookings remain for this gathering' }, { status: 400 });
    }

    const totalNetCents = eligibleBookings.reduce((sum, b) => sum + (b.host_net_cents || 0), 0);
    const bookingIds = eligibleBookings.map((b) => b.id);
    const transferGroup = `gathering_${g.id}`;

    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const transfer = await stripe.transfers.create(
      {
        amount: totalNetCents,
        currency: 'usd',
        destination: hostAcct.stripe_account_id,
        transfer_group: transferGroup,
        description: `Café con Worship payout · ${g.title}`,
        metadata: {
          base44_app_id: secrets.get('BASE44_APP_ID'),
          gathering_id: g.id,
          host_id: g.created_by_id,
          approved_by: user.id,
          booking_count: String(bookingIds.length),
        },
      },
      { idempotencyKey: `ccw_payout_${g.id}_${bookingIds.length}_${totalNetCents}` }
    );

    const now = new Date().toISOString();
    const payout = await db.Payout.create({
      host_id: g.created_by_id,
      host_name: g.host_name,
      gathering_id: g.id,
      amount_cents: totalNetCents,
      status: 'paid',
      method: 'stripe_transfer',
      stripe_transfer_id: transfer.id,
      approved_by_admin_id: user.id,
      booking_ids: bookingIds,
      note: note || `Released ${bookingIds.length} booking(s) for ${g.title}`,
      paid_at: now,
    });

    await Promise.all(
      eligibleBookings.map((b) =>
        db.Booking.update(b.id, { stripe_transfer_id: transfer.id, payout_id: payout.id })
      )
    );

    await db.Gathering.update(g.id, {
      status: 'completed',
      payout_status: 'released',
      payout_released_at: now,
    });

    await db.BillingEvent.create({
      type: 'payout_released',
      user_id: g.created_by_id,
      amount_cents: totalNetCents,
      note: `Transfer ${transfer.id} for "${g.title}" (${bookingIds.length} bookings)`,
      stripe_ref: transfer.id,
    }).catch(() => {});

    return Response.json({ ok: true, payout, transferId: transfer.id, amountCents: totalNetCents, settledCount: bookingIds.length });
  } catch (error) {
    console.error('releaseHostPayout', error);
    return Response.json({ error: error?.message || 'Payout release failed' }, { status: 500 });
  }
}
