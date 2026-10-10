import { Link } from 'react-router-dom';
import BrandLogo from '@/components/brand/BrandLogo';
import { useLanguage } from '@/i18n/LanguageContext';
const links = [['/home#gatherings', 'Find a gathering'], ['/host', 'Become a host'], ['/home#our-story', 'Our story'], ['/merch', 'Merch'], ['/policies#privacy', 'Privacy'], ['/policies#cookies', 'Cookies'], ['/policies#terms', 'Terms']];
export default function SiteFooter() {
  const { t } = useLanguage();
  return <footer className="border-t border-border bg-muted/40">
    <div className="page-shell flex flex-col items-center gap-6 py-10 text-center"><BrandLogo />
      <nav aria-label={t('Footer navigation')} className="flex flex-wrap justify-center gap-x-6 text-xs text-muted-foreground">{links.map(([to, label]) => <Link key={to} to={to} className="py-3 hover:text-primary">{t(label)}</Link>)}</nav>
    </div>
    <div className="page-shell flex flex-col items-center gap-2 border-t border-border/70 py-5 text-[10px] text-muted-foreground"><span>© {new Date().getFullYear()} Café con Worship.</span><span>{t('Made for connection. Rooted in faith.')}</span></div>
  </footer>;
}