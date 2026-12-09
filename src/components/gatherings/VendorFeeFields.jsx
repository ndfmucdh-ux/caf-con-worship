import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/i18n/LanguageContext';
import { Input } from '@/components/ui/input';
export const useVendorSettings = () => useQuery({ queryKey: ['vendor-settings'], staleTime: 60_000, queryFn: async () => (await base44.entities.PlatformSettings.filter({ key: 'main' }, { limit: 1 })).items[0] || null });
export default function VendorFeeFields({ form, setForm }) {
  const { t } = useLanguage();
  const { data } = useVendorSettings();
  if (!data?.vendor_payments_enabled) return null;
  const change = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  return <div className="grid gap-5 sm:grid-cols-2"><label className="form-label">{t('Vendor spot fee (USD, 0 = no vendors)')}<Input type="number" min="0" step="0.01" inputMode="decimal" value={form.vendor_fee} onChange={change('vendor_fee')} /></label><label className="form-label">{t('Vendor spots available (optional)')}<Input type="number" min="1" inputMode="numeric" value={form.vendor_spots} onChange={change('vendor_spots')} /></label></div>;
}