import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, ArrowUpRight } from 'lucide-react';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import BrandLogo from '@/components/brand/BrandLogo';
import LanguageToggle from '@/i18n/LanguageToggle';
import { useLanguage } from '@/i18n/LanguageContext';
export default function SiteHeader() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const links = [{ name: 'Discover', to: '/home#gatherings' }, { name: 'Our story', to: '/home#our-story' }, { name: 'My gatherings', to: '/my-gatherings' }, ...(user?.role === 'admin' ? [{ name: 'Admin', to: '/admin' }] : [])];
  return <header className="sticky top-0 z-20 border-b border-border/70 bg-background/95 backdrop-blur-md">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-card focus:p-4">{t('Skip to main content')}</a>
    <div className="page-shell flex h-20 items-center justify-between gap-5"><BrandLogo />
      <nav aria-label={t('Main navigation')} className="hidden items-center gap-7 md:flex">{links.map((link) => <Link key={link.name} to={link.to} className={`py-3 text-xs font-medium transition-colors hover:text-primary ${location.pathname === '/my-gatherings' && link.name === 'My gatherings' ? 'text-primary' : 'text-muted-foreground'}`}>{t(link.name)}</Link>)}</nav>
      <div className="hidden items-center gap-5 lg:flex"><LanguageToggle />{user ? <button className="min-h-11 text-xs text-muted-foreground hover:text-primary" onClick={() => base44.auth.logout('/')}>{t('Sign out')}</button> : <Link to="/login" className="py-3 text-xs font-medium">{t('Log in')}</Link>}<Link to="/host" className="pill-button min-h-10 px-5 py-2.5 text-xs">{t('Host a gathering')} <ArrowUpRight className="h-3.5 w-3.5" /></Link></div>
      <div className="flex items-center gap-2 lg:hidden"><LanguageToggle /><Sheet open={open} onOpenChange={setOpen}><SheetTrigger asChild><button aria-label={t('Open navigation')} className="flex h-11 w-11 items-center justify-center"><Menu className="h-5 w-5" /></button></SheetTrigger><SheetContent><SheetTitle className="font-heading text-2xl">Café con Worship</SheetTitle><nav aria-label={t('Mobile navigation')} className="mt-8 flex flex-col gap-3">{[...links, { name: 'Host a gathering', to: '/host' }].map((link) => <Link key={link.name} to={link.to} onClick={() => setOpen(false)} className="min-h-12 rounded-lg p-3 hover:bg-muted">{t(link.name)}</Link>)}{user ? <button className="min-h-12 p-3 text-left" onClick={() => base44.auth.logout('/')}>{t('Sign out')}</button> : <Link to="/login" onClick={() => setOpen(false)} className="pill-button mt-4">{t('Log in / Join us')}</Link>}</nav></SheetContent></Sheet></div>
    </div>
  </header>;
}