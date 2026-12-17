import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';

const E = base44.entities;
const sum = async (entity, query, field) => (await E[entity].aggregate({ query, sum: [field] })).rows?.[0]?.[`sum_${field}`] || 0;
const PAID = { status: { $in: ['paid', 'checked_in'] } };
const WEEKS = 12;

const weekStart = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - x.getDay()); return x; };

async function load() {
  const since = weekStart(new Date(Date.now() - (WEEKS - 1) * 7 * 864e5));
  const [ticketNet, commission, fees, vendorGross, vendorCommission, subRevenue, refunds, paidOut, processing, vendorHostNet, attendeeCount, recent, rsvps, vendorRecent] = await Promise.all([
    sum('Booking', PAID, 'host_net_cents'), sum('Booking', PAID, 'discovery_fee_cents'), sum('Booking', PAID, 'consumer_fee_cents'),
    sum('VendorBooking', { status: 'paid' }, 'amount_cents'), sum('VendorBooking', { status: 'paid' }, 'commission_cents'),
    sum('BillingEvent', { type: 'payment_succeeded' }, 'amount_cents'), sum('Booking', { status: 'refunded' }, 'total_cents'),
    sum('Payout', { status: 'paid' }, 'amount_cents'), sum('Payout', { status: 'processing' }, 'amount_cents'),
    sum('VendorBooking', { status: 'paid' }, 'host_net_cents'), sum('Booking', PAID, 'qty'),
    E.Booking.filter({ ...PAID, created_date: { $gte: since.toISOString() } }, { sort: '-created_date', limit: 1000 }),
    E.RSVP.filter({ status: 'going', created_date: { $gte: since.toISOString() } }, { sort: '-created_date', limit: 1000 }),
    E.VendorBooking.filter({ status: 'paid', created_date: { $gte: since.toISOString() } }, { sort: '-created_date', limit: 500 }),
  ]);
  const buckets = {};
  for (let i = 0; i < WEEKS; i++) { const k = weekStart(new Date(since.getTime() + i * 7 * 864e5)).toISOString().slice(0, 10); buckets[k] = { week: k, tickets: 0, rsvps: 0, earnings: 0 }; }
  const put = (list, fn) => list.items.forEach((r) => { const b = buckets[weekStart(r.created_date).toISOString().slice(0, 10)]; if (b) fn(b, r); });
  put(recent, (b, r) => { b.tickets += r.qty || 1; b.earnings += (r.discovery_fee_cents || 0) + (r.consumer_fee_cents || 0); });
  put(rsvps, (b) => { b.rsvps += 1; });
  put(vendorRecent, (b, r) => { b.earnings += r.commission_cents || 0; });
  return { ticketNet, commission, fees, vendorGross, vendorCommission, subRevenue, refunds, paidOut, processing, vendorHostNet, attendeeCount, trend: Object.values(buckets) };
}

export default function useReports() {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['admin-reports'], queryFn: load, refetchInterval: 30000 });
  useEffect(() => {
    const refresh = () => qc.invalidateQueries({ queryKey: ['admin-reports'] });
    const subs = ['Booking', 'RSVP', 'VendorBooking', 'Payout', 'BillingEvent'].map((n) => E[n].subscribe(refresh));
    return () => subs.forEach((u) => u());
  }, [qc]);
  return q;
}