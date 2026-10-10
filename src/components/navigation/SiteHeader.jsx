import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import BrandLogo from '@/components/brand/BrandLogo';
import LanguageToggle from '@/i18n/LanguageToggle';
import { useLanguage } from '@/i18n/LanguageContext';
export default function SiteHeader() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const links = [{ name: 'Discover', to: '/home#gatherings' }, { name: 'Crews', to: '/crews' }, { name: 'Membership', to: '/membership' }, { name: 'Assistants', to: '/assistants' }, { name: 'My gatherings', to: '/my-gatherings' }, { name: 'Hosting', to: '/hosting' }, ...(user?.role === 'admin' ? [{ name: 'Admin', to: '/admin' }] : [])];
  return <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur-xl" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
    <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-4">{t('Skip to main content')}</a>
    <div className="page-shell flex h-16 items-center justify-between gap-5 lg:h-20"><BrandLogo />
      <nav aria-label={t('Main navigation')} className="hidden items-center gap-7 lg:flex">{links.map((link) => <Link key={link.name} to={link.to} className={`py-3 text-xs font-medium transition-colors hover:text-primary ${location.pathname === '/my-gatherings' && link.name === 'My gatherings' ? 'text-primary' : 'text-muted-foreground'}`}>{t(link.name)}</Link>)}</nav>
      <div className="hidden items-center gap-5 lg:flex"><LanguageToggle />{user ? <button className="min-h-11 text-xs text-muted-foreground hover:text-primary" onClick={() => base44.auth.logout('/')}>{t('Sign out')}</button> : <Link to="/login" className="py-3 text-xs font-medium">{t('Log in')}</Link>}<Link to="/host" className="pill-button min-h-10 px-5 py-2.5 text-xs">{t('Host a gathering')} <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
      <div className="flex items-center lg:hidden"><LanguageToggle /></div>
    </div>
  </header>;
}