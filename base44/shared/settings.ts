export const DEFAULT_SETTINGS = {
  commission_pct: 10,
  consumer_fee_enabled: true,
  processing_to_host: true,
  members_waive_service_fee: true,
  grace_days: 7,
  vendor_payments_enabled: false,
  vendor_commission_pct: 0,
  covenant_version: 'v2027.1',
  payout_delay_business_days: 4,
  new_host_sales_limit_cents: 250000,
  manual_payout_approval_required: true,
  require_host_approval_for_paid: true,
  stripe_radar_enabled: true,
};

export async function getSettings(db) {
  const { items } = await db.PlatformSettings.filter({ key: 'main' }, { limit: 1 });
  return { ...DEFAULT_SETTINGS, ...(items[0] || {}) };
}

export const CANONICAL_ORIGINS = ['https://cafeconworshipconnect.com', 'https://cafe-worship-connect.base44.app'];
export const baseUrl = (_origin) => CANONICAL_ORIGINS[0];

/** Adds N business days (Mon–Fri) to an ISO date string or Date */
export function addBusinessDays(dateInput, businessDays = 4) {
  const d = new Date(dateInput);
  let remaining = Math.max(0, Math.floor(Number(businessDays) || 0));
  while (remaining > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    const day = d.getUTCDay();
    if (day !== 0 && day !== 6) remaining -= 1;
  }
  return d;
}

export async function notifyAdmins(base44, subject, body) {
  try {
    const { items: admins } = await base44.asServiceRole.entities.User.filter({ role: 'admin' }, { limit: 25 });
    await Promise.all(
      (admins || [])
        .map((a) => a.email)
        .filter(Boolean)
        .map((to) =>
          base44.asServiceRole.integrations.Core.SendEmail({
            to,
            subject,
            body,
            category: 'transactional',
          }).catch((e) => console.error('notifyAdmins email', e?.message))
        )
    );
  } catch (e) {
    console.error('notifyAdmins', e?.message);
  }
}
