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
import ConnectPanel from '@/components/payouts/ConnectPanel';
export default function Hosting() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [view, setView] = useState('events');
  const hosted = useQuery({ queryKey: ['hosted', user.id], queryFn: () => base44.entities.Gathering.filter({ created_by_id: user.id }, '-starts_at', 500) });
  return <div className="page-shell max-w-5xl py-12 sm:py-16">
    <div className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">{t('Host hub')}</p><h1 className="mt-3 font-heading text-4xl tracking-tight sm:text-5xl">{t('Hosting.')}</h1><p className="mt-4 text-sm text-muted-foreground">{t('Everything you need to plan, share and welcome people to your gatherings.')}</p></div><Link to="/host" className="pill-button"><Plus className="h-4 w-4" />{t('Host a gathering')}</Link></div>
    <div className="mb-8 mt-10 flex gap-2 border-b border-border pb-4">{[['events', 'My hosted gatherings'], ['earnings', 'Earnings']].map(([id, label]) => <button key={id} onClick={() => setView(id)} aria-pressed={view === id} className={`min-h-11 rounded-full px-5 text-sm ${view === id ? 'bg-foreground text-background' : 'text-muted-foreground hover:bg-muted'}`}>{t(label)}</button>)}</div>
    {view === 'earnings' ? <><p className="mb-6 rounded-xl bg-accent/10 p-4 text-sm leading-6 text-accent">{t('Hosting is free. On paid tickets, guests pay a small service fee and card processing is deducted from your sales. Free gatherings never cost you anything.')}</p><ConnectPanel /><HostPayouts hostId={user.id} /><AdminBookings hostId={user.id} /></> : <QueryState loading={hosted.isPending} error={hosted.isError} retry={hosted.refetch}><DashboardList hosting events={hosted.data || []} /></QueryState>}
  </div>;
}