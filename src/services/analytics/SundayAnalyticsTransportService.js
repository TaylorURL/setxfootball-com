// text/plain, not JSON, keeps it a simple CORS request: a preflight is dropped on
// page unload. The ingest parses the body as JSON anyway.
export function sendHit(apiUrl, payload) {
  if (typeof window === "undefined") return;
  const body = JSON.stringify(payload);

  if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
    const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
    if (navigator.sendBeacon(apiUrl, blob)) return;
  }

  if (typeof fetch === "function") {
    fetch(apiUrl, {
      body,
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      keepalive: true,
      method: "POST",
    }).catch(() => {
      // A lost hit is fine; it must never throw into the page.
    });
  }
}
