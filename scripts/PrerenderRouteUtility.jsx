// Bundled for Node by scripts/PrerenderService.js; mounts the same Root and App as the browser, swapping only the router.
import { StaticRouter } from "react-router";
import { prerenderToNodeStream } from "react-dom/static";
import App from "../src/App";
import Root from "../src/components/app-shell/Root";

// Every page is over React's 12800-byte default, above which content goes into a
// hidden div to swap in later; in a static file that only delays first paint.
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

// Returns the markup for the route's #root; throws the first render error.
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
