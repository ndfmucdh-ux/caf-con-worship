import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { getSettings } from '../../shared/settings.ts';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const body = await req.text();
    const event = await stripe.webhooks.constructEventAsync(body, req.headers.get('stripe-signature'), secrets.get('STRIPE_WEBHOOK_SECRET'));
    const db = base44.asServiceRole.entities;
    const periodEnd = (sub) => { const t = sub.current_period_end || sub.items?.data?.[0]?.current_period_end; return t ? new Date(t * 1000).toISOString() : null; };
    const log = (e) => db.BillingEvent.create(e).catch((err) => console.error('billing event', err.message));
    const memberBySub = async (id) => (id ? (await db.Membership.filter({ stripe_subscription_id: id }, { limit: 1 })).items[0] : null);
    const mail = (to, subject, text) => to && base44.asServiceRole.integrations.Core.SendEmail({ to, subject, body: text, category: 'transactional' }).catch((e) => console.error('email', e.message));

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
          await log({ type: 'cancellation', user_id: m.user_id, email: m.user_email, plan_key: m.plan, note: sub.cancellation_details?.reason || '', stripe_ref: sub.id });
        }
      }
    }

    if (event.type === 'invoice.payment_failed' || event.type === 'invoice.paid') {
      const inv = event.data.object;
      const m = await memberBySub(inv.subscription || inv.parent?.subscription_details?.subscription);
      if (m) {
        if (event.type === 'invoice.paid') {
          await db.Membership.update(m.id, { status: 'active', grace_until: null });
          if (inv.amount_paid > 0) await log({ type: 'payment_succeeded', user_id: m.user_id, email: m.user_email, plan_key: m.plan, amount_cents: inv.amount_paid, stripe_ref: inv.id });
        } else {
          const settings = await getSettings(db);
          const grace = m.grace_until || new Date(Date.now() + settings.grace_days * 86400000).toISOString();
          await db.Membership.update(m.id, { status: 'past_due', grace_until: grace });
          await log({ type: 'payment_failed', user_id: m.user_id, email: m.user_email, plan_key: m.plan, amount_cents: inv.amount_due, note: `Grace until ${grace.slice(0, 10)}`, stripe_ref: inv.id });
          if (!m.grace_until) await mail(m.user_email, 'Payment problem / Problema con tu pago', `We couldn't process your membership payment. Your benefits stay active until ${grace.slice(0, 10)}. Please update your payment method before then, or your account will switch to the free plan. No late fees apply.\n\nNo pudimos procesar el pago de tu membresía. Tus beneficios siguen activos hasta el ${grace.slice(0, 10)}. Actualiza tu método de pago antes de esa fecha o tu cuenta pasará al plan gratuito. No hay cargos por mora.\n\nCafé con Worship`);
        }
      }
    }

    if (event.type === 'charge.refunded') {
      const ch = event.data.object;
      let ref = null;
      if (ch.payment_intent) { const { data } = await stripe.checkout.sessions.list({ payment_intent: ch.payment_intent, limit: 1 }); ref = data[0]?.metadata || null; }
      if (ref?.booking_id && ch.refunded) await db.Booking.update(ref.booking_id, { status: 'refunded' });
      if (ref?.vendor_booking_id && ch.refunded) await db.VendorBooking.update(ref.vendor_booking_id, { status: 'refunded' });
      await log({ type: 'refund', email: ch.billing_details?.email || ch.receipt_email || '', amount_cents: ch.amount_refunded, note: ref?.booking_id ? 'Ticket' : ref?.vendor_booking_id ? 'Vendor spot' : 'Subscription', stripe_ref: ch.id });
    }

    if (event.type === 'checkout.session.completed') {
      const s = event.data.object;
      if (s.metadata?.base44_test_checkout === 'true') return Response.json({ ok: true });
      if (s.mode === 'subscription' && s.metadata?.user_id) {
        if (await memberBySub(s.subscription)) return Response.json({ ok: true });
        const sub = await stripe.subscriptions.retrieve(s.subscription);
        await db.Membership.create({ user_id: s.metadata.user_id, plan: s.metadata.plan, audience: s.metadata.audience || 'member', interval: s.metadata.interval || 'month', status: 'active', cancel_at_period_end: false, current_period_end: periodEnd(sub), user_email: s.customer_details?.email || s.customer_email || '', stripe_customer_id: s.customer, stripe_subscription_id: s.subscription });
        await log({ type: 'subscription_started', user_id: s.metadata.user_id, email: s.customer_details?.email || '', plan_key: s.metadata.plan, amount_cents: s.amount_total || 0, note: sub.status === 'trialing' ? 'Trial' : '', stripe_ref: s.subscription });
        return Response.json({ ok: true });
      }
      if (s.metadata?.vendor_booking_id && s.payment_status === 'paid') {
        await db.VendorBooking.update(s.metadata.vendor_booking_id, { status: 'paid' });
        return Response.json({ ok: true });
      }
      const id = s.metadata?.booking_id;
      if (id && s.payment_status === 'paid') {
        const b = await db.Booking.update(id, { status: 'paid' });
        const g = await db.Gathering.get(b.gathering_id);
        const es = b.locale === 'es';
        const amt = new Intl.NumberFormat(es ? 'es-MX' : 'en-US', { style: 'currency', currency: 'USD' }).format(b.total_cents / 100);
        await mail(b.guest_email, es ? `Tu lugar está reservado: ${g.title}` : `Your spot is reserved: ${g.title}`, es ? `Hola ${b.guest_name},\n\nTu reserva para ${g.title} (${g.venue}, ${g.city}) está confirmada. Entradas: ${b.qty}. Total pagado: ${amt}.\n\nCafé con Worship` : `Hi ${b.guest_name},\n\nYour booking for ${g.title} (${g.venue}, ${g.city}) is confirmed. Tickets: ${b.qty}. Total paid: ${amt}.\n\nCafé con Worship`);
      }
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error('stripeWebhook', error);
    return Response.json({ error: error.message }, { status: 400 });
  }
}