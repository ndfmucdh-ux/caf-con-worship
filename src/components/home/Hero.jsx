import { ArrowUpRight, Coffee, Music2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function Hero() {
  const { t } = useLanguage();
  return <section className="page-shell grid items-center gap-12 pb-16 pt-12 lg:grid-cols-[1fr_1.06fr] lg:gap-14 lg:pb-24 lg:pt-16">
    <div className="relative z-10">
      <div className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-accent/20 bg-accent/5 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-accent"><span className="h-1.5 w-1.5 rounded-full bg-accent" /> {t('Coffee. Music. Community.')}</div>
      <h1 className="font-display text-[3.6rem] leading-[1.03] tracking-[-0.055em] sm:text-7xl xl:text-[5.5rem]">{t('Good people.')}<br />{t('Greater')}<br /><span className="italic text-primary">{t('presence.')}</span></h1>
      <p className="mt-7 max-w-[350px] text-base leading-7 text-muted-foreground">{t('Find your people over a cup of coffee, a shared song, and moments that mean something.')}</p>
      <div className="mt-8 flex flex-wrap items-center gap-6"><a className="pill-button" href="#gatherings">{t('Find your gathering')} <ArrowUpRight className="h-4 w-4" /></a><Link to="/host" className="inline-flex min-h-12 items-center gap-2 text-sm font-medium underline decoration-border underline-offset-4 hover:text-primary">{t('Bring people together')} <ArrowUpRight className="h-4 w-4" /></Link></div>
      <div className="mt-9 flex items-center gap-3 text-xs text-muted-foreground"><span className="flex h-8 w-8 items-center justify-center rounded-full border border-border"><Coffee className="h-4 w-4" /></span>{t('Come as you are. There’s a seat for you.')}</div>
    </div>
    <div className="relative mb-6 px-3 sm:px-5 lg:mt-3">
      <div className="absolute -right-1 -top-4 h-44 w-36 rounded-tr-[80px] bg-secondary/55 sm:w-52" />
      <Image src={brand.hero} alt={t('Friends sharing coffee and acoustic music in a warm café')} className="relative aspect-[0.97] w-full rounded-t-[46%] rounded-b-2xl object-cover" fetchPriority="high" />
      <div className="absolute -left-1 bottom-12 flex items-center gap-3 rounded-xl border border-border/60 bg-card px-4 py-3.5 shadow-lg shadow-foreground/5 sm:-left-5"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary"><Music2 className="h-5 w-5" /></span><div><p className="text-sm font-semibold">{t('More than a moment.')}</p><p className="mt-1 text-[11px] text-muted-foreground">{t('A place to belong.')}</p></div></div>
      <div className="absolute -bottom-7 right-0 flex h-28 w-28 rotate-12 flex-col items-center justify-center rounded-full border border-secondary bg-background p-3 text-center shadow-sm"><Image src={brand.mark} alt="" className="h-11 w-11" fittingType="fit" /><span className="mt-1 text-[8px] font-semibold uppercase tracking-[0.16em]">{t('Rooted in faith.')}<br />{t('Open in heart.')}</span></div>
    </div>
  </section>;
}