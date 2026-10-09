import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';

const KEYS = { regular: 'cw_regular', patron: 'cw_patron' };

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { action, plan, origin, locale } = await req.json();
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const db = base44.asServiceRole.entities;
    const { items } = await db.Membership.filter({ user_id: user.id, status: { $in: ['active', 'past_due'] } }, { limit: 1 });
    const current = items[0];

    if (action === 'checkout') {
      if (!KEYS[plan]) return Response.json({ error: 'Unknown plan' }, { status: 400 });
      if (current) return Response.json({ error: 'You already have a membership' }, { status: 409 });
      const prices = await stripe.prices.list({ lookup_keys: [KEYS[plan]], active: true, limit: 1 });
      if (!prices.data[0]) return Response.json({ error: 'Plan unavailable' }, { status: 500 });
      const base = ['https://cafeconworshipconnect.com', 'https://cafe-worship-connect.base44.app'].includes(origin) ? origin : 'https://cafeconworshipconnect.com';
      const meta = { base44_app_id: secrets.get('BASE44_APP_ID'), user_id: user.id, plan };
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer_email: user.email,
        locale: locale === 'es' ? 'es' : 'en',
        line_items: [{ price: prices.data[0].id, quantity: 1 }],
        success_url: `${base}/membership?joined=1`,
        cancel_url: `${base}/membership`,
        metadata: meta,
        subscription_data: { metadata: meta },
      });
      return Response.json({ url: session.url });
    }

    if (action === 'cancel' || action === 'resume') {
      if (!current) return Response.json({ error: 'No membership' }, { status: 404 });
      const cancel = action === 'cancel';
      await stripe.subscriptions.update(current.stripe_subscription_id, { cancel_at_period_end: cancel });
      await db.Membership.update(current.id, { cancel_at_period_end: cancel });
      return Response.json({ ok: true });
    }
    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('membership', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}