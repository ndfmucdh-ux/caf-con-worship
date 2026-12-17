import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';
import useReports from '@/components/admin/reports/useReports';
import TrendChart from '@/components/admin/reports/TrendChart';

const Stat = ({ label, value, hint }) => <div className="rounded-xl border border-border bg-card p-5"><p className="eyebrow">{label}</p><p className="mt-3 font-heading text-3xl">{value}</p>{hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}</div>;
const Panel = ({ title, children }) => <section className="rounded-xl border border-border bg-card p-5"><h2 className="mb-4 font-heading text-xl">{title}</h2>{children}</section>;

export default function AdminReports() {
  const { t, locale } = useLanguage();
  const { data: d, isPending, dataUpdatedAt } = useReports();
  if (isPending) return <p className="text-sm text-muted-foreground">{t('Loading…')}</p>;
  const m = (c) => money(c, locale);
  const total = d.commission + d.fees + d.vendorCommission + d.subRevenue;
  const trend = d.trend.map((x) => ({ ...x, earnings: x.earnings / 100 }));
  const usd = (v) => money(v * 100, locale);
  return <div className="space-y-8">
    <p className="flex items-center gap-2 text-xs text-muted-foreground"><span className="h-2 w-2 animate-pulse rounded-full bg-accent" />{t('Live')} · {t('Updated')} {new Date(dataUpdatedAt).toLocaleTimeString(locale)}</p>
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Stat label={t('Total earnings')} value={m(total)} hint={t('Commissions, fees and subscriptions')} />
      <Stat label={t('Subscription revenue')} value={m(d.subRevenue)} />
      <Stat label={t('Paid to hosts')} value={m(d.paidOut)} hint={`${t('Processing')}: ${m(d.processing)}`} />
      <Stat label={t('Tickets sold')} value={d.attendeeCount} />
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Panel title={t('Earnings per week')}><TrendChart data={trend} locale={locale} format={usd} series={[['earnings', t('Earnings'), 'hsl(var(--primary))']]} /></Panel>
      <Panel title={t('Attendance per week')}><TrendChart data={d.trend} locale={locale} series={[['tickets', t('Tickets'), 'hsl(var(--accent))'], ['rsvps', t('RSVPs'), 'hsl(var(--caramel))']]} /></Panel>
    </div>
    <Panel title={t('Payouts and vendors')}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label={t('Ticket proceeds owed to hosts')} value={m(d.ticketNet)} />
        <Stat label={t('Vendor spot payments')} value={m(d.vendorGross)} />
        <Stat label={t('Vendor payments to hosts')} value={m(d.vendorHostNet)} />
        <Stat label={t('Refunded tickets')} value={m(d.refunds)} />
      </div>
    </Panel>
  </div>;
}