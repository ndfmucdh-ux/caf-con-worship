import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/i18n/LanguageContext';
export default function RoleSelect({ value, onChange }) {
  const { t } = useLanguage();
  return <Select value={value} onValueChange={onChange}>
    <SelectTrigger aria-label={t('Role')} className="h-11 w-36 rounded-full border-border bg-background px-5 text-xs uppercase tracking-[0.15em]"><SelectValue /></SelectTrigger>
    <SelectContent className="rounded-xl border-border bg-card">
      <SelectItem value="user" className="min-h-11 text-xs uppercase tracking-[0.15em]">{t('Member')}</SelectItem>
      <SelectItem value="admin" className="min-h-11 text-xs uppercase tracking-[0.15em]">{t('Admin')}</SelectItem>
    </SelectContent>
  </Select>;
}