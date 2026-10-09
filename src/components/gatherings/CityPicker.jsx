import { useState } from 'react';
import { MapPin, LocateFixed, Loader2 } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { floridaCities, nearestCity } from '@/components/gatherings/floridaCities';
import { useLanguage } from '@/i18n/LanguageContext';
const ALL = '__all';
export default function CityPicker({ city, setCity, cities }) {
  const { t } = useLanguage();
  const [locating, setLocating] = useState(false);
  const options = [...new Set([...floridaCities.map((c) => c.name), ...cities])];
  const locate = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition((pos) => { setCity(nearestCity(pos.coords.latitude, pos.coords.longitude)); setLocating(false); }, () => setLocating(false));
  };
  return <div className="flex min-h-11 items-center gap-1 border-t border-border px-2 sm:border-l sm:border-t-0">
    <Select value={city || ALL} onValueChange={(v) => setCity(v === ALL ? '' : v)}>
      <SelectTrigger aria-label={t('Filter by city')} className="h-11 w-full gap-2 border-0 bg-transparent text-sm shadow-none focus:ring-0 sm:w-48"><MapPin className="h-4 w-4 shrink-0 text-primary" /><SelectValue /></SelectTrigger>
      <SelectContent className="rounded-xl border-border bg-card shadow-lg">
        <SelectItem value={ALL} className="rounded-lg py-2.5 text-sm focus:bg-muted">{t('All locations')}</SelectItem>
        {options.map((c) => <SelectItem key={c} value={c} className="rounded-lg py-2.5 text-sm focus:bg-muted">{c}</SelectItem>)}
      </SelectContent>
    </Select>
    <button type="button" onClick={locate} aria-label={t('Use my location')} title={t('Use my location')} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-primary hover:bg-muted">{locating ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}</button>
  </div>;
}