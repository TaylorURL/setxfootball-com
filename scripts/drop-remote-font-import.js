#!/usr/bin/env node
// Removes the design system's render-blocking Google Fonts `@import`; index.html
// serves Geist locally. Runs from `postbuild` because react-scripts ignores postcss.config.js.

const fs = require("fs");
const path = require("path");

const CSS_DIR = path.join(__dirname, "..", "build", "static", "css");

// The rule is matched up to its semicolon and then tested, rather than matched
// in one expression. The minifier writes it as `@import url(...)` unquoted where
// the source has `@import "..."`, and a pattern that pins the quoting silently
// stops matching the day that changes.
const ANY_IMPORT = /@import[^;]*;/g;
const REMOTE_HOST = /fonts\.googleapis\.com/;

if (!fs.existsSync(CSS_DIR)) {
  console.error("no build/static/css to read - run the build first");
  process.exit(1);
}

let removed = 0;
for (const name of fs.readdirSync(CSS_DIR)) {
  if (!name.endsWith(".css")) continue;
  const file = path.join(CSS_DIR, name);
  const before = fs.readFileSync(file, "utf8");
  const after = before.replace(ANY_IMPORT, (rule) => (REMOTE_HOST.test(rule) ? "" : rule));
  if (after === before) continue;
  fs.writeFileSync(file, after);
  removed += 1;
  console.log(`dropped the remote font import from ${name}`);
}

// A build whose stylesheet never carried the rule is the expected state once the
// design system stops shipping it, so finding nothing is not a failure.
if (removed === 0) console.log("no remote font import in the built stylesheets");
