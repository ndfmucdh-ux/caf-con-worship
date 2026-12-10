import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';

// Runs hourly: any membership still unpaid after its grace period is cancelled and drops to the free plan.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const db = base44.asServiceRole.entities;
    const { items } = await db.Membership.filter({ status: 'past_due', grace_until: { $lt: new Date().toISOString() } }, { limit: 200 });
    for (const m of items) {
      if (m.stripe_subscription_id) await stripe.subscriptions.cancel(m.stripe_subscription_id).catch((e) => console.error('cancel sub', e.message));
      await db.Membership.update(m.id, { status: 'canceled' });
      await db.BillingEvent.create({ type: 'downgraded', user_id: m.user_id, email: m.user_email, plan_key: m.plan, note: 'Grace period ended, switched to free plan', stripe_ref: m.stripe_subscription_id });
    }
    return Response.json({ downgraded: items.length });
  } catch (error) {
    console.error('enforceGrace', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}