const LOCATION_CHANGE_EVENT = "sa:locationchange";

// pushState and replaceState fire no event, so they are patched to send one.
// Returns an unsubscribe that puts the original methods back.
export function subscribeToRouteChanges(onChange) {
  if (typeof window === "undefined") return () => {};

  const originalPushState = window.history.pushState;
  const originalReplaceState = window.history.replaceState;

  const emit = () => window.dispatchEvent(new Event(LOCATION_CHANGE_EVENT));

  window.history.pushState = function patchedPushState(...args) {
    const result = originalPushState.apply(this, args);
    emit();
    return result;
  };
  window.history.replaceState = function patchedReplaceState(...args) {
    const result = originalReplaceState.apply(this, args);
    emit();
    return result;
  };

  window.addEventListener("popstate", onChange);
  window.addEventListener(LOCATION_CHANGE_EVENT, onChange);

  return () => {
    window.history.pushState = originalPushState;
    window.history.replaceState = originalReplaceState;
    window.removeEventListener("popstate", onChange);
    window.removeEventListener(LOCATION_CHANGE_EVENT, onChange);
  };
}
