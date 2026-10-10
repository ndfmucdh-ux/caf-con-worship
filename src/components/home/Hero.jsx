import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroPhoto from '@/components/brand/HeroPhoto';
import HeroUpcoming from '@/components/home/HeroUpcoming';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Hero() {
  const { t } = useLanguage();
  return <section className="relative overflow-hidden bg-espresso text-cream">
    <HeroPhoto alt={t('A warm evening gathering with coffee, candlelight and worship')} className="!absolute inset-0" />
    <div className="absolute inset-0 bg-gradient-to-r from-espresso/90 via-espresso/60 to-espresso/30" />
    <div className="page-shell relative grid min-h-[560px] items-center gap-10 py-16 lg:min-h-[640px] lg:grid-cols-[1fr_400px] lg:items-end">
      <div className="lg:self-center">
        <h1 className="text-4xl leading-tight text-cream sm:text-6xl">{t('Gather with us')}</h1>
        <div className="mt-6 h-px w-16 bg-caramel" />
        <p className="mt-6 max-w-md text-base leading-7 text-cream/85">{t('Community, connection and presence. Worship, wellness, Bible studies, workshops and networking, all in one place.')}</p>
        <div className="mt-9 flex flex-wrap items-center gap-6">
          <a className="inline-flex min-h-12 items-center gap-2 bg-caramel px-6 py-3 text-xs uppercase tracking-[0.15em] text-espresso transition-colors hover:bg-latte" href="#gatherings">{t('Find your gathering')} <ArrowRight className="h-4 w-4" /></a>
          <Link to="/host" className="inline-flex min-h-12 items-center gap-2 text-xs uppercase tracking-[0.15em] text-cream hover:text-latte">{t('Host a gathering')} <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
      <HeroUpcoming />
    </div>
  </section>;
}