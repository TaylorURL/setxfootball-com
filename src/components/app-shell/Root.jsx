// The browser entry and the prerender both mount this, so their trees match. No toast
// host here: it pulls the whole design system into every page.
import React, { useEffect } from "react";
import { HelmetProvider } from "react-helmet-async";
import ErrorBoundary from "./ErrorBoundary";
import { SundayAnalyticsProvider } from "../../context/analytics/SundayAnalyticsProvider";

const CAMP_THEME = "gray";

const ANALYTICS_SITE_KEY = "sa_8ab80eead8d6ccdf704cc9193851da97";

// Stands in for the design system's provider, which would pull in the whole library.
// The theme also goes on <html> so body colours resolve.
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
