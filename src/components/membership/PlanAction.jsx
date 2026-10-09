import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
export default function PlanAction({ plan, user, current, featured, onChanged }) {
  const { t, lang } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const cls = `mt-8 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full border px-5 py-3 text-xs uppercase tracking-[0.15em] transition-colors disabled:opacity-50 ${featured ? 'border-background/40 hover:bg-background hover:text-foreground' : 'border-border hover:bg-foreground hover:text-background'}`;
  const isMine = current ? current.plan === plan.id : plan.id === 'friend';
  const run = async (action) => {
    setError(''); setBusy(true);
    const framed = action === 'checkout' && window.self !== window.top;
    const tab = framed ? window.open('', '_blank') : null;
    if (tab) tab.opener = null;
    try {
      const { data } = await base44.functions.invoke('membership', { action, plan: plan.id, origin: window.location.origin, locale: lang });
      if (action === 'checkout') { if (tab) tab.location.replace(data.url); else window.location.assign(data.url); }
      else onChanged();
    } catch { tab?.close(); setError(t('Something went wrong. Please try again.')); } finally { setBusy(false); }
  };
  let el;
  if (isMine && current) el = <><p className="mt-8 text-center text-xs opacity-80">{current.cancel_at_period_end ? t('Ends on {date}', { date: new Date(current.current_period_end).toLocaleDateString() }) : t('Your current plan')}</p><button disabled={busy} onClick={() => run(current.cancel_at_period_end ? 'resume' : 'cancel')} className={cls.replace('mt-8', 'mt-3')}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{current.cancel_at_period_end ? t('Keep my membership') : t('Cancel membership')}</button></>;
  else if (isMine) el = <p className={cls}>{t('Your current plan')}</p>;
  else if (plan.id === 'friend' || current) el = <p className={`${cls} opacity-50`}>{plan.id === 'friend' ? t('Included') : t('Cancel your plan to switch')}</p>;
  else if (!user) el = <button onClick={() => base44.auth.redirectToLogin(window.location.href)} className={cls}>{t('Log in to join')}</button>;
  else el = <button disabled={busy} onClick={() => run('checkout')} className={cls}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}{t('Become a {plan}', { plan: t(plan.name) })}</button>;
  return <>{el}{error && <p role="alert" className="mt-2 text-xs">{error}</p>}</>;
}