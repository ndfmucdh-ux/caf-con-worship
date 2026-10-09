import { Link } from 'react-router-dom';
import { useLanguage } from '@/i18n/LanguageContext';
import BrandLogo from '@/components/brand/BrandLogo';
import LanguageToggle from '@/i18n/LanguageToggle';

export default function PageNotFound() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen bg-background">
      <div className="page-shell flex h-20 items-center justify-between"><BrandLogo /><LanguageToggle /></div>
      <div className="flex flex-col items-center justify-center px-6 py-24 text-center">
        <p className="font-display text-7xl text-primary">404</p>
        <h1 className="mt-4 font-heading text-3xl">{t('Page Not Found')}</h1>
        <Link to="/" className="pill-button mt-8">{t('Go Home')}</Link>
      </div>
    </div>
  );
}