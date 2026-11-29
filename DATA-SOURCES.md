# Data sources and attribution

The pilot covers Lisbon and Rabat–Salé. The project uses service data and map data for separate purposes.

## Maps and search

- The interactive base map uses [OpenStreetMap](https://www.openstreetmap.org/copyright) raster tiles (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`). Attribution is visible on the map. The app observes the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/) and leaves caching to the browser's normal HTTP behavior. Its service worker never prefetches or caches tile requests. Offline, a neutral canvas shows saved route geometry and stop points.
- Destination autocomplete is entirely local. It filters a curated landmark and station index using case- and accent-insensitive matching. There are no public Nominatim calls. See the [OSMF Nominatim policy](https://operations.osmfoundation.org/policies/nominatim/).
- The home and About imagery is illustrative Lisbon-themed artwork inherited from the presentation. It depicts the travel scenario without documenting an actual service, street alignment or incident. The original speech-bubble transit-line logo is likewise inherited from the presentation.

## Scheduled and estimated routes

- [TML GO MOTIS](https://go.tmlmobilidade.pt/reference/services/motis) provides multimodal itineraries using OSM street geometry and published transport plans. TML says the scheduled network is refreshed hourly. The pilot calls the versioned `api/v6/plan` endpoint and decodes geometry, maps mode codes to icons, and derives a limited set of journey steps. It uses schedule fields for displayed transit times and identifies walking durations as estimated. Available itinerary modes depend on the search area, mode and time. [TML source coverage](https://go.tmlmobilidade.pt/reference/coverage) and [its data use terms](https://go.tmlmobilidade.pt/reference/hub) describe the feed inventory and default CC BY 4.0 attribution.
- [Metropolitano de Lisboa](https://www.metrolisboa.pt/dados-abertos/) publishes [the official GTFS](https://www.metrolisboa.pt/google_transit/googleTransit.zip). The [government catalog](https://dados.gov.pt/pt/datasets/gtfs-do-metropolitano-de-lisboa/) identifies CC BY 4.0. Version `23.04.00` covers the service-day range June 20–December 31, 2026. The app shows a download timestamp for the compiled snapshot. No fixed standalone update cadence was confirmed. `scripts/import-metro.py` groups trips by equivalent stop patterns, keeps times and calendars, and drops fares. This is a transformed subset under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- **Carris** municipal tram and bus schedules are available in TML GO. The [operator gateway](https://gateway.carris.pt/gateway/gtfs/api/v2.11/GTFS) also provides a GTFS archive. Its standalone redistribution terms and update cadence were not confirmed, so it is not bundled.
- **Carris Metropolitana** publishes region-wide bus GTFS in its [official repository](https://github.com/carrismetropolitana/gtfs), with CC BY 4.0 terms and a continually updated [operator download](https://api.carrismetropolitana.pt/gtfs). Its service is accessed through TML GO in this pilot.
- **Comboios de Portugal** suburban rail appears in TML GO. The [operator GTFS](https://publico.cp.pt/gtfs/gtfs.zip) is inventoried by TML. Standalone reuse terms and update cadence were not confirmed, so it is not bundled.
- **Transtejo Soflusa** is included in TML's coverage inventory. The [operator GTFS](https://api.transtejo.pt/files/GTFS.zip) is listed there. Standalone reuse terms and update cadence were not confirmed, so the pilot relies on regional provider responses for ferry options.
- The classroom tram demonstration has no schedules, fares, or service-name claims. Its illustrative path and phrases run locally. It remains available if map tiles and the routing provider fail.

## Rabat–Salé

- Direct tram planning covers central sections of lines 1 and 2. The local stop sequence is derived from [OpenStreetMap Line 1](https://www.openstreetmap.org/relation/4486847) and [Line 2](https://www.openstreetmap.org/relation/4486848), cross-checked with the [official route map](https://www.tram-way.ma/fr/plan-des-lignes/). `lib/rabat-tracks.json` contains shortened portions of the mapped track from the OSM API extract for the central corridor. The OSM-derived data is attributed to [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) and licensed under ODbL. The app links to the [operator timetable](https://www.tram-way.ma/fr/horaires/) and provides no predicted or live departures.
- Estimated walking routes use the [FOSSGIS OSRM pedestrian service](https://routing.openstreetmap.de/about.html) and OSM data. The service is for light use and logs submitted coordinates. Requests are rate-limited with short in-memory deduplication. Walking results show an attribution and an [OSM correction link](https://www.openstreetmap.org/fixthemap). Configure a compatible provider for higher usage.
- Darija phrase drafts use Arabic script with an English translation. They await fluent review and use an exact `ary-MA` browser voice when one is available.

## Privacy and data retention

Location access requests a single position on explicit user action. The browser sends coordinates to the routing service only after submission, and can include coordinates in a deliberately shared map link. OSM and TML receive ordinary request metadata. No third-party fonts, account service, or usage analytics are required. Anonymous study records, saved trips, and saved phrases remain in browser IndexedDB. Locally stored settings and up to four recent searches can be cleared in Settings. Study CSV export is user initiated.
