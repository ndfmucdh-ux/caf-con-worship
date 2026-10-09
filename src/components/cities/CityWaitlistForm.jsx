import { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
export default function CityWaitlistForm({ city }) {
  const { t, lang } = useLanguage();
  const [form, setForm] = useState({ email: '', phone: '', wantsToHost: false });
  const [state, setState] = useState('idle');
  const submit = async (e) => {
    e.preventDefault();
    setState('saving');
    try { await base44.entities.CityWaitlist.create({ ...form, cityId: city.id, locale: lang }); setState('done'); } catch { setState('error'); }
  };
  if (state === 'done') return <p role="status" className="rounded-xl border border-border bg-card p-6 text-sm">{t('You’re on the list. We’ll let you know the moment this city opens.')}</p>;
  return <form onSubmit={submit} className="space-y-4 rounded-2xl border border-border bg-card p-6">
    <label className="form-label">{t('Email')}<input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
    <label className="form-label">{t('Phone (optional)')}<input type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></label>
    <label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5" checked={form.wantsToHost} onChange={(e) => setForm({ ...form, wantsToHost: e.target.checked })} />{t('I’d like to host a gathering here')}</label>
    {state === 'error' && <p role="alert" className="text-sm text-destructive">{t('Something went wrong. Please try again.')}</p>}
    <button className="pill-button w-full" disabled={state === 'saving'}>{state === 'saving' ? t('Saving…') : t('Join the waitlist')}</button>
  </form>;
}