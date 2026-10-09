import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { categories } from '@/components/brand/brand';
import BrandSelect from '@/components/ui/BrandSelect';
import CrewCard from '@/components/crews/CrewCard';
import { useLanguage } from '@/i18n/LanguageContext';
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export default function CrewSuggestions({ user, mine, counts, busy, onToggle }) {
  const { t } = useLanguage();
  const [city, setCity] = useState(user.crew_city || '');
  const [interest, setInterest] = useState(user.crew_interest || categories[0]);
  const c = city.trim();
  const q = useQuery({ queryKey: ['crew-suggest', c, interest], queryFn: async () => {
    const or = [{ interest }]; if (c) or.push({ city: { $regex: `^${esc(c)}`, $options: 'i' } });
    const { items } = await base44.entities.Crew.filter({ $or: or }, { sort: '-created_date', limit: 30 });
    const cityMatch = (x) => c && x.city?.toLowerCase().startsWith(c.toLowerCase());
    return items.map((x) => ({ x, score: (cityMatch(x) ? 2 : 0) + (x.interest === interest ? 1 : 0) })).sort((a, b) => b.score - a.score).map((s) => s.x);
  } });
  const save = (patch) => base44.auth.updateMe(patch);
  const joined = new Set((mine || []).map((m) => m.crew_id));
  const list = (q.data || []).filter((x) => !joined.has(x.id)).slice(0, 3);
  return <section className="mb-12 rounded-3xl border border-border bg-card p-6 sm:p-8">
    <p className="eyebrow flex items-center gap-2 text-primary"><Sparkles className="h-3.5 w-3.5" />{t('Suggested for you')}</p>
    <h2 className="mt-2 font-heading text-2xl">{t('Crews that match you')}</h2>
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      <label className="form-label">{t('Your city')}<input value={city} placeholder={t('City, State')} onChange={(e) => setCity(e.target.value)} onBlur={() => save({ crew_city: c })} /></label>
      <div className="form-label">{t('Your interest')}<BrandSelect label={t('Your interest')} value={interest} onChange={(v) => { setInterest(v); save({ crew_interest: v }); }} options={categories.map((k) => [k, t(k)])} /></div>
    </div>
    {q.isPending ? <p className="mt-6 text-sm text-muted-foreground">{t('One moment…')}</p>
      : list.length ? <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{list.map((x) => <CrewCard key={x.id} crew={x} count={counts?.[x.id]} joined={false} busy={busy === x.id} canJoin onToggle={() => onToggle(x)} />)}</div>
      : <p className="mt-6 text-sm text-muted-foreground">{t('No matching crews yet. Start one for your city.')}</p>}
  </section>;
}