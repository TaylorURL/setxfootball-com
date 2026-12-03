import { createContext, useCallback, useEffect, useMemo, useRef } from "react";

import { collectPageview } from "../../services/analytics/SundayAnalyticsCollectService";
import { DEFAULT_API_URL } from "../../constants/analytics/SundayAnalyticsConstants";
import { subscribeToRouteChanges } from "../../services/analytics/SundayAnalyticsHistoryService";
import { sendHit } from "../../services/analytics/SundayAnalyticsTransportService";

// Value is { track }; track records nothing, since the ingest stores pageviews only.
export const SundayAnalyticsContext = createContext(null);

// Mounting is enough: it hears route changes through history, with no router hook.
// No cookies: the session id lives in sessionStorage.
export function SundayAnalyticsProvider({ siteKey, apiUrl = DEFAULT_API_URL, children }) {
  // Dedupe consecutive hits for the same path — replaceState often fires for
  // in-place state updates that aren't real navigations.
  const lastPathRef = useRef(null);

  useEffect(() => {
    if (!siteKey || typeof window === "undefined") return undefined;

    const trackPageview = () => {
      const path = `${window.location.pathname}${window.location.search}`;
      if (path === lastPathRef.current) return;
      lastPathRef.current = path;
      sendHit(apiUrl, collectPageview(siteKey));
    };

    // The first hit waits for idle so it doesn't compete with the page load.
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(trackPageview, { timeout: 3000 })
      : window.setTimeout(trackPageview, 1200);
    const unsubscribe = subscribeToRouteChanges(trackPageview);

    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      unsubscribe();
    };
  }, [siteKey, apiUrl]);

  // A no-op: the ingest stores pageviews only. It exists so a track() call doesn't crash.
  const track = useCallback(() => {}, []);

  const api = useMemo(() => ({ track }), [track]);

  return <SundayAnalyticsContext.Provider value={api}>{children}</SundayAnalyticsContext.Provider>;
}

export default SundayAnalyticsContext;
