import { resolveSessionId } from "./SundayAnalyticsSessionService";

// Empty and absent both become null so the server never stores blank strings.
function utm(params, key) {
  const value = params.get(key);
  return value && value.trim() ? value.trim() : null;
}

// The raw user agent is sent; the server parses it so the bundle carries no parsing table.
export function collectPageview(siteKey) {
  const { location, document, navigator, screen } = window;
  const params = new URLSearchParams(location.search);
  return {
    path: `${location.pathname}${location.search}`,
    language: navigator.language || null,
    referrer: document.referrer || null,
    screen: screen ? `${screen.width}x${screen.height}` : null,
    sessionId: resolveSessionId(),
    siteKey,
    userAgent: navigator.userAgent || null,
    utmCampaign: utm(params, "utm_campaign"),
    utmContent: utm(params, "utm_content"),
    utmMedium: utm(params, "utm_medium"),
    utmSource: utm(params, "utm_source"),
    utmTerm: utm(params, "utm_term"),
  };
}
