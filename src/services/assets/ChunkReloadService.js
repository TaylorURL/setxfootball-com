// scripts/BundleStartService.js writes the same key when the entry file itself is missing.
const RELOAD_KEY = "chunk-reload-attempted";

// Call only once a page's chunk has loaded: any earlier and a chunk that keeps failing
// reloads the page without end.
export const clearChunkReload = () => {
  try {
    window.sessionStorage.removeItem(RELOAD_KEY);
  } catch {
    // Storage is blocked, or this is the prerender, which has no window.
  }
};

// Reloads at most once until clearChunkReload runs; returns false when it did not reload.
// Storage that can't keep the mark means no reload, since nothing would stop the next one.
export const reloadForChunk = () => {
  try {
    if (window.sessionStorage.getItem(RELOAD_KEY) === "1") return false;
    window.sessionStorage.setItem(RELOAD_KEY, "1");
    if (window.sessionStorage.getItem(RELOAD_KEY) !== "1") return false;
  } catch {
    return false;
  }
  window.location.reload();
  return true;
};
