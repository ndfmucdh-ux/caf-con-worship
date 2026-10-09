import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import { money } from '@/components/admin/money';
import { useLanguage } from '@/i18n/LanguageContext';
import GrowthDashboard from '@/components/admin/GrowthDashboard';
import GrowthStat from '@/components/admin/GrowthStat';
export default function AdminOverview() {
  const { t, locale } = useLanguage();
  const q = useQuery({ queryKey: ['admin-overview'], queryFn: async () => {
    const now = new Date().toISOString();
    const [gatherings, upcoming, rsvps, waitlist, cities, money_] = await Promise.all([
      base44.entities.Gathering.count({ is_sample: { $ne: true } }),
      base44.entities.Gathering.count({ status: 'published', starts_at: { $gte: now } }),
      base44.entities.RSVP.count({ status: 'going' }),
      base44.entities.CityWaitlist.count({}),
      base44.entities.City.aggregate({ groupBy: 'status' }),
      base44.entities.Booking.aggregate({ query: { status: { $in: ['paid', 'checked_in'] } }, groupBy: 'source', sum: ['total_cents', 'consumer_fee_cents', 'discovery_fee_cents', 'host_net_cents', 'qty'] }),
    ]);
    const rows = money_.rows || [];
    const sum = (k) => rows.reduce((a, r) => a + (r[k] || 0), 0);
    return { gatherings, upcoming, rsvps, waitlist, cities: cities.rows || [], gross: sum('sum_total_cents'), platform: sum('sum_consumer_fee_cents') + sum('sum_discovery_fee_cents'), hostNet: sum('sum_host_net_cents'), tickets: sum('sum_qty'), sources: rows };
  } });
  const d = q.data;
  const cash = (n) => money(Math.round(n), locale);
  return <div className="space-y-10"><GrowthDashboard /><QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>{d && <div className="space-y-8">
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[['Gross sales', d.gross, cash], ['Platform revenue', d.platform, cash], ['Owed to hosts', d.hostNet, cash], ['Tickets sold', d.tickets], ['Gatherings created', d.gatherings], ['Upcoming gatherings', d.upcoming], ['Free RSVPs', d.rsvps], ['Waitlist signups', d.waitlist]].map(([l, v, f], i) => <GrowthStat key={l} index={i} label={l} value={v} format={f} />)}</div>
    <div className="grid gap-4 md:grid-cols-2">
      <div className="rounded-2xl border border-border bg-card p-5"><h2 className="font-heading text-xl">{t('Sales by source')}</h2>{d.sources.length ? <ul className="mt-4 space-y-2 text-sm">{d.sources.map((r) => <li key={r.source} className="flex justify-between"><span>{t(r.source)}</span><span>{money(r.sum_total_cents, locale)}</span></li>)}</ul> : <p className="mt-4 text-sm text-muted-foreground">{t('No paid bookings yet.')}</p>}</div>
      <div className="rounded-2xl border border-border bg-card p-5"><h2 className="font-heading text-xl">{t('Cities by status')}</h2><ul className="mt-4 space-y-2 text-sm">{d.cities.map((r) => <li key={r.status} className="flex justify-between"><span>{t(r.status)}</span><span>{r.count}</span></li>)}</ul></div>
    </div>
  </div>}</QueryState></div>;
}