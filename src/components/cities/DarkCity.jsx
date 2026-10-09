import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import CityWaitlistForm from '@/components/cities/CityWaitlistForm';
import { useLanguage } from '@/i18n/LanguageContext';
export default function DarkCity({ city, liveCities }) {
  const { t } = useLanguage();
  return <div className="grid gap-10 md:grid-cols-2">
    <div>
      <p className="text-base leading-7 text-muted-foreground">{t('We’re still gathering hosts here. We only open a city once there’s enough happening every week to be worth your time.')}</p>
      <Link to="/host" className="pill-button mt-7">{t('Bring your community')} <ArrowUpRight className="h-4 w-4" /></Link>
      {liveCities.length > 0 && <div className="mt-8"><p className="eyebrow text-primary">{t('Open near you')}</p><div className="mt-3 flex flex-wrap gap-2">{liveCities.map((c) => <Link key={c.id} to={`/cities/${c.slug}`} className="min-h-11 rounded-full border border-border px-4 py-2.5 text-sm hover:bg-muted">{c.nameEn}</Link>)}</div></div>}
    </div>
    <CityWaitlistForm city={city} />
  </div>;
}