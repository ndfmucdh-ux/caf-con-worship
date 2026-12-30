import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { baseUrl } from '../../shared/settings.ts';

// Stripe Customer Billing Portal for past-due card updates, invoice downloads, and membership management
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const db = base44.asServiceRole.entities;
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));

    const { items: memberships } = await db.Membership.filter({ user_id: user.id }, { limit: 10 });
    let customerId = memberships?.find((m) => m.stripe_customer_id)?.stripe_customer_id || '';

    if (!customerId && user.email) {
      const { data } = await stripe.customers.list({ email: user.email, limit: 1 });
      customerId = data?.[0]?.id || '';
    }
    if (!customerId) {
      return Response.json({ error: 'No active billing profile found for your account' }, { status: 404 });
    }

    const base = baseUrl(body?.origin);
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${base}/membership`,
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('billingPortal', error);
    return Response.json({ error: error?.message || 'Unable to open billing portal' }, { status: 500 });
  }
}
