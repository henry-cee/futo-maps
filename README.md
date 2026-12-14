**RULE 1 — REMOVE COMPLETED TASKS: The moment any task in this README is fully completed and verified, remove that task from this README immediately. Do not leave it checked, strike it through, or keep it in the active task list. This README must contain only unfinished tasks.**

# FUTO MAPS

**Explore Every Corner.** A mobile-first campus discovery and navigation project for FUTO, with nearby villages included in the regional map.

Live app: https://henry-cee.github.io/futo-maps/  
Repository: https://github.com/henry-cee/futo-maps

## Project direction

Continue the existing FUTO MAPS application. This is not a rebuild. Preserve working features and improve the real gaps listed below. Before starting any task, inspect the latest `main` branch, the live app, and the relevant tests so that completed work is not repeated.

## Existing implementation — do not rebuild unnecessarily

The following foundations are already present:

- Interactive MapLibre map using the OpenFreeMap vector basemap, covering FUTO and surrounding areas including Umuchima, Eziobodo, and Ihiagwa.
- Searchable catalogue with 321 records, fuzzy and partial-word search, common typo handling, aliases, category filters, suggestions, and nearby-place suggestions.
- School and department directory structure, including Medicine and Surgery under the College of Medicine and CE-sPESS representation.
- Index of 90 numbered entries from the FUTO Updated Master Plan legend.
- Place detail panels with descriptions, coordinate-status information, source links, and locally saved places.
- Current GPS location, quick-first location path, provider warming, coarse and precise position acquisition, and live location following.
- Walking and road/vehicle routing through public FOSSGIS OSRM with Valhalla fallback, route geometry, distance/time estimates, and instruction list.
- Manual map-picked start/destination, GPS origin, and Main Entrance origin options.
- GPS route progress and off-route distance detection. **Automatic rerouting is not yet implemented.**
- PWA manifest, service worker, app-shell/same-origin asset caching, offline indicator, and responsive mobile/desktop interface. **This is not yet full offline maps or offline routing.**
- Desktop directions sidebar close X; closing it preserves map and route state.
- Automated checks for campus area, search, route progress, routing, roundabout label visibility, and live location following.
- GitHub Pages CI deployment workflow.

Do not recreate these features unless a reproducible defect is found. Fix defects with regression tests.

## Current data baseline and accuracy rules

Current repository data baseline: **14 December 2026**, including the latest screenshot-led Picnic Ground correction.

- 322 catalogue records.
- 322 coordinate-bearing catalogue records; 319 visible map markers after suppressing three duplicate catalogue pins: College of Medicine / Medicine and Surgery, the duplicate Hostel A record, and the duplicate NDDC Hostel record.
- 0 coordinate-less catalogue records. This does **not** mean every point is an exact building entrance: school/department records may share area anchors, and 133 records still use provisional area references.
- 12 user-observed coordinates, including the latest image corrections; 15 GIS-survey-derived references; 0 field-verified coordinates. Every mapped source, screenshot-derived point, Plus Code cell centre and area anchor must remain clearly distinguished from a surveyed entrance.
- 11 school/college entries, 58 conventional departments, 90 master-plan legend labels, and 3 nearby community area references.

Never describe an estimated, remotely researched, geocoded, Plus Code-centre, user-observed, or digitised point as field-verified. Do not invent buildings, entrances, lodge names, roads, labels, coordinates, hours, or access permissions. Keep similar but distinct facilities separate. Retain each coordinate's source, method, confidence/accuracy, capture date, surveyor, reviewer, and verification status. Respect licensing, attribution, privacy, and publication permissions before using external data, photos, or tiles.

## Latest location corrections — 14 December 2026

The 12 December screenshot-led corrections remain recorded, and the latest Picnic Ground point was added on 14 December:

