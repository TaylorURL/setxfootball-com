// Spread on a section root. data-deferred turns on content-visibility in index.css,
// so off-screen sections cost nothing; "navy" flips every --ds-* token below.
export const surfaceProps = (surface) => ({
  "data-deferred": "",
  ...(surface === "navy" ? { "data-surface": "navy" } : {}),
});
