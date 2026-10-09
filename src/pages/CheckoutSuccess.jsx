import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
export default function CheckoutSuccess() {
  const { t } = useLanguage();
  return <div className="page-shell flex flex-col items-center py-20 text-center">
    <CheckCircle2 className="h-12 w-12 text-olive" />
    <h1 className="mt-6 font-heading text-4xl">{t('You’re in.')}</h1>
    <p className="mt-4 max-w-md text-muted-foreground">{t('Your payment went through. A receipt is on its way to your email.')}</p>
    <Link to="/home#gatherings" className="pill-button mt-8">{t('Explore other gatherings')}</Link>
  </div>;
}