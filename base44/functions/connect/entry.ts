import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { baseUrl } from '../../shared/settings.ts';

// Stripe Connect (Express) onboarding so ticket sales split automatically between the platform and the organizer.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    const { action, origin } = await req.json();
    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const db = base44.asServiceRole.entities;
    let acct = (await db.ConnectAccount.filter({ user_id: user.id }, { limit: 1 })).items[0];

    const refresh = async () => {
      const a = await stripe.accounts.retrieve(acct.stripe_account_id);
      acct = await db.ConnectAccount.update(acct.id, { charges_enabled: !!a.charges_enabled, payouts_enabled: !!a.payouts_enabled, details_submitted: !!a.details_submitted });
    };
    const view = () => ({ connected: !!acct, charges_enabled: !!acct?.charges_enabled, payouts_enabled: !!acct?.payouts_enabled, details_submitted: !!acct?.details_submitted });

    if (action === 'status') { if (acct) await refresh(); return Response.json(view()); }

    if (action === 'onboard') {
      if (!acct) {
        const a = await stripe.accounts.create({ type: 'express', email: user.email, capabilities: { card_payments: { requested: true }, transfers: { requested: true } }, metadata: { user_id: user.id, base44_app_id: secrets.get('BASE44_APP_ID') } });
        acct = await db.ConnectAccount.create({ user_id: user.id, stripe_account_id: a.id });
      }
      const base = baseUrl(origin);
      const link = await stripe.accountLinks.create({ account: acct.stripe_account_id, type: 'account_onboarding', refresh_url: `${base}/hosting?connect=retry`, return_url: `${base}/hosting?connect=done` });
      return Response.json({ url: link.url });
    }

    if (action === 'dashboard') {
      if (!acct) return Response.json({ error: 'Not connected' }, { status: 404 });
      const link = await stripe.accounts.createLoginLink(acct.stripe_account_id);
      return Response.json({ url: link.url });
    }
    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    console.error('connect', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}