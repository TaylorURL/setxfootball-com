import ReactDOM from "react-dom/client";
import "@bradley-t-t/sunday-design-system/styles.css";
import "./styles/index.css";
import "./components/reactbits/reactbits.css";
import App, { preloadRoute } from "./App";
import Root from "./components/app-shell/Root";
import addMissingFeatures from "./services/browser/BrowserSupportService";
import WebVitalsService from "./services/analytics/WebVitalsService";

addMissingFeatures();

// The static head tags are for crawlers without JavaScript. React adds the SEO tags
// beside them, not over them, so drop the static ones or a page has two canonicals.
document.querySelectorAll("[data-seo-fallback]").forEach((tag) => tag.remove());

const themeColorMeta = document.querySelector('meta[name="theme-color"]');
if (themeColorMeta) {
  themeColorMeta.setAttribute(
    "content",
    getComputedStyle(document.documentElement).getPropertyValue("--ds-bg").trim(),
  );
}

const container = document.getElementById("root");
const tree = (
  <Root>
    <App />
  </Root>
);

// Prerendered routes hydrate; gated routes and the dev server render from empty.
// The route module loads first so hydration never suspends and redraws the page.
if (container.firstElementChild) {
  preloadRoute(window.location.pathname).then(() => {
    ReactDOM.hydrateRoot(container, tree);
  });
} else {
  ReactDOM.createRoot(container).render(tree);
}

WebVitalsService();
