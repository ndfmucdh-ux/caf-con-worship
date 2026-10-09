import { Image } from '@/components/ui/image';
import BrandSelect from '@/components/ui/BrandSelect';
import { categories, covers, coverNames } from '@/components/brand/brand';
import { useLanguage } from '@/i18n/LanguageContext';
export default function EventAppearance({ form, setForm }) {
  const { t } = useLanguage();
  return <div className="space-y-6"><div className="form-label">{t('Gathering type')}<BrandSelect label={t('Gathering type')} value={form.category} onChange={(v) => setForm({ ...form, category: v })} options={categories.map((c) => [c, t(c)])} /></div><fieldset><legend className="mb-3 text-sm font-medium">{t('Choose a cover')}</legend><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{Object.entries(covers).map(([key, src]) => <label key={key} className={`cursor-pointer overflow-hidden rounded-xl border-2 ${form.image_key === key ? 'border-primary' : 'border-transparent'}`}><Image src={src} alt="" className="aspect-[1.5] w-full object-cover" /><span className="flex items-center gap-2 bg-muted px-3 py-2 text-xs"><input type="radio" name="cover" checked={form.image_key === key} onChange={() => setForm({ ...form, image_key: key })} />{t(coverNames[key])}</span></label>)}</div></fieldset></div>;
}