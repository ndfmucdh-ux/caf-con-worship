import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';

const slug = (s) => String(s || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const int = (n) => Math.max(0, Math.round(Number(n) || 0));

async function syncPrice(stripe, product, currentId, cents, interval, planKey) {
  let current = null;
  if (currentId) current = await stripe.prices.retrieve(currentId).catch(() => null);
  if (!cents) {
    if (current?.active) await stripe.prices.update(current.id, { active: false });
    return '';
  }
  if (current && current.active && current.unit_amount === cents && current.recurring?.interval === interval) return current.id;
  const created = await stripe.prices.create(
    { product, currency: 'usd', unit_amount: cents, recurring: { interval }, metadata: { plan_key: planKey } },
    { idempotencyKey: `ccw_price_${product}_${interval}_${cents}_${Math.floor(Date.now() / 30000)}` }
  );
  if (current?.active) await stripe.prices.update(current.id, { active: false });
  return created.id;
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const db = base44.asServiceRole.entities;

    if (body.action === 'savePlan') {
      const p = body.plan || {};
      if (!p.name?.trim()) return Response.json({ error: 'Plan name is required' }, { status: 400 });
      const existing = p.id ? await db.Plan.get(p.id) : null;
      const key = existing?.key || slug(p.key || p.name);
      if (!existing && (await db.Plan.count({ key })) > 0) return Response.json({ error: 'A plan with that name already exists' }, { status: 409 });
      const monthly = int(p.monthly_cents), annual = int(p.annual_cents);
      let product = existing?.stripe_product_id || '';
      let monthlyId = existing?.stripe_monthly_price_id || '', annualId = existing?.stripe_annual_price_id || '';
      if (monthly > 0 || annual > 0 || product) {
        if (!product) {
          product = (await stripe.products.create(
            { name: `Café con Worship · ${p.name.trim()}`, metadata: { plan_key: key } },
            { idempotencyKey: `ccw_prod_${key}` }
          )).id;
        } else {
          await stripe.products.update(product, { name: `Café con Worship · ${p.name.trim()}`, active: p.active !== false });
        }
        monthlyId = await syncPrice(stripe, product, monthlyId, monthly, 'month', key);
        annualId = await syncPrice(stripe, product, annualId, annual, 'year', key);
      }
      const data = {
        key, audience: p.audience === 'vendor' ? 'vendor' : 'member', name: p.name.trim(), name_es: (p.name_es || '').trim(),
        perks_en: (p.perks_en || []).filter(Boolean), perks_es: (p.perks_es || []).filter(Boolean),
        monthly_cents: monthly, annual_cents: annual, trial_days: int(p.trial_days), featured: !!p.featured, active: p.active !== false,
        waives_fees: !!p.waives_fees, directory_rank: int(p.directory_rank), sort_order: int(p.sort_order),
        stripe_product_id: product, stripe_monthly_price_id: monthlyId, stripe_annual_price_id: annualId,
      };
      const saved = existing ? await db.Plan.update(existing.id, data) : await db.Plan.create(data);
      return Response.json({ plan: saved });
    }

    if (body.action === 'deletePlan') {
      const plan = await db.Plan.get(body.id);
      if (!plan) return Response.json({ error: 'Not found' }, { status: 404 });
      if ((await db.Membership.count({ plan: plan.key })) > 0) {
        await db.Plan.update(plan.id, { active: false });
        return Response.json({ archived: true });
      }
      if (plan.stripe_product_id) await stripe.products.update(plan.stripe_product_id, { active: false }).catch((e) => console.error('archive product', e?.message));
      await db.Plan.delete(plan.id);
      return Response.json({ deleted: true });
    }

    if (body.action === 'savePromo') {
      const p = body.promo || {};
      const code = String(p.code || '').trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
      const pct = Number(p.percent_off) || 0, amt = int(p.amount_off_cents);
      if (!code || (!pct && !amt) || (pct && amt) || pct > 100) return Response.json({ error: 'Enter a code and either a percent or an amount off' }, { status: 400 });
      if ((await db.PromoCode.count({ code })) > 0) return Response.json({ error: 'That code already exists' }, { status: 409 });
      const duration = ['once', 'repeating', 'forever'].includes(p.duration) ? p.duration : 'once';
      const coupon = await stripe.coupons.create(
        { ...(pct ? { percent_off: pct } : { amount_off: amt, currency: 'usd' }), duration, ...(duration === 'repeating' ? { duration_in_months: Math.max(1, int(p.duration_months)) } : {}), name: code },
        { idempotencyKey: `ccw_coupon_${code}` }
      );
      const promo = await stripe.promotionCodes.create(
        { coupon: coupon.id, code, ...(int(p.max_redemptions) ? { max_redemptions: int(p.max_redemptions) } : {}), ...(p.expires_at ? { expires_at: Math.floor(new Date(p.expires_at).getTime() / 1000) } : {}) },
        { idempotencyKey: `ccw_promo_${code}` }
      );
      const saved = await db.PromoCode.create({ code, percent_off: pct, amount_off_cents: amt, duration, duration_months: int(p.duration_months), max_redemptions: int(p.max_redemptions), expires_at: p.expires_at || undefined, active: true, stripe_coupon_id: coupon.id, stripe_promo_id: promo.id });
      return Response.json({ promo: saved });
    }

    if (body.action === 'setPromoActive' || body.action === 'deletePromo') {
      const promo = await db.PromoCode.get(body.id);
      if (!promo) return Response.json({ error: 'Not found' }, { status: 404 });
      const active = body.action === 'setPromoActive' ? !!body.active : false;
      if (promo.stripe_promo_id) await stripe.promotionCodes.update(promo.stripe_promo_id, { active });
      if (body.action === 'deletePromo') await db.PromoCode.delete(promo.id); else await db.PromoCode.update(promo.id, { active });
      return Response.json({ ok: true });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('adminPricing', error);
    return Response.json({ error: error?.message || 'Pricing action failed' }, { status: 500 });
  }
}
