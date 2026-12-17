const CUSTOM_HOST = 'cafeconworshipconnect.com';

// If the page is open on the old base44.app address, move it to the custom domain (same path and query).
export function redirectToCustomDomain() {
  const { hostname, pathname, search, hash } = window.location;
  if (!hostname.endsWith('.base44.app')) return false;
  window.location.replace(`https://${CUSTOM_HOST}${pathname}${search}${hash}`);
  return true;
}