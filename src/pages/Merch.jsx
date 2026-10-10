import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Merch() {
  const { t } = useLanguage();
  return <div className="page-shell grid items-center gap-10 py-20 lg:grid-cols-2">
    <div><p className="eyebrow">{t('Coming soon')}</p><h1 className="mt-4 text-3xl sm:text-4xl">{t('Café con Worship merch')}</h1><p className="mt-6 leading-7 text-muted-foreground">{t('Mugs, tees and keepsakes for the community are on the way. Every purchase will help support local gatherings and future music scholarships.')}</p><Link to="/home#gatherings" className="pill-button mt-8"><ShoppingBag className="h-4 w-4" />{t('Find a gathering')}</Link></div>
    <Image src={brand.latte} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
  </div>;
}