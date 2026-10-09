import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function BrandLogo({ light = false }) {
  const { t } = useLanguage();
  return <Link to="/home" aria-label={t('Café con Worship home')} className="brand-lockup shrink-0"><Image src={light ? brand.lightWordmark : brand.wordmark} fittingType="fit" alt="Café con Worship" /></Link>;
}