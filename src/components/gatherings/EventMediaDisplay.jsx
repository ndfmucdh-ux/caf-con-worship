import { Image } from '@/components/ui/image';
import { useLanguage } from '@/i18n/LanguageContext';
export default function EventMediaDisplay({ event }) {
  const { t } = useLanguage();
  const sponsors = event.sponsor_logos || [], flyers = event.flyers || [];
  if (!sponsors.length && !flyers.length) return null;
  return <div className="mt-10 space-y-8">
    {flyers.length > 0 && <div><h2 className="font-heading text-2xl">{t('Flyers')}</h2><div className="mt-4 grid gap-4 sm:grid-cols-2">{flyers.map((url) => <a key={url} href={url} target="_blank" rel="noopener noreferrer"><Image src={url} alt={t('Flyer')} fittingType="fit" className="w-full rounded-xl border border-border" /></a>)}</div></div>}
    {sponsors.length > 0 && <div><p className="eyebrow">{t('Sponsored by')}</p><div className="mt-4 flex flex-wrap items-center gap-6">{sponsors.map((url) => <Image key={url} src={url} alt={t('Sponsor logo')} fittingType="fit" className="h-14 w-28 object-contain" />)}</div></div>}
  </div>;
}