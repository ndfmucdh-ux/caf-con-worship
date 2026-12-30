import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { money } from '@/components/admin/money';

// Fixed accounting: only sums unsettled platform_held bookings toward Pending Payout (no double-counting!)
export default function HostPayouts({ hostId }) {
  const { t, locale } = useLanguage();
  const bookings = useQuery({
    queryKey: ['host-held-bookings', hostId],
    queryFn: async () => (await base44.entities.Booking.filter({ host_id: hostId, status: { $in: ['paid', 'checked_in', 'no_show'] } }, { limit: 500 })).items || [],
  });
  const payouts = useQuery({
    queryKey: ['payouts', hostId],
    queryFn: async () => (await base44.entities.Payout.filter({ host_id: hostId }, { sort: '-paid_at', limit: 50 })).items || [],
  });

  const pending = (bookings.data || [])
    .filter((b) => (b.settlement_mode || 'platform_held') === 'platform_held' && !b.payout_id && !b.stripe_transfer_id)
    .reduce((s, b) => s + (b.host_net_cents || 0), 0);
  const paid = (payouts.data || []).filter((p) => p.status === 'paid').reduce((s, p) => s + (p.amount_cents || 0), 0);

  return (
    <section className="mb-10">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl bg-foreground p-6 text-background">
          <p className="eyebrow opacity-70">{t('Pending after event completion')}</p>
          <p className="mt-2 font-heading text-3xl">{money(pending, locale)}</p>
          <p className="mt-2 text-xs opacity-75">{t('Released via Stripe Connect 3–5 business days after verified completion.')}</p>
        </div>
        <div className="rounded-2xl border border-border bg-card p-6">
          <p className="eyebrow text-muted-foreground">{t('Paid out')}</p>
          <p className="mt-2 font-heading text-3xl">{money(paid, locale)}</p>
        </div>
      </div>
      <h2 className="mt-8 eyebrow text-muted-foreground">{t('Payout history')}</h2>
      <div className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {payouts.data?.length ? (
          payouts.data.map((p) => (
            <div key={p.id} className="flex min-h-14 items-center justify-between px-4 text-sm">
              <span>{new Date(p.paid_at || p.created_date).toLocaleDateString(locale)}{p.method ? ` · ${p.method}` : ''}</span>
              <span className="font-medium">{money(p.amount_cents, locale)}</span>
            </div>
          ))
        ) : (
          <p className="px-4 py-4 text-sm text-muted-foreground">{payouts.isPending ? t('One moment…') : t('No payouts yet.')}</p>
        )}
      </div>
    </section>
  );
}
