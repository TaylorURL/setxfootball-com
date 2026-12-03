#!/usr/bin/env node
// Finds the hero by reading the source the way the app does (priority Photo, then
// HERO_IMAGE, photo(), its imports, the manifest) and fails rather than guess.

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const BUILD = path.join(ROOT, "build");
const CONTENT = path.join(ROOT, "src", "constants", "camps", "CampContentConstants.js");
const SECTIONS = path.join(ROOT, "src", "components", "marketing", "sections");

const fail = (why) => {
  console.error(`hero preload: ${why}`);
  process.exit(1);
};

// Image and sizes come from the same element: a preload with different sizes is a wasted download.
function priorityPhoto() {
  for (const name of fs.readdirSync(SECTIONS)) {
    const text = fs.readFileSync(path.join(SECTIONS, name), "utf8");
    for (const element of text.match(/<Photo\b[\s\S]*?\/>/g) || []) {
      if (!/\bpriority\b(?!\s*=\s*\{)/.test(element)) continue;
      const image = element.match(/image=\{([A-Za-z0-9_.]+)\}/);
      const sizes = element.match(/sizes="([^"]+)"/);
      if (!image || !sizes) fail(`the priority Photo in ${name} has no image or no sizes`);
      return { image: image[1], sizes: sizes[1], where: name };
    }
  }
  return null;
}

function argumentsOf(content, openIndex) {
  let depth = 0;
  const args = [];
  let start = openIndex + 1;
  for (let i = start; i < content.length; i += 1) {
    const character = content[i];
    if ("([{".includes(character)) depth += 1;
    else if (")]}".includes(character)) {
      if (depth === 0) {
        args.push(content.slice(start, i));
        return args;
      }
      depth -= 1;
    } else if (character === "," && depth === 0) {
      args.push(content.slice(start, i));
      start = i + 1;
    }
  }
  return null;
}

// Preloads the AVIF pair: it is the picture's first source, so browsers that can decode it fetch it.
function sourcesFor(exportName, content) {
  const alias = content.match(new RegExp(`export const ${exportName}\\s*=\\s*PHOTOS\\.(\\w+)`));
  if (!alias) fail(`${exportName} is not an alias of a PHOTOS entry`);
  const call = content.match(new RegExp(`\\b${alias[1]}:\\s*photo\\(`));
  if (!call) fail(`PHOTOS.${alias[1]} is not built by photo()`);
  const args = argumentsOf(content, call.index + call[0].length - 1);
  if (!args) fail(`the photo() call for ${alias[1]} is not closed`);
  if (args.length < 4) fail(`the photo() call for ${alias[1]} has too few arguments`);
  const pair = args[0].match(/\[\s*(\w+)\s*,\s*(\w+)\s*\]/);
  if (!pair) fail(`the photo() call for ${alias[1]} opens with no [small, large] AVIF pair`);
  const largeWidth = args[3].trim();
  const fileFor = (identifier) => {
    const found = content.match(new RegExp(`import ${identifier} from "([^"]+)"`));
    if (!found) fail(`${identifier} is not imported in CampContentConstants.js`);
    return path.basename(found[1]);
  };
  return { small: fileFor(pair[1]), large: fileFor(pair[2]), largeWidth };
}

function built(manifest, sourceName) {
  const stem = sourceName.replace(/\.[^.]+$/, "");
  const extension = path.extname(sourceName);
  const pattern = new RegExp(
    `/${stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\.\\w+${extension.replace(".", "\\.")}$`,
  );
  const hit = Object.values(manifest.files || {}).find((url) => pattern.test(url));
  if (!hit) fail(`${sourceName} is not in the build's asset manifest`);
  return hit;
}

const indexPath = path.join(BUILD, "index.html");
if (!fs.existsSync(indexPath)) fail("no build/index.html to read - run the build first");

const chosen = priorityPhoto();
if (!chosen) {
  console.log("no Photo is marked priority, so there is no hero to preload");
  process.exit(0);
}

const content = fs.readFileSync(CONTENT, "utf8");
const { small, large, largeWidth } = sourcesFor(chosen.image, content);
const manifest = JSON.parse(fs.readFileSync(path.join(BUILD, "asset-manifest.json"), "utf8"));
const smallUrl = built(manifest, small);
const largeUrl = built(manifest, large);

const link =
  `<link rel="preload" as="image" type="image/avif"` +
  ` href="${smallUrl}"` +
  ` imagesrcset="${smallUrl} 400w, ${largeUrl} ${largeWidth}w"` +
  ` imagesizes="${chosen.sizes}"` +
  ` fetchpriority="high">`;

let html = fs.readFileSync(indexPath, "utf8");
if (html.includes(smallUrl) && html.includes('rel="preload" as="image"')) {
  console.log("the hero preload is already in the document");
  process.exit(0);
}
// Right after the viewport meta so the browser sees it before the stylesheets and fonts.
const VIEWPORT = /(<meta name="viewport"[^>]*>)/;
if (VIEWPORT.test(html)) {
  html = html.replace(VIEWPORT, `$1${link}`);
} else if (html.includes("</head>")) {
  html = html.replace("</head>", `${link}</head>`);
} else {
  fail("build/index.html has neither a viewport meta nor a head to write into");
}
fs.writeFileSync(indexPath, html);
console.log(`preloaded the hero from ${chosen.where}: ${path.basename(smallUrl)}`);
