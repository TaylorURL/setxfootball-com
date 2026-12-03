#!/usr/bin/env node
// Moves the bundle request behind the hero photo so it does not compete with the
// largest paint. Runs after the preload steps and before the prerender.

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const BUILD = path.join(ROOT, "build");

const fail = (why) => {
  console.error(`bundle start: ${why}`);
  process.exit(1);
};

const indexPath = path.join(BUILD, "index.html");
if (!fs.existsSync(indexPath)) fail("no build/index.html to read - run the build first");

const manifest = JSON.parse(fs.readFileSync(path.join(BUILD, "asset-manifest.json"), "utf8"));
const entry = (manifest.entrypoints || []).find((file) => file.endsWith(".js"));
if (!entry) fail("the asset manifest names no JavaScript entrypoint");
const entryUrl = `/${entry}`;

let html = fs.readFileSync(indexPath, "utf8");

if (html.includes("data-bundle-start")) {
  console.log("the bundle already starts behind the hero");
  process.exit(0);
}

// The entry is matched by the URL the manifest gives rather than by position,
// so a second script in the document is left where it is.
const ENTRY_TAG = new RegExp(
  `<script[^>]*\\bsrc="${entryUrl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>\\s*</script>`,
);
if (!ENTRY_TAG.test(html)) fail(`build/index.html does not load ${entryUrl}`);
html = html.replace(ENTRY_TAG, "");

// Whatever preload-shared-chunks left behind, taken in document order so the
// bootstrap re-issues them the way the head had them.
const CHUNK_LINK = /<link rel="preload" as="script" href="([^"]+)">/g;
const chunks = [...html.matchAll(CHUNK_LINK)].map((match) => match[1]);
html = html.replace(CHUNK_LINK, "");

const bootstrap =
  `<script data-bundle-start>(function(){` +
  `var chunks=${JSON.stringify(chunks)},started=false,tried=0;` +
  // A document held open across a deploy names an entry that is gone, and
  // ErrorBoundary lives inside that bundle, so recovery has to happen here.
  `function recover(){` +
  `try{if(sessionStorage.getItem("chunk-reload-attempted")==="1")return;` +
  `sessionStorage.setItem("chunk-reload-attempted","1")}catch(e){return}` +
  // Reload once for the current document. If storage can't hold the guard, skip
  // the reload, since a guard that can't be written can't stop a loop.
  `location.reload()}` +
  `function load(){` +
  `var script=document.createElement("script");` +
  // Retry once with a query string so a cached failure isn't served again.
  `script.src=tried?${JSON.stringify(entryUrl)}+"?retry="+tried:${JSON.stringify(entryUrl)};` +
  `script.onerror=function(){tried+=1;if(tried<2){setTimeout(load,600)}else{recover()}};` +
  `document.head.appendChild(script)}` +
  `function start(){` +
  `if(started)return;started=true;` +
  `for(var i=0;i<chunks.length;i+=1){` +
  `var link=document.createElement("link");` +
  `link.rel="preload";link.as="script";link.href=chunks[i];` +
  `document.head.appendChild(link)}` +
  `load()}` +
  // Fallback timer so a stuck hero (or a background tab, which gets no animation
  // frames) never leaves the page uninteractive. start() is idempotent.
  `setTimeout(start,3000);` +
  `var hero=document.querySelector('#root img[loading="eager"]');` +
  `if(!hero){start();return}` +
  // Two frames so the request lands after the frame the photo is drawn in. Always
  // wait, even if already decoded, so request order is the same on every connection.
  `function settled(){requestAnimationFrame(function(){requestAnimationFrame(start)})}` +
  `if(hero.complete){settled();return}` +
  `hero.addEventListener("load",settled);` +
  `hero.addEventListener("error",settled)})()</script>`;

if (!html.includes("</body>")) fail("build/index.html has no body to write into");
html = html.replace("</body>", `${bootstrap}</body>`);

fs.writeFileSync(indexPath, html);
console.log(
  `${path.basename(entryUrl)} now starts after the hero image` +
    (chunks.length ? `, with ${chunks.length} shared chunk preload(s) behind it` : ""),
);
