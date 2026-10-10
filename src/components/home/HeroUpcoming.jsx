import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import { covers, dateLabel, timeLabel } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';

export default function HeroUpcoming() {
  const { t, locale } = useLanguage();
  const { data = [] } = useQuery({
    queryKey: ['hero-upcoming'],
    queryFn: async () => (await base44.entities.Gathering.filter({ status: 'published', starts_at: { $gte: new Date().toISOString() } }, { sort: 'starts_at', limit: 3 })).items,
  });
  if (!data.length) return null;
  return <div className="w-full">
    <div className="mb-3 flex items-end justify-between gap-4">
      <p className="text-[11px] uppercase tracking-[0.2em] text-latte">{t('Upcoming gatherings')}</p>
      <a href="#gatherings" className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.2em] text-cream hover:text-latte">{t('View all')} <ArrowRight className="h-3 w-3" /></a>
    </div>
    <div className="space-y-2">
      {data.map(g => <Link key={g.id} to={`/gatherings/${g.id}`} className="flex items-center gap-4 border border-latte/30 bg-espresso/70 p-2 text-cream backdrop-blur-sm transition-colors hover:border-latte">
        <div className="w-14 shrink-0 border-r border-latte/30 text-center"><p className="text-[10px] uppercase tracking-[0.2em]">{dateLabel(g, locale, { month: 'short' })}</p><p className="text-2xl">{dateLabel(g, locale, { day: 'numeric' })}</p></div>
        <div className="min-w-0 flex-1"><p className="truncate text-sm">{g.title}</p><p className="mt-1 truncate text-[10px] uppercase tracking-[0.15em] text-latte">{timeLabel(g, locale)}</p></div>
        <Image src={g.cover_url || covers[g.image_key] || covers.coffee} alt="" className="hidden h-14 w-20 shrink-0 object-cover sm:block" />
      </Link>)}
    </div>
  </div>;
}