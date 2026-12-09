import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
const dollars = (c) => (c ? String(c / 100) : '0');
const cents = (d) => Math.max(0, Math.round(Number(d || 0) * 100));
export default function PlanEditor({ plan, onDone }) {
  const { t } = useLanguage();
  const [f, setF] = useState({ audience: plan?.audience || 'member', name: plan?.name || '', name_es: plan?.name_es || '', perks_en: (plan?.perks_en || []).join('\n'), perks_es: (plan?.perks_es || []).join('\n'), monthly: dollars(plan?.monthly_cents), annual: dollars(plan?.annual_cents), trial_days: String(plan?.trial_days || 0), directory_rank: String(plan?.directory_rank || 0), sort_order: String(plan?.sort_order || 0), featured: !!plan?.featured, waives_fees: !!plan?.waives_fees, active: plan ? plan.active !== false : true });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const lines = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);
  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      await base44.functions.invoke('adminPricing', { action: 'savePlan', plan: { id: plan?.id, audience: f.audience, name: f.name, name_es: f.name_es, perks_en: lines(f.perks_en), perks_es: lines(f.perks_es), monthly_cents: cents(f.monthly), annual_cents: cents(f.annual), trial_days: f.trial_days, directory_rank: f.directory_rank, sort_order: f.sort_order, featured: f.featured, waives_fees: f.waives_fees, active: f.active } });
      onDone();
    } catch (err) { setError(err?.response?.data?.error || t('Something went wrong. Please try again.')); } finally { setBusy(false); }
  };
  return <form onSubmit={submit} className="space-y-5 rounded-xl border border-border bg-background p-5">
    <div className="grid gap-4 sm:grid-cols-3"><label className="form-label">{t('Audience')}<select disabled={!!plan} className="form-select" value={f.audience} onChange={set('audience')}><option value="member">{t('Members')}</option><option value="vendor">{t('Vendors & services')}</option></select></label><label className="form-label">{t('Name (English)')}<Input required value={f.name} onChange={set('name')} /></label><label className="form-label">{t('Name (Spanish)')}<Input value={f.name_es} onChange={set('name_es')} /></label></div>
    <div className="grid gap-4 sm:grid-cols-4"><label className="form-label">{t('Monthly price (USD)')}<Input type="number" min="0" step="0.01" value={f.monthly} onChange={set('monthly')} /></label><label className="form-label">{t('Annual price (USD, 0 = none)')}<Input type="number" min="0" step="0.01" value={f.annual} onChange={set('annual')} /></label><label className="form-label">{t('Free trial days')}<Input type="number" min="0" value={f.trial_days} onChange={set('trial_days')} /></label><label className="form-label">{t('Directory rank')}<Input type="number" min="0" value={f.directory_rank} onChange={set('directory_rank')} /></label></div>
    <div className="grid gap-4 sm:grid-cols-2"><label className="form-label">{t('Benefits, English (one per line)')}<Textarea rows={5} value={f.perks_en} onChange={set('perks_en')} /></label><label className="form-label">{t('Benefits, Spanish (one per line)')}<Textarea rows={5} value={f.perks_es} onChange={set('perks_es')} /></label></div>
    <div className="flex flex-wrap items-center gap-6 text-sm">{[['featured', 'Highlight this plan'], ['waives_fees', 'Waives buyer service fees'], ['active', 'Available for sale']].map(([k, l]) => <label key={k} className="flex items-center gap-2"><Switch checked={f[k]} onCheckedChange={(v) => setF({ ...f, [k]: v })} />{t(l)}</label>)}<label className="flex items-center gap-2">{t('Order')}<Input className="w-20" type="number" value={f.sort_order} onChange={set('sort_order')} /></label></div>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    <div className="flex gap-3"><button disabled={busy} className="pill-button">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('Save and sync with Stripe')}</button><button type="button" onClick={onDone} className="min-h-12 px-4 text-sm underline">{t('Cancel')}</button></div>
  </form>;
}