/**
 * Writes each public route's first screen into its HTML file at build time, so
 * the page paints before main.js runs. Session-bound routes get the empty shell.
 * esbuild bundles a Node copy because the source imports CSS, images and
 * webpack chunks; images resolve to webpack's hashed URLs so both renders match.
 */
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const root = path.join(__dirname, "..");
const buildDir = path.join(root, "build");
const indexPath = path.join(buildDir, "index.html");
const manifestPath = path.join(buildDir, "asset-manifest.json");
const ROOT_DIV = '<div id="root"></div>';

// The public pages. Each one's first screen is decided by the source alone: no
// request, no session, no router state carried in from another page.
const RENDERED = [
  "/",
  "/about",
  "/gallery",
  "/sponsors",
  "/register",
  "/design",
  "/contact",
  "/privacy",
  "/terms",
];

// Behind a sign-in or reachable only with router state from the previous page.
const SHELL = ["/auth", "/dashboard", "/staff", "/payment"];

// Any path the table does not have a route for lands on the catch-all, which
// renders the same page whatever the path was.
const NOT_FOUND_ROUTE = "/404";

const ASSET = /\.(webp|png|jpe?g|JPG|JPEG|PNG|gif|svg|avif|ico)$/;

/** Resolves an image import to the hashed URL the webpack build emitted for it. */
const assetUrls = (manifest) => ({
  name: "asset-urls",
  setup(build) {
    build.onResolve({ filter: ASSET }, (args) => ({
      path: path.resolve(args.resolveDir, args.path),
      namespace: "asset-url",
    }));
    build.onLoad({ filter: /.*/, namespace: "asset-url" }, (args) => {
      const key = `static/media/${path.basename(args.path)}`;
      const url = manifest.files[key];
      if (!url) {
        return { errors: [{ text: `${key} is not in asset-manifest.json` }] };
      }
      return { contents: `export default ${JSON.stringify(url)};`, loader: "js" };
    });
  },
});

async function bundle(manifest, outfile) {
  await esbuild.build({
    entryPoints: [path.join(__dirname, "prerender-entry.jsx")],
    outfile,
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node22",
    jsx: "automatic",
    logLevel: "silent",
    // React resolves from node_modules so the bundle and react-dom/static share
    // one copy of it. Two would not see each other's hooks.
    external: ["react", "react/jsx-runtime", "react-dom", "react-dom/*"],
    loader: {
      ".js": "jsx",
      ".jsx": "jsx",
      // The stylesheet is already built and linked in the document; the render
      // only needs the markup.
      ".css": "empty",
      ".woff": "empty",
      ".woff2": "empty",
    },
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [assetUrls(manifest)],
  });
}

// A title, a meta or a link at the very front of the markup is a tag React
// hoisted. Only the opening run counts: the same elements further in belong to
// the page and stay where the page put them.
const HOISTED = /^\s*(?:<title\b[^>]*>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b[^>]*>)/;

/** Splits the head tags React hoisted off the front of a route's markup. */
function liftHead(markup) {
  const tags = [];
  let rest = markup;
  for (;;) {
    const found = rest.match(HOISTED);
    if (!found) break;
    tags.push(found[0].trim());
    rest = rest.slice(found[0].length);
  }
  return { head: tags.join(""), body: rest };
}

// A rendered route carries its own title and canonical, so the stand-in head
// from public/index.html comes out; two of each is worse than either alone.
const FALLBACK_TITLE = /<title\b[^>]*\bdata-seo-fallback\b[^>]*>[\s\S]*?<\/title>/;
const FALLBACK_TAG = /<(?:meta|link)\b[^>]*\bdata-seo-fallback\b[^>]*>/g;

/** Puts a route's own head tags where the stand-in set is, and drops the rest of it. */
function withHead(shell, head) {
  const first = shell.search(FALLBACK_TITLE);
  if (first === -1) {
    if (!shell.includes("</head>")) {
      console.error("build/index.html has no head to write the page's own tags into");
      process.exit(1);
    }
    return shell.replace("</head>", `${head}</head>`);
  }
  return shell.replace(FALLBACK_TITLE, head).replace(FALLBACK_TAG, "");
}

