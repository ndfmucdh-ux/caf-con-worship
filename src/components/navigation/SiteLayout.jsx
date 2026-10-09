import { Outlet } from 'react-router-dom';
import SiteHeader from '@/components/navigation/SiteHeader';
import SiteFooter from '@/components/navigation/SiteFooter';
import TabBar from '@/components/navigation/TabBar';
import HelpAssistant from '@/components/help/HelpAssistant';
export default function SiteLayout() {
  return <div className="flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0"><SiteHeader /><main id="main-content" className="flex-1"><Outlet /></main><SiteFooter /><TabBar /><HelpAssistant /></div>;
}