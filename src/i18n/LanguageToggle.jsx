import { Globe } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
export default function LanguageToggle({ className = '', light = false }) {
  const { lang, setLang, t } = useLanguage();
  const wrap = light ? 'border-cream/50 bg-espresso/40 backdrop-blur-md' : 'border-border';
  const idle = light ? 'text-cream hover:text-cream/80' : 'text-muted-foreground hover:text-foreground';
  const on = light ? 'bg-cream text-espresso' : 'bg-foreground text-background';
  return <div role="group" aria-label={t('Language')} className={`inline-flex items-center gap-1 rounded-full border p-1 text-xs ${wrap} ${className}`}><Globe className={`ml-1.5 h-3.5 w-3.5 ${light ? 'text-cream' : 'text-muted-foreground'}`} aria-hidden="true" />{['en', 'es'].map((code) => <button key={code} aria-pressed={lang === code} onClick={() => setLang(code)} className={`min-h-8 rounded-full px-2.5 font-semibold uppercase ${lang === code ? on : idle}`}>{code}</button>)}</div>;
}