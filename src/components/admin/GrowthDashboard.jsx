import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import GrowthStat from '@/components/admin/GrowthStat';
import { useLanguage } from '@/i18n/LanguageContext';
const MONTHS = 6;
export default function GrowthDashboard() {
  const { t, locale } = useLanguage();
  const q = useQuery({ queryKey: ['admin-growth'], queryFn: async () => {
    const since = new Date(); since.setMonth(since.getMonth() - (MONTHS - 1), 1); since.setHours(0, 0, 0, 0);
    const active = new Date(Date.now() - 90 * 864e5).toISOString();
    const bucket = (field) => ({ dateBucket: { field, unit: 'month' } });
    const [rsvps, hosts, activeHosts, checkins] = await Promise.all([
      base44.entities.RSVP.aggregate({ query: { status: 'going', created_date: { $gte: since.toISOString() } }, ...bucket('created_date') }),
      base44.entities.Gathering.aggregate({ query: { is_sample: { $ne: true }, starts_at: { $gte: since.toISOString() } }, ...bucket('starts_at'), countDistinct: 'created_by_id' }),
      base44.entities.Gathering.aggregate({ query: { is_sample: { $ne: true }, starts_at: { $gte: active } }, countDistinct: 'created_by_id' }),
      base44.entities.Booking.aggregate({ query: { status: 'checked_in', created_date: { $gte: since.toISOString() } }, ...bucket('created_date'), sum: 'qty' }),
    ]);
    const months = Array.from({ length: MONTHS }, (_, i) => { const d = new Date(since); d.setMonth(since.getMonth() + i); return d; });
    const pick = (res, field, key) => { const m = Object.fromEntries((res.rows || []).map((r) => [String(r[field]).slice(0, 7), r[key] || 0])); return months.map((d) => m[d.toISOString().slice(0, 7)] || 0); };
    const label = (d) => new Intl.DateTimeFormat(locale, { month: 'short' }).format(d);
    const r = pick(rsvps, 'created_date', 'count'), h = pick(hosts, 'starts_at', 'count_distinct_created_by_id'), c = pick(checkins, 'created_date', 'sum_qty');
    const toSeries = (arr) => arr.map((value, i) => ({ value, label: label(months[i]) }));
    return { rsvps: toSeries(r), hosts: toSeries(h), attendance: toSeries(r.map((v, i) => v + c[i])), activeHosts: activeHosts.rows?.[0]?.count_distinct_created_by_id || 0 };
  } });
  const d = q.data;
  const sum = (s) => s.reduce((a, x) => a + x.value, 0);
  return <section aria-label={t('Community growth')} className="space-y-4">
    <div className="flex items-end justify-between"><h2 className="font-heading text-xl">{t('Community growth')}</h2><p className="eyebrow text-muted-foreground">{t('Last 6 months')}</p></div>
    {q.isPending ? <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="h-40 animate-pulse rounded-3xl bg-muted" />)}</div>
      : q.isError ? <p className="text-sm text-destructive">{t('We couldn’t load growth numbers.')} <button className="underline" onClick={() => q.refetch()}>{t('Try again')}</button></p>
      : <div className="grid gap-4 md:grid-cols-3">
        <GrowthStat index={0} label="Total RSVPs" value={sum(d.rsvps)} hint="Free RSVPs, by month" series={d.rsvps} />
        <GrowthStat index={1} label="Active hosts" value={d.activeHosts} hint="Hosted in the last 90 days" series={d.hosts} color="hsl(var(--olive))" />
        <GrowthStat index={2} label="Attendance" value={sum(d.attendance)} hint="RSVPs plus checked-in guests" series={d.attendance} color="hsl(var(--caramel))" />
      </div>}
  </section>;
}