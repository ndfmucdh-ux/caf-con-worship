import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import LanguageToggle from '@/i18n/LanguageToggle';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Landing() {
  const { t } = useLanguage();
  return <main className="relative h-[100svh] w-full overflow-hidden bg-espresso">
    <Image src={brand.hero} alt={t('A warm evening gathering with coffee, candlelight and worship')} className="absolute inset-0 h-full w-full object-cover" focalPointX={0.5} focalPointY={0.5} fetchPriority="high" />
    <div className="absolute inset-0 bg-espresso/35" />
    <div className="absolute right-5 top-5"><LanguageToggle /></div>
    <div className="absolute inset-x-0 bottom-16 flex justify-center px-6">
      <Link to="/home" className="inline-flex min-h-14 items-center gap-3 rounded-full bg-cream px-10 text-sm uppercase tracking-[0.25em] text-espresso shadow-lg transition-colors hover:bg-latte">{t('Welcome')} <ArrowUpRight className="h-4 w-4" /></Link>
    </div>
  </main>;
}