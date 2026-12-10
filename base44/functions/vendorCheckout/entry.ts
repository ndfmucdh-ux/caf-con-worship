import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { getSettings, baseUrl } from '../../shared/settings.ts';

// One-time vendor participation payment. The fee is set per gathering by its host; the platform commission comes from admin settings.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { gatheringId, businessName, origin, locale } = await req.json();
    const db = base44.asServiceRole.entities;
    const settings = await getSettings(db);
    if (!settings.vendor_payments_enabled) return Response.json({ error: 'Vendor payments are not enabled' }, { status: 400 });
    const g = await db.Gathering.get(gatheringId);
    if (!g || g.status !== 'published' || !(g.vendor_fee_cents > 0) || new Date(g.starts_at) <= new Date()) return Response.json({ error: 'Vendor spots are not available' }, { status: 400 });
    if (!businessName?.trim()) return Response.json({ error: 'Business name required' }, { status: 400 });
    if ((await db.VendorBooking.count({ gathering_id: g.id, vendor_user_id: user.id, status: 'paid' })) > 0) return Response.json({ error: 'You already have a spot' }, { status: 409 });
    if (g.vendor_spots > 0 && (await db.VendorBooking.count({ gathering_id: g.id, status: 'paid' })) >= g.vendor_spots) return Response.json({ error: 'Vendor spots are full' }, { status: 409 });
    const amount = g.vendor_fee_cents;
    const commission = Math.round(amount * (Number(settings.vendor_commission_pct) || 0) / 100);
    const vb = await db.VendorBooking.create({ gathering_id: g.id, host_id: g.created_by_id, vendor_user_id: user.id, vendor_email: user.email, business_name: businessName.trim().slice(0, 120), amount_cents: amount, commission_cents: commission, host_net_cents: amount - commission, status: 'pending' });
    const { items: acct } = await db.ConnectAccount.filter({ user_id: g.created_by_id, charges_enabled: true }, { limit: 1 });
    if (!acct[0]) { await db.VendorBooking.delete(vb.id); return Response.json({ error: 'This host has not set up payouts yet' }, { status: 400 }); }
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const base = baseUrl(origin);
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      customer_email: user.email,
      locale: locale === 'es' ? 'es' : 'en',
      line_items: [{ quantity: 1, price_data: { currency: 'usd', unit_amount: amount, product_data: { name: `${locale === 'es' ? 'Espacio de vendedor' : 'Vendor spot'}: ${g.title}` } } }],
      success_url: `${base}/gatherings/${g.id}?vendor=paid`,
      cancel_url: `${base}/gatherings/${g.id}`,
      metadata: { base44_app_id: secrets.get('BASE44_APP_ID'), vendor_booking_id: vb.id },
      ...(acct[0] ? { payment_intent_data: { transfer_data: { destination: acct[0].stripe_account_id }, ...(commission > 0 ? { application_fee_amount: commission } : {}) } } : {}),
    });
    await db.VendorBooking.update(vb.id, { stripe_session_id: session.id });
    return Response.json({ url: session.url });
  } catch (error) {
    console.error('vendorCheckout', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}