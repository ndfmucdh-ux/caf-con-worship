import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useLanguage } from '@/i18n/LanguageContext';
export default function EventFields({ form, setForm }) {
  const { t } = useLanguage();
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  return <div className="space-y-5">
    <label className="form-label">{t('Gathering name')}<Input required maxLength={120} value={form.title} onChange={change('title')} placeholder={t('A little coffee, a little worship')} /></label>
    <label className="form-label">{t('What can people expect?')}<Textarea required maxLength={5000} rows={5} value={form.description} onChange={change('description')} placeholder={t('Share the heart behind your gathering, what’s planned, and anything guests should bring.')} /></label>
    <div className="grid gap-5 sm:grid-cols-2"><label className="form-label">{t('Host or community name')}<Input required maxLength={100} value={form.host_name} onChange={change('host_name')} /></label><label className="form-label">{t('City')}<Input required maxLength={100} value={form.city} onChange={change('city')} placeholder={t('City, State')} /></label></div>
    <label className="form-label">{t('Venue & full address')}<Input required maxLength={180} value={form.venue} onChange={change('venue')} placeholder={t('Coffeehouse name, street address')} /></label>
    <div className="grid gap-5 sm:grid-cols-2"><label className="form-label">{t('Starts')}<Input required type="datetime-local" value={form.start} onChange={change('start')} /></label><label className="form-label">{t('Ends')}<Input required type="datetime-local" value={form.end} onChange={change('end')} /></label></div>
    <div className="grid gap-5 sm:grid-cols-2"><label className="form-label">{t('Ticket price (USD, 0 = free RSVP)')}<Input type="number" min="0" step="0.01" inputMode="decimal" value={form.price} onChange={change('price')} /></label><label className="form-label">{t('Capacity (optional)')}<Input type="number" min="1" inputMode="numeric" value={form.capacity} onChange={change('capacity')} /></label></div>
    <div className="grid gap-5 sm:grid-cols-2"><label className="form-label">{t('Waiver (English, optional)')}<Textarea maxLength={5000} rows={4} value={form.waiver_en} onChange={change('waiver_en')} /></label><label className="form-label">{t('Waiver (Spanish, optional)')}<Textarea maxLength={5000} rows={4} value={form.waiver_es} onChange={change('waiver_es')} /></label></div>
    <p className="text-sm text-muted-foreground">{t('Enter times in your device’s timezone: {tz}. Guests will see the gathering’s timezone.', { tz: Intl.DateTimeFormat().resolvedOptions().timeZone })}</p>
  </div>;
}