- **College of Medicine / Medicine and Surgery:** both catalogue records share the marked location at approximately [6.99465, 5.38041] and one visible map symbol.
- **Geology:** moved to the arrow-indicated point near the Forestry and Wildlife Technology Hall at approximately [6.99430, 5.38111].
- **FUTO JUPEB Lecture Hall III:** moved from the previous label-area point to the building footprint indicated by the arrow at approximately [6.99700, 5.37820].
- **Postgraduate School:** repositioned to the building enclosed by the new red circle at approximately [6.996750, 5.385164]. The circle-based screenshot supersedes the earlier arrow-based estimate.
- **FUTO Cafe:** retained as a separate food-service location at the marked arrow tip, approximately [6.99645, 5.38578].
- **Chemical Engineering Building:** repositioned to the building enclosed by the red circle at approximately [7.000916, 5.383459]. The new circle supersedes the earlier blue-dot estimate.
- **Petroleum Engineering:** repositioned to the building enclosed by the red circle at approximately [7.001911, 5.382955]. The new circle supersedes the earlier arrow-based estimate.
- **FUTO Primary School / FUTO Staff School:** repositioned to the building enclosed by the red circle at approximately [7.005257, 5.383544]; FUTO Staff School remains a searchable alternative name. The new circle supersedes the earlier arrow-based estimate.
- **Picnic Ground:** moved to approximately [6.99096, 5.38393], the red-circled area south of the bend in FUTO Road in the user’s follow-up 14 December screenshot. This replaces the previous north-side pin. The coordinate is estimated from the red-circle pixel offset at the map’s selected-place zoom and is not a GPS export or field-verified entrance.

The four circle-centre coordinates were recalibrated against named FUTO map anchors visible in the 12 December screenshots. They are map-digitised estimates, not GPS coordinates extracted from the images or surveyed building entrances. The 14 December **Picnic Ground** point is approximately [6.99096, 5.38393], recalculated from the red-circle centre’s pixel offset relative to the prior selected marker at zoom 18; the earlier north-side position was too far north. The screenshot does not contain raw GPS coordinates, so field verification is still required. All screenshot-derived points remain `USER_OBSERVED_NOT_FIELD_VERIFIED`; none is promoted to field-verified status. The provisional-area-reference count remains 133, the user-observed coordinate count is now 12, and the field-verified count remains 0.

## Naming and map-label corrections — 12 December 2026

- **NDDC Hostel** is the current display name. The overlapping older NDIC-labelled catalogue entry now resolves to the same NDDC Hostel pin and is not drawn as a second marker.
- **Hostel A** replaces the incorrect “Teaching Hostels” display name. Its duplicate catalogue entry resolves to the existing Hostel A marker; there is no separate Teaching Hostel location.
- **SMAT Complex** keeps its permanent text label and searchable catalogue location, but its separate green marker/halo is hidden.
- **SMAT Complex Road** is displayed on the existing road feature identified in the user’s red-box screenshot. The basemap source spells the road “SMART COPMLEX ROAD”; the app displays the corrected name “SMAT Complex Road”. The road geometry and third-party source data are not changed.
- **SEET Complex** now has a dedicated, collision-resistant label so its name remains visible over the existing mapped complex point.

The catalogue now contains 322 coordinate-bearing records. Three overlapping catalogue aliases are suppressed from drawing, leaving 319 map markers. All estimated and screenshot-derived locations still require field confirmation before being treated as exact building entrances or navigation destinations.

## Remaining work

### 1. Complete geographical research and field verification

