import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Hero() {
  const { t } = useLanguage();
  return <section>
    <div className="relative h-[340px] w-full overflow-hidden sm:h-[460px] lg:h-[560px]"><Image src={brand.hero} alt={t('A warm evening gathering with coffee, candlelight and worship')} className="absolute inset-0 block h-full w-full max-w-none object-cover" focalPointX={0.5} focalPointY={0.3} fetchPriority="high" /></div>
    <div className="page-shell grid items-center gap-10 py-14 md:grid-cols-[1fr_280px]">
      <div>
        <h1 className="text-4xl leading-tight sm:text-6xl">{t('Gather with us')}</h1>
        <div className="mt-6 h-px w-16 bg-caramel" />
        <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">{t('Community, connection and presence. Worship, wellness, Bible studies, workshops and networking, all in one place.')}</p>
        <div className="mt-9 flex flex-wrap items-center gap-6"><a className="pill-button" href="#gatherings">{t('Find your gathering')} <ArrowUpRight className="h-4 w-4" /></a><Link to="/host" className="inline-flex min-h-12 items-center gap-2 text-xs uppercase tracking-[0.15em] hover:text-primary">{t('Host a gathering')} <ArrowUpRight className="h-4 w-4" /></Link></div>
      </div>
      <Image src={brand.taglinePrimary.espresso} alt={t('Good people. Greater presence.')} fittingType="fit" className="mx-auto w-56 mix-blend-multiply md:w-full" />
    </div>
  </section>;
}