import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import { money } from '@/components/admin/money';
import { useLanguage } from '@/i18n/LanguageContext';
export default function AdminBookings({ hostId }) {
  const { t, locale } = useLanguage();
  const q = useQuery({ queryKey: ['bookings', hostId || 'all'], queryFn: async () => (await base44.entities.Booking.filter(hostId ? { host_id: hostId, status: { $ne: 'pending' } } : { status: { $ne: 'pending' } }, { sort: '-created_date', limit: 50 })).items });
  return <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>{q.data?.length ? <ul className="space-y-3">{q.data.map((b) => <li key={b.id} className="rounded-xl border border-border bg-card p-4 text-sm">
    <div className="flex flex-wrap justify-between gap-2"><span className="font-medium">{b.guest_name} · {b.qty}×</span><span className="text-xs uppercase tracking-wider">{t(b.status)} · {t(b.source)}</span></div>
    <p className="mt-1 text-xs text-muted-foreground">{b.guest_email}</p>
    <dl className="mt-3 grid grid-cols-2 gap-2 text-xs sm:grid-cols-5">{[['Gross', b.subtotal_cents], ['Service fee', b.consumer_fee_cents], ['Discovery fee', b.discovery_fee_cents], ['Processing', b.processing_fee_cents], ['Host net', b.host_net_cents]].map(([l, v]) => <div key={l}><dt className="text-muted-foreground">{t(l)}</dt><dd className="font-medium">{money(v, locale)}</dd></div>)}</dl>
  </li>)}</ul> : <p className="text-sm text-muted-foreground">{t('No paid bookings yet.')}</p>}</QueryState>;
}