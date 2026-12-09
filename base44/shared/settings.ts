export const DEFAULT_SETTINGS = {
  commission_pct: 15,
  consumer_fee_enabled: true,
  processing_to_host: true,
  members_waive_service_fee: true,
  grace_days: 7,
  vendor_payments_enabled: false,
  vendor_commission_pct: 0,
};

export async function getSettings(db) {
  const { items } = await db.PlatformSettings.filter({ key: 'main' }, { limit: 1 });
  return { ...DEFAULT_SETTINGS, ...(items[0] || {}) };
}

export const CANONICAL_ORIGINS = ['https://cafeconworshipconnect.com', 'https://cafe-worship-connect.base44.app'];
export const baseUrl = (origin) => (CANONICAL_ORIGINS.includes(origin) ? origin : CANONICAL_ORIGINS[0]);