import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import { useLanguage } from '@/i18n/LanguageContext';
export default function AttendeeList({ eventId }) {
  const { t } = useLanguage();
  const query = useQuery({ queryKey: ['attendees', eventId], queryFn: () => base44.entities.RSVP.filter({ gathering_id: eventId, status: 'going' }, 'created_date', 500) });
  return <section className="mt-10 rounded-xl border border-border bg-card p-6"><h2 className="flex items-center gap-2 font-heading text-2xl"><Users className="h-5 w-5" />{t('Your guest list')}</h2><p className="mt-2 text-xs text-muted-foreground">{t('Visible to you as the host. Refresh to see new RSVPs.')}</p><QueryState loading={query.isPending} error={query.isError} retry={query.refetch}>{query.data?.length ? <ul className="mt-5 divide-y divide-border">{query.data.map((rsvp) => <li key={rsvp.id} className="flex items-center justify-between py-3 text-sm"><span>{rsvp.attendee_name}</span><span className="text-xs text-accent">{t('Going')}</span></li>)}</ul> : <p className="py-6 text-sm text-muted-foreground">{t('No RSVPs yet. Share your gathering to invite people.')}</p>}</QueryState><button className="min-h-11 text-sm text-primary underline" onClick={() => query.refetch()} disabled={query.isFetching}>{t('Refresh guest list')}</button></section>;
}