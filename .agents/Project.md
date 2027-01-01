# Project

## Security boundary

- The browser holds only the publishable key, so row level security is the boundary, not the UI. Never rely on a hidden button to protect data.
- Anon can insert a registration and read nothing: it has an insert policy and no select grant. The client mints the row id itself so the insert never reads back. Keep it that way.
- Families must not mark themselves paid. A policy's `WITH CHECK` sees only the new row, so a trigger compares old and new and blocks family writes to the staff and system columns.
- The 3-day edit window is enforced in the database too, not only by hiding Edit on the dashboard. `created_at` is frozen because the window is measured from it.
- `is_camp_staff()` is inlined by the planner, so the `auth.uid()` hoist must sit inside the function, not only around it, or the session is read once per row.

## Build chain

Create React App runs a `postbuild` chain in `scripts/`:

- `PrerenderService.js` writes each public route's first screen into its own HTML through `PrerenderRouteUtility.jsx`, which imports `src/App.jsx` and `src/components/app-shell/Root.jsx`. A wrong path there fails the build. `/auth`, `/dashboard`, `/staff` and `/payment` get the empty shell because they need a session; those four carry `noindex`. Without it, crawlers and first paint see an empty page.
- Unmatched paths get `404.html` with a 404 status, set by the last route in `vercel.json`. Without that route, Vercel's Create React App preset answers every unknown path with the home page and a 200. A new function in `api/` must be added to the paths that route skips.
- `RemoteFontRemovalService.js` removes the design system's Google Fonts `@import`; Geist comes from two local subset files, the first preloaded. Without it, the page waits on a remote font.
- `HeroPreloadService.js` adds a hero photo preload with the same srcset and sizes as the img; it reads `src/constants/camps/CampContentConstants.js` and the sections in `src/views/home/parts/`. If the sizes disagree, the preload is a second, wasted download.
- `ChunkPreloadService.js` preloads the chunk every route needs so it starts alongside `main.js`. Without it, that chunk loads late.
- `BundleStartService.js` holds the bundle until the hero photo paints. Without it, the bundle competes with the hero.

Make AVIF copies of the photos by hand with `npm run images:avif` and commit them next to the WebP.

## Commands

- Set `REACT_APP_SUPABASE_URL` and `REACT_APP_SUPABASE_ANON_KEY` in `.env` (copy `.env.example`). Marketing pages load without them; sign-up and sign-in need them.
- `npm start`, `npm run build`, `npm test`, `npm run lint`, `npm run format`.
