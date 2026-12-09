import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
export default function ConnectPanel() {
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const q = useQuery({ queryKey: ['connect-status'], queryFn: async () => (await base44.functions.invoke('connect', { action: 'status' })).data });
  const go = async (action) => {
    setError(''); setBusy(true);
    const tab = window.self !== window.top ? window.open('', '_blank') : null;
    if (tab) tab.opener = null;
    try {
      const { data } = await base44.functions.invoke('connect', { action, origin: window.location.origin });
      if (tab) tab.location.replace(data.url); else window.location.assign(data.url);
    } catch (e) { tab?.close(); setError(e?.response?.data?.error || t('Something went wrong. Please try again.')); } finally { setBusy(false); }
  };
  const s = q.data;
  const ready = s?.charges_enabled && s?.payouts_enabled;
  return <section className="mb-6 rounded-2xl border border-border bg-card p-6">
    <h2 className="font-heading text-2xl">{t('Automatic payouts')}</h2>
    <p className="mt-2 text-sm text-muted-foreground">{ready ? t('You are connected. Ticket sales are split automatically and your share goes straight to your bank.') : t('Connect your bank through Stripe so ticket sales are split automatically and your share is sent directly to you.')}</p>
    {q.isPending ? <Loader2 className="mt-4 h-4 w-4 animate-spin" /> : <button disabled={busy} onClick={() => go(ready ? 'dashboard' : 'onboard')} className="pill-button mt-5">{busy && <Loader2 className="h-4 w-4 animate-spin" />}{ready ? t('Open payout dashboard') : s?.connected ? t('Finish setup') : t('Connect payouts')}</button>}
    {error && <p role="alert" className="mt-3 text-sm text-destructive">{error}</p>}
  </section>;
}