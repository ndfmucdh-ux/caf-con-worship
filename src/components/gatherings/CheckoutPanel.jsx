import { useState } from 'react';
import { Loader2, Lock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
export default function CheckoutPanel({ event }) {
  const { user } = useAuth();
  const { t, lang, locale } = useLanguage();
  const [form, setForm] = useState({ name: user?.full_name || '', email: user?.email || '', phone: '', qty: 1, waiverName: '' });
  const waiver = (lang === 'es' ? event.waiver_es || event.waiver_en : event.waiver_en || event.waiver_es) || '';
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const price = new Intl.NumberFormat(locale, { style: 'currency', currency: 'USD' }).format(event.price_cents / 100);
  const closed = event.status !== 'published' || new Date(event.starts_at) <= new Date();
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const pay = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    const isFramed = window.self !== window.top;
    const tab = isFramed ? window.open('', '_blank') : null;
    if (tab) tab.opener = null;
    try {
      const source = new URLSearchParams(window.location.search).get('utm_source') === 'host' ? 'host_link' : 'platform';
      const { data } = await base44.functions.invoke('createCheckoutSession', { gatheringId: event.id, ...form, source, locale: lang, origin: window.location.origin });
      if (!data?.url) throw new Error();
      tab ? tab.location.replace(data.url) : window.location.assign(data.url);
    } catch (err) { tab?.close(); setError(err?.response?.data?.error === 'Sold out' ? t('This gathering is full.') : t('Couldn’t start checkout. Please try again.')); }
    setBusy(false);
  };
  return <form onSubmit={pay} className="sticky bottom-0 space-y-4 rounded-2xl border border-border bg-card p-6 lg:top-28">
    <p className="font-heading text-3xl">{price} <span className="text-sm text-muted-foreground">{t('per person')}</span></p>
    {closed ? <p className="text-sm text-muted-foreground">{t('Booking is closed for this gathering.')}</p> : <>
      <label className="form-label">{t('Full name')}<input required value={form.name} onChange={set('name')} /></label>
      <label className="form-label">{t('Email')}<input required type="email" value={form.email} onChange={set('email')} /></label>
      <label className="form-label">{t('Phone (optional)')}<input type="tel" value={form.phone} onChange={set('phone')} /></label>
      <label className="form-label">{t('Tickets')}<input type="number" min="1" max="10" value={form.qty} onChange={set('qty')} /></label>
      {waiver && <div className="space-y-3 rounded-xl border border-border bg-background p-4"><p className="eyebrow text-primary">{t('Waiver')}</p><div className="max-h-40 overflow-y-auto whitespace-pre-wrap text-xs leading-6 text-muted-foreground">{waiver}</div><label className="form-label">{t('Type your full name to sign')}<input required value={form.waiverName} onChange={set('waiverName')} /></label><label className="flex min-h-11 items-center gap-3 text-sm"><input type="checkbox" required className="h-5 w-5" />{t('I have read and agree to this waiver')}</label></div>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <button disabled={busy} className="pill-button w-full">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Lock className="h-4 w-4" />}{t('Reserve & pay')}</button>
      <p className="text-xs text-muted-foreground">{t('No account needed. A service fee is shown at checkout.')}</p>
    </>}
  </form>;
}