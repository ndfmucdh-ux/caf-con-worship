import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroPhoto from '@/components/brand/HeroPhoto';
import HeroUpcoming from '@/components/home/HeroUpcoming';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Hero() {
  const { t } = useLanguage();
  return <section className="relative overflow-hidden bg-espresso text-cream">
    <div className="relative aspect-[4/3] w-full sm:hidden">
      <HeroPhoto alt={t('A warm evening gathering with coffee, candlelight and worship')} className="!absolute inset-0" />
      <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-espresso to-transparent" />
    </div>
    <HeroPhoto alt="" className="!absolute inset-0 hidden sm:block" />
    <div className="absolute inset-0 hidden bg-gradient-to-r from-espresso/90 via-espresso/60 to-espresso/30 sm:block" />
    <div className="page-shell relative grid items-center gap-10 pb-12 pt-2 sm:min-h-[560px] sm:py-16 lg:min-h-[640px] lg:grid-cols-[1fr_400px] lg:items-end">
      <div className="flex flex-col justify-between gap-8 sm:min-h-[420px] sm:gap-10 lg:min-h-[500px]">
        <div className="pt-6 lg:pt-16">
          <h1 className="text-4xl leading-tight text-cream sm:text-6xl">{t('Gather with us')}</h1>
          <div className="mt-6 h-px w-16 bg-caramel" />
        </div>
        <div className="flex flex-col items-start gap-2">
          <a className="inline-flex min-h-12 items-center gap-2 bg-caramel px-6 py-3 text-xs uppercase tracking-[0.15em] text-espresso transition-colors hover:bg-latte" href="#gatherings">{t('Find your gathering')} <ArrowRight className="h-4 w-4" /></a>
          <Link to="/host" className="inline-flex min-h-12 items-center gap-2 text-xs uppercase tracking-[0.15em] text-cream hover:text-latte">{t('Host a gathering')} <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
      <HeroUpcoming />
    </div>
  </section>;
}