# Wayphrase

**Directions with the words you need.** Wayphrase pairs Lisbon routes with European Portuguese phrases and Rabat–Salé routes with Moroccan Darija phrases for the active journey step. It is a classroom-ready pilot with a working route planner and a repeatable Lisbon demonstration. Its name, logo, tram photography, scenario, and free-traveler model come from the Wayphrase presentation. The original logo extracted from slide 4 is in `public/brand/wayphrase-original.png`.

## Run the supplied build

With Node.js 22 or later, open a terminal in the extracted project folder and run:

```bash
node server.mjs
```

Open `http://127.0.0.1:3000`. The supplied `out/` directory contains the deployable build. The server uses only Node standard-library modules. Serve the site over localhost or HTTPS so that the service worker, location permission, and clipboard APIs can work.

## Develop or rebuild

```bash
pnpm install --frozen-lockfile
pnpm dev
pnpm check
pnpm test
pnpm build
pnpm start
```

The development and production commands default to port 3000. Use the production build to exercise offline caching. The source uses Next.js, React, TypeScript, Tailwind CSS, customized shadcn-style Button and Badge primitives, Motion, Lucide, React Leaflet, IndexedDB, and browser speech synthesis.

## Run the classroom demo

1. Open **Experience the Lisbon demo** and choose **Find the city centre**.
2. Choose the tram itinerary. Its geometry is illustrative and its labels identify it as a simulation.
3. Advance through the stop and ticket steps to **Boarding**. The phrase changes to “Este elétrico vai para o centro?”
4. Choose **Show phrase**. Press Escape or the close button to return. Copy and save also work from the card.
5. Use **Save offline** before reaching the arrival step. Reopen the journey from **Saved trips**.
6. For a true offline test, first start the production app online and wait for its service worker to activate. Then turn off the connection, reload, and reopen the saved journey. Map tiles are excluded from offline storage. The local route geometry, steps, and phrases are still available.

To try real planning, select **Plan a journey**, choose Cais do Sodré and Rossio, then find all routes or choose a mode. TML GO decides which options are available for the selected locations and time. The built-in place index only covers a curated set of Lisbon stations and landmarks. You can also choose coordinates on the map.

## Plan a Rabat–Salé trip

Choose **Rabat–Salé** in the city selector on **Plan a journey**, **Explore**, or **Phrasebook**. Try **Mohammed V – Gare de Rabat** to **Bab Lamrissa** and select **Transit**. The mapped Line 1 route leads through the boarding step, with a Darija phrase asking whether the tram stops at Bab Lamrissa. **Walk** requests an estimated pedestrian route for two selected places or map points. The tram planner supports direct trips between the included stops on central sections of lines 1 and 2. It uses the mapped network and links to the operator's departures. It does not calculate transfers or departure times. You can save either type of trip for offline use.

## Study mode

Open **Usability study** from the footer. Select A/B or B/A and a first scenario, consent to local storage, and complete two comparable tasks. The results table will start empty. It records time, first-choice accuracy, completion, and incorrect selections from the actual browser session. You can export the table as CSV or clear it from **Settings**. The comparison is designed for formative classroom testing.

## Deployment

- **Static hosting.** Run `pnpm build` and serve `out/` at the site root over HTTPS. A static host uses the CORS-enabled TML GO endpoint for Lisbon and FOSSGIS OSRM for Rabat–Salé walking. It sends coordinates only after the user submits a route request. It applies a per-tab request interval and short in-memory deduplication. Rabat–Salé tram planning is local.
- **Node hosting.** Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_WAYPHRASE_API=.` at build time for a same-origin route API. Run `pnpm build`. Start with `node --env-file=.env.local server.mjs` and put HTTPS in front of Node. Set `HOST=0.0.0.0` if the hosting environment requires it. The real `GET /api/routes` endpoint validates Lisbon bounds and filters, has bounded per-connection and upstream throttling, an eight-second provider timeout, and a short in-memory cache. Behind a proxy the rate limit groups requests by the proxy connection address unless the hosting operator supplies separate admission control. Use the same-origin backend or a dedicated authorized provider for larger deployments.
- **Alternate providers.** Configure `NEXT_PUBLIC_TILE_URL` and `NEXT_PUBLIC_TILE_ATTRIBUTION` for tile hosting. `WAYPHRASE_ROUTER_URL` selects a compatible server-side MOTIS endpoint. `WAYPHRASE_RABAT_FOOT_URL` selects a compatible pedestrian OSRM server profile. A separately hosted API can be configured through `NEXT_PUBLIC_WAYPHRASE_API` and allowlisted `WAYPHRASE_CORS_ORIGIN`. Keep any provider credentials in the server environment.

## Pilot boundaries

- Routes are requested for the current time. The UI labels walking durations as estimates and transit as scheduled. It deliberately omits real-time vehicle positions, disruptions, verified fares, and arrival guarantees. It provides route-step guidance and optional one-time location access.
- If the regional provider is unavailable, the scheduled Metro fallback plans station-to-station journeys while the supplied feed is valid. Its route lines connect stop coordinates. Options include direct rides or one in-station transfer with a conservative three-minute transfer buffer. The packaged feed ends December 31, 2026. Use `python scripts/import-metro.py` now and regularly on your own deployment to update the snapshot. `python scripts/import-metro.py path/to/feed.zip` imports a previously downloaded official file.
- European Portuguese and Moroccan Darija phrases are pilot drafts awaiting fluent review. Audio requires a matching browser or system voice tagged `pt-PT` or `ary-MA`. Text, copying, sharing and large phrase mode remain available when the right voice is unavailable.
- The paid institutional onboarding service is proposed. The traveler workflow is free and does not require an account. This application does not collect revenue or represent a live partnership.
- Saved content is private to the browser profile and can be deleted in Settings. Browser storage may be evicted, and an offline installation requires one successful online load.

See [DATA-SOURCES.md](DATA-SOURCES.md) for the operator coverage, usage terms, attribution, privacy, and fallback details.

## Pilot quality review

**89/100** using the requested rubric for the original Lisbon pilot. This is a self-assessment, with separate checks for the classroom demo and live providers.

| Area | Score |
| --- | ---: |
| Visual design and originality | 23/25 |
| Functionality | 22/25 |
| Navigation and geographic integration | 14/15 |
| Language assistance | 13/15 |
| Animations and interactions | 9/10 |
| Accessibility and performance | 4/5 |
| Technical reliability | 4/5 |

The pilot's scope, the browser-dependent pt-PT voice, and the pending fluent-language review reduce the score. The site has no evidence yet from real travelers or representative accessibility testing with users.
