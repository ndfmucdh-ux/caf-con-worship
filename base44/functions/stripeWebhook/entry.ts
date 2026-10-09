import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const body = await req.text();
    const event = await stripe.webhooks.constructEventAsync(body, req.headers.get('stripe-signature'), secrets.get('STRIPE_WEBHOOK_SECRET'));
    const db0 = base44.asServiceRole.entities;
    const periodEnd = (sub) => { const t = sub.current_period_end || sub.items?.data?.[0]?.current_period_end; return t ? new Date(t * 1000).toISOString() : null; };
    if (event.type === 'customer.subscription.updated' || event.type === 'customer.subscription.deleted') {
      const sub = event.data.object;
      const { items } = await db0.Membership.filter({ stripe_subscription_id: sub.id }, { limit: 1 });
      if (items[0]) {
        const status = event.type.endsWith('deleted') || sub.status === 'canceled' ? 'canceled' : sub.status === 'active' || sub.status === 'trialing' ? 'active' : 'past_due';
        await db0.Membership.update(items[0].id, { status, cancel_at_period_end: !!sub.cancel_at_period_end, current_period_end: periodEnd(sub) });
      }
    }
    if (event.type === 'checkout.session.completed') {
      const s = event.data.object;
      if (s.metadata?.base44_test_checkout === 'true') return Response.json({ ok: true });
      if (s.mode === 'subscription' && s.metadata?.user_id) {
        const sub = await stripe.subscriptions.retrieve(s.subscription);
        await db0.Membership.create({ user_id: s.metadata.user_id, plan: s.metadata.plan, status: 'active', cancel_at_period_end: false, current_period_end: periodEnd(sub), stripe_customer_id: s.customer, stripe_subscription_id: s.subscription });
        return Response.json({ ok: true });
      }
      const id = s.metadata?.booking_id;
      if (id && s.payment_status === 'paid') {
        const db = base44.asServiceRole.entities;
        const b = await db.Booking.update(id, { status: 'paid' });
        const g = await db.Gathering.get(b.gathering_id);
        const es = b.locale === 'es';
        const amt = new Intl.NumberFormat(es ? 'es-MX' : 'en-US', { style: 'currency', currency: 'USD' }).format(b.total_cents / 100);
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: b.guest_email,
          subject: es ? `Tu lugar está reservado: ${g.title}` : `Your spot is reserved: ${g.title}`,
          body: es ? `Hola ${b.guest_name},\n\nTu reserva para ${g.title} (${g.venue}, ${g.city}) está confirmada. Entradas: ${b.qty}. Total pagado: ${amt}.\n\nCafé con Worship` : `Hi ${b.guest_name},\n\nYour booking for ${g.title} (${g.venue}, ${g.city}) is confirmed. Tickets: ${b.qty}. Total paid: ${amt}.\n\nCafé con Worship`,
        }).catch((e) => console.error('receipt email', e.message));
      }
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error('stripeWebhook', error);
    return Response.json({ error: error.message }, { status: 400 });
  }
}