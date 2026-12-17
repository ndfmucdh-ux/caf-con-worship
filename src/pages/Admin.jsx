import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useLanguage } from '@/i18n/LanguageContext';
import AdminOverview from '@/components/admin/AdminOverview';
import AdminGatherings from '@/components/admin/AdminGatherings';
import AdminBookings from '@/components/admin/AdminBookings';
import AdminWaitlist from '@/components/admin/AdminWaitlist';
import AdminUsers from '@/components/admin/AdminUsers';
import AdminIncidents from '@/components/admin/AdminIncidents';
import AdminPayouts from '@/components/admin/AdminPayouts';
import AdminPricing from '@/components/admin/AdminPricing';
import AdminFinance from '@/components/admin/AdminFinance';
import AdminPartners from '@/components/admin/AdminPartners';
import AdminReports from '@/components/admin/AdminReports';
const tabs = [['overview', 'Overview', AdminOverview], ['dashboard', 'Dashboard', AdminReports], ['pricing', 'Pricing', AdminPricing], ['finance', 'Finance', AdminFinance], ['gatherings', 'Gatherings', AdminGatherings], ['bookings', 'Bookings', AdminBookings], ['waitlist', 'Waitlist', AdminWaitlist], ['users', 'Members', AdminUsers], ['partners', 'Vendors & plans', AdminPartners], ['payouts', 'Payouts', AdminPayouts], ['incidents', 'Reports', AdminIncidents]];
export default function Admin() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [tab, setTab] = useState('overview');
  if (user?.role !== 'admin') return <p className="page-shell py-16">{t('Only administrators can view this page.')}</p>;
  const Active = tabs.find((x) => x[0] === tab)[2];
  return <div className="page-shell py-12">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow text-primary">{t('Owner tools')}</p><h1 className="mt-3 font-heading text-4xl">{t('Admin')}</h1></div><Link to="/admin/cities" className="pill-button">{t('City liquidity')}</Link></div>
    <div role="tablist" className="mb-8 flex gap-2 overflow-x-auto pb-1">{tabs.map(([k, label]) => <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} className={`min-h-11 shrink-0 rounded-full border px-5 text-xs uppercase tracking-[0.15em] ${tab === k ? 'border-foreground bg-foreground text-background' : 'border-border'}`}>{t(label)}</button>)}</div>
    <Active />
  </div>;
}