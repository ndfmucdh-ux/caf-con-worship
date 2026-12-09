import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';
import { Input } from '@/components/ui/input';
import { useVendorSettings } from '@/components/gatherings/VendorFeeFields';
export default function VendorSpotPanel({ event }) {
  const { t, lang, locale } = useLanguage();
  const { user } = useAuth();
  const { data } = useVendorSettings();
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!data?.vendor_payments_enabled || !(event.vendor_fee_cents > 0) || event.status !== 'published' || new Date(event.starts_at) <= new Date()) return null;
  const pay = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    const framed = window.self !== window.top;
    const tab = framed ? window.open('', '_blank') : null;
    if (tab) tab.opener = null;
    try {
      const { data: res } = await base44.functions.invoke('vendorCheckout', { gatheringId: event.id, businessName: name, origin: window.location.origin, locale: lang });
      if (tab) tab.location.replace(res.url); else window.location.assign(res.url);
    } catch (err) { tab?.close(); setError(err?.response?.data?.error || t('Something went wrong. Please try again.')); } finally { setBusy(false); }
  };
  return <section className="mt-10 rounded-2xl border border-border bg-card p-6">
    <h2 className="font-heading text-2xl">{t('Vendor spot')}</h2>
    <p className="mt-2 text-sm text-muted-foreground">{t('Offer your products or services at this gathering for a one-time fee of {price}.', { price: money(event.vendor_fee_cents, locale) })}</p>
    {user ? <form onSubmit={pay} className="mt-5 flex flex-wrap items-end gap-3"><label className="form-label flex-1">{t('Business name')}<Input required maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></label><button disabled={busy} className="pill-button">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('Reserve vendor spot')}</button></form>
      : <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className="pill-button mt-5">{t('Log in to join')}</button>}
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
  </section>;
}