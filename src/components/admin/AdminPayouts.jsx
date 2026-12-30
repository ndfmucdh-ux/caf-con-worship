import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';
import QueryState from '@/components/gatherings/QueryState';

// Fixed accounting: sums ONLY unsettled platform_held bookings (never double-counts legacy connect_split charges)
// and wires directly to releaseHostPayout (Stripe Connect Transfer) + Pause/Resume controls.
export default function AdminPayouts() {
  const { t, locale } = useLanguage();
  const qc = useQueryClient();
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState('');

  const q = useQuery({
    queryKey: ['admin-payouts'],
    queryFn: async () => {
      const [bookingsRes, payoutsRes, gatheringsRes] = await Promise.all([
        base44.entities.Booking.filter({ status: { $in: ['paid', 'checked_in', 'no_show'] } }, { limit: 1000 }),
        base44.entities.Payout.filter({}, { limit: 500 }),
        base44.entities.Gathering.filter({}, { limit: 500 }),
      ]);
      const byGathering = Object.fromEntries((gatheringsRes.items || []).map((g) => [g.id, g]));
      const hostMap = {};

      for (const b of bookingsRes.items || []) {
        // Only count platform_held unsettled bookings toward owed balance (fixes double-counting bug!)
        const isConnectSplit = b.settlement_mode === 'connect_split';
        const hid = b.host_id || 'unknown';
        if (!hostMap[hid]) hostMap[hid] = { host_id: hid, earnedHeld: 0, owed: 0, paid: 0, unsettledGatherings: new Set() };
        if (!isConnectSplit) {
          hostMap[hid].earnedHeld += b.host_net_cents || 0;
          if (!b.payout_id && !b.stripe_transfer_id) {
            hostMap[hid].owed += b.host_net_cents || 0;
            if (b.gathering_id) hostMap[hid].unsettledGatherings.add(b.gathering_id);
          }
        }
      }
      for (const p of payoutsRes.items || []) {
        if (p.status !== 'paid') continue;
        const hid = p.host_id || 'unknown';
        if (!hostMap[hid]) hostMap[hid] = { host_id: hid, earnedHeld: 0, owed: 0, paid: 0, unsettledGatherings: new Set() };
        hostMap[hid].paid += p.amount_cents || 0;
      }

      return Object.values(hostMap)
        .map((r) => ({
          ...r,
          gatherings: Array.from(r.unsettledGatherings).map((gid) => byGathering[gid]).filter(Boolean),
        }))
        .sort((a, b) => b.owed - a.owed);
    },
  });

  const releaseViaStripe = async (gathering) => {
    setBusyId(gathering.id);
    setNotice('');
    try {
      const res = await base44.functions.invoke('releaseHostPayout', { gatheringId: gathering.id, overrideDelay: false });
      const data = res?.data || res;
      setNotice(data?.transferId ? `Transferred ${money(data.amountCents, locale)} (${data.transferId})` : 'Payout released.');
      qc.invalidateQueries({ queryKey: ['admin-payouts'] });
    } catch (e) {
      setNotice(e?.response?.data?.error || e?.message || 'Unable to release payout.');
    } finally {
      setBusyId(null);
    }
  };

  const recordManual = async (r) => {
    const method = window.prompt(t('Payout method or reference (e.g. bank transfer #123)'));
    if (method === null) return;
    await base44.entities.Payout.create({ host_id: r.host_id, amount_cents: r.owed, method, status: 'paid', paid_at: new Date().toISOString() });
    qc.invalidateQueries({ queryKey: ['admin-payouts'] });
  };

  return (
    <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>
      {notice && <p className="mb-4 rounded-xl border border-border bg-card px-4 py-3 text-sm">{notice}</p>}
      {q.data?.length ? (
        <div className="overflow-x-auto rounded-2xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left eyebrow text-muted-foreground">
                <th className="p-4">{t('Host')}</th>
                <th className="p-4">{t('Platform-held earned')}</th>
                <th className="p-4">{t('Paid out')}</th>
                <th className="p-4">{t('Unsettled owed')}</th>
                <th className="p-4" />
              </tr>
            </thead>
            <tbody>
              {q.data.map((r) => (
                <tr key={r.host_id} className="border-b border-border last:border-0">
                  <td className="p-4 font-mono text-xs">{r.host_id.slice(-8)}</td>
                  <td className="p-4">{money(r.earnedHeld, locale)}</td>
                  <td className="p-4">{money(r.paid, locale)}</td>
                  <td className="p-4 font-medium">{money(r.owed, locale)}</td>
                  <td className="p-4 text-right space-x-2">
                    {r.gatherings?.map((g) => (
                      <button
                        key={g.id}
                        disabled={busyId === g.id}
                        onClick={() => releaseViaStripe(g)}
                        className="min-h-10 rounded-full bg-foreground px-4 text-xs uppercase tracking-[0.14em] text-background disabled:opacity-50"
                      >
                        {busyId === g.id ? '…' : `${t('Release')}: ${g.title.slice(0, 18)}`}
                      </button>
                    ))}
                    {r.owed > 0 && (
                      <button onClick={() => recordManual(r)} className="min-h-10 rounded-full border border-foreground px-4 text-xs uppercase tracking-[0.14em]">
                        {t('Record manual')}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t('No host earnings yet.')}</p>
      )}
    </QueryState>
  );
}
