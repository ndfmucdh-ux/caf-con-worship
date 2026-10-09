import { NavLink, useLocation } from 'react-router-dom';
import { Compass, Ticket, Plus, ShieldCheck, CircleUser, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
export default function TabBar() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { pathname } = useLocation();
  const tabs = [
    { name: 'Discover', to: '/home', icon: Compass, match: (p) => p === '/home' || p.startsWith('/gatherings') || p.startsWith('/cities') },
    { name: 'My gatherings', short: 'Mine', to: '/my-gatherings', icon: Ticket },
    { name: 'Host', to: '/host', icon: Plus, center: true },
    ...(user?.role === 'admin' ? [{ name: 'Admin', to: '/admin', icon: ShieldCheck, match: (p) => p.startsWith('/admin') }] : []),
    { name: 'Assistants', short: 'Help', to: '/assistants', icon: Sparkles },
    { name: 'Account', to: '/account', icon: CircleUser },
  ];
  return <nav aria-label={t('Main navigation')} className="fixed inset-x-0 bottom-0 z-30 border-t border-border/60 bg-background/85 backdrop-blur-xl backdrop-saturate-150 lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
    <ul className="mx-auto flex h-16 max-w-lg items-stretch justify-around px-2">
      {tabs.map(({ name, short, to, icon: Icon, center, match }) => {
        const active = match ? match(pathname) : pathname === to;
        return <li key={to} className="flex flex-1">
          <NavLink to={to} aria-current={active ? 'page' : undefined} className={`flex flex-1 flex-col items-center justify-center gap-1 transition-colors active:scale-95 ${active ? 'text-primary' : 'text-muted-foreground'}`}>
            {center ? <span className={`flex h-9 w-9 items-center justify-center rounded-full ${active ? 'bg-primary text-primary-foreground' : 'bg-foreground text-background'}`}><Icon className="h-5 w-5" strokeWidth={2.2} /></span> : <Icon className="h-6 w-6" strokeWidth={active ? 2.2 : 1.6} />}
            <span className="text-[10px] leading-none tracking-wide">{t(short || name)}</span>
          </NavLink>
        </li>;
      })}
    </ul>
  </nav>;
}