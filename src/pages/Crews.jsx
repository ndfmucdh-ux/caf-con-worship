import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import QueryState from '@/components/gatherings/QueryState';
import CrewForm from '@/components/crews/CrewForm';
import CrewCard from '@/components/crews/CrewCard';
import CrewSuggestions from '@/components/crews/CrewSuggestions';
export default function Crews() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState('');
  const crews = useQuery({ queryKey: ['crews'], queryFn: async () => (await base44.entities.Crew.filter({}, { sort: '-created_date', limit: 50 })).items, staleTime: 60_000 });
  const counts = useQuery({ queryKey: ['crew-counts'], queryFn: async () => Object.fromEntries((await base44.entities.CrewMember.aggregate({ groupBy: 'crew_id' })).rows.map((r) => [r.crew_id, r.count])) });
  const mine = useQuery({ queryKey: ['my-crews', user?.id], enabled: !!user, queryFn: async () => (await base44.entities.CrewMember.filter({ created_by_id: user.id }, { limit: 200 })).items });
  const refresh = () => ['crews', 'crew-counts', 'my-crews', 'crew-suggest'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  const toggle = async (crew) => {
    setBusy(crew.id);
    const m = mine.data?.find((x) => x.crew_id === crew.id);
    if (m) await base44.entities.CrewMember.delete(m.id); else await base44.entities.CrewMember.create({ crew_id: crew.id, member_name: user.full_name || '' });
    refresh(); setBusy('');
  };
  return <div className="page-shell py-12 sm:py-16">
    <div className="mb-10 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow text-primary">{t('Better, together.')}</p><h1 className="mt-3 font-heading text-4xl sm:text-5xl">{t('Crews')}</h1><p className="mt-4 max-w-xl text-sm text-muted-foreground">{t('Find your people. Join a crew and show up to gatherings together.')}</p></div>
      {user ? <button onClick={() => setCreating(!creating)} className="pill-button"><Plus className="h-4 w-4" />{t('Start a crew')}</button> : <Link to="/login" className="pill-button">{t('Log in to join')}</Link>}</div>
    {creating && <CrewForm onDone={() => { setCreating(false); refresh(); }} />}
    {user && <CrewSuggestions user={user} mine={mine.data} counts={counts.data} busy={busy} onToggle={toggle} />}
    <QueryState loading={crews.isPending} error={crews.isError} retry={crews.refetch}>
      {crews.data?.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{crews.data.map((c) => <CrewCard key={c.id} crew={c} count={counts.data?.[c.id]} joined={!!mine.data?.some((m) => m.crew_id === c.id)} busy={busy === c.id} canJoin={!!user} onToggle={() => toggle(c)} />)}</div>
        : <p className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">{t('No crews yet. Start the first one.')}</p>}
    </QueryState>
  </div>;
}