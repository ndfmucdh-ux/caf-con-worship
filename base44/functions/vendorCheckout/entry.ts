import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { getSettings, baseUrl } from '../../shared/settings.ts';

// Hardened Vendor Spot Checkout with idempotencyKey + processing fee protection
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
    const { gatheringId, businessName, origin, locale } = body;

    const db = base44.asServiceRole.entities;
    const settings = await getSettings(db);
    if (!settings.vendor_payments_enabled) return Response.json({ error: 'Vendor payments are not enabled' }, { status: 400 });

    const g = await db.Gathering.get(String(gatheringId || ''));
    if (!g || !['published', 'upcoming'].includes(g.status || '') || !(g.vendor_fee_cents > 0) || new Date(g.starts_at) <= new Date()) {
      return Response.json({ error: 'Vendor spots are not available' }, { status: 400 });
    }
    const cleanBiz = String(businessName || '').trim().slice(0, 120);
    if (!cleanBiz) return Response.json({ error: 'Business name required' }, { status: 400 });
    if ((await db.VendorBooking.count({ gathering_id: g.id, vendor_user_id: user.id, status: 'paid' })) > 0) {
      return Response.json({ error: 'You already have a spot' }, { status: 409 });
    }
    if (g.vendor_spots > 0 && (await db.VendorBooking.count({ gathering_id: g.id, status: 'paid' })) >= g.vendor_spots) {
      return Response.json({ error: 'Vendor spots are full' }, { status: 409 });
    }

    const { items: acct } = await db.ConnectAccount.filter({ user_id: g.created_by_id, charges_enabled: true }, { limit: 1 });
    if (!acct?.[0] || acct[0].payouts_paused) {
      return Response.json({ error: 'This host has not set up active payouts yet' }, { status: 400 });
    }

    const amount = g.vendor_fee_cents;
    const commission = Math.round(amount * (Number(settings.vendor_commission_pct) || 0) / 100);
    const processingRecovery = settings.processing_to_host ? Math.round(amount * 0.029 + 30) : 0;
    const appFee = Math.min(amount - 1, commission + processingRecovery);
    const hostNet = Math.max(0, amount - appFee);

    const vb = await db.VendorBooking.create({
      gathering_id: g.id,
      host_id: g.created_by_id,
      vendor_user_id: user.id,
      vendor_email: user.email,
      business_name: cleanBiz,
      amount_cents: amount,
      commission_cents: commission,
      host_net_cents: hostNet,
      status: 'pending',
    });

    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const base = baseUrl(origin);
    const lang = locale === 'es' ? 'es' : 'en';

    const session = await stripe.checkout.sessions.create(
      {
        mode: 'payment',
        customer_email: user.email,
        locale: lang,
        expires_at: Math.floor(Date.now() / 1000) + 1800,
        line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: amount, product_data: { name: `${lang === 'es' ? 'Espacio de vendedor' : 'Vendor spot'}: ${g.title}` } } }],
        success_url: `${base}/gatherings/${g.id}?vendor=paid`,
        cancel_url: `${base}/gatherings/${g.id}`,
        metadata: { base44_app_id: secrets.get('BASE44_APP_ID'), vendor_booking_id: vb.id, gathering_id: g.id },
        payment_intent_data: {
          transfer_group: `gathering_${g.id}`,
          transfer_data: { destination: acct[0].stripe_account_id },
          ...(appFee > 0 ? { application_fee_amount: appFee } : {}),
        },
      },
      { idempotencyKey: `ccw_vendor_${vb.id}` }
    );

    await db.VendorBooking.update(vb.id, { stripe_session_id: session.id });
    return Response.json({ url: session.url });
  } catch (error) {
    console.error('vendorCheckout', error);
    return Response.json({ error: error?.message || 'Vendor checkout failed' }, { status: 500 });
  }
}
