#!/usr/bin/env node
// Preloads only chunks every route needs, since one document serves all routes
// and the landing page would pay for chunks it never uses.
// `preload as=script`, not `modulepreload`: the build emits classic scripts.

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const BUILD = path.join(ROOT, "build");

const fail = (why) => {
  console.error(`chunk preload: ${why}`);
  process.exit(1);
};

const indexPath = path.join(BUILD, "index.html");
if (!fs.existsSync(indexPath)) fail("no build/index.html to read - run the build first");

const manifest = JSON.parse(fs.readFileSync(path.join(BUILD, "asset-manifest.json"), "utf8"));
const entry = (manifest.entrypoints || []).find((f) => f.endsWith(".js"));
if (!entry) fail("the asset manifest names no JavaScript entrypoint");

const entrySource = fs.readFileSync(path.join(BUILD, entry), "utf8");

// One group per lazy import: the chunks that import needs, all requested together.
const groups = (entrySource.match(/Promise\.all\(\[[^\]]*\]\)/g) || [])
  .map((group) => (group.match(/\.e\((\d+)\)/g) || []).map((call) => call.match(/\d+/)[0]))
  .filter((ids) => ids.length > 0);

if (groups.length === 0) {
  // A build with no split routes has nothing waiting on a second round trip.
  console.log("the entry declares no lazy chunk groups, so there is nothing to preload");
  process.exit(0);
}

const seen = new Map();
for (const ids of groups) {
  for (const id of new Set(ids)) seen.set(id, (seen.get(id) || 0) + 1);
}
const shared = [...seen.entries()].filter(([, count]) => count === groups.length).map(([id]) => id);

if (shared.length === 0) {
  console.log(`no chunk is shared by all ${groups.length} lazy import(s)`);
  process.exit(0);
}

const urlFor = (id) => {
  const hit = Object.values(manifest.files || {}).find((url) =>
    new RegExp(`/${id}\\.\\w+\\.chunk\\.js$`).test(url),
  );
  if (!hit) fail(`chunk ${id} is named by the entry but is not in the asset manifest`);
  return hit;
};

let html = fs.readFileSync(indexPath, "utf8");
const links = shared
  .map(urlFor)
  .filter((url) => !html.includes(`href="${url}"`))
  .map((url) => `<link rel="preload" as="script" href="${url}">`);

if (links.length === 0) {
  console.log("the shared chunks are already preloaded in the document");
  process.exit(0);
}
if (!html.includes("</head>")) fail("build/index.html has no head to write into");
html = html.replace("</head>", `${links.join("")}</head>`);
fs.writeFileSync(indexPath, html);
console.log(
  `preloaded ${links.length} chunk(s) shared by all ${groups.length} lazy import(s): ` +
    shared.join(", "),
);
