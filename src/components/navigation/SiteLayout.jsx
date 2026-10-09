import { Outlet } from 'react-router-dom';
import SiteHeader from '@/components/navigation/SiteHeader';
import SiteFooter from '@/components/navigation/SiteFooter';
export default function SiteLayout() {
  return <div className="flex min-h-screen flex-col"><SiteHeader /><main id="main-content" className="flex-1"><Outlet /></main><SiteFooter /></div>;
}