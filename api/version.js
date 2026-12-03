// Never cached: a cached answer would report a build no longer being served.
// `globalThis.process` because the linter knows only browser globals.
export default function handler(request, response) {
  const build = globalThis.process?.env?.VERCEL_GIT_COMMIT_SHA || "dev";
  response.setHeader("Cache-Control", "no-store, max-age=0");
  response.status(200).json({ build });
}
