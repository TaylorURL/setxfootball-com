/**
 * Everything above the router: the error boundary, the providers and the
 * surface every page is drawn on.
 *
 * The browser entry and the prerender both mount this, so their trees match.
 * No toast host here: it would pull the whole design-system bundle into every
 * page; a page that needs toasts mounts its own.
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - The app, already wrapped in its router.
 */
import React, { useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import ErrorBoundary from "./ErrorBoundary";
import { SundayAnalyticsProvider } from "../../context/analytics/SundayAnalyticsProvider";

// One theme, deliberately: the surface below is locked to it.
const CAMP_THEME = "gray";

const ANALYTICS_SITE_KEY = "sa_8ab80eead8d6ccdf704cc9193851da97";

/**
 * The surface every page is drawn on.
 *
 * A plain wrapper with the `ds-root` class and theme attribute instead of the
 * design system's provider, which would pull the whole library into every page.
 * The attribute also goes on the document element so `body` colours resolve.
 */
const ThemeSurface = ({ children }) => {
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", CAMP_THEME);
    return () => document.documentElement.removeAttribute("data-theme");
  }, []);

  return (
    <div className="ds-root" data-theme={CAMP_THEME}>
      {children}
    </div>
  );
};

const Root = ({ children }) => (
  <React.StrictMode>
    <ErrorBoundary>
      <SundayAnalyticsProvider siteKey={ANALYTICS_SITE_KEY}>
        <HelmetProvider>
          <ThemeSurface>{children}</ThemeSurface>
        </HelmetProvider>
      </SundayAnalyticsProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

export default Root;
