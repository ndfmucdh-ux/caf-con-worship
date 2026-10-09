import { Link } from 'react-router-dom';
import { ArrowUpRight, Coffee, Heart, Users } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
const pillars = [{ Icon: Coffee, title: 'Coffee opens the door.', text: 'Simple moments make space for honest connection.' }, { Icon: Heart, title: 'Worship brings us closer.', text: 'Pause, be present, and share what fills your soul.' }, { Icon: Users, title: 'Community makes it home.', text: 'Not a crowd to get lost in. People to belong with.' }];
export default function OurStory() {
  const { t } = useLanguage();
  return <section id="our-story" className="page-shell pb-20 pt-4">
    <div className="relative overflow-hidden rounded-2xl bg-accent px-7 py-12 text-accent-foreground sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-16 lg:py-14">
      <Image src={brand.pattern} alt="" className="pointer-events-none absolute -right-16 -top-20 h-[500px] w-[500px] opacity-10" />
      <div className="relative max-w-xl"><p className="eyebrow text-accent-foreground/80">{t('Small gatherings. Lasting connections.')}</p><h2 className="mt-4 font-heading text-4xl leading-[1.15] tracking-tight sm:text-5xl">{t('You don’t need a stage.')}<br /><span className="italic">{t('Just a heart for people.')}</span></h2><p className="mt-5 max-w-md text-sm leading-7 text-accent-foreground/85">{t('A coffee shop, a living room, a table with room for one more. Bring your people together and let something meaningful begin.')}</p></div>
      <Link to="/host" className="relative mt-8 inline-flex min-h-12 shrink-0 items-center gap-5 rounded-full bg-background px-6 py-3 text-sm font-medium text-foreground hover:bg-secondary lg:mt-0">{t('Host a gathering')} <ArrowUpRight className="h-4 w-4" /></Link>
    </div>
    <div className="mt-16 grid gap-8 text-center sm:grid-cols-3">{pillars.map(({ Icon, title, text }) => <div key={title} className="mx-auto max-w-xs"><Icon strokeWidth={1.3} className="mx-auto mb-4 h-6 w-6 text-primary" /><h3 className="font-heading text-xl">{t(title)}</h3><p className="mt-2 text-xs leading-6 text-muted-foreground">{t(text)}</p></div>)}</div>
  </section>;
}