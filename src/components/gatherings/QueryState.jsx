import { Loader2 } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
export default function QueryState({ loading, error, retry, children }) {
  const { t } = useLanguage();
  if (loading) return <div role="status" className="flex min-h-48 items-center justify-center gap-3 text-muted-foreground"><Loader2 className="h-5 w-5 animate-spin" /> {t('Finding your next gathering…')}</div>;
  if (error) return <div role="alert" className="rounded-2xl border border-destructive/20 p-8 text-center"><p>{t('We couldn’t load the gatherings.')}</p><button className="mt-3 min-h-11 underline" onClick={retry}>{t('Try again')}</button></div>;
  return children;
}