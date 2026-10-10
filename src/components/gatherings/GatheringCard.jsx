import { Link } from 'react-router-dom';
import { ArrowUpRight, MapPin } from 'lucide-react';
import { Image } from '@/components/ui/image';
import { covers, dateLabel, timeLabel } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function GatheringCard({ event }) {
  const { t, locale } = useLanguage();
  return <Link to={`/gatherings/${event.id}`} className="group block overflow-hidden rounded-2xl border border-border/65 bg-card transition-shadow hover:shadow-lg hover:shadow-foreground/5">
    <div className="relative aspect-[1.38]"><Image src={event.cover_url || covers[event.image_key] || covers.coffee} alt="" className="h-full w-full object-cover" loading="lazy" /><span className="absolute left-3 top-3 rounded-full bg-card/95 px-3 py-1.5 text-[10px] font-semibold">{t(event.category)}</span><span className="absolute bottom-3 right-3 rounded-md bg-card/95 px-2.5 py-1 text-[10px] font-semibold">{event.is_sample ? t('Sample gathering') : t('Free RSVP')}</span></div>
    <div className="p-5"><p className="text-[10px] uppercase tracking-[0.2em] text-foreground">{dateLabel(event, locale)} <span className="mx-1">·</span> {timeLabel(event, locale)}</p><h3 className="mt-2.5 min-h-14 font-heading text-[23px] leading-7 tracking-tight group-hover:text-primary">{t(event.title)}</h3><p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><MapPin className="h-3.5 w-3.5" />{event.city}</p><div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3 text-[11px]"><span className="truncate text-muted-foreground">{t('Hosted by {name}', { name: event.host_name })}</span><ArrowUpRight className="h-4 w-4 shrink-0 text-primary" /></div></div>
  </Link>;
}