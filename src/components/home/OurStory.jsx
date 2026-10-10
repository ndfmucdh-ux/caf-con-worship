import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { brand } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
import BrandPillars from '@/components/home/BrandPillars';
export default function OurStory() {
  const { t } = useLanguage();
  return <section id="our-story">
    <div className="page-shell grid items-center gap-10 py-20 lg:grid-cols-2">
      <div><p className="eyebrow text-muted-foreground">{t('Where it all began')}</p><h2 className="mt-4 text-3xl sm:text-4xl">{t('Our story')}</h2><p className="mt-6 leading-7 text-muted-foreground">{t('What if finding a community that strengthens your faith, supports your well-being and nurtures your purpose could be as natural as meeting someone for coffee?')}</p><p className="mt-4 leading-7 text-muted-foreground">{t('Café con Worship connects people with worship gatherings, wellness experiences, workshops, creative activities and meaningful relationships. We care for the whole person, mind, body and spirit.')}</p><p className="mt-4 leading-7 text-muted-foreground">{t('The name says it simply. In Spanish, “café con” means “coffee with.” Every gathering pairs a good cup with time in worship, surrounded by good people and open to a greater presence.')}</p><Image src={brand.taglineSecondary.terracotta} alt={t('Coffee. Music. Community.')} fittingType="fit" className="mt-6 w-40 mix-blend-multiply" /></div>
      <Image src="https://media.base44.com/images/public/6ac83a652f567b9db015c10f/b6d35c855_generated_image.png" alt={t('Friends and families gathered around a café table')} className="aspect-[4/3] w-full rounded-xl object-cover" />
    </div>
    <div className="bg-espresso py-20 text-cream"><div className="page-shell grid gap-12 md:grid-cols-2">{[['Our mission', 'To create warm, welcoming gatherings where coffee, live worship and community draw people closer to God and to one another.'], ['Our vision', 'A community where every cup poured opens a conversation, and every gathering leaves people more connected and more at home.']].map(([label, text]) => <div key={label} className="border-t border-caramel pt-5"><p className="eyebrow text-caramel">{t(label)}</p><p className="mt-4 text-xl leading-8 sm:text-2xl">{t(text)}</p></div>)}</div></div>
    <div className="page-shell pb-20"><BrandPillars />
      <div className="relative mt-16 overflow-hidden rounded-2xl bg-olive px-7 py-12 text-cream sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-16">
        <div className="max-w-xl"><p className="eyebrow text-cream/80">{t('Small gatherings. Lasting connections.')}</p><h2 className="mt-4 text-3xl sm:text-4xl">{t('Gather with us')}</h2><p className="mt-5 max-w-md text-sm leading-7 text-cream/85">{t('A coffee shop, a living room, a table with room for one more. Bring your people together and let something meaningful begin.')}</p></div>
        <Link to="/host" className="mt-8 inline-flex min-h-12 shrink-0 items-center gap-3 rounded-full bg-cream px-6 text-xs uppercase tracking-[0.15em] text-espresso hover:bg-latte lg:mt-0">{t('Host a gathering')} <ArrowUpRight className="h-4 w-4" /></Link>
      </div>
    </div>
  </section>;
}