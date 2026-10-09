import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { RefreshCw } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import QueryState from '@/components/gatherings/QueryState';
import { useLanguage } from '@/i18n/LanguageContext';
const rules = [['activeHosts', 'Active hosts', 8], ['bookableNext14', 'Bookable next 14 days', 25], ['categories', 'Categories', 3], ['medianFill30d', 'Median fill (30 days)', 0.4]];
export default function AdminCities() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const q = useQuery({ queryKey: ['admin-cities'], queryFn: async () => (await base44.entities.City.filter({}, { sort: 'nameEn', limit: 100 })).items });
  if (user?.role !== 'admin') return <p className="page-shell py-16">{t('Only administrators can view this page.')}</p>;
  const recompute = async () => { setBusy(true); await base44.functions.invoke('recomputeCityLiquidity', {}); await q.refetch(); setBusy(false); };
  return <div className="page-shell py-12">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><h1 className="font-heading text-4xl">{t('City liquidity')}</h1><button onClick={recompute} disabled={busy} className="pill-button"><RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />{t('Recompute all')}</button></div>
    <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}><div className="grid gap-4 md:grid-cols-2">{(q.data || []).map((c) => <div key={c.id} className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between"><h2 className="font-heading text-xl">{c.nameEn}</h2><span className="rounded-full border border-border px-3 py-1 text-xs uppercase">{t(c.status)}</span></div>
      <ul className="mt-4 space-y-2 text-sm">{rules.map(([k, label, min]) => { const v = c[k] || 0; const ok = v >= min; return <li key={k} className="flex justify-between"><span>{t(label)}</span><span className={ok ? 'text-olive' : 'text-muted-foreground'}>{ok ? '✓' : '✗'} {k === 'medianFill30d' ? `${Math.round(v * 100)}% / 40%` : `${v} / ${min}`}</span></li>; })}</ul>
    </div>)}</div></QueryState>
  </div>;
}