// esbuild bundles a Node copy because the source imports CSS and images; images
// resolve to webpack's hashed URLs so the prerender matches the browser render.
const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

const root = path.join(__dirname, "..");
const buildDir = path.join(root, "build");
const indexPath = path.join(buildDir, "index.html");
const manifestPath = path.join(buildDir, "asset-manifest.json");
const ROOT_DIV = '<div id="root"></div>';

// Only pages that need no session or router state to render.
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

// Any unknown path renders the catch-all, so one render covers 404.html.
const NOT_FOUND_ROUTE = "/404";

const ASSET = /\.(webp|png|jpe?g|JPG|JPEG|PNG|gif|svg|avif|ico)$/;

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
    entryPoints: [path.join(__dirname, "PrerenderRouteUtility.jsx")],
    outfile,
    bundle: true,
    platform: "node",
    format: "cjs",
    target: "node22",
    jsx: "automatic",
    logLevel: "silent",
    // React stays external so there is one copy; two copies break hooks.
    external: ["react", "react/jsx-runtime", "react-dom", "react-dom/*"],
    loader: {
      ".js": "jsx",
      ".jsx": "jsx",
      ".css": "empty",
      ".woff": "empty",
      ".woff2": "empty",
    },
    define: { "process.env.NODE_ENV": '"production"' },
    plugins: [assetUrls(manifest)],
  });
}

// Only tags at the very start are ones React hoisted; the same tags later belong to the page.
const HOISTED = /^\s*(?:<title\b[^>]*>[\s\S]*?<\/title>|<meta\b[^>]*>|<link\b[^>]*>)/;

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

// The fallback head tags from public/index.html come out, or the page has two titles and canonicals.
const FALLBACK_TITLE = /<title\b[^>]*\bdata-seo-fallback\b[^>]*>[\s\S]*?<\/title>/;
const FALLBACK_TAG = /<(?:meta|link)\b[^>]*\bdata-seo-fallback\b[^>]*>/g;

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

// The shell's fallback head describes the home page, so a page behind a sign-in must not
// carry its canonical or ask to be indexed.
const FALLBACK_ROBOTS = /<meta\b(?=[^>]*\bname="robots")(?=[^>]*\bdata-seo-fallback\b)[^>]*>/;
const FALLBACK_CANONICAL = /<link\b(?=[^>]*\brel="canonical")(?=[^>]*\bdata-seo-fallback\b)[^>]*>/;

function withoutIndexing(shell) {
  if (!FALLBACK_ROBOTS.test(shell) || !FALLBACK_CANONICAL.test(shell)) {
    console.error("build/index.html has no fallback robots or canonical tag to replace");
    process.exit(1);
  }
  return shell
    .replace(FALLBACK_ROBOTS, '<meta name="robots" data-seo-fallback content="noindex, nofollow">')
    .replace(FALLBACK_CANONICAL, "");
}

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

// React preloads every image, putting small icons ahead of the CSS and bundle.
// Only those go; the hero preload stays.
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
      // A Suspense fallback hides the page in a hidden div; the footer check can't catch it.
      if (markup.includes('<template id="B:') || markup.includes("<!--$?-->")) {
        console.error(
          `${route} rendered with an unresolved Suspense boundary - the page is in a hidden div, not the shell`,
        );
        process.exit(1);
      }
      // No footer means the page chunk didn't load and the file would hold a skeleton.
      if (!markup.includes("<footer")) {
        console.error(`${route} rendered without its page - the route chunk did not resolve`);
        process.exit(1);
      }
      const { head, body } = liftHead(markup);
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

  const hiddenShell = withoutIndexing(shell);
  for (const route of SHELL) {
    writeRoute(route, hiddenShell);
  }
  console.log(`prerendered ${rendered} route(s); ${SHELL.length} left as the shell they serve now`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
