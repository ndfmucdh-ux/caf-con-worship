import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Loader2, Search } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import QueryState from '@/components/gatherings/QueryState';
import { useLanguage } from '@/i18n/LanguageContext';
export default function CheckInRoster({ eventId }) {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState('');
  const q = useQuery({ queryKey: ['roster', eventId], queryFn: async () => (await base44.entities.Booking.filter({ gathering_id: eventId, status: { $in: ['paid', 'checked_in'] } }, { sort: 'guest_name', limit: 500 })).items });
  const list = (q.data || []).filter((b) => b.guest_name.toLowerCase().includes(search.toLowerCase()) || b.guest_email.includes(search.toLowerCase()));
  const toggle = async (b) => { setBusy(b.id); await base44.functions.invoke('checkInBooking', { bookingId: b.id, undo: b.status === 'checked_in' }); await q.refetch(); setBusy(''); };
  const inCount = (q.data || []).filter((b) => b.status === 'checked_in').reduce((a, b) => a + b.qty, 0);
  const total = (q.data || []).reduce((a, b) => a + b.qty, 0);
  return <section className="mt-10 rounded-2xl border border-border bg-card p-5 sm:p-6">
    <div className="flex flex-wrap items-end justify-between gap-3"><h2 className="font-heading text-2xl">{t('Door check-in')}</h2><p className="text-sm text-muted-foreground">{t('{n} of {total} checked in', { n: inCount, total })}</p></div>
    <label className="relative mt-5 block"><Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" /><input aria-label={t('Search guests')} placeholder={t('Search guests')} value={search} onChange={(e) => setSearch(e.target.value)} className="h-14 w-full rounded-full border border-input bg-background pl-12 pr-4 text-base" /></label>
    <QueryState loading={q.isPending} error={q.isError} retry={q.refetch}>{list.length ? <ul className="mt-4 space-y-2">{list.map((b) => { const done = b.status === 'checked_in'; return <li key={b.id}><button onClick={() => toggle(b)} disabled={busy === b.id} aria-pressed={done} className={`flex min-h-16 w-full items-center justify-between gap-3 rounded-xl border px-4 text-left ${done ? 'border-olive bg-olive/10' : 'border-border bg-background'}`}><span><span className="block font-medium">{b.guest_name} · {b.qty}×</span><span className="text-xs text-muted-foreground">{done ? t('Checked in') : t('Tap to check in')}</span></span>{busy === b.id ? <Loader2 className="h-5 w-5 animate-spin" /> : <span className={`flex h-9 w-9 items-center justify-center rounded-full border ${done ? 'border-olive bg-olive text-cream' : 'border-border'}`}>{done && <Check className="h-5 w-5" />}</span>}</button></li>; })}</ul> : <p className="mt-4 text-sm text-muted-foreground">{t('No paid guests yet. Share your gathering link to fill spots.')}</p>}</QueryState>
  </section>;
}