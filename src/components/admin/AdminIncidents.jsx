import BrandSelect from '@/components/ui/BrandSelect';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import QueryState from '@/components/gatherings/QueryState';
export default function AdminIncidents() {
  const { t, locale } = useLanguage();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['incidents'], queryFn: async () => (await base44.entities.Incident.filter({}, { sort: '-created_date', limit: 50 })).items });
  const setStatus = async (id, status) => { await base44.entities.Incident.update(id, { status }); qc.invalidateQueries({ queryKey: ['incidents'] }); };
  return <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>
    {q.data?.length ? <div className="space-y-3">{q.data.map((i) => <article key={i.id} className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><p className="eyebrow text-primary">{t(i.category)} · {new Date(i.created_date).toLocaleDateString(locale)}</p>
        <BrandSelect label={t('Status')} className="w-40" value={i.status} onChange={(v) => setStatus(i.id, v)} options={['open', 'reviewing', 'resolved'].map((s) => [s, t(s)])} /></div>
      <Link to={`/gatherings/${i.gathering_id}`} className="mt-2 block font-medium underline">{i.gathering_title || t('Gathering')}</Link>
      <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{i.details}</p>
    </article>)}</div> : <p className="text-sm text-muted-foreground">{t('No reports yet.')}</p>}
  </QueryState>;
}