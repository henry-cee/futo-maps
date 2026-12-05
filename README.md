# FUTO MAPS

**Explore Every Corner.** An independent, mobile-first campus discovery and navigation project for the Federal University of Technology, Owerri and the nearby student communities of Umuchima, Eziobodo and Ihiagwa.

Live application: https://henry-cee.github.io/futo-maps/

## What is implemented

- Responsive React + Vite application with MapLibre GL JS and an OpenFreeMap vector basemap.
- Expanded regional map view for FUTO, Umuchima, Eziobodo and Ihiagwa. This rectangular view extent is not a legal FUTO property boundary.
- Directory catalogue of FUTO schools, departments, campus facilities, landmarks and name-only accommodation research leads.
- Local search across names, aliases, abbreviations, partial words and common one- or two-character misspellings; filters include schools, departments and hostels.
- Place details display source and verification status. Public addresses or directional notes remain text references, not map pins.
- Saved places stored only in the current browser.
- GPS marker and nearby mapped-reference list after the user explicitly requests location access.
- Walking and road/vehicle route requests through FOSSGIS OSRM, with a Valhalla/OpenStreetMap backup if the primary router is unavailable.
- Route line, provisional distance/duration, available maneuver instructions, map-picked endpoints and optional live GPS progress against the selected route.
- Light/dark appearance, FUTO building styling, labels above mapped building points, mobile-first controls and an app-shell service worker.
- CI checks for the regional catalogue, fuzzy search and route-progress calculations before GitHub Pages deployment.

## Accuracy and data status

The catalogue distinguishes coordinate-bearing mapped references from name-only research leads. The currently published set has **zero field-verified coordinates**. The Main Entrance, community reference points and other plotted coordinates are provisional or derived from third-party/OpenStreetMap sources; they are not surveyed building entrances. Individual hostel names may be searchable without a pin. No location, road, building footprint or lodge entrance is invented to fill a gap.

A public route service can return a line, distance and estimated duration even when the underlying paths have not been checked on the ground. These outputs are **provisional routing estimates**, not an approved FUTO navigation network. Public data may omit private lanes, pedestrian shortcuts, gates, access restrictions or recent changes. Route following calculates GPS progress against the selected line; it is not voice navigation, traffic-aware routing, automatic rerouting or a guarantee that the route is accessible. Requests can be sent to the public FOSSGIS OSRM service and, if it fails, the public Valhalla demo server.

## Imagery and offline limitations

The basemap is a vector street map, not live satellite imagery. Satellite imagery and a Street View/360 experience are not enabled because the project does not yet have a suitably licensed imagery source or a consented, geotagged campus photo collection. Do not scrape or trace Google Maps imagery or proprietary place databases.

The PWA service worker caches the application shell and same-origin assets after they have been loaded. It does **not** bundle external basemap tiles, provide an offline campus tile package or calculate routes offline. The online/offline indicator reflects the browser's connectivity signal and does not guarantee that every external service is reachable.

## Privacy

GPS is requested only after an explicit user action. Saved places and theme preferences are stored in the current browser. When a user requests a route, the selected start and destination coordinates are sent to the public FOSSGIS routing server; its privacy notice states that request logs are retained. Continuous GPS updates start only when the user taps **Follow route with GPS**, and stop when the user taps Stop or leaves the app. No live-location sharing or transport tracking service is currently provided.

## Development

Requires Node.js 22.12 or later.

    npm install
    npm run dev

Validation and production build:

    npm test
    npm run build
    npm run preview

## Data sources and attribution

Campus catalogue names include FUTO institutional pages, the FUTO Updated Master Plan reproduced in the African Development Bank's 2024 project assessment, published campus maps and independent research publications. Third-party place/hostel names are research leads, not endorsements or confirmation of current operations. See docs/PLACE_LABEL_SOURCES.md, docs/DATA_POLICY.md and docs/FIELD_SURVEY_GUIDE.md.

OpenStreetMap-derived data is used under the Open Database Licence (ODbL), with attribution shown in the map. The OpenFreeMap Liberty style is a development basemap connection; before broad public launch, choose a tile provider and plan capacity/terms. Public FOSSGIS routing is a shared public service, not production infrastructure.

## Deployment

GitHub Actions validates the catalogue/search/route-progress calculations, builds dist, and deploys GitHub Pages on pushes to main. In repository Settings, Pages must use **GitHub Actions**.
