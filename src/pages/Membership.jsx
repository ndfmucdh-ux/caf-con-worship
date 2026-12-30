import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import PlanCard from '@/components/membership/PlanCard';
import { Input } from '@/components/ui/input';
const pill = (on) => `min-h-11 rounded-full px-5 text-xs uppercase tracking-[0.15em] ${on ? 'bg-foreground text-background' : 'border border-border text-muted-foreground hover:bg-muted'}`;
export default function Membership() {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [audience, setAudience] = useState('member');
  const [interval, setInterval] = useState('month');
  const [promo, setPromo] = useState('');
  const [openingPortal, setOpeningPortal] = useState(false);
  const openBillingPortal = async () => {
    setOpeningPortal(true);
    try {
      const res = await base44.functions.invoke('billingPortal', { origin: window.location.origin });
      const url = res?.data?.url || res?.url;
      if (url) window.location.href = url;
    } finally {
      setOpeningPortal(false);
    }
  };
  const joined = new URLSearchParams(window.location.search).get('joined');
  const plansQ = useQuery({ queryKey: ['plans'], staleTime: 60_000, queryFn: async () => (await base44.entities.Plan.filter({ active: true }, { sort: 'sort_order', limit: 100 })).items });
  const q = useQuery({ queryKey: ['my-membership', user?.id], enabled: !!user, refetchInterval: (query) => (joined && !query.state.data?.length ? 3000 : false),
    queryFn: async () => (await base44.entities.Membership.filter({ user_id: user.id, status: { $in: ['active', 'past_due'] } }, { limit: 10 })).items });
  const plans = (plansQ.data || []).filter((p) => (p.audience || 'member') === audience);
  const current = (q.data || []).find((m) => (m.audience || 'member') === audience) || null;
  const hasAnnual = plans.some((p) => p.annual_cents > 0);
  const hasPaid = plans.some((p) => p.monthly_cents > 0 || p.annual_cents > 0);
  return <div className="page-shell py-12 sm:py-16">
    <div className="mx-auto max-w-2xl text-center"><p className="eyebrow text-primary">{t('Membership')}</p><h1 className="mt-3 font-heading text-4xl sm:text-5xl">{t('Gather with us')}</h1><p className="mt-4 text-sm text-muted-foreground">{t('Choose how you want to belong.')}</p>
      {joined && <p role="status" className="mt-6 rounded-xl bg-accent/10 p-4 text-sm text-accent">{q.data?.length ? t('Welcome in. Your membership is active.') : t('Confirming your membership…')}</p>}
      {current?.status === 'past_due' && <div role="alert" className="mt-6 rounded-xl bg-destructive/10 p-4 text-sm text-destructive space-y-3"><p>{t('Your last payment failed. Your benefits stay active until {date}. Update your payment method to keep your plan.', { date: current.grace_until ? new Date(current.grace_until).toLocaleDateString() : '' })}</p><button onClick={openBillingPortal} disabled={openingPortal} className="min-h-10 rounded-full bg-destructive px-5 text-xs uppercase tracking-[0.15em] text-white disabled:opacity-50">{openingPortal ? t('Opening…') : t('Update payment method')}</button></div>}
      {current && current.status !== 'past_due' && <div className="mt-4"><button onClick={openBillingPortal} disabled={openingPortal} className="min-h-10 rounded-full border border-border px-5 text-xs uppercase tracking-[0.15em] text-foreground hover:bg-muted disabled:opacity-50">{openingPortal ? t('Opening…') : t('Manage billing & invoices')}</button></div>}
      <div role="group" className="mt-8 flex flex-wrap justify-center gap-2">{[['member', 'Members'], ['vendor', 'Vendors & services']].map(([k, l]) => <button key={k} aria-pressed={audience === k} onClick={() => setAudience(k)} className={pill(audience === k)}>{t(l)}</button>)}</div>
      {hasAnnual && <div role="group" className="mt-3 flex justify-center gap-2">{[['month', 'Monthly'], ['year', 'Annual']].map(([k, l]) => <button key={k} aria-pressed={interval === k} onClick={() => setInterval(k)} className={pill(interval === k)}>{t(l)}</button>)}</div>}
      {user && hasPaid && !current && <label className="mx-auto mt-5 flex max-w-xs flex-col gap-2 text-left text-xs">{t('Promo code (optional)')}<Input value={promo} onChange={(e) => setPromo(e.target.value)} maxLength={40} autoCapitalize="characters" /></label>}
    </div>
    <div className="mt-12 grid gap-5 md:grid-cols-3">{plans.map((p) => <PlanCard key={p.id} plan={p} interval={interval} promo={promo} user={user} current={current} onChanged={() => q.refetch()} />)}</div>
    <p className="mx-auto mt-10 max-w-2xl text-center text-xs leading-6 text-muted-foreground">{t('Plans renew automatically. Cancel anytime before the next renewal and keep your benefits until the paid period ends. Payments are generally non-refundable, subject to legal exceptions. If a payment fails you have a grace period to fix it, with no late fees, before switching to the free plan.')}</p>
  </div>;
}