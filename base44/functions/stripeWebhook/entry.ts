import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { getSettings, notifyAdmins } from '../../shared/settings.ts';

// Complete, Signature-Verified, Idempotent Stripe Webhook Handler
// Covers: checkout.session.completed/expired, subscriptions, invoices, charge.refunded,
// charge.dispute.created/updated/closed, account.updated, radar.early_fraud_warning.created.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const body = await req.text();
    const sig = req.headers.get('stripe-signature');
    if (!sig) return Response.json({ error: 'Missing stripe-signature header' }, { status: 400 });

    const event = await stripe.webhooks.constructEventAsync(body, sig, secrets.get('STRIPE_WEBHOOK_SECRET'));
    const db = base44.asServiceRole.entities;

    const periodEnd = (sub) => {
      const t = sub.current_period_end || sub.items?.data?.[0]?.current_period_end;
      return t ? new Date(t * 1000).toISOString() : null;
    };

    // Idempotent BillingEvent logger (dedupes by type + stripe_ref)
    const logOnce = async (e) => {
      try {
        if (e.stripe_ref) {
          const dup = await db.BillingEvent.count({ type: e.type, stripe_ref: e.stripe_ref });
          if (dup > 0) return;
        }
        await db.BillingEvent.create(e);
      } catch (err) {
        console.error('billing event', err?.message);
      }
    };

    const memberBySub = async (id) => (id ? (await db.Membership.filter({ stripe_subscription_id: id }, { limit: 1 })).items[0] : null);
    const mail = (to, subject, text) =>
      to && base44.asServiceRole.integrations.Core.SendEmail({ to, subject, body: text, category: 'transactional' }).catch((e) => console.error('email', e?.message));

    const findBookingByPayment = async (paymentIntentId, chargeId) => {
      if (paymentIntentId) {
        const { items } = await db.Booking.filter({ stripe_payment_intent_id: String(paymentIntentId) }, { limit: 1 });
        if (items?.[0]) return items[0];
      }
      if (chargeId) {
        const { items } = await db.Booking.filter({ stripe_charge_id: String(chargeId) }, { limit: 1 });
        if (items?.[0]) return items[0];
      }
      if (paymentIntentId) {
        const { data } = await stripe.checkout.sessions.list({ payment_intent: String(paymentIntentId), limit: 1 });
        const bid = data?.[0]?.metadata?.booking_id;
        if (bid) return await db.Booking.get(bid).catch(() => null);
      }
      return null;
    };

    const pauseHostForRisk = async (hostId, gatheringId, reason) => {
      if (hostId) {
        const { items: accts } = await db.ConnectAccount.filter({ user_id: hostId }, { limit: 1 });
        if (accts?.[0]) {
          await db.ConnectAccount.update(accts[0].id, { payouts_paused: true, pause_reason: reason.slice(0, 480) }).catch(() => {});
        }
      }
      if (gatheringId) {
        await db.Gathering.update(gatheringId, { payout_paused: true, payout_status: 'paused', status: 'under_review' }).catch(() => {});
      }
    };

    // 1. Connect Account Status Sync (account.updated)
    if (event.type === 'account.updated') {
      const acctObj = event.data.object;
      const { items } = await db.ConnectAccount.filter({ stripe_account_id: acctObj.id }, { limit: 1 });
      const local = items?.[0];
      if (local) {
        const due = Array.isArray(acctObj.requirements?.currently_due) ? acctObj.requirements.currently_due : [];
        await db.ConnectAccount.update(local.id, {
          charges_enabled: !!acctObj.charges_enabled,
          payouts_enabled: !!acctObj.payouts_enabled,
          details_submitted: !!acctObj.details_submitted,
          requirements_due: due,
          last_synced_at: new Date().toISOString(),
        });
        if (acctObj.details_submitted || acctObj.charges_enabled) {
          const { items: vers } = await db.HostVerification.filter({ user_id: local.user_id }, { limit: 1 }).catch(() => ({ items: [] }));
          if (vers?.[0] && !vers[0].stripe_connect_verified) {
            await db.HostVerification.update(vers[0].id, { stripe_connect_verified: true, updated_at: new Date().toISOString() }).catch(() => {});
          }
        }
      }
      return Response.json({ ok: true });
    }

    // 2. Disputes / Chargebacks (charge.dispute.created | updated | closed)
    if (event.type === 'charge.dispute.created' || event.type === 'charge.dispute.updated' || event.type === 'charge.dispute.closed') {
      const d = event.data.object;
      const booking = await findBookingByPayment(d.payment_intent, d.charge);
      const { items: existingCases } = await db.DisputeCase.filter({ stripe_dispute_id: d.id }, { limit: 1 }).catch(() => ({ items: [] }));
      const dueISO = d.evidence_details?.due_by ? new Date(d.evidence_details.due_by * 1000).toISOString() : undefined;

      const casePayload = {
        stripe_dispute_id: d.id,
        stripe_charge_id: String(d.charge || ''),
        stripe_payment_intent_id: String(d.payment_intent || ''),
        booking_id: booking?.id || '',
        gathering_id: booking?.gathering_id || '',
        host_id: booking?.host_id || '',
        amount_cents: d.amount || 0,
        reason: String(d.reason || 'unknown'),
        status: String(d.status || 'needs_response'),
        ...(dueISO ? { evidence_due_by: dueISO } : {}),
        is_early_fraud_warning: false,
      };
      if (existingCases?.[0]) {
        await db.DisputeCase.update(existingCases[0].id, casePayload);
      } else {
        await db.DisputeCase.create(casePayload);
      }

      if (booking) {
        const mappedDispute = ['won', 'lost', 'under_review', 'needs_response'].includes(d.status) ? d.status : 'under_review';
        await db.Booking.update(booking.id, {
          dispute_status: mappedDispute,
          ...(event.type === 'charge.dispute.created' ? { status: 'disputed' } : {}),
        });
      }

      const evType = event.type === 'charge.dispute.created' ? 'dispute_created' : event.type === 'charge.dispute.closed' ? 'dispute_closed' : 'dispute_updated';
      await logOnce({
        type: evType,
        email: booking?.guest_email || '',
        amount_cents: d.amount || 0,
        note: `Dispute ${d.status} (${d.reason}) · Booking ${booking?.id || 'N/A'}`,
        stripe_ref: `${d.id}_${event.type}`,
      });

      if (event.type === 'charge.dispute.created') {
        await pauseHostForRisk(booking?.host_id, booking?.gathering_id, `Auto-paused due to Stripe dispute ${d.id} (${d.reason})`);
        await notifyAdmins(
          base44,
          `[URGENT DISPUTE] $${((d.amount || 0) / 100).toFixed(2)} — ${d.reason}`,
          `A Stripe payment dispute (${d.id}) was opened for $${((d.amount || 0) / 100).toFixed(2)}.\nReason: ${d.reason}\nStatus: ${d.status}\nBooking ID: ${booking?.id || 'Unknown'}\nHost ID: ${booking?.host_id || 'Unknown'}\nEvidence Due: ${dueISO || 'Check Stripe Dashboard'}\n\nHost payouts have been automatically paused pending review.`
        );
      }
      return Response.json({ ok: true });
    }

    // 3. Stripe Radar Early Fraud Warnings (radar.early_fraud_warning.created)
    if (event.type === 'radar.early_fraud_warning.created') {
      const efw = event.data.object;
      const booking = await findBookingByPayment(efw.payment_intent, efw.charge);
      await db.DisputeCase.create({
        stripe_dispute_id: efw.id,
        stripe_charge_id: String(efw.charge || ''),
        stripe_payment_intent_id: String(efw.payment_intent || ''),
        booking_id: booking?.id || '',
        gathering_id: booking?.gathering_id || '',
        host_id: booking?.host_id || '',
        amount_cents: booking?.total_cents || 0,
        reason: String(efw.fraud_type || 'early_fraud_warning'),
        status: 'needs_response',
        is_early_fraud_warning: true,
      }).catch(() => {});

      await pauseHostForRisk(booking?.host_id, booking?.gathering_id, `Stripe Radar Early Fraud Warning (${efw.fraud_type})`);
      await logOnce({
        type: 'fraud_warning',
        email: booking?.guest_email || '',
        amount_cents: booking?.total_cents || 0,
        note: `Radar EFW: ${efw.fraud_type} · Charge ${efw.charge}`,
        stripe_ref: efw.id,
      });
      await notifyAdmins(
        base44,
        `[STRIPE RADAR FRAUD WARNING] ${efw.fraud_type}`,
        `Stripe Radar issued an Early Fraud Warning (${efw.id}) on charge ${efw.charge}.\nActionable: ${efw.actionable}\nBooking: ${booking?.id || 'Unknown'}\nHost payouts paused automatically. Consider issuing a proactive refund in Admin Console to prevent a chargeback.`
      );
      return Response.json({ ok: true });
    }

    // 4. Subscriptions Updated / Deleted
    if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      const sub = event.data.object;
      const m = await memberBySub(sub.id);
      if (m) {
        const deleted = event.type.endsWith('deleted') || ['canceled', 'incomplete_expired'].includes(sub.status);
        const status = deleted ? 'canceled' : ['active', 'trialing'].includes(sub.status) ? 'active' : 'past_due';
        const patch = { status, cancel_at_period_end: !!sub.cancel_at_period_end, current_period_end: periodEnd(sub) };
        if (status === 'active') patch.grace_until = null;
        const wasCanceled = m.status === 'canceled';
        await db.Membership.update(m.id, patch);
        if (deleted && !wasCanceled) {
          await logOnce({ type: 'cancellation', user_id: m.user_id, email: m.user_email, plan_key: m.plan, note: sub.cancellation_details?.reason || '', stripe_ref: sub.id });
        }
      }
      return Response.json({ ok: true });
    }

    // 5. Invoices Paid / Failed
    if (event.type === 'invoice.payment_failed' || event.type === 'invoice.paid') {
      const inv = event.data.object;
      const m = await memberBySub(inv.subscription || inv.parent?.subscription_details?.subscription);
      if (m) {
        if (event.type === 'invoice.paid') {
          await db.Membership.update(m.id, { status: 'active', grace_until: null });
          if (inv.amount_paid > 0) {
            await logOnce({ type: 'payment_succeeded', user_id: m.user_id, email: m.user_email, plan_key: m.plan, amount_cents: inv.amount_paid, stripe_ref: inv.id });
          }
        } else {
          const settings = await getSettings(db);
          const grace = m.grace_until || new Date(Date.now() + settings.grace_days * 86400000).toISOString();
          await db.Membership.update(m.id, { status: 'past_due', grace_until: grace });
          await logOnce({ type: 'payment_failed', user_id: m.user_id, email: m.user_email, plan_key: m.plan, amount_cents: inv.amount_due, note: `Grace until ${grace.slice(0, 10)}`, stripe_ref: inv.id });
          if (!m.grace_until) {
            await mail(
              m.user_email,
              'Payment problem / Problema con tu pago',
              `We couldn't process your membership payment. Your benefits stay active until ${grace.slice(0, 10)}. Please update your card in Membership -> Manage Billing before then, or your account will switch to the free plan.\n\nNo pudimos procesar el pago de tu membresía. Tus beneficios siguen activos hasta el ${grace.slice(0, 10)}. Actualiza tu tarjeta en Membresía -> Administrar facturación antes de esa fecha.\n\nCafé con Worship`
            );
          }
        }
      }
      return Response.json({ ok: true });
    }

    // 6. Refunds Sync (charge.refunded — idempotent)
    if (event.type === 'charge.refunded') {
      const ch = event.data.object;
      let ref = null;
      if (ch.payment_intent) {
        const { data } = await stripe.checkout.sessions.list({ payment_intent: ch.payment_intent, limit: 1 });
        ref = data?.[0]?.metadata || null;
      }
      if (ref?.booking_id && ch.refunded) {
        await db.Booking.update(ref.booking_id, {
          status: 'refunded',
          refund_amount_cents: ch.amount_refunded || 0,
          refunded_at: new Date().toISOString(),
        }).catch(() => {});
        const { items: reqs } = await db.RefundRequest.filter({ booking_id: ref.booking_id }, { limit: 1 }).catch(() => ({ items: [] }));
        if (reqs?.[0] && reqs[0].status !== 'completed') {
          await db.RefundRequest.update(reqs[0].id, { status: 'completed', resolved_at: new Date().toISOString() }).catch(() => {});
        }
      }
      if (ref?.vendor_booking_id && ch.refunded) {
        await db.VendorBooking.update(ref.vendor_booking_id, { status: 'refunded' }).catch(() => {});
      }
      await logOnce({
        type: 'refund',
        email: ch.billing_details?.email || ch.receipt_email || '',
        amount_cents: ch.amount_refunded || 0,
        note: ref?.booking_id ? `Ticket booking ${ref.booking_id}` : ref?.vendor_booking_id ? 'Vendor spot' : 'Subscription',
        stripe_ref: `${ch.id}_${ch.amount_refunded}`,
      });
      return Response.json({ ok: true });
    }

    // 7. Abandoned Checkout Expiration (frees up seats cleanly)
    if (event.type === 'checkout.session.expired') {
      const s = event.data.object;
      if (s.metadata?.booking_id) {
        const existing = await db.Booking.get(s.metadata.booking_id).catch(() => null);
        if (existing && existing.status === 'pending') {
          await db.Booking.update(existing.id, { status: 'cancelled' });
        }
      }
      if (s.metadata?.vendor_booking_id) {
        const vb = await db.VendorBooking.get(s.metadata.vendor_booking_id).catch(() => null);
        if (vb && vb.status === 'pending') {
          await db.VendorBooking.update(vb.id, { status: 'cancelled' });
        }
      }
      return Response.json({ ok: true });
    }

    // 8. Checkout Completed (100% Idempotent — never double-emails or double-creates!)
    if (event.type === 'checkout.session.completed') {
      const s = event.data.object;
      if (s.metadata?.base44_test_checkout === 'true') return Response.json({ ok: true });

      if (s.mode === 'subscription' && s.metadata?.user_id) {
        if (await memberBySub(s.subscription)) return Response.json({ ok: true });
        const sub = await stripe.subscriptions.retrieve(s.subscription);
        await db.Membership.create({
          user_id: s.metadata.user_id,
          plan: s.metadata.plan,
          audience: s.metadata.audience || 'member',
          interval: s.metadata.interval || 'month',
          status: 'active',
          cancel_at_period_end: false,
          current_period_end: periodEnd(sub),
          user_email: s.customer_details?.email || s.customer_email || '',
          stripe_customer_id: s.customer,
          stripe_subscription_id: s.subscription,
        });
        await logOnce({
          type: 'subscription_started',
          user_id: s.metadata.user_id,
          email: s.customer_details?.email || '',
          plan_key: s.metadata.plan,
          amount_cents: s.amount_total || 0,
          note: sub.status === 'trialing' ? 'Trial' : '',
          stripe_ref: s.subscription,
        });
        return Response.json({ ok: true });
      }

      if (s.metadata?.vendor_booking_id && s.payment_status === 'paid') {
        const existingVB = await db.VendorBooking.get(s.metadata.vendor_booking_id).catch(() => null);
        if (existingVB && existingVB.status !== 'paid') {
          await db.VendorBooking.update(existingVB.id, { status: 'paid' });
        }
        return Response.json({ ok: true });
      }

      const id = s.metadata?.booking_id;
      if (id && s.payment_status === 'paid') {
        const current = await db.Booking.get(id).catch(() => null);
        if (!current || current.status === 'paid' || current.status === 'checked_in' || current.status === 'refunded') {
          return Response.json({ ok: true }); // Replay guard!
        }

        let chargeId = '';
        if (s.payment_intent) {
          const pi = await stripe.paymentIntents.retrieve(String(s.payment_intent)).catch(() => null);
          chargeId = typeof pi?.latest_charge === 'string' ? pi.latest_charge : pi?.latest_charge?.id || '';
        }

        const b = await db.Booking.update(id, {
          status: 'paid',
          settlement_mode: s.metadata?.settlement_mode || current.settlement_mode || 'platform_held',
          ...(s.payment_intent ? { stripe_payment_intent_id: String(s.payment_intent) } : {}),
          ...(chargeId ? { stripe_charge_id: chargeId } : {}),
        });

        await logOnce({
          type: 'payment_succeeded',
          user_id: b.member_id || '',
          email: b.guest_email,
          amount_cents: b.total_cents || 0,
          note: `Ticket booking ${b.id} (${b.settlement_mode})`,
          stripe_ref: String(s.payment_intent || s.id),
        });

        const g = await db.Gathering.get(b.gathering_id);
        const es = b.locale === 'es';
        const amt = new Intl.NumberFormat(es ? 'es-MX' : 'en-US', { style: 'currency', currency: 'USD' }).format((b.total_cents || 0) / 100);
        await mail(
          b.guest_email,
          es ? `Tu lugar está reservado: ${g.title}` : `Your spot is reserved: ${g.title}`,
          es
            ? `Hola ${b.guest_name},\n\nTu reserva para ${g.title} (${g.venue}, ${g.city}) está confirmada. Entradas: ${b.qty}. Total pagado: ${amt}.\n\nProtección al asistente: reembolso completo garantizado si el evento es cancelado o no se realiza.\n\nCafé con Worship`
            : `Hi ${b.guest_name},\n\nYour booking for ${g.title} (${g.venue}, ${g.city}) is confirmed. Tickets: ${b.qty}. Total paid: ${amt}.\n\nAttendee Protection: Full refund guaranteed if the gathering is canceled or does not take place.\n\nCafé con Worship`
        );
      }
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error('stripeWebhook', error);
    return Response.json({ error: error?.message || 'Webhook error' }, { status: 400 });
  }
}
