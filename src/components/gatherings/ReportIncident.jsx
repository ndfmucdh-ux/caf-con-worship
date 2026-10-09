import { useState } from 'react';
import { Flag } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
const kinds = [['safety', 'Safety concern'], ['harassment', 'Harassment'], ['venue', 'Venue issue'], ['payment', 'Payment issue'], ['other', 'Something else']];
export default function ReportIncident({ event }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState('safety');
  const [details, setDetails] = useState('');
  const [state, setState] = useState('idle');
  if (!user || event.is_sample) return null;
  const submit = async (e) => {
    e.preventDefault(); setState('saving');
    try { await base44.entities.Incident.create({ gathering_id: event.id, gathering_title: event.title, category, details: details.trim() }); setState('done'); }
    catch { setState('error'); }
  };
  if (state === 'done') return <p role="status" className="mt-10 rounded-2xl bg-muted p-5 text-sm">{t('Thank you. Our team will review your report privately.')}</p>;
  if (!open) return <button onClick={() => setOpen(true)} className="mt-10 inline-flex min-h-11 items-center gap-2 text-xs text-muted-foreground underline"><Flag className="h-4 w-4" />{t('Report a concern')}</button>;
  return <form onSubmit={submit} className="mt-10 space-y-4 rounded-2xl border border-border bg-card p-5">
    <h3 className="font-heading text-xl">{t('Report a concern')}</h3>
    <select className="form-select w-full" value={category} onChange={(e) => setCategory(e.target.value)}>{kinds.map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}</select>
    <textarea required minLength={10} maxLength={3000} rows={4} value={details} onChange={(e) => setDetails(e.target.value)} placeholder={t('Tell us what happened')} className="w-full rounded-lg border border-input bg-background px-3 py-3 text-base" />
    {state === 'error' && <p role="alert" className="text-sm text-destructive">{t('We couldn’t send your report. Please try again.')}</p>}
    <div className="flex gap-3"><button disabled={state === 'saving'} className="pill-button">{t('Send report')}</button><button type="button" onClick={() => setOpen(false)} className="min-h-11 text-sm underline">{t('Cancel')}</button></div>
  </form>;
}