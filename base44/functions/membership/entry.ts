import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { baseUrl } from '../../shared/settings.ts';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
    const { action, planKey, interval, promoCode, audience, origin, locale } = body;

    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const db = base44.asServiceRole.entities;
    const { items: mine } = await db.Membership.filter({ user_id: user.id, status: { $in: ['active', 'past_due'] } }, { limit: 10 });
    const inAudience = (a) => mine.find((m) => (m.audience || 'member') === a);

    if (action === 'checkout') {
      const { items } = await db.Plan.filter({ key: String(planKey || ''), active: true }, { limit: 1 });
      const plan = items?.[0];
      if (!plan) return Response.json({ error: 'Unknown plan' }, { status: 400 });
      const yearly = interval === 'year';
      const price = yearly ? plan.stripe_annual_price_id : plan.stripe_monthly_price_id;
      if (!price) return Response.json({ error: 'Plan unavailable' }, { status: 400 });
      if (inAudience(plan.audience || 'member')) return Response.json({ error: 'You already have a membership' }, { status: 409 });

      const discounts = [];
      if (promoCode?.trim()) {
        const { items: promos } = await db.PromoCode.filter({ code: promoCode.trim().toUpperCase(), active: true }, { limit: 1 });
        const p = promos?.[0];
        if (!p || !p.stripe_promo_id || (p.expires_at && new Date(p.expires_at) < new Date())) {
          return Response.json({ error: 'Invalid promo code' }, { status: 400 });
        }
        discounts.push({ promotion_code: p.stripe_promo_id });
      }

      const base = baseUrl(origin);
      const lang = locale === 'es' ? 'es' : 'en';
      const meta = {
        base44_app_id: secrets.get('BASE44_APP_ID'),
        user_id: user.id,
        plan: plan.key,
        audience: plan.audience || 'member',
        interval: yearly ? 'year' : 'month',
      };

      const bucket = Math.floor(Date.now() / 60000);
      const session = await stripe.checkout.sessions.create(
        {
          mode: 'subscription',
          customer_email: user.email,
          locale: lang,
          line_items: [{ price, quantity: 1 }],
          ...(discounts.length ? { discounts } : {}),
          success_url: `${base}/membership?joined=1`,
          cancel_url: `${base}/membership`,
          metadata: meta,
          subscription_data: { metadata: meta, ...(plan.trial_days > 0 ? { trial_period_days: Math.floor(plan.trial_days) } : {}) },
        },
        { idempotencyKey: `ccw_sub_${user.id}_${plan.key}_${yearly ? 'y' : 'm'}_${bucket}` }
      );
      return Response.json({ url: session.url });
    }

    if (action === 'cancel' || action === 'resume') {
      const current = inAudience(audience || 'member');
      if (!current) return Response.json({ error: 'No membership' }, { status: 404 });
      const cancel = action === 'cancel';
      await stripe.subscriptions.update(
        current.stripe_subscription_id,
        { cancel_at_period_end: cancel },
        { idempotencyKey: `ccw_sub_toggle_${current.stripe_subscription_id}_${cancel ? 'cancel' : 'resume'}_${Math.floor(Date.now() / 30000)}` }
      );
      await db.Membership.update(current.id, { cancel_at_period_end: cancel });
      return Response.json({ ok: true });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('membership', error);
    return Response.json({ error: error?.message || 'Membership action failed' }, { status: 500 });
  }
}
