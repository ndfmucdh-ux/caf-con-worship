import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';
import PlanEditor from '@/components/admin/pricing/PlanEditor';
export default function PlanManager() {
  const { t, locale } = useLanguage();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [msg, setMsg] = useState('');
  const q = useQuery({ queryKey: ['admin-plans'], queryFn: async () => (await base44.entities.Plan.list('sort_order', 200)) });
  const plans = Array.isArray(q.data) ? q.data : q.data?.items || [];
  const refresh = () => { qc.invalidateQueries({ queryKey: ['admin-plans'] }); qc.invalidateQueries({ queryKey: ['plans'] }); setEditing(null); };
  const remove = async (p) => {
    if (!window.confirm(t('Remove this plan? If it has subscribers it will be hidden instead.'))) return;
    const { data } = await base44.functions.invoke('adminPricing', { action: 'deletePlan', id: p.id });
    setMsg(data.archived ? t('This plan has subscribers, so it was hidden from sale instead.') : t('Plan removed.'));
    refresh();
  };
  return <section className="rounded-2xl border border-border bg-card p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-heading text-2xl">{t('Subscription plans')}</h2><p className="mt-2 text-sm text-muted-foreground">{t('Add tiers, change prices and benefits. Stripe prices update automatically when you save.')}</p></div><button onClick={() => setEditing({})} className="pill-button"><Plus className="h-4 w-4" />{t('Add plan')}</button></div>
    {msg && <p role="status" className="mt-4 text-sm text-accent">{msg}</p>}
    {editing && !editing.id && <div className="mt-5"><PlanEditor onDone={refresh} /></div>}
    <ul className="mt-6 divide-y divide-border">{plans.map((p) => <li key={p.id} className="py-4">
      {editing?.id === p.id ? <PlanEditor plan={p} onDone={refresh} /> : <div className="flex flex-wrap items-center justify-between gap-3">
        <div><p className="font-medium">{p.name} <span className="ml-2 text-xs text-muted-foreground">{p.audience === 'vendor' ? t('Vendors & services') : t('Members')}{p.active === false ? ' · ' + t('Hidden') : ''}</span></p><p className="mt-1 text-xs text-muted-foreground">{p.monthly_cents ? money(p.monthly_cents, locale) + ' / ' + t('month') : t('Free')}{p.annual_cents > 0 ? ' · ' + money(p.annual_cents, locale) + ' / ' + t('year') : ''}{p.trial_days > 0 ? ' · ' + t('{days}-day free trial', { days: p.trial_days }) : ''}{(p.monthly_cents > 0 && !p.stripe_monthly_price_id) ? ' · ' + t('Not synced with Stripe yet. Open and save to sync.') : ''}</p></div>
        <div className="flex gap-4 text-sm"><button onClick={() => setEditing(p)} className="min-h-11 underline">{t('Edit')}</button><button onClick={() => remove(p)} className="min-h-11 text-destructive underline">{t('Remove')}</button></div>
      </div>}
    </li>)}</ul>
  </section>;
}