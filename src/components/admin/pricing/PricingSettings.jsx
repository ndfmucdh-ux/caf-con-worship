import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
const DEFAULTS = { commission_pct: 15, consumer_fee_enabled: true, processing_to_host: true, members_waive_service_fee: true, grace_days: 7, vendor_payments_enabled: false, vendor_commission_pct: 0 };
const numbers = [['commission_pct', 'Commission on paid tickets (%)'], ['grace_days', 'Grace period for failed payments (days)'], ['vendor_commission_pct', 'Commission on vendor spot payments (%)']];
const toggles = [['consumer_fee_enabled', 'Add a service fee for ticket buyers'], ['processing_to_host', 'Deduct card processing from the organizer'], ['members_waive_service_fee', 'Plans marked “waives fees” skip the buyer service fee'], ['vendor_payments_enabled', 'Enable one-time vendor spot payments']];
export default function PricingSettings() {
  const { t } = useLanguage();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['platform-settings'], queryFn: async () => (await base44.entities.PlatformSettings.filter({ key: 'main' }, { limit: 1 })).items[0] || null });
  const [form, setForm] = useState(DEFAULTS);
  const [state, setState] = useState('');
  useEffect(() => { if (q.data) setForm({ ...DEFAULTS, ...q.data }); }, [q.data]);
  const save = async () => {
    setState('saving');
    const data = { key: 'main', ...Object.fromEntries(Object.keys(DEFAULTS).map((k) => [k, typeof DEFAULTS[k] === 'number' ? Math.max(0, Number(form[k]) || 0) : !!form[k]])) };
    if (q.data) await base44.entities.PlatformSettings.update(q.data.id, data); else await base44.entities.PlatformSettings.create(data);
    await qc.invalidateQueries({ queryKey: ['platform-settings'] }); qc.invalidateQueries({ queryKey: ['vendor-settings'] });
    setState('saved');
  };
  return <section className="rounded-2xl border border-border bg-card p-6">
    <h2 className="font-heading text-2xl">{t('Fees & commissions')}</h2>
    <p className="mt-2 text-sm text-muted-foreground">{t('Changes apply to the next checkout automatically. No code changes needed.')}</p>
    <div className="mt-6 grid gap-5 sm:grid-cols-3">{numbers.map(([k, label]) => <label key={k} className="form-label">{t(label)}<Input type="number" min="0" max="100" step="0.1" value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></label>)}</div>
    <div className="mt-6 space-y-3">{toggles.map(([k, label]) => <label key={k} className="flex items-center justify-between gap-4 text-sm">{t(label)}<Switch checked={!!form[k]} onCheckedChange={(v) => setForm({ ...form, [k]: v })} /></label>)}</div>
    <button onClick={save} disabled={state === 'saving'} className="pill-button mt-7">{state === 'saving' && <Loader2 className="h-4 w-4 animate-spin" />}{t('Save settings')}</button>
    {state === 'saved' && <span role="status" className="ml-4 text-sm text-accent">{t('Saved')}</span>}
  </section>;
}