import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { Image } from '@/components/ui/image';
import { covers } from '@/components/brand/brand';
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
export default function GatheringCalendar({ events, selected, onSelect }) {
  const { t, locale } = useLanguage();
  const today = new Date();
  const [month, setMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1));
  const counts = {};
  const photos = {};
  events.forEach((e) => { const k = dayKey(new Date(e.starts_at)); counts[k] = (counts[k] || 0) + 1; photos[k] ||= covers[e.image_key] || covers.coffee; });
  const start = month.getDay();
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [...Array(start).fill(null), ...Array.from({ length: days }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1))];
  const weekdays = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(locale, { weekday: 'narrow' }).format(new Date(2026, 1, i + 1)));
  const shift = (n) => setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  return <div className="mb-8 rounded-2xl border border-border bg-card p-5 sm:p-6">
    <div className="mb-4 flex items-center justify-between"><button aria-label={t('Previous month')} onClick={() => shift(-1)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted"><ChevronLeft className="h-4 w-4" /></button>
      <p className="eyebrow capitalize">{new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(month)}</p>
      <button aria-label={t('Next month')} onClick={() => shift(1)} className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-muted"><ChevronRight className="h-4 w-4" /></button></div>
    <div className="grid grid-cols-7 gap-1 text-center">{weekdays.map((w, i) => <span key={i} className="pb-2 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{w}</span>)}
      {cells.map((d, i) => { if (!d) return <span key={i} />; const k = dayKey(d); const on = selected === k; const n = counts[k];
        return <button key={i} disabled={!n} aria-pressed={on} onClick={() => onSelect(on ? '' : k)} className={`relative mx-auto flex aspect-square w-full max-w-16 items-center justify-center overflow-hidden rounded-full text-sm transition ${n ? 'hover:scale-105' : 'text-muted-foreground/40'} ${on ? 'ring-2 ring-foreground ring-offset-2 ring-offset-card' : dayKey(today) === k ? 'ring-1 ring-primary' : ''}`}>
          {n && <><Image src={photos[k]} alt="" className="absolute inset-0 h-full w-full object-cover" /><span className="absolute inset-0 bg-espresso/45" /></>}
          <span className={`relative font-medium ${n ? 'text-cream drop-shadow' : ''}`}>{d.getDate()}</span>
          {n > 1 && <span className="absolute bottom-1 right-1/2 translate-x-1/2 text-[9px] text-cream">+{n - 1}</span>}</button>; })}</div>
    {selected && <button onClick={() => onSelect('')} className="mt-4 min-h-11 text-xs underline">{t('Show all dates')}</button>}
  </div>;
}