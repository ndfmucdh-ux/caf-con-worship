import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';

// Idempotent Refund Engine (Single Booking OR Bulk Event Cancellation Full Refund)
// Automatically reverses Stripe Transfers if funds were already transferred to a host,
// updates Booking + RefundRequest + BillingEvent, and notifies affected attendees.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });

    const { action = 'refundBooking', bookingId, gatheringId, refundRequestId, reason = 'requested_by_customer', amountCents } = body;
    const db = base44.asServiceRole.entities;
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const isAdmin = user.role === 'admin';

    const refundOneBooking = async (booking, refundReason, overrideAmountCents = null) => {
      if (!booking || !['paid', 'checked_in', 'no_show', 'disputed'].includes(booking.status)) {
        return { bookingId: booking?.id, skipped: true, reason: 'Not refundable' };
      }

      // Resolve PaymentIntent from stored field or Stripe Checkout Session
      let paymentIntentId = booking.stripe_payment_intent_id || '';
      if (!paymentIntentId && booking.stripe_session_id) {
        const sess = await stripe.checkout.sessions.retrieve(booking.stripe_session_id).catch(() => null);
        paymentIntentId = typeof sess?.payment_intent === 'string' ? sess.payment_intent : sess?.payment_intent?.id || '';
      }
      if (!paymentIntentId) {
        return { bookingId: booking.id, skipped: true, reason: 'Missing Stripe payment_intent' };
      }

      const targetCents = overrideAmountCents && overrideAmountCents > 0
        ? Math.min(Math.floor(overrideAmountCents), booking.total_cents || overrideAmountCents)
        : (booking.total_cents || 0);

      // If a separate transfer was already paid out to the host, reverse the transfer first!
      if (booking.stripe_transfer_id && booking.host_net_cents > 0) {
        await stripe.transfers.createReversal(
          booking.stripe_transfer_id,
          { amount: booking.host_net_cents, metadata: { booking_id: booking.id, reason: String(refundReason).slice(0, 120) } },
          { idempotencyKey: `ccw_rev_tr_${booking.id}` }
        ).catch((e) => console.error('transfer reversal', e?.message));
      }

      const stripeReason = ['duplicate', 'fraudulent', 'requested_by_customer'].includes(refundReason) ? refundReason : 'requested_by_customer';
      const refundParams = {
        payment_intent: paymentIntentId,
        reason: stripeReason,
        ...(overrideAmountCents ? { amount: targetCents } : {}),
        ...(booking.settlement_mode === 'connect_split' ? { reverse_transfer: true, refund_application_fee: true } : {}),
        metadata: {
          booking_id: booking.id,
          gathering_id: booking.gathering_id,
          initiated_by: user.id,
        },
      };

      const refund = await stripe.refunds.create(refundParams, {
        idempotencyKey: `ccw_refund_${booking.id}_${targetCents}`,
      });

      const now = new Date().toISOString();
      await db.Booking.update(booking.id, {
        status: 'refunded',
        refund_id: refund.id,
        refund_amount_cents: refund.amount || targetCents,
        refunded_at: now,
      });

      await db.BillingEvent.create({
        type: 'refund',
        user_id: booking.member_id || '',
        email: booking.guest_email,
        amount_cents: refund.amount || targetCents,
        note: `Refunded booking ${booking.id} (${String(refundReason).slice(0, 120)})`,
        stripe_ref: refund.id,
      }).catch(() => {});

      const g = await db.Gathering.get(booking.gathering_id).catch(() => null);
      const es = booking.locale === 'es';
      const amtStr = new Intl.NumberFormat(es ? 'es-MX' : 'en-US', { style: 'currency', currency: 'USD' }).format((refund.amount || targetCents) / 100);
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: booking.guest_email,
        subject: es ? `Reembolso emitido: ${g?.title || 'Café con Worship'}` : `Refund issued: ${g?.title || 'Café con Worship'}`,
        body: es
          ? `Hola ${booking.guest_name},\n\nHemos emitido un reembolso de ${amtStr} para ${g?.title || 'tu reserva'}. El monto aparecerá en tu método de pago original en 5–10 días hábiles.\n\nCafé con Worship`
          : `Hi ${booking.guest_name},\n\nWe have issued a refund of ${amtStr} for ${g?.title || 'your booking'}. Funds will appear on your original payment method within 5–10 business days.\n\nCafé con Worship`,
        category: 'transactional',
      }).catch((e) => console.error('refund email', e?.message));

      return { bookingId: booking.id, refundId: refund.id, amountCents: refund.amount || targetCents, status: refund.status };
    };

    // Action A: Cancel entire gathering and issue 100% full refunds to all paid attendees
    if (action === 'cancelEventAndRefundAll') {
      if (!gatheringId) return Response.json({ error: 'gatheringId required' }, { status: 400 });
      const g = await db.Gathering.get(String(gatheringId));
      if (!g) return Response.json({ error: 'Gathering not found' }, { status: 404 });
      if (!isAdmin && g.created_by_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

      await db.Gathering.update(g.id, { status: 'cancelled', payout_status: 'refunded', payout_paused: true });
      const { items: paidBookings } = await db.Booking.filter({ gathering_id: g.id, status: { $in: ['paid', 'checked_in', 'no_show'] } }, { limit: 500 });

      const results = [];
      for (const bk of paidBookings || []) {
        results.push(await refundOneBooking(bk, 'event_cancelled'));
      }
      return Response.json({ ok: true, refundedCount: results.filter((r) => !r.skipped).length, results });
    }

    // Action B: Refund a single booking (optionally resolving a RefundRequest)
    let targetBookingId = bookingId;
    let reqRecord = null;
    if (refundRequestId) {
      reqRecord = await db.RefundRequest.get(String(refundRequestId)).catch(() => null);
      if (reqRecord && !targetBookingId) targetBookingId = reqRecord.booking_id;
    }
    if (!targetBookingId) return Response.json({ error: 'bookingId or refundRequestId required' }, { status: 400 });

    const booking = await db.Booking.get(String(targetBookingId));
    if (!booking) return Response.json({ error: 'Booking not found' }, { status: 404 });
    if (!isAdmin && booking.host_id !== user.id) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const result = await refundOneBooking(booking, reason, amountCents ? Number(amountCents) : null);
    if (reqRecord) {
      await db.RefundRequest.update(reqRecord.id, {
        status: result.skipped ? 'denied' : 'completed',
        stripe_refund_id: result.refundId || '',
        admin_note: `Processed by ${user.email}`,
        resolved_at: new Date().toISOString(),
      }).catch(() => {});
    }
    return Response.json({ ok: !result.skipped, ...result });
  } catch (error) {
    console.error('issueRefund', error);
    return Response.json({ error: error?.message || 'Refund failed' }, { status: 500 });
  }
}
