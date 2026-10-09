import { Link } from 'react-router-dom';
import BrandLogo from '@/components/brand/BrandLogo';
import { useLanguage } from '@/i18n/LanguageContext';
export default function SiteFooter() {
  const { t } = useLanguage();
  return <footer className="border-t border-border bg-muted/40"><div className="page-shell flex flex-col items-start justify-between gap-7 py-9 sm:flex-row sm:items-center"><div><BrandLogo /><p className="mt-1 pl-1 text-[11px] text-muted-foreground">{t('Good people. Greater presence.')}</p></div><nav aria-label={t('Footer navigation')} className="flex flex-wrap gap-6 text-xs text-muted-foreground"><Link to="/#gatherings" className="py-3 hover:text-primary">{t('Find a gathering')}</Link><Link to="/host" className="py-3 hover:text-primary">{t('Become a host')}</Link><Link to="/#our-story" className="py-3 hover:text-primary">{t('Our story')}</Link></nav></div><div className="page-shell flex flex-wrap justify-between gap-3 border-t border-border/70 py-5 text-[10px] text-muted-foreground"><span>© {new Date().getFullYear()} Café con Worship.</span><span>{t('Made for connection. Rooted in faith.')}</span></div></footer>;
}