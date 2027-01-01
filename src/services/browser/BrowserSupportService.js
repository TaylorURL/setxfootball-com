// Fills in the three browser features this site needs that older phones lack. The build rewrites
// newer syntax for them but adds no missing functions.

function randomId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  // A version 4 id, the only form the registrations table accepts as a row's key.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20),
  ].join("-");
}

export default function addMissingFeatures() {
  if (!window.globalThis) window.globalThis = window;
  if (!window.queueMicrotask) {
    window.queueMicrotask = (task) => {
      Promise.resolve()
        .then(task)
        .catch((error) => {
          // Thrown outside the promise, as the browser's own version would.
          setTimeout(() => {
            throw error;
          });
        });
    };
  }
  if (window.crypto && !crypto.randomUUID) crypto.randomUUID = randomId;
}