- Obtain authoritative FUTO campus data from Physical Planning and Development: official campus boundary, GIS/CAD data, georeferenced master plan, building footprints, roads, pedestrian paths, gates, and entrance data. Obtain written reuse/publication permission where required.
- Audit all 322 coordinate-bearing catalogue records individually. Classify each as an independently mappable destination, shared school/department area anchor, alias, duplicate, catalogue-only/non-mappable item, uncertain, or retired. Check the 134 provisional area references first; a coordinate on a catalogue record is not proof of an exact building or entrance.
- Conduct a systematic field survey of the campus perimeter, gates, named roads, pedestrian paths, buildings, entrances, schools, departments, offices, laboratories, lecture venues, annexes, hostels, public facilities, and relevant service points.
- Verify each school, college, department, programme, office, and physical building against authoritative FUTO sources. A programme listing does not prove the location of a physical building.
- Investigate Umuchima, Eziobodo, and Ihiagwa. Identify and verify individual lodge/property entrances and relevant student services; current community pins are approximate area anchors, not individual property entrances.
- Maintain a consistent field record for every verified place: official name, aliases, type, coordinates, entrance point, coordinate accuracy, evidence/source, date, surveyor, reviewer, access notes, and permitted photo reference.
- Establish a repeatable review process that preserves evidence and explicitly marks unresolved records instead of silently promoting guesses to confirmed locations.

**Specific unresolved records and cautions to resolve:**

- **GST Building / Directorate of General Studies (DGS):** the searchable catalogue now uses the full name `Directorate of General Studies (DGS)` with GST Building and DGS aliases. Preserve the existing OSM building reference at `[6.99177, 5.38587]`. A second, separate `DGS Administration — 2024 GIS Survey Reference` pin was added at `[6.99273618, 5.38855293]` from building feature 7 in the 2024 student GIS report. Its UTM datum is not stated. The DGS public Plus Code `9XPR+5VJ`, conflicting GST listing `9XVP+3FC`, and two GIS road points labelled Entrance Road to General Studies remain distinct references pending field reconciliation.
- **FUTO ICT Building:** preserve the user-corrected point at `[6.99813, 5.38332]` and its persistent label. Its status is `USER_OBSERVED_NOT_FIELD_VERIFIED`. Keep it distinct from SICT/ICTC, Old ICT, and New ICT.
- **ICTC Building / ICT Centre:** provisional Plus Code `9XPV+RRG`; verify its identity and entrance. Do not assume it is the SICT departmental office building.
- **Human Physiology Departmental Building:** provisional Plus Code `9XPR+H4`; verify its identity and entrance.
- **PMF 750-Capacity Hall:** the provisional association with FUTO Consult comes from a public address listing. It does not establish the hall's actual entrance.
- **Hostel C:** public listing and a female-hostel sample disagree; verify the identity and location on site.
- **Senate Building:** resolve the pin conflict with the SOES Faculty point through field confirmation.
- **Old SEET Head:** confirm the actual building entrance.
- **College of Medicine / Medicine and Surgery:** both catalogue entries share the user-marked point at approximately [6.99465, 5.38041], with one visible map symbol. The point is screenshot-derived and not a surveyed building entrance.
- **Geology and FUTO JUPEB Lecture Hall III:** their pins were moved to user-indicated positions at approximately [6.99426, 5.38072] and [6.99509, 5.37930], respectively. Both require field confirmation.
- **Postgraduate School:** the former Registry-area placeholder was replaced with the user's marked point at approximately [6.99685, 5.38588]. Confirm the building identity and entrance.
- **FUTO Cafe:** added as a separate food-service record at approximately [6.99645, 5.38578]. Keep it distinct from Bukateria and Elvis Bukateria / NASU Building until signage and identity are checked.
- **SOES Block C / Surveying and Geoinformatics:** the catalogue now uses one corrected record at the research coordinate reported for “Administration & Lecture Hall SVG Dept”; the report does not state its UTM datum, so its entrance and coordinate remain unverified.
- **Computer Science:** resolve conflicting public listings before adding or promoting a location.
- **Banks:** research the current Access Bank / Diamond Bank naming ambiguity and verify Ecobank.
- **Master-plan legend:** interpret the separate numbered entries 9/10 (Short Lecture Theatre), 24/32 (SLT Departmental Building), and 55/56 (Guest House); keep Hospital A–F distinct. Entry 43 is unreadable and must not be guessed.
- **Community anchors:** do not present the three approximate community-area references as individual lodge entrances.
- **External survey material:** the FUTO ACE-FUELS schematic is not a complete official cadastral GIS. The publicly available December 2024 student GIS survey lacks sufficient datum/control, per-point accuracy, and approval metadata for direct import. Obtain original files and metadata and independently verify before use.

