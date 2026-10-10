import { Link } from 'react-router-dom';
import { ChevronRight, LogOut } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { base44 } from '@/api/base44Client';
import LanguageToggle from '@/i18n/LanguageToggle';
import FollowingList from '@/components/account/FollowingList';
import { useLanguage } from '@/i18n/LanguageContext';
const Row = ({ to, label }) => <Link to={to} className="flex min-h-12 items-center justify-between px-4 text-base active:bg-muted">{label}<ChevronRight className="h-4 w-4 text-muted-foreground" /></Link>;
export default function Account() {
  const { user } = useAuth();
  const { t } = useLanguage();
  return <div className="page-shell max-w-lg py-8">
    <h1 className="font-heading text-3xl">{t('Account')}</h1>
    {user ? <p className="mt-2 text-sm text-muted-foreground">{user.full_name || user.email}</p> : <Link to="/login" className="pill-button mt-6 w-full">{t('Log in / Join us')}</Link>}
    <div className="mt-8 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex min-h-12 items-center justify-between px-4"><span>{t('Language')}</span><LanguageToggle /></div>
      <Row to="/my-gatherings" label={t('My gatherings')} />
      <Row to="/hosting" label={t('Hosting')} />
      {user?.role === 'admin' && <Row to="/admin" label={t('Admin')} />}
      <Row to="/crews" label={t('Crews')} />
      <Row to="/membership" label={t('Membership')} />
      <Row to="/home#our-story" label={t('Our story')} />
    </div>
    <FollowingList />
    {user && <button onClick={() => base44.auth.logout('/')} className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border bg-card text-destructive"><LogOut className="h-4 w-4" />{t('Sign out')}</button>}
  </div>;
}