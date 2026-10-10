import { Search } from 'lucide-react';
import CityPicker from '@/components/gatherings/CityPicker';
import CategoryScroller from '@/components/gatherings/CategoryScroller';
import { useLanguage } from '@/i18n/LanguageContext';
export default function GatheringFilters({ category, setCategory, search, setSearch, city, setCity, cities }) {
  const { t } = useLanguage();
  return <div className="mb-8 space-y-5">
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-2 sm:flex-row">
      <label className="flex min-h-11 flex-1 items-center gap-3 px-3"><Search className="h-4 w-4 text-muted-foreground" /><span className="sr-only">{t('Search gatherings')}</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('Find your kind of gathering…')} className="w-full bg-transparent text-sm outline-offset-4 placeholder:text-muted-foreground" /></label>
      <CityPicker city={city} setCity={setCity} cities={cities} />
    </div>
    <CategoryScroller category={category} setCategory={setCategory} />
  </div>;
}