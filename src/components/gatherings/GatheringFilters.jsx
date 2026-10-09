import { Search, MapPin } from 'lucide-react';
import { categories } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function GatheringFilters({ category, setCategory, search, setSearch, city, setCity, cities }) {
  const { t } = useLanguage();
  return <div className="mb-8 space-y-5">
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-2 sm:flex-row">
      <label className="flex min-h-11 flex-1 items-center gap-3 px-3"><Search className="h-4 w-4 text-muted-foreground" /><span className="sr-only">{t('Search gatherings')}</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Find your kind of gathering…')} className="w-full bg-transparent text-sm outline-offset-4 placeholder:text-muted-foreground" /></label>
      <label className="flex min-h-11 items-center gap-2 border-t border-border px-3 sm:border-l sm:border-t-0"><MapPin className="h-4 w-4 text-primary" /><span className="sr-only">{t('Filter by city')}</span><select value={city} onChange={(e) => setCity(e.target.value)} className="min-h-11 w-full bg-card text-sm sm:w-44"><option value="">{t('All locations')}</option>{cities.map((item) => <option key={item}>{item}</option>)}</select></label>
    </div>
    <div className="flex flex-wrap gap-2" aria-label={t('Gathering categories')}>{['All gatherings', ...categories].map((item) => <button key={item} aria-pressed={category === item} onClick={() => setCategory(item)} className={`min-h-10 rounded-full border px-4 py-2 text-xs transition-colors ${category === item ? 'border-foreground bg-foreground text-background' : 'border-border bg-transparent text-muted-foreground hover:border-foreground/40'}`}>{t(item)}</button>)}</div>
  </div>;
}