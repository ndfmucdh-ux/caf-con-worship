import ImageUploadField from '@/components/gatherings/ImageUploadField';
import { useLanguage } from '@/i18n/LanguageContext';
export default function EventMedia({ form, setForm }) {
  const { t } = useLanguage();
  const set = (key) => (v) => setForm((f) => ({ ...f, [key]: v }));
  return <fieldset className="space-y-6 rounded-xl border border-border p-5"><legend className="px-2 text-sm font-medium">{t('Photos & branding')}</legend>
    <ImageUploadField label="Cover photo" hint="Replaces the standard cover. Wide images look best." value={form.cover_url} onChange={set('cover_url')} />
    <ImageUploadField label="Your logo" value={form.logo_url} onChange={set('logo_url')} />
    <ImageUploadField label="Sponsor logos" hint="Up to 8." value={form.sponsor_logos} onChange={set('sponsor_logos')} multiple max={8} />
    <ImageUploadField label="Flyers" hint="Up to 4." value={form.flyers} onChange={set('flyers')} multiple max={4} />
  </fieldset>;
}