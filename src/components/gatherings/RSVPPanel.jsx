import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Check, ArrowUpRight, Loader2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
const CLOSED = 'This gathering is no longer accepting RSVPs.';
export default function RSVPPanel({ event }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const client = useQueryClient();
  const key = ['rsvp', event.id, user?.id];
  const query = useQuery({ queryKey: key, queryFn: () => base44.entities.RSVP.filter({ gathering_id: event.id, created_by_id: user.id }), enabled: !!user });
  const existing = query.data?.[0];
  const going = existing?.status === 'going';
  const mutation = useMutation({ mutationFn: async () => {
    const latest = await base44.entities.Gathering.get(event.id);
    if (latest.status !== 'published' || latest.is_sample || new Date(latest.starts_at) <= new Date()) throw new Error(CLOSED);
    const rows = await base44.entities.RSVP.filter({ gathering_id: event.id, created_by_id: user.id });
    const data = { gathering_id: event.id, host_id: latest.created_by_id, attendee_name: user.full_name || 'Community member', status: going ? 'cancelled' : 'going' };
    return rows[0] ? base44.entities.RSVP.update(rows[0].id, data) : base44.entities.RSVP.create(data);
  }, onSuccess: () => { client.invalidateQueries({ queryKey: key }); client.invalidateQueries({ queryKey: ['my-rsvps'] }); } });
  const unavailable = event.is_sample || event.status === 'cancelled' || new Date(event.starts_at) <= new Date();
  return <aside className="rounded-2xl border border-border bg-card p-7 lg:sticky lg:top-28">
    <p className="eyebrow text-primary">{t('A place for you')}</p><h2 className="mt-3 font-heading text-4xl">{t('Free')} <span className="font-body text-sm text-muted-foreground">{t('/ person')}</span></h2><p className="mb-6 mt-3 text-sm leading-6 text-muted-foreground">{t('Good company. No ticket fee. Just bring yourself.')}</p>
    {unavailable ? <p className="rounded-xl bg-muted p-4 text-sm">{event.is_sample ? t('This is a sample gathering, not a scheduled event. Create a real gathering to start welcoming guests.') : event.status === 'cancelled' ? t('This gathering has been cancelled.') : t('This gathering has already started.')}</p> : !user ? <Link to={`/login?returnTo=${encodeURIComponent('/gatherings/' + event.id)}`} className="pill-button w-full">{t('Sign in to RSVP')} <ArrowUpRight className="h-4 w-4" /></Link> : <><button className="pill-button w-full" disabled={query.isPending || query.isError || mutation.isPending} onClick={() => mutation.mutate()}>{mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : going ? <Check className="h-4 w-4" /> : null}{going ? t('Cancel my RSVP') : t('Count me in')}</button>{going && <p role="status" className="mt-3 text-center text-sm text-accent">{t('You’re on the list. See you there!')}</p>}</>}
    {query.isError && <p role="alert" className="mt-3 text-sm text-destructive">{t('Couldn’t load your RSVP.')} <button className="underline" onClick={() => query.refetch()}>{t('Try again')}</button></p>}
    {mutation.isError && <p role="alert" className="mt-3 text-sm text-destructive">{mutation.error.message === CLOSED ? t(CLOSED) : t('Couldn’t save your RSVP. Please try again.')}</p>}
    <p className="mt-5 text-center text-xs text-muted-foreground">{t('Coffee. Music. Community.')}</p>
  </aside>;
}