### 2. Complete and clarify map coverage

- Replace approximate campus coverage with authorised, validated FUTO boundary geometry when obtained.
- Add complete, verified building footprints, building names, entrances, campus roads, pedestrian walkways, gates, and important outdoor spaces.
- Add accurately sourced roads, landmarks, water features, and useful points of interest in surrounding communities.
- Improve label placement and readability at every relevant zoom level; prevent collisions, duplicate labels, and labels disappearing unexpectedly.
- Create a clear map legend for place categories, verification status, route types, access restrictions, and map symbols.
- Make coordinate confidence understandable to users, distinguishing field-verified, official GIS, authoritative public source, cross-checked research, approximate, and unverified locations.

### 3. Complete search and directory accuracy

- Preserve the existing fuzzy/partial search, aliases, typo handling, filters, suggestions, and nearby suggestions; do not replace them without a demonstrated problem.
- Validate current place names, school/department relationships, aliases, and public directory information against current authoritative FUTO sources.
- Review user-submitted corrections using a source/evidence-based approval process before accepting them.
- Resolve duplicate names, conflicting listings, historic names, and ambiguous buildings without merging distinct facilities.
- Add verified corrections and new records with regression tests for search, filters, aliases, categories, and map display.

### 4. Complete verified navigation

- Verify the Main Entrance reference and every important route endpoint against actual entrances and permitted access points.
- Validate pedestrian and vehicle routing against real roads, paths, gates, restrictions, and access rules. Do not treat a road route as a verified walking path.
- Correct the underlying road/path network and replace approximate coverage geometry with the authorised campus boundary when available.
- Implement automatic rerouting when a user leaves the route.
- Implement active turn-by-turn navigation and clear next-turn guidance.
- Provide sensible alternative routes where supported.
- Add optional voice navigation and user controls for spoken instructions.
- Improve ETA reliability using validated route geometry and realistic travel assumptions.
- Field-test routes, turns, arrival detection, off-route detection, rerouting, GPS interruption, and GPS recovery on actual devices.

### 5. Add licensed imagery and visual exploration

- Research and select legally usable satellite and hybrid map layers; the existing satellite option is not a completed imagery implementation.
- Add suitable high-resolution aerial imagery where licensing, coverage, and cost permit.
- Capture or obtain original, permitted, correctly geotagged building and entrance photos.
- Add geotagged 360-degree panoramas where permission and practical coverage allow.
- Explore a Street-View-like experience using properly licensed imagery.
- Connect every image to the correct place record and distinguish a building photo from an entrance photo. Record image source and permissions.

### 6. Expand place profiles

- Expand the existing basic detail panel with verified photos, entrance coordinates, building/facility descriptions, school and department associations, and useful public-facility information.
- Show opening hours, accessibility, public-access constraints, and service information only when supported by reliable sources or direct verification.
- Create individual profiles for confirmed lodges and community services; never treat an approximate community anchor as a property entrance.
- Show source and verification status in every profile and make stale or disputed information easy to identify.

### 7. Deliver genuine offline capability and mobile quality

- Add downloadable, properly licensed map/vector tiles and relevant place data for selected campus and community areas.
- Support offline place search and directory access.
- Evaluate and implement a reliable offline-routing solution for downloaded areas if technically feasible.
- Provide storage estimates, download progress, update handling, deletion controls, and clear coverage/expiry information.
- Test on real Android and iOS devices, including low-memory phones, weak networks, GPS interruptions, battery use, and slow startup.
- Make map, search, GPS, route, and offline states clear and accessible on mobile and desktop.

### 8. Add sharing and community services safely

- Add shareable links for ordinary place records so users can send locations to others.
- Design opt-in, revocable, time-limited live-location sharing with explicit consent, clear recipients, expiry, and safe defaults.
- Add consent-based transport updates only after defining who may submit them, how reports are verified, and how stale reports expire.
- Add road/path closure and obstruction reports with location, time, evidence, moderation, and an expiry/review process.
- Build contribution moderation and abuse reporting before exposing public submissions broadly.
- These features require new backend work. The current app does not have a backend, user accounts, public live-location sharing, transport tracking, or a public user-report system.

