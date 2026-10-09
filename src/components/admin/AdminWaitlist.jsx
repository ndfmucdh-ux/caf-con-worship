import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import { useLanguage } from '@/i18n/LanguageContext';
export default function AdminWaitlist() {
  const { t } = useLanguage();
  const q = useQuery({ queryKey: ['admin-waitlist'], queryFn: async () => {
    const [w, c] = await Promise.all([base44.entities.CityWaitlist.filter({}, { sort: '-created_date', limit: 200 }), base44.entities.City.filter({}, { limit: 100, fields: ['nameEn'] })]);
    const names = Object.fromEntries(c.items.map((x) => [x.id, x.nameEn]));
    return w.items.map((x) => ({ ...x, city: names[x.cityId] || '' }));
  } });
  const exportCsv = () => {
    const rows = [['city', 'email', 'phone', 'locale', 'wants_to_host', 'date'], ...q.data.map((x) => [x.city, x.email, x.phone || '', x.locale, x.wantsToHost, x.created_date])];
    const url = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: 'waitlist.csv' }).click();
  };
  return <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>{q.data?.length ? <div className="space-y-3">
    <button onClick={exportCsv} className="pill-button"><Download className="h-4 w-4" />{t('Export CSV')}</button>
    <ul className="space-y-2">{q.data.map((x) => <li key={x.id} className="flex flex-wrap justify-between gap-2 rounded-xl border border-border bg-card p-4 text-sm"><span>{x.email}{x.phone ? ' · ' + x.phone : ''}</span><span className="text-xs text-muted-foreground">{x.city} · {x.locale.toUpperCase()}{x.wantsToHost ? ' · ' + t('Wants to host') : ''}</span></li>)}</ul>
  </div> : <p className="text-sm text-muted-foreground">{t('No waitlist signups yet.')}</p>}</QueryState>;
}