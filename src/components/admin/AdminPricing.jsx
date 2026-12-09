import PricingSettings from '@/components/admin/pricing/PricingSettings';
import PlanManager from '@/components/admin/pricing/PlanManager';
import PromoManager from '@/components/admin/pricing/PromoManager';
export default function AdminPricing() {
  return <div className="space-y-8"><PricingSettings /><PlanManager /><PromoManager /></div>;
}