### 9. Build production infrastructure and operations

- Select production map, routing, image, and data services based on licensing, geographic coverage, reliability, latency, and cost.
- Introduce a secure backend only for features that need shared data, identity, moderation, live sharing, or community updates.
- Add authentication and permission controls where required. Never put private API secrets in browser code or the public repository.
- Add rate limits, abuse prevention, input validation, backup/restore, monitoring, error reporting, and service-failure handling.
- Review data retention, live-location privacy, user consent, deletion, and security before launching accounts or location sharing.
- Estimate map-tile usage, routing requests, image storage, bandwidth, database size, and hosting cost at realistic user loads.
- Run performance and load tests. Document operational ownership, maintenance, incident handling, and recovery.

### 10. Complete final quality assurance and release

- Audit all 322 coordinate-bearing catalogue records and record whether each is confirmed, approximate, outdated, shared, duplicate, or still needs investigation.
- Review catalogue-only, shared-anchor, and uncertain records; document what evidence is required to refine or replace their current map references.
- Test every accepted place name, alias, category, search result, filter, detail panel, and map label.
- Test supported walking and vehicle routes, off-route detection, rerouting, turn guidance, route alternatives, GPS loss/recovery, and arrival behaviour.
- Test map coverage, satellite/hybrid imagery, place photos, offline downloads, weak-network use, and app updates.
- Test privacy, security, and moderation for every new account, report, transport, or live-sharing feature.
- Test current Android, iOS, and desktop browsers, accessibility, performance, and responsive layouts.
- Publish only after geographic accuracy, legal/data rights, security, and release checks pass. Update documentation and test baselines to match the shipped implementation.

### 11. Repository documentation that still needs correction

- Update `docs/CAMPUS_MAP_AREA.md`: remove or correct its old claim that the area outside the map buffer is blurred/tinted; the current map implementation has no blur or tint.
- Refresh `docs/PLACE_LABEL_SOURCES.md`; its current source snapshot is old and contains only 33 references.
- Keep `docs/LOCATION_RESEARCH_UPDATE_2026-12-05.md` as a historical snapshot, but clearly label its historical 99-pin/173-unpinned counts so they cannot be mistaken for the current baseline.
- Keep provenance, field-survey, data-policy, and master-plan legend documentation accurate as the dataset changes.

## Recommended implementation order

1. Obtain authoritative GIS/master-plan/boundary data and permissions; standardise the place register and coordinate provenance.
2. Classify current pins and unpinned records; resolve source conflicts; carry out systematic field verification.
3. Complete boundary, buildings, entrances, roads, paths, labels, and legend using verified evidence.
4. Validate routes against the corrected network; then add rerouting, active guidance, alternatives, and voice.
5. Add licensed imagery and richer place profiles; then implement downloadable offline maps and mobile QA.
6. Design and build backend-dependent sharing/community features with security and moderation.
7. Complete cross-device QA, performance/security checks, documentation updates, and release.

## Rules for every future developer or AI working on FUTO MAPS

- Start by checking the latest `main` branch, current live app, existing tests, and recent commits.
- Do not rebuild any feature listed above as already implemented unless a reproducible defect is demonstrated and fixed with a regression test.
- Never invent locations or silently convert approximate points into confirmed entrances.
- For every external source, retain the source, date, method, and confidence. Distinguish official, user-observed, public-listing, researched, approximate, and field-verified data.
- Work in small, testable batches. Run relevant automated checks and inspect the actual map/app after each meaningful change.
- Keep the app usable on phones. Preserve responsive layouts, GPS-follow behaviour, and the working desktop directions close button.
- Do not claim a phase is complete without evidence: changed files, updated data counts, test results, source/provenance records, and remaining uncertainties.
