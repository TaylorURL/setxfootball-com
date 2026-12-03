// Bundled for Node by scripts/prerender.js; mounts the same Root and App as the browser, swapping only the router.
import { StaticRouter } from "react-router";
import { prerenderToNodeStream } from "react-dom/static";
import App from "../src/App";
import Root from "../src/components/app-shell/Root";

// Above this size React streams a boundary's content into a hidden div to swap
// in later, which in a static file only delays first paint. Every page exceeds the 12800-byte default.
const NEVER_STREAM_SEPARATELY = Number.MAX_SAFE_INTEGER;

const read = (stream) =>
  new Promise((resolve, reject) => {
    let html = "";
    stream.on("data", (chunk) => {
      html += chunk;
    });
    stream.on("end", () => resolve(html));
    stream.on("error", reject);
  });

/**
 * @param {string} route - The path to render, as the browser would request it.
 * @returns {Promise<string>} The markup for that route's `#root`.
 */
export async function renderRoute(route) {
  const errors = [];
  const { prelude } = await prerenderToNodeStream(
    <Root>
      <App router={StaticRouter} routerProps={{ location: route }} />
    </Root>,
    {
      progressiveChunkSize: NEVER_STREAM_SEPARATELY,
      onError(error) {
        errors.push(error);
      },
    },
  );
  const html = await read(prelude);
  if (errors.length) throw errors[0];
  return html;
}
