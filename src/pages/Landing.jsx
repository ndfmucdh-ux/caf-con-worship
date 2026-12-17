import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import HeroPhoto from '@/components/brand/HeroPhoto';
import LanguageToggle from '@/i18n/LanguageToggle';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Landing() {
  const { t } = useLanguage();
  return <main className="relative h-[100svh] w-full overflow-hidden bg-espresso">
    <HeroPhoto src="https://media.base44.com/images/public/6ac83a652f567b9db015c10f/7990cb82671918bbfef619c5da695926_generated_image.png" alt={t('A warm evening gathering with coffee, candlelight and worship')} className="!absolute inset-0" />
    <div className="absolute inset-0 bg-espresso/35" />
    <div className="absolute right-5 top-5 z-20"><LanguageToggle light /></div>
    <div className="absolute inset-0 flex items-center justify-center px-8"><div className="relative -mt-16 flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80"><Image src={brand.taglinePrimary.latte} alt="Café con Worship — Good people, greater presence" fittingType="fit" className="absolute h-[125%] w-[125%] max-w-none object-contain drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]" /></div></div>
    <div className="absolute inset-x-0 bottom-16 flex justify-center px-6">
      <Link to="/home" className="inline-flex min-h-14 items-center gap-3 rounded-full bg-cream px-10 text-sm uppercase tracking-[0.25em] text-espresso shadow-lg transition-colors hover:bg-latte">{t('Welcome')} <ArrowUpRight className="h-4 w-4" /></Link>
    </div>
  </main>;
}