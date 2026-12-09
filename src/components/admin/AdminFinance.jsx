import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';
const E = base44.entities;
const sum = async (entity, query, field) => (await E[entity].aggregate({ query, sum: [field] })).rows?.[0]?.[`sum_${field}`] || 0;
const PAID = { status: { $in: ['paid', 'checked_in'] } };
async function load() {
  const [gross, commission, fees, refundedTickets, vendorGross, vendorCommission, subRevenue, refundEvents, active, pastDue, canceled, tickets] = await Promise.all([
    sum('Booking', PAID, 'subtotal_cents'), sum('Booking', PAID, 'discovery_fee_cents'), sum('Booking', PAID, 'consumer_fee_cents'), sum('Booking', { status: 'refunded' }, 'total_cents'),
    sum('VendorBooking', { status: 'paid' }, 'amount_cents'), sum('VendorBooking', { status: 'paid' }, 'commission_cents'),
    sum('BillingEvent', { type: 'payment_succeeded' }, 'amount_cents'), sum('BillingEvent', { type: 'refund' }, 'amount_cents'),
    E.Membership.count({ status: 'active' }), E.Membership.count({ status: 'past_due' }), E.Membership.count({ status: 'canceled' }), E.Booking.count(PAID),
  ]);
  return { gross, commission, fees, refundedTickets, vendorGross, vendorCommission, subRevenue, refundEvents, active, pastDue, canceled, tickets };
}
const labels = { payment_succeeded: 'Payment received', payment_failed: 'Failed payment', cancellation: 'Cancellation', downgraded: 'Switched to free plan', refund: 'Refund', subscription_started: 'New subscription' };
export default function AdminFinance() {
  const { t, locale } = useLanguage();
  const [type, setType] = useState('');
  const s = useQuery({ queryKey: ['admin-finance'], queryFn: load });
  const ev = useQuery({ queryKey: ['admin-billing-events', type], queryFn: async () => (await E.BillingEvent.filter(type ? { type } : {}, { sort: '-created_date', limit: 50 })).items });
  const d = s.data;
  const cards = d ? [['Ticket sales', money(d.gross, locale)], ['Platform commission on tickets', money(d.commission, locale)], ['Buyer service fees', money(d.fees, locale)], ['Vendor spot payments', money(d.vendorGross, locale)], ['Commission on vendor spots', money(d.vendorCommission, locale)], ['Subscription revenue', money(d.subRevenue, locale)], ['Refunds', money(d.refundedTickets + d.refundEvents, locale)], ['Tickets sold', d.tickets], ['Active subscriptions', d.active], ['Failed payments in grace period', d.pastDue], ['Canceled subscriptions', d.canceled]] : [];
  return <div className="space-y-8">
    {s.isPending ? <p className="text-sm text-muted-foreground">{t('Loading…')}</p> : <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([l, v]) => <div key={l} className="rounded-xl border border-border bg-card p-5"><p className="eyebrow">{t(l)}</p><p className="mt-3 font-heading text-3xl">{v}</p></div>)}</div>}
    <section><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="font-heading text-2xl">{t('Billing activity')}</h2><select aria-label={t('Filter')} className="form-select" value={type} onChange={(e) => setType(e.target.value)}><option value="">{t('All')}</option>{Object.entries(labels).map(([k, l]) => <option key={k} value={k}>{t(l)}</option>)}</select></div>
      {ev.data?.length ? <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-xs uppercase tracking-wider text-muted-foreground"><tr><th className="py-2 pr-4">{t('Date')}</th><th className="pr-4">{t('Event')}</th><th className="pr-4">{t('Who')}</th><th className="pr-4">{t('Plan')}</th><th className="pr-4">{t('Amount')}</th><th>{t('Note')}</th></tr></thead><tbody className="divide-y divide-border">{ev.data.map((e) => <tr key={e.id}><td className="py-2 pr-4">{new Date(e.created_date).toLocaleDateString(locale)}</td><td className="pr-4">{t(labels[e.type] || e.type)}</td><td className="pr-4">{e.email || '-'}</td><td className="pr-4">{e.plan_key || '-'}</td><td className="pr-4">{e.amount_cents ? money(e.amount_cents, locale) : '-'}</td><td>{e.note || ''}</td></tr>)}</tbody></table></div> : <p className="text-sm text-muted-foreground">{t('Nothing here yet.')}</p>}
    </section>
  </div>;
}