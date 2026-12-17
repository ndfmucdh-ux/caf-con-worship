import { createContext, useContext, useEffect, useState } from 'react';
import es0 from '@/i18n/es';
import es2 from '@/i18n/es2';
import es3 from '@/i18n/es3';
import es4 from '@/i18n/es4';
const es = { ...es0, ...es2, ...es3, ...es4 };

const LanguageContext = createContext({ lang: 'en', setLang: () => {}, t: (s) => s, locale: 'en-US' });

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem('ccw-lang') || (navigator.language?.startsWith('es') ? 'es' : 'en'));
  useEffect(() => { localStorage.setItem('ccw-lang', lang); document.documentElement.lang = lang; }, [lang]);
  const t = (text, vars = {}) => {
    const base = lang === 'es' ? es[text] ?? text : text;
    return Object.entries(vars).reduce((s, [k, v]) => s.replaceAll(`{${k}}`, v), base);
  };
  return <LanguageContext.Provider value={{ lang, setLang, t, locale: lang === 'es' ? 'es-ES' : 'en-US' }}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);