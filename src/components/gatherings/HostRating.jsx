import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Star } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
export default function HostRating({ event }) {
  const { user } = useAuth();
  const { t } = useLanguage();
  const qc = useQueryClient();
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [state, setState] = useState('');
  const host = event.created_by_id;
  const summary = useQuery({ queryKey: ['host-rating', host], queryFn: async () => (await base44.entities.Review.aggregate({ query: { host_id: host }, avg: 'rating' })).rows?.[0] });
  const ended = new Date(event.ends_at) < new Date();
  const mine = useQuery({ queryKey: ['my-review', event.id, user?.id], enabled: !!user && ended && !event.is_sample && user.id !== host, queryFn: async () => {
    const [rev, rsvp, bk] = await Promise.all([
      base44.entities.Review.filter({ gathering_id: event.id, created_by_id: user.id }, { limit: 1 }),
      base44.entities.RSVP.filter({ gathering_id: event.id, created_by_id: user.id, status: 'going' }, { limit: 1 }),
      base44.entities.Booking.filter({ gathering_id: event.id, member_id: user.id, status: { $in: ['paid', 'checked_in'] } }, { limit: 1 }),
    ]);
    return { reviewed: rev.items.length > 0, attended: rsvp.items.length + bk.items.length > 0 };
  } });
  const submit = async (e) => {
    e.preventDefault(); setState('saving');
    try {
      await base44.entities.Review.create({ gathering_id: event.id, host_id: host, rating: stars, comment: comment.trim(), reviewer_name: user.full_name || '' });
      setState('done'); qc.invalidateQueries({ queryKey: ['host-rating', host] }); qc.invalidateQueries({ queryKey: ['my-review'] });
    } catch { setState('error'); }
  };
  const s = summary.data;
  return <div className="mt-8 rounded-2xl border border-border bg-card p-5">
    <p className="eyebrow text-muted-foreground">{t('Host rating')}</p>
    <p className="mt-2 flex items-center gap-2 text-sm">{s?.count ? <><Star className="h-4 w-4 fill-caramel text-caramel" /><span className="font-heading text-2xl">{s.avg_rating.toFixed(1)}</span><span className="text-muted-foreground">{t('{n} reviews', { n: s.count })}</span></> : <span className="text-muted-foreground">{t('No reviews yet.')}</span>}</p>
    {state === 'done' ? <p role="status" className="mt-4 text-sm text-accent">{t('Thank you for rating your host.')}</p>
      : mine.data?.attended && !mine.data.reviewed && <form onSubmit={submit} className="mt-5 space-y-3">
        <p className="text-sm font-medium">{t('How was your host?')}</p>
        <div className="flex gap-1" role="radiogroup" aria-label={t('How was your host?')}>{[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={stars === n} aria-label={`${n}`} onClick={() => setStars(n)} className="min-h-11 min-w-11"><Star className={`mx-auto h-7 w-7 ${n <= stars ? 'fill-caramel text-caramel' : 'text-latte'}`} /></button>)}</div>
        <textarea rows={3} maxLength={1000} value={comment} onChange={(e) => setComment(e.target.value)} placeholder={t('Share a few words (optional)')} className="w-full rounded-lg border border-input bg-background px-3 py-3 text-base" />
        {state === 'error' && <p role="alert" className="text-sm text-destructive">{t('Something went wrong. Please try again.')}</p>}
        <button disabled={!stars || state === 'saving'} className="pill-button">{t('Submit review')}</button>
      </form>}
  </div>;
}