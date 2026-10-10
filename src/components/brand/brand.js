export const BRAND_ROOT = 'https://media.base44.com/images/public/6ac83a652f567b9db015c10f/';
export const brand = {
  wordmark: BRAND_ROOT + '9bdf53c90_CafeconWorship-09.png',
  lightWordmark: BRAND_ROOT + '66e2a6b99_CafeconWorship-10.png',
  mark: BRAND_ROOT + 'cfda1e87b_CafeconWorship-13.png',
  lightMark: BRAND_ROOT + '3a2e6c8c1_CafeconWorship-14.png',
  pattern: BRAND_ROOT + 'b4983bebe_CafeconWorship-27.png',
  hero: BRAND_ROOT + '0fc2e7d55_generated_image.png',
  communityCover: BRAND_ROOT + '7a1901824_Image10-9-26at359AM.png',
  taglinePrimary: { espresso: BRAND_ROOT + '62f3cbfa1_CafeconWorship-17.png', latte: BRAND_ROOT + '3d52fed1d_CafeconWorship-18.png', terracotta: BRAND_ROOT + '51389aa9c_CafeconWorship-19.png', olive: BRAND_ROOT + 'e1a10981a_CafeconWorship-20.png' },
  taglineSecondary: { espresso: BRAND_ROOT + '1283a86d7_CafeconWorship-21.png', latte: BRAND_ROOT + '67897b19b_CafeconWorship-22.png', terracotta: BRAND_ROOT + '2f22fe196_CafeconWorship-23.png', olive: BRAND_ROOT + 'dba06c24e_CafeconWorship-24.png' },
  latte: BRAND_ROOT + 'a41fd3066_generated_image.png',
  guitar: BRAND_ROOT + '948f8f8ca_generated_image.png',
  candle: BRAND_ROOT + '67ad55fbf_generated_image.png',
};
export const categories = ['Coffee & conversation', 'Worship nights', 'Acoustic sessions', 'Community tables', 'Bible studies', 'Wellness & fitness', 'Pilates & movement', 'Workshops & classes', 'Creative arts', 'Family & kids', 'Corporate gatherings', 'Business meetings'];
export const covers = {
  coffee: brand.latte,
  worship: brand.candle,
  music: brand.guitar,
  community: brand.communityCover,
};
export const coverNames = { coffee: 'Coffee', worship: 'Worship', music: 'Music', community: 'Community' };
export const dateLabel = (event, locale = 'en-US', options = { month: 'short', day: 'numeric', weekday: 'short' }) => new Intl.DateTimeFormat(locale, { ...options, timeZone: event.timezone || 'UTC' }).format(new Date(event.starts_at));
export const timeLabel = (event, locale = 'en-US') => dateLabel(event, locale, { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });