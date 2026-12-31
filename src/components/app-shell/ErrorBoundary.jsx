// A chunk error means a deploy replaced the bundle this page points at: reload once
// for the new page. Any other error, or a second chunk error, shows the fallback.
import { Component } from "react";
import { reloadForChunk } from "../../services/assets/ChunkReloadService";
import { actionClass } from "../../utils/ui/ActionClassUtility";

const isChunkLoadError = (error) => {
  if (!error) return false;
  if (error.name === "ChunkLoadError") return true;
  const message = String(error.message || error);
  return /Loading chunk|Loading CSS chunk|ChunkLoadError|Failed to fetch dynamically imported module|Unexpected token '<'/i.test(
    message,
  );
};

const DefaultFallback = () => (
  <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-5 bg-ds-bg px-6 text-center">
    <span className="eyebrow">System Error</span>
    <h1 className="display max-w-xl text-4xl text-ds-text sm:text-5xl">
      Something
      <br />
      <span className="text-ds-accent-bright">went wrong.</span>
    </h1>
    <p className="max-w-sm text-sm text-ds-text-muted">
      An unexpected error interrupted the page. Reloading usually clears it.
    </p>
    <button type="button" onClick={() => window.location.reload()} className={actionClass()}>
      Reload Page
    </button>
  </div>
);

class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    if (isChunkLoadError(error) && reloadForChunk()) return;
    console.error("Render error:", error, info?.componentStack);
  }

  render() {
    if (this.state.hasError) return this.props.fallback ?? <DefaultFallback />;
    return this.props.children;
  }
}

export default ErrorBoundary;
