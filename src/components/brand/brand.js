export const BRAND_ROOT = 'https://media.base44.com/images/public/6ac83a652f567b9db015c10f/';
export const brand = {
  wordmark: BRAND_ROOT + '9bdf53c90_CafeconWorship-09.png',
  lightWordmark: BRAND_ROOT + '66e2a6b99_CafeconWorship-10.png',
  mark: BRAND_ROOT + 'cfda1e87b_CafeconWorship-13.png',
  lightMark: BRAND_ROOT + '3a2e6c8c1_CafeconWorship-14.png',
  pattern: BRAND_ROOT + 'b4983bebe_CafeconWorship-27.png',
  hero: BRAND_ROOT + '55ece2d80_generated_image.png',
};
export const categories = ['Coffee & conversation', 'Worship nights', 'Acoustic sessions', 'Community tables'];
export const covers = {
  coffee: 'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=85',
  worship: 'https://images.unsplash.com/photo-1507692049790-de58290a4334?auto=format&fit=crop&w=1000&q=85',
  music: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1000&q=85',
  community: brand.hero,
};
export const coverNames = { coffee: 'Coffee', worship: 'Worship', music: 'Music', community: 'Community' };
export const dateLabel = (event, locale = 'en-US', options = { month: 'short', day: 'numeric', weekday: 'short' }) => new Intl.DateTimeFormat(locale, { ...options, timeZone: event.timezone || 'UTC' }).format(new Date(event.starts_at));
export const timeLabel = (event, locale = 'en-US') => dateLabel(event, locale, { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' });