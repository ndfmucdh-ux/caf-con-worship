import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import { useLanguage } from '@/i18n/LanguageContext';
const usd = (c) => `$${((c || 0) / 100).toFixed(2)}`;
const day = (d) => (d ? String(d).slice(0, 10) : '—');
function Block({ title, q, empty, row }) {
  const { t } = useLanguage();
  const items = q.data || [];
  return <section className="rounded-2xl border border-border bg-card p-5">
    <h2 className="font-heading text-xl">{t(title)}</h2>
    <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>
      {items.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">{t(empty)}</p> : <ul className="mt-4 space-y-2">{items.map((x) => <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3 text-sm">{row(x)}</li>)}</ul>}
    </QueryState>
  </section>;
}
export default function AdminPartners() {
  const { t } = useLanguage();
  const vendors = useQuery({ queryKey: ['admin-vendor-bookings'], queryFn: async () => (await base44.entities.VendorBooking.filter({ status: { $in: ['paid', 'refunded'] } }, { sort: '-created_date', limit: 50 })).items });
  const members = useQuery({ queryKey: ['admin-memberships'], queryFn: async () => (await base44.entities.Membership.list({ sort: '-created_date', limit: 100 })).items });
  const accounts = useQuery({ queryKey: ['admin-connect'], queryFn: async () => (await base44.entities.ConnectAccount.list({ sort: '-created_date', limit: 100 })).items });
  return <div className="space-y-6">
    <Block title="Vendor spot payments" q={vendors} empty="No vendor payments yet." row={(v) => <><span>{v.business_name} · <span className="text-muted-foreground">{v.vendor_email}</span></span><span>{usd(v.amount_cents)} · {t('Platform')} {usd(v.commission_cents)} · {t('Host')} {usd(v.host_net_cents)} · {t(v.status)}</span></>} />
    <Block title="Memberships and vendor plans" q={members} empty="No paid memberships yet." row={(m) => <><span>{m.user_email || m.user_id} · <span className="text-muted-foreground">{m.plan} ({t(m.audience)})</span></span><span>{t(m.status)} · {t('Renews')} {day(m.current_period_end)}{m.cancel_at_period_end ? ` · ${t('Cancels at period end')}` : ''}</span></>} />
    <Block title="Hosts with payout accounts" q={accounts} empty="No host has connected a bank account yet." row={(a) => <><span className="text-muted-foreground">{a.user_id}</span><span>{a.charges_enabled && a.payouts_enabled ? t('Payouts active') : t('Setup incomplete')}</span></>} />
  </div>;
}