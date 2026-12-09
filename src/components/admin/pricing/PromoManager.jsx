import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';
import { Input } from '@/components/ui/input';
const EMPTY = { code: '', type: 'percent', value: '', duration: 'once', duration_months: '3', max_redemptions: '', expires_at: '' };
export default function PromoManager() {
  const { t, locale } = useLanguage();
  const qc = useQueryClient();
  const [f, setF] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const q = useQuery({ queryKey: ['admin-promos'], queryFn: async () => (await base44.entities.PromoCode.filter({}, { sort: '-created_date', limit: 100 })).items });
  const refresh = () => qc.invalidateQueries({ queryKey: ['admin-promos'] });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const create = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try {
      const pct = f.type === 'percent';
      await base44.functions.invoke('adminPricing', { action: 'savePromo', promo: { code: f.code, percent_off: pct ? Number(f.value) : 0, amount_off_cents: pct ? 0 : Math.round(Number(f.value) * 100), duration: f.duration, duration_months: f.duration_months, max_redemptions: f.max_redemptions, expires_at: f.expires_at ? new Date(f.expires_at).toISOString() : '' } });
      setF(EMPTY); refresh();
    } catch (err) { setError(err?.response?.data?.error || t('Something went wrong. Please try again.')); } finally { setBusy(false); }
  };
  const act = async (body) => { await base44.functions.invoke('adminPricing', body); refresh(); };
  return <section className="rounded-2xl border border-border bg-card p-6">
    <h2 className="font-heading text-2xl">{t('Promo codes & discounts')}</h2>
    <form onSubmit={create} className="mt-5 grid gap-4 sm:grid-cols-4">
      <label className="form-label">{t('Code')}<Input required maxLength={40} value={f.code} onChange={set('code')} /></label>
      <label className="form-label">{t('Type')}<select className="form-select" value={f.type} onChange={set('type')}><option value="percent">{t('Percent off')}</option><option value="amount">{t('Amount off (USD)')}</option></select></label>
      <label className="form-label">{t('Value')}<Input required type="number" min="1" step="0.01" value={f.value} onChange={set('value')} /></label>
      <label className="form-label">{t('Applies')}<select className="form-select" value={f.duration} onChange={set('duration')}><option value="once">{t('First payment only')}</option><option value="repeating">{t('For several months')}</option><option value="forever">{t('Forever')}</option></select></label>
      {f.duration === 'repeating' && <label className="form-label">{t('Months')}<Input type="number" min="1" value={f.duration_months} onChange={set('duration_months')} /></label>}
      <label className="form-label">{t('Max uses (0 = unlimited)')}<Input type="number" min="0" value={f.max_redemptions} onChange={set('max_redemptions')} /></label>
      <label className="form-label">{t('Expires (optional)')}<Input type="date" value={f.expires_at} onChange={set('expires_at')} /></label>
      <div className="flex items-end"><button disabled={busy} className="pill-button w-full">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('Create code')}</button></div>
    </form>
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
    <ul className="mt-6 divide-y divide-border">{(q.data || []).map((p) => <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"><span><strong>{p.code}</strong> · {p.percent_off ? `${p.percent_off}%` : money(p.amount_off_cents, locale)} · {p.duration}{p.max_redemptions ? ` · ${t('max')} ${p.max_redemptions}` : ''}</span><span className="flex gap-4"><button className="min-h-11 underline" onClick={() => act({ action: 'setPromoActive', id: p.id, active: !p.active })}>{p.active ? t('Pause') : t('Activate')}</button><button className="min-h-11 text-destructive underline" onClick={() => act({ action: 'deletePromo', id: p.id })}>{t('Remove')}</button></span></li>)}</ul>
  </section>;
}