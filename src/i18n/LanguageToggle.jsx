import { Globe } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
export default function LanguageToggle({ className = '' }) {
  const { lang, setLang, t } = useLanguage();
  return <div role="group" aria-label={t('Language')} className={`inline-flex items-center gap-1 rounded-full border border-border p-1 text-xs ${className}`}><Globe className="ml-1.5 h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />{['en', 'es'].map((code) => <button key={code} aria-pressed={lang === code} onClick={() => setLang(code)} className={`min-h-8 rounded-full px-2.5 font-semibold uppercase ${lang === code ? 'bg-foreground text-background' : 'text-muted-foreground hover:text-foreground'}`}>{code}</button>)}</div>;
}