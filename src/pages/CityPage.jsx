import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import GatheringCard from '@/components/gatherings/GatheringCard';
import DarkCity from '@/components/cities/DarkCity';
import { useLanguage } from '@/i18n/LanguageContext';
export default function CityPage() {
  const { slug } = useParams();
  const { t, lang } = useLanguage();
  const cityQ = useQuery({ queryKey: ['city', slug], queryFn: async () => (await base44.entities.City.filter({ slug }, { limit: 1 })).items[0] || null });
  const city = cityQ.data;
  const open = city && city.status !== 'dark';
  const liveQ = useQuery({ queryKey: ['live-cities'], enabled: !!city && !open, queryFn: async () => (await base44.entities.City.filter({ status: { $in: ['live', 'dense'] } }, { limit: 10 })).items, staleTime: 60_000 });
  const eventsQ = useQuery({ queryKey: ['city-events', slug], enabled: !!open, queryFn: async () => (await base44.entities.Gathering.filter({ city: city.nameEn, status: 'published', starts_at: { $gte: new Date().toISOString() } }, { sort: 'starts_at', limit: 50 })).items });
  return <div className="page-shell py-12 sm:py-16"><QueryState loading={cityQ.isPending} error={cityQ.isError} retry={cityQ.refetch}>
    {!city ? <h1 className="font-heading text-3xl">{t('This city isn’t here yet.')}</h1> : <>
      <p className="eyebrow text-primary">{open ? t('Now gathering') : t('Opening soon')}</p>
      <h1 className="mb-10 mt-3 font-heading text-4xl sm:text-5xl">{lang === 'es' ? city.nameEs : city.nameEn}</h1>
      {open ? <QueryState loading={eventsQ.isPending} error={eventsQ.isError} retry={eventsQ.refetch}>{eventsQ.data?.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{eventsQ.data.map((e) => <GatheringCard key={e.id} event={e} />)}</div> : <p className="text-sm text-muted-foreground">{t('No gatherings match just yet. Try another search or host the first one.')}</p>}</QueryState> : <DarkCity city={city} liveCities={liveQ.data || []} />}
    </>}
  </QueryState></div>;
}