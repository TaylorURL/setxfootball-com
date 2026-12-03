import ReactDOM from "react-dom/client";
import "@bradley-t-t/sunday-design-system/styles.css";
import "./styles/index.css";
import "./components/reactbits/reactbits.css";
import App, { preloadRoute } from "./App";
import Root from "./components/app-shell/Root";
import WebVitalsService from "./services/analytics/WebVitalsService";

// The head in index.html answers crawlers that run no JavaScript. React hoists
// the SEO component's tags in alongside it rather than over it, so the static
// set is dropped the moment there is a runtime one to replace it: two
// canonicals on a route is a worse signal than either alone.
document.querySelectorAll("[data-seo-fallback]").forEach((tag) => tag.remove());

// The browser chrome takes its colour from the same token as the page, so the
// two can never disagree.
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
