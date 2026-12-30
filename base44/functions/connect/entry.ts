import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import Stripe from 'npm:stripe@17.5.0';
import { secrets } from 'base44:runtime';
import { baseUrl } from '../../shared/settings.ts';

// Hardened Stripe Connect Express Onboarding, Status Sync & Admin Payout Pause/Resume
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
    const { action, origin, targetUserId, pauseReason = '' } = body;

    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));
    const db = base44.asServiceRole.entities;

    // Admin action: pause or resume payouts for a specific host
    if (action === 'togglePause') {
      if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });
      if (!targetUserId) return Response.json({ error: 'targetUserId required' }, { status: 400 });
      const { items } = await db.ConnectAccount.filter({ user_id: String(targetUserId) }, { limit: 1 });
      const target = items?.[0];
      if (!target) return Response.json({ error: 'Host Connect account not found' }, { status: 404 });
      const nextPaused = !target.payouts_paused;
      const updated = await db.ConnectAccount.update(target.id, {
        payouts_paused: nextPaused,
        pause_reason: nextPaused ? String(pauseReason || 'Paused by Admin').slice(0, 480) : '',
      });
      await db.BillingEvent.create({
        type: 'payout_paused',
        user_id: target.user_id,
        amount_cents: 0,
        note: nextPaused ? `Payouts paused by ${user.email}: ${pauseReason}` : `Payouts resumed by ${user.email}`,
        stripe_ref: `${target.stripe_account_id}_${Date.now()}`,
      }).catch(() => {});
      return Response.json({ ok: true, payouts_paused: updated.payouts_paused });
    }

    let acct = (await db.ConnectAccount.filter({ user_id: user.id }, { limit: 1 })).items?.[0];

    const refresh = async () => {
      const a = await stripe.accounts.retrieve(acct.stripe_account_id);
      const due = Array.isArray(a.requirements?.currently_due) ? a.requirements.currently_due : [];
      acct = await db.ConnectAccount.update(acct.id, {
        charges_enabled: !!a.charges_enabled,
        payouts_enabled: !!a.payouts_enabled,
        details_submitted: !!a.details_submitted,
        requirements_due: due,
        last_synced_at: new Date().toISOString(),
      });
    };

    const view = () => ({
      connected: !!acct,
      charges_enabled: !!acct?.charges_enabled,
      payouts_enabled: !!acct?.payouts_enabled,
      details_submitted: !!acct?.details_submitted,
      payouts_paused: !!acct?.payouts_paused,
    });

    if (action === 'status') {
      if (acct) await refresh();
      return Response.json(view());
    }

    if (action === 'onboard') {
      if (!acct) {
        const a = await stripe.accounts.create(
          {
            type: 'express',
            email: user.email,
            capabilities: { card_payments: { requested: true }, transfers: { requested: true } },
            metadata: { user_id: user.id, base44_app_id: secrets.get('BASE44_APP_ID') },
          },
          { idempotencyKey: `ccw_connect_acct_${user.id}` }
        );
        acct = await db.ConnectAccount.create({
          user_id: user.id,
          stripe_account_id: a.id,
          payouts_paused: false,
          last_synced_at: new Date().toISOString(),
        });
      }
      const base = baseUrl(origin);
      const link = await stripe.accountLinks.create({
        account: acct.stripe_account_id,
        type: 'account_onboarding',
        refresh_url: `${base}/hosting?connect=retry`,
        return_url: `${base}/hosting?connect=done`,
      });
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
    return Response.json({ error: error?.message || 'Connect error' }, { status: 500 });
  }
}
