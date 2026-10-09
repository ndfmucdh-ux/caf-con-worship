import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Hero() {
  const { t } = useLanguage();
  return <section>
    <div className="h-[280px] w-full sm:h-[380px] lg:h-auto lg:aspect-[2830/776]"><Image src={brand.hero} alt={t('A warm evening gathering with coffee, candlelight and worship')} className="h-full w-full object-cover" fetchPriority="high" /></div>
    <div className="page-shell grid items-center gap-10 py-14 md:grid-cols-[1fr_280px]">
      <div>
        <h1 className="text-4xl leading-tight sm:text-6xl">{t('Gather with us')}</h1>
        <div className="mt-6 h-px w-16 bg-caramel" />
        <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">{t('Great coffee, live worship and genuine community. Come as you are and stay for worship.')}</p>
        <div className="mt-9 flex flex-wrap items-center gap-6"><a className="pill-button" href="#gatherings">{t('Find your gathering')} <ArrowUpRight className="h-4 w-4" /></a><Link to="/host" className="inline-flex min-h-12 items-center gap-2 text-xs uppercase tracking-[0.15em] hover:text-primary">{t('Host a gathering')} <ArrowUpRight className="h-4 w-4" /></Link></div>
      </div>
      <Image src={brand.taglinePrimary.espresso} alt={t('Good people. Greater presence.')} fittingType="fit" className="mx-auto w-56 mix-blend-multiply md:w-full" />
    </div>
  </section>;
}