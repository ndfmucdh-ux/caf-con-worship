import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import DashboardList from '@/components/gatherings/DashboardList';
import QueryState from '@/components/gatherings/QueryState';
export default function MyGatherings() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const rsvps = useQuery({ queryKey: ['my-rsvps', user.id], queryFn: async () => (await base44.entities.RSVP.filter({ user_id: user.id, status: 'going' }, { sort: '-created_date', limit: 500 })).items });
  const bookings = useQuery({ queryKey: ['my-bookings', user.id], queryFn: async () => (await base44.entities.Booking.filter({ member_id: user.id, status: { $in: ['paid', 'checked_in', 'no_show'] } }, { sort: '-created_date', limit: 500 })).items });
  const ids = [...new Set([...(rsvps.data || []), ...(bookings.data || [])].map((r) => r.gathering_id))];
  const attending = useQuery({ queryKey: ['gatherings', 'attending', ids], queryFn: async () => (await base44.entities.Gathering.filter({ id: { $in: ids } }, { sort: 'starts_at', limit: 500 })).items, enabled: ids.length > 0 });
  const loading = rsvps.isPending || bookings.isPending || (ids.length > 0 && attending.isPending);
  const error = rsvps.isError || bookings.isError || (ids.length > 0 && attending.isError);
  const retry = () => Promise.all([rsvps.refetch(), bookings.refetch(), ...(ids.length ? [attending.refetch()] : [])]);
  const all = ids.length ? attending.data || [] : [];
  const now = new Date();
  const upcoming = all.filter((g) => new Date(g.ends_at) >= now);
  const past = all.filter((g) => new Date(g.ends_at) < now).reverse();
  return <div className="page-shell max-w-5xl py-12 sm:py-16"><p className="eyebrow">{t('Your corner of the community')}</p><h1 className="mt-3 font-heading text-4xl tracking-tight sm:text-5xl">{t('My gatherings.')}</h1><p className="mb-10 mt-4 text-sm text-muted-foreground">{t('Good moments to look forward to. Good people to share them with.')}</p>
    <QueryState loading={loading} error={error} retry={retry}>
      <h2 className="mb-4 font-heading text-2xl">{t('Upcoming')}</h2>
      <DashboardList events={upcoming} />
      {past.length > 0 && <><h2 className="mb-4 mt-12 font-heading text-2xl">{t('Past gatherings')}</h2><DashboardList events={past} /></>}
    </QueryState>
  </div>;
}