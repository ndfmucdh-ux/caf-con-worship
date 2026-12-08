import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Coffee } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import GatheringFilters from '@/components/gatherings/GatheringFilters';
import GatheringCard from '@/components/gatherings/GatheringCard';
import QueryState from '@/components/gatherings/QueryState';
import GatheringCalendar from '@/components/gatherings/GatheringCalendar';
import { useLanguage } from '@/i18n/LanguageContext';
export default function GatheringBrowser({ category, setCategory }) {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [limit, setLimit] = useState(4);
  const [view, setView] = useState('list');
  const [day, setDay] = useState('');
  const dk = (s) => { const d = new Date(s); return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`; };
  const query = useQuery({ queryKey: ['gatherings'], queryFn: () => base44.entities.Gathering.filter({ status: 'published' }, 'starts_at', 500), staleTime: 60_000 });
  const upcoming = (query.data || []).filter((event) => new Date(event.starts_at) > new Date());
  const matched = upcoming.filter((event) => (category === 'All gatherings' || event.category === category) && (!city || event.city === city) && `${event.title} ${event.description} ${event.city} ${event.host_name}`.toLowerCase().includes(search.toLowerCase()));
  const events = day ? matched.filter((e) => dk(e.starts_at) === day) : matched;
  const cities = [...new Set(upcoming.map((event) => event.city))].sort();
  const reset = () => { setCategory('All gatherings'); setSearch(''); setCity(''); setDay(''); };
  return <section id="gatherings" className="page-shell py-16 lg:py-20">
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-primary">{t('Find your next meaningful moment')}</p><h2 className="mt-3 font-heading text-4xl tracking-tight sm:text-[2.8rem]">{t('Better, together.')}</h2><p className="mt-3 text-sm text-muted-foreground">{t('A familiar feeling. A new face. Your kind of gathering.')}</p></div><Link to="/host" className="flex min-h-11 items-center gap-2 text-xs font-medium text-primary">{t('Create a gathering')} <ArrowUpRight className="h-4 w-4" /></Link></div>
    <GatheringFilters category={category} setCategory={setCategory} search={search} setSearch={setSearch} city={city} setCity={setCity} cities={cities} />
    <div role="group" aria-label={t('View')} className="mb-6 inline-flex rounded-full border border-border p-1">{[['list', 'List'], ['calendar', 'Calendar']].map(([k, l]) => <button key={k} aria-pressed={view === k} onClick={() => { setView(k); if (k === 'list') setDay(''); }} className={`min-h-9 rounded-full px-4 text-xs uppercase tracking-[0.15em] ${view === k ? 'bg-foreground text-background' : 'text-muted-foreground'}`}>{t(l)}</button>)}</div>
    <QueryState loading={query.isPending} error={query.isError} retry={query.refetch}>
      {view === 'calendar' && <GatheringCalendar events={matched} selected={day} onSelect={setDay} />}
      {events.some((event) => event.is_sample) && <p className="mb-4 text-[11px] text-muted-foreground">{t('A little inspiration: listings marked “Sample gathering” are examples, not live events.')}</p>}
      {events.length ? <><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{events.slice(0, limit).map((event) => <GatheringCard key={event.id} event={event} />)}</div>{events.length > limit && <div className="mt-8 text-center"><button className="min-h-12 rounded-full border border-border px-7 text-sm hover:bg-muted" onClick={() => setLimit(limit + 8)}>{t('Show more gatherings')}</button></div>}</> : <div className="rounded-2xl border border-dashed border-border p-10 text-center"><Coffee className="mx-auto mb-4 h-8 w-8 text-primary" /><h3 className="font-heading text-2xl">{t('There’s room for a new beginning.')}</h3><p className="mt-2 text-sm text-muted-foreground">{t('No gatherings match just yet. Try another search or host the first one.')}</p><div className="mt-5 flex flex-wrap justify-center gap-4"><button className="min-h-11 text-sm underline" onClick={reset}>{t('Clear filters')}</button><Link to="/host" className="pill-button">{t('Host a gathering')}</Link></div></div>}
    </QueryState>
  </section>;
}