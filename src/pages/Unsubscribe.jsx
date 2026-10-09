import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Unsubscribe() {
  const { t } = useLanguage();
  const [state, setState] = useState('working');
  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('token');
    base44.functions.invoke('unsubscribeBooking', { token }).then(() => setState('done')).catch(() => setState('error'));
  }, []);
  return <div className="page-shell py-20 text-center">
    <h1 className="font-heading text-4xl">{state === 'done' ? t('You’re unsubscribed.') : state === 'error' ? t('This link isn’t valid.') : t('One moment…')}</h1>
    {state === 'done' && <p className="mt-4 text-muted-foreground">{t('You won’t receive more reminders or host messages for your bookings.')}</p>}
    <Link to="/home" className="pill-button mt-8">{t('Back to home')}</Link>
  </div>;
}