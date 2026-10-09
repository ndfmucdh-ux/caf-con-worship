import { Coffee, Music2, Heart, Users, ArrowUpRight } from 'lucide-react';
import { categories } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
const icons = [Coffee, Heart, Music2, Users];
const notes = ['A cup and a real connection', 'Lift your voice. Fill your soul.', 'Good music, closer together', 'New faces. Shared belonging.'];
export default function CategoryStrip({ selected, onSelect }) {
  const { t } = useLanguage();
  return <section aria-label={t('Explore by gathering type')} className="border-y border-border/70 bg-muted/50"><div className="page-shell grid grid-cols-2 py-6 md:grid-cols-4">{categories.map((category, i) => { const Icon = icons[i]; return <button key={category} onClick={() => { onSelect(selected === category ? 'All gatherings' : category); document.getElementById('gatherings')?.scrollIntoView({ behavior: 'smooth' }); }} className={`group flex min-h-20 items-center gap-3 rounded-lg p-3 text-left transition-colors sm:p-4 ${selected === category ? 'bg-secondary/60' : 'hover:bg-secondary/30'}`}><Icon className="h-6 w-6 shrink-0 text-primary" strokeWidth={1.3} /><div><h2 className="text-xs font-semibold sm:text-sm">{t(category)}</h2><p className="mt-1.5 hidden text-[11px] text-muted-foreground lg:block">{t(notes[i])}</p></div><ArrowUpRight className="ml-auto hidden h-3.5 w-3.5 text-muted-foreground xl:block" /></button>; })}</div></section>;
}