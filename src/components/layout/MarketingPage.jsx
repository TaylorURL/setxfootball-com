// Set padded={false} on a full-bleed hero page that draws under the fixed navbar itself.
import SplitRail from "@taylorurl/split-rail";
import Navbar from "./Navbar";
import Footer from "./Footer";

const MarketingPage = ({ children, padded = true }) => (
  <div className="flex min-h-[100dvh] flex-col bg-ds-bg text-ds-text">
    <Navbar />
    <main
      id="main"
      tabIndex={-1}
      key={typeof window !== "undefined" ? window.location.pathname : "ssr"}
      className={`animate-page-in flex-1 outline-none ${padded ? "pt-[var(--header-height)]" : ""}`}
    >
      {children}
    </main>
    <Footer>
      <SplitRail />
    </Footer>
  </div>
);

export default MarketingPage;
