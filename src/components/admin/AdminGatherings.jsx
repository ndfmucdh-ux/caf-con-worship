import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import { dateLabel } from '@/components/brand/brand';
import { money } from '@/components/admin/money';
import { useLanguage } from '@/i18n/LanguageContext';
export default function AdminGatherings() {
  const { t, locale } = useLanguage();
  const [search, setSearch] = useState('');
  const q = useQuery({ queryKey: ['admin-gatherings', search], queryFn: async () => (await base44.entities.Gathering.filter(search ? { title: { $regex: search, $options: 'i' } } : {}, { sort: '-starts_at', limit: 50 })).items });
  const setStatus = async (g, status) => { if (!window.confirm(t(status === 'cancelled' ? 'Cancel this gathering?' : 'Restore this gathering?'))) return; await base44.entities.Gathering.update(g.id, { status }); q.refetch(); };
  const remove = async (g) => { if (!window.confirm(t('Permanently delete this gathering?'))) return; await base44.entities.Gathering.delete(g.id); q.refetch(); };
  return <div className="space-y-4">
    <input aria-label={t('Search gatherings')} placeholder={t('Search gatherings')} value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-lg border border-input bg-card px-3 py-3 text-base" />
    <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>{q.data?.length ? <ul className="space-y-3">{q.data.map((g) => <li key={g.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4">
      <div><Link to={`/gatherings/${g.id}`} className="font-medium hover:text-primary">{t(g.title)}</Link><p className="text-xs text-muted-foreground">{dateLabel(g, locale)} · {g.city} · {g.host_name} · {g.price_cents ? money(g.price_cents, locale) : t('Free')} · {t(g.status)}{g.is_sample ? ' · ' + t('Sample gathering') : ''}</p></div>
      <div className="flex gap-2">{g.status === 'published' ? <button onClick={() => setStatus(g, 'cancelled')} className="min-h-11 rounded-full border border-border px-4 text-xs">{t('Cancel')}</button> : <button onClick={() => setStatus(g, 'published')} className="min-h-11 rounded-full border border-border px-4 text-xs">{t('Restore')}</button>}<button onClick={() => remove(g)} className="min-h-11 rounded-full border border-destructive/40 px-4 text-xs text-destructive">{t('Delete')}</button></div>
    </li>)}</ul> : <p className="text-sm text-muted-foreground">{t('No gatherings found.')}</p>}</QueryState>
  </div>;
}