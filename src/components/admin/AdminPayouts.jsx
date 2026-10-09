import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';
import QueryState from '@/components/gatherings/QueryState';
export default function AdminPayouts() {
  const { t, locale } = useLanguage();
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ['admin-payouts'], queryFn: async () => {
    const [earned, paid] = await Promise.all([
      base44.entities.Booking.aggregate({ query: { status: { $in: ['paid', 'checked_in', 'no_show'] } }, groupBy: 'host_id', sum: 'host_net_cents' }),
      base44.entities.Payout.aggregate({ groupBy: 'host_id', sum: 'amount_cents' }),
    ]);
    const paidBy = Object.fromEntries(paid.rows.map((r) => [r.host_id, r.sum_amount_cents]));
    return earned.rows.map((r) => ({ host_id: r.host_id, earned: r.sum_host_net_cents || 0, paid: paidBy[r.host_id] || 0 })).map((r) => ({ ...r, owed: r.earned - r.paid })).sort((a, b) => b.owed - a.owed);
  } });
  const record = async (r) => {
    const method = window.prompt(t('Payout method or reference (e.g. bank transfer #123)'));
    if (method === null) return;
    await base44.entities.Payout.create({ host_id: r.host_id, amount_cents: r.owed, method, status: 'paid', paid_at: new Date().toISOString() });
    qc.invalidateQueries({ queryKey: ['admin-payouts'] });
  };
  return <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>
    {q.data?.length ? <div className="overflow-x-auto rounded-2xl border border-border bg-card"><table className="w-full text-sm"><thead><tr className="border-b border-border text-left eyebrow text-muted-foreground"><th className="p-4">{t('Host')}</th><th className="p-4">{t('Earned')}</th><th className="p-4">{t('Paid out')}</th><th className="p-4">{t('Owed')}</th><th className="p-4" /></tr></thead>
      <tbody>{q.data.map((r) => <tr key={r.host_id} className="border-b border-border last:border-0"><td className="p-4 font-mono text-xs">{r.host_id.slice(-8)}</td><td className="p-4">{money(r.earned, locale)}</td><td className="p-4">{money(r.paid, locale)}</td><td className="p-4 font-medium">{money(r.owed, locale)}</td><td className="p-4 text-right">{r.owed > 0 && <button onClick={() => record(r)} className="min-h-10 rounded-full border border-foreground px-4 text-xs uppercase tracking-[0.15em]">{t('Record payout')}</button>}</td></tr>)}</tbody></table></div>
      : <p className="text-sm text-muted-foreground">{t('No host earnings yet.')}</p>}
  </QueryState>;
}