/** The number of words a reader would find in the body, which is what RND-01 counts. */
function bodyWords(html) {
  const body = html.slice(html.indexOf("<body"));
  const text = body
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/g, " ");
  return text.split(/\s+/).filter(Boolean).length;
}

// Only the home page draws the hero photo; elsewhere its preload is a large
// wasted fetch ahead of the real content.
const HERO_PRELOAD = /<link rel="preload" as="image" type="image\/avif"[^>]*>/;

function withoutUnusedHeroPreload(html) {
  const tag = html.match(HERO_PRELOAD);
  if (!tag) return html;
  const body = html.slice(html.indexOf("<body"));
  const urls = [...tag[0].matchAll(/(?:href|imagesrcset)="([^"]+)"/g)]
    .flatMap((attribute) => attribute[1].split(","))
    .map((candidate) => candidate.trim().split(/\s+/)[0])
    .filter(Boolean);
  if (urls.some((url) => body.includes(url))) return html;
  return html.replace(HERO_PRELOAD, "");
}

// React hoists a high-priority preload for every image, which puts small
// decorative icons ahead of the CSS and bundle. Only those hoisted hints go;
// the hero preload from scripts/preload-hero-image.js stays.
const ICON_PRELOAD = /<link rel="preload" as="image" href="[^"]+\.svg"\s*\/?>/g;

function withoutIconPreloads(html) {
  return html.replace(ICON_PRELOAD, "");
}

function writeRoute(route, html) {
  const file =
    route === "/" ? indexPath : path.join(buildDir, route.replace(/^\//, ""), "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, withoutIconPreloads(withoutUnusedHeroPreload(html)));
  return path.relative(buildDir, file);
}

async function main() {
  if (!fs.existsSync(indexPath)) {
    console.error("no build/index.html to prerender into");
    process.exit(1);
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const shell = fs.readFileSync(indexPath, "utf8");
  if (!shell.includes(ROOT_DIV)) {
    console.error(`build/index.html has no ${ROOT_DIV} to render into`);
    process.exit(1);
  }

  const outfile = path.join(buildDir, ".prerender-bundle.js");
  await bundle(manifest, outfile);

  let rendered = 0;
  try {
    const { renderRoute } = require(outfile);
    for (const route of [...RENDERED, NOT_FOUND_ROUTE]) {
      const markup = await renderRoute(route);
      // An emitted Suspense fallback hides the page in a div until parse ends,
      // which the footer check below cannot detect.
      if (markup.includes('<template id="B:') || markup.includes("<!--$?-->")) {
        console.error(
          `${route} rendered with an unresolved Suspense boundary - the page is in a hidden div, not the shell`,
        );
        process.exit(1);
      }
      // The page frame means the route chunk had not resolved; shipping it
      // would bake a skeleton into the file.
      if (!markup.includes("<footer")) {
        console.error(`${route} rendered without its page - the route chunk did not resolve`);
        process.exit(1);
      }
      const { head, body } = liftHead(markup);
      // A rendered route with no head tags would ship with no title and no
      // description, which is worse than not prerendering it at all.
      if (!head) {
        console.error(`${route} rendered no head tags - the page sets no Seo`);
        process.exit(1);
      }
      const html = withHead(shell, head).replace(ROOT_DIV, `<div id="root">${body}</div>`);
      let file;
      if (route === NOT_FOUND_ROUTE) {
        file = "404.html";
        fs.writeFileSync(path.join(buildDir, file), withoutUnusedHeroPreload(html));
      } else {
        file = writeRoute(route, html);
      }
      rendered += 1;
      console.log(`prerendered ${route} into ${file} (${bodyWords(html)} words)`);
    }
  } finally {
    fs.rmSync(outfile, { force: true });
    fs.rmSync(`${outfile}.map`, { force: true });
  }

  for (const route of SHELL) {
    writeRoute(route, shell);
  }
  console.log(`prerendered ${rendered} route(s); ${SHELL.length} left as the shell they serve now`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
