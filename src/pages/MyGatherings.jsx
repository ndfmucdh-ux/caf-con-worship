import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import DashboardList from '@/components/gatherings/DashboardList';
import QueryState from '@/components/gatherings/QueryState';
export default function MyGatherings() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const rsvps = useQuery({ queryKey: ['my-rsvps', user.id], queryFn: () => base44.entities.RSVP.filter({ user_id: user.id, status: 'going' }, '-created_date', 500) });
  const ids = [...new Set((rsvps.data || []).map((r) => r.gathering_id))];
  const attending = useQuery({ queryKey: ['gatherings', 'attending', ids], queryFn: () => base44.entities.Gathering.filter({ id: { $in: ids } }, 'starts_at', 500), enabled: ids.length > 0 });
  const loading = rsvps.isPending || (ids.length > 0 && attending.isPending);
  const error = rsvps.isError || (ids.length > 0 && attending.isError);
  const retry = () => Promise.all([rsvps.refetch(), ...(ids.length ? [attending.refetch()] : [])]);
  return <div className="page-shell max-w-5xl py-12 sm:py-16"><p className="eyebrow">{t('Your corner of the community')}</p><h1 className="mt-3 font-heading text-4xl tracking-tight sm:text-5xl">{t('My gatherings.')}</h1><p className="mb-10 mt-4 text-sm text-muted-foreground">{t('Good moments to look forward to. Good people to share them with.')}</p><QueryState loading={loading} error={error} retry={retry}><DashboardList events={ids.length ? attending.data || [] : []} /></QueryState></div>;
}