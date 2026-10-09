import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import DashboardList from '@/components/gatherings/DashboardList';
import QueryState from '@/components/gatherings/QueryState';
import AdminBookings from '@/components/admin/AdminBookings';
import HostPayouts from '@/components/payouts/HostPayouts';
export default function MyGatherings() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [view, setView] = useState('going');
  const rsvps = useQuery({ queryKey: ['my-rsvps', user.id], queryFn: () => base44.entities.RSVP.filter({ created_by_id: user.id, status: 'going' }, '-created_date', 500) });
  const ids = [...new Set((rsvps.data || []).map((r) => r.gathering_id))];
  const attending = useQuery({ queryKey: ['gatherings', 'attending', ids], queryFn: () => base44.entities.Gathering.filter({ id: { $in: ids } }, 'starts_at', 500), enabled: ids.length > 0 });
  const hosted = useQuery({ queryKey: ['hosted', user.id], queryFn: () => base44.entities.Gathering.filter({ created_by_id: user.id }, '-starts_at', 500) });
  const hosting = view === 'hosting';
  const loading = hosting ? hosted.isPending : rsvps.isPending || (ids.length > 0 && attending.isPending);
  const error = hosting ? hosted.isError : rsvps.isError || (ids.length > 0 && attending.isError);
  const retry = () => hosting ? hosted.refetch() : Promise.all([rsvps.refetch(), ...(ids.length ? [attending.refetch()] : [])]);
  return <div className="page-shell max-w-5xl py-12 sm:py-16"><div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow text-primary">{t('Your corner of the community')}</p><h1 className="mt-3 font-heading text-4xl tracking-tight sm:text-5xl">{t('My gatherings.')}</h1><p className="mt-4 text-sm text-muted-foreground">{t('Good moments to look forward to. Good people to share them with.')}</p></div><Link to="/host" className="pill-button"><Plus className="h-4 w-4" />{t('Host a gathering')}</Link></div><div className="mb-8 mt-10 flex gap-2 border-b border-border pb-4">{[{ id: 'going', label: 'I’m going' }, { id: 'hosting', label: 'I’m hosting' }, { id: 'earnings', label: 'Earnings' }].map((tab) => <button key={tab.id} onClick={() => setView(tab.id)} aria-pressed={view === tab.id} className={`min-h-11 rounded-full px-5 text-sm ${view === tab.id ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted'}`}>{t(tab.label)}</button>)}</div>{view === 'earnings' ? <><HostPayouts hostId={user.id} /><AdminBookings hostId={user.id} /></> : <QueryState loading={loading} error={error} retry={retry}><DashboardList hosting={hosting} events={hosting ? hosted.data || [] : ids.length ? attending.data || [] : []} /></QueryState>}</div>;
}