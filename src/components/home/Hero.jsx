import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Hero() {
  const { t } = useLanguage();
  return <section className="relative isolate overflow-hidden bg-espresso text-cream">
    <Image src={brand.hero} alt={t('A warm evening gathering with coffee, candlelight and worship')} className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60" fetchPriority="high" />
    <div className="absolute inset-0 -z-10 bg-gradient-to-r from-espresso via-espresso/80 to-transparent" />
    <div className="page-shell flex min-h-[640px] flex-col justify-center py-20">
      <p className="eyebrow text-latte">{t('Coffee. Music. Community.')}</p>
      <h1 className="mt-6 max-w-2xl text-4xl leading-tight sm:text-6xl">{t('Good people.')}<br />{t('Greater presence.')}</h1>
      <div className="mt-6 h-px w-16 bg-caramel" />
      <p className="mt-6 max-w-md text-base leading-7 text-cream/85">{t('Great coffee, live worship and genuine community. Come as you are and stay for worship.')}</p>
      <div className="mt-9 flex flex-wrap items-center gap-6">
        <a className="inline-flex min-h-12 items-center gap-2 rounded-full bg-cream px-6 text-xs uppercase tracking-[0.15em] text-espresso hover:bg-latte" href="#gatherings">{t('Find your gathering')} <ArrowUpRight className="h-4 w-4" /></a>
        <Link to="/host" className="inline-flex min-h-12 items-center gap-2 text-xs uppercase tracking-[0.15em] text-latte hover:text-cream">{t('Host a gathering')} <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
    </div>
  </section>;
}