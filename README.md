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
- Searchable catalogue with 308 records, fuzzy and partial-word search, common typo handling, aliases, category filters, suggestions, and nearby-place suggestions.
- School and department directory structure, including Medicine and Surgery under the College of Medicine and CE-sPESS representation.
- Index of 80 active numbered entries from the FUTO Updated Master Plan legend.
- Place detail panels with descriptions, coordinate-status information, source links, and locally saved places.
- Expanded full names for known location abbreviations in search results, place details, and long-press inspection; original short labels remain searchable and are retained on the map for readability. Unverified master-plan initials are explicitly flagged rather than guessed.
- FISO is a searchable abbreviation of FUTO Secondary School; it resolves to the school’s single canonical marker at `[7.003670, 5.385480]` (longitude, latitude), with the duplicate FISO pin removed.
- Estate and Works is a separate searchable service location at `[6.998181, 5.379375]` (longitude, latitude); its corrected point is distinct from FUTO Secondary School, and both labels use normal map collision avoidance.
- SOBS Hall is a separate searchable lecture-hall location at `[6.992609, 5.384037]` (longitude, latitude), using the user-supplied coordinate; its label follows the map's normal collision handling.
- Full-name expansion register and unresolved initials: `docs/LOCATION_FULL_NAMES.md`.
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

Current repository data baseline: **18 December 2026**, after the latest user-supplied campus location corrections and search updates.

- **308 catalogue records**, of which **306 have map coordinates** and two are unpinned academic-directory entries.
- **294 visible map markers** after suppressing twelve shared/alias records. The five SESET departments remain independently searchable but share the one SESET school-area marker; TETFUND 1,000-Capacity Lecture Hall is now an alias of Hall of Excellence rather than a second place.
- **2 unpinned academic-directory entries**: Surveying and Geoinformatics remains listed as a programme, and SICT Building remains a separate directory destination; neither has a building pin. Pharmacy Building and its duplicate master-plan search entry have been removed from the search library entirely.
- **55 user-observed coordinates**, **6 GIS-survey-derived references**, **98 provisional area references**, **12 user-verified school/college coordinate records**, and **0 independently field-surveyed coordinates**.
- **11 school/college entries**, **58 conventional departments**, **80 active master-plan legend labels**, and **3 nearby community-area references**.

The 11 school/college locations have now been confirmed by the user and are marked USER_VERIFIED. This is user confirmation, not a claim that an independent GPS field survey was performed. Umuchima, Eziobodo, and Ihiagwa community-area references remain unverified and are intentionally left for later. A coordinate on any other record is not proof of a building footprint, entrance, or exact destination.

Never describe an estimated, remotely researched, geocoded, Plus Code-centre, user-observed, or digitised point as field-verified. Do not invent buildings, entrances, lodge names, roads, labels, coordinates, hours, or access permissions. Keep similar but distinct facilities separate. Retain each coordinate's source, method, confidence/accuracy, capture date, surveyor, reviewer, verification status, and licensing/attribution details.

## Location corrections — 12 to 17 December 2026

The earlier screenshot-led corrections remain in the catalogue:

- **College of Medicine / Medicine and Surgery:** both records share the user-marked position at approximately [6.99465, 5.38041] and one visible map symbol.
- **Geology:** moved to the arrow-indicated position at approximately [6.99430, 5.38111].
- **FUTO JUPEB Lecture Hall III:** moved to the indicated building at approximately [6.99700, 5.37820].
- **Postgraduate School:** repositioned to the centre of the red circle at approximately [6.996750, 5.385164].
- **FUTO Cafe:** retained as a separate food-service location at approximately [6.99645, 5.38578].
- **Chemical Engineering Building:** repositioned to the red-circle centre at approximately [7.000916, 5.383459].
- **Petroleum Engineering:** repositioned to the red-circle centre at approximately [7.001911, 5.382955].
- **FUTO Primary School / FUTO Staff School:** repositioned to approximately [7.005257, 5.383544]; FUTO Staff School remains a searchable alias.
- **Picnic Ground:** corrected to the coordinate explicitly supplied on 17 December 2026: latitude **5.388277**, longitude **6.989165**. The map stores it as **[6.989165, 5.388277]** (longitude, latitude).

The new 16 December correction batch includes:

- **Public Health Technology**, **Prosthetics and Orthotics**, and **Dean's Building:** Public Health Technology was moved again to the newer red-circle target at approximately [6.991147, 5.386389]. The Dean's Building and Prosthetics and Orthotics coordinates were swapped according to the correction screenshots: Dean's Building is approximately [6.99100, 5.38755], while Prosthetics and Orthotics is approximately [6.99112, 5.38720].
- **SESET and all five departments**—Computer Engineering, Electrical (Power Systems) Engineering, Electronics Engineering, Mechatronics Engineering, and Telecommunications Engineering—are moved from the old SEET-side reference to the user-marked SESET area beside CARE FUTO, approximately [6.992453125, 5.3882625]. The normal map shows only the full school name, **School of Electrical Systems and Engineering Technology (SESET)**. Department names do not create separate map labels or dots; each remains searchable, and selecting any department takes the map to this same new SESET location. These are shared school-area coordinates, not five independently surveyed office entrances.
- **Career Services and Counseling Center (CSCC)** added as a searchable destination at the arrow-indicated building, approximately [6.990550, 5.383721].
- **Computer Science Laboratory** moved to the building indicated by the blue location marker, approximately [6.99430, 5.38215].
- **SOES Lecture Theatre** moved to the arrow-indicated building by the access-road / Picnic Ground area, approximately [6.990719, 5.384050].
- **Architecture Laboratorium** uses its existing canonical catalogue record, moved to the arrow-indicated building south of Architecture Administration, approximately [6.99100, 5.38500]. No duplicate Architecture Laboratorium record is retained.
- **Department of Forensic Science** moved to its separate arrow-indicated building, approximately [6.991719, 5.385979].
- **Hall of Excellence / 1,000-Capacity Lecture Hall** are treated as the same place at approximately [6.9913215, 5.38848135]. This is not the Forensic Science Lecture Hall.
- **New FUTO CE-sPESS Auditorium Complex** added as a separate searchable destination, distinct from Gender Building and the CE-sPESS centre entry, approximately [6.99275, 5.38895].
- **PMF 750-Capacity Hall** moved to the arrow-indicated location, approximately [6.99170, 5.38847].
- **Asiabaka's Square** moved to the road position indicated by the arrow, approximately [7.00000, 5.38782].
- **Optometry** and **Dental Technology Department** moved to their respective user-marked positions beside the Physiology Departmental Building, approximately [6.99000, 5.38655] and [6.98988, 5.38644].
- **SMAT Complex** moved to the SLAT Departmental Building cluster near Otamiri River, approximately [6.986877, 5.381998]. Keep the SMAT Complex name and search result; do not restore the removed green marker/halo.
- **Hostel B** added as a separate residential destination at the red-circled position between Hostel C and Hostel A, approximately [7.00006, 5.38621].
- **Mac Joe Lodge** added as a separate destination from the existing **Mac Joe Hostels** listing, approximately [6.99854, 5.39066].

The SESET department entries share the parent school coordinate for search navigation; they are suppressed from the always-visible map layer with `mapPinAliasOf: "school-seset"`. The chosen department name is shown only in the selected-place marker after that department is searched and selected.

All of the new points above are screenshot-digitised, user-observed references, not direct GPS exports or surveyed entrances. Their status remains `USER_OBSERVED_NOT_FIELD_VERIFIED`; field verification is still required before precise navigation or entrance-level claims.

## Additional corrections from the uploaded ZIP — 17 December 2026

- **1000 capacity lecture hall (hall of excellence):** one canonical place at [6.9913215, 5.38848135]. This is the exact displayed location name. Searching Hall of Excellence, 1,000 Capacity Lecture Hall, or TETFUND 1,000-Capacity Lecture Hall still resolves to this same record and one map point. It remains separate from **Department of Forensic Science**.
- **Directorate of General Studies (DGS):** retained at the latest arrow/current-location building reference, approximately [6.992084, 5.385500]. The older December 2024 GIS survey reference remains separately identified and is not silently merged with DGS.
- **Department of Optometry:** retained as its own searchable department at approximately [6.99000, 5.38655], beside the Physiology Departmental Building. Related Optometry building/hall entries resolve to the department-area point.
- **Department of Forensic Science:** remains separately searchable and mapped at approximately [6.991719, 5.385979]; it is not Hall of Excellence.
- **Old GST Building:** moved to the new red-circle target, approximately [6.992123, 5.385508]. This screenshot-derived position is separate from DGS and both Architecture locations.
- **Department of Architecture Administration / Admin Block Architecture** and **Department of Architecture Studio:** moved to their two separate arrow targets in the marked Architecture building cluster, approximately [6.99180, 5.38440] and [6.99156, 5.38463] respectively. These remain separate searchable records.
- **SMAT Complex:** retained at the SLAT Departmental Building cluster near Otamiri River, approximately [6.986877, 5.381998]. Keep its permanent text label and searchable record; do not add a separate green marker or halo.
- **SOES Lecture Hall:** retained at the arrow-indicated location, approximately [6.990719, 5.384050].
- **Pharmacy Building:** removed from both the primary catalogue and master-plan search library. Searching for Pharmacy Building must return no result.
- **Clearing a search:** pressing the search-field X now clears the query and selected-place highlight without flying back to the initial map view. The camera stays where the user was viewing.

The new image-derived positions remain USER_OBSERVED_NOT_FIELD_VERIFIED. The Picnic Ground coordinate is the coordinate supplied directly by the user, but is also not independently surveyed by the project. None of these corrections should be represented as a field-verified entrance.

## Latest user-supplied coordinate audit — 17 December 2026

All nine coordinates below were supplied as latitude, longitude and are stored in the map as longitude, latitude. These are user-provided location references, not independently surveyed building entrances. They remain USER_OBSERVED_NOT_FIELD_VERIFIED.

- **Directorate of General Studies (DGS):** [6.992084, 5.385500].
- **Old GST Building:** [6.992123, 5.385508]. This remains a separate searchable record from DGS; the two supplied points are only about four metres apart, so confirm their distinct building identities during field verification.
- **Public Health Technology:** [6.991147, 5.386389].
- **SOES Lecture Hall:** [6.990719, 5.384050].
- **Department of Forensic Science:** [6.991719, 5.385979]. It remains separate from the 1,000-capacity lecture hall.
- **SMAT Complex:** [6.986877, 5.381998]. Preserve its permanent text label and do not add a separate green marker or halo.
- **Career Services and Counseling Center (CSCC):** [6.990550, 5.383721].
- **Information Technology:** [6.988679, 5.381084].
- **Computer Science:** [6.989222, 5.380919]. This is the department search destination and remains separate from **Computer Science Laboratory**.

## Latest coordinate changes and search removals — 17–18 December 2026

The following two user-supplied coordinates were provided as latitude, longitude and are stored as longitude, latitude. Both are USER_OBSERVED_NOT_FIELD_VERIFIED, not independently surveyed entrances.

- **FUTO Bus Service Unit:** [6.999216, 5.385397].
- **Food Cooperative Block:** moved to [6.999196, 5.390040] (longitude, latitude) from the user-supplied latitude 5.390040, longitude 6.999196; marked user-observed, not field-verified.
- **KINGX LODGE:** added at [6.999501, 5.379453] (longitude, latitude) from the user-supplied latitude 5.379453, longitude 6.999501; marked user-observed, not field-verified.
- **FUTO Press:** moved to the user-supplied latitude 5.382035, longitude 6.994860, stored as [6.994860, 5.382035] (longitude, latitude).
- **Forestry and Wildlife Technology:** moved to the user-supplied latitude 5.381788, longitude 6.992953, stored as [6.992953, 5.381788] (longitude, latitude). Both moved destinations remain user-observed, not field-verified.
- **Forestry and Wildlife Technology Hall:** removed from the active catalogue, map pins, and search. The Forestry and Wildlife Technology department and separate FWT Auditorium remain.

The standalone Bukateria destination and its Cafeteria/Elvis Bukateria search names have been removed from active map data and search. The separate NASU Building destination remains searchable under its NASU Building and Elvis Buka NASU Building names.
- **Nuclear Energy Building:** [6.993126, 5.384055].

The user requested **Ecobank** (including the legacy “Eco Bank” alias) be removed from the active catalogue and search. The archived master-plan source still records the original legend item, but the app excludes it from search.

The **SOES Block C — Surveying and Geoinformatics** building/location pin and its location aliases (including “SOES Block C”, “SVG Department” and “Administration & Lecture Hall SVG Dept”) have been removed from the active map catalogue and search. The formal Surveying and Geoinformatics academic programme remains in the academic directory as an unpinned entry; no SOES Block C building destination is offered by search.

## Naming and map-label corrections — 17 December 2026

- **Hostel C** remains as one canonical searchable hostel listing; no additional Hostel C variant is retained.
- **Pharmacy Building** and its master-plan duplicate have been removed from the search library entirely; search must return no result.
- **Hall of Excellence / 1,000-Capacity Lecture Hall** share one place identity and position. The erroneous **Forensic Science Lecture Hall** record at that same position has been removed; **Department of Forensic Science** remains a separate department and map location.
- **Department of Architecture Administration**, **Old GST Building**, and **Directorate of General Studies (DGS)** remain separate. Administrative Building resolves to the Architecture Administration location; Old GST Building retains its own record; DGS uses the newly marked location. Do not merge the three.
- **Architecture Laboratorium** is one canonical searchable record, not duplicate entries.
- **Mac Joe Lodge** and **Mac Joe Hostels** remain separate searchable places.
- **NDDC Hostel** is the current display name; the legacy NDIC-labelled entry resolves to the same pin.
- **Hostel A** replaces the incorrect “Teaching Hostels” display name; its duplicate catalogue entry resolves to the existing Hostel A pin.
- **SMAT Complex** keeps its permanent text label and searchable entry without the separate green marker/halo.
- **SMAT Complex Road** uses the corrected displayed name on the existing road feature whose basemap spelling is “SMART COPMLEX ROAD”; the road geometry is not changed.
- **SEET Complex** retains its dedicated collision-resistant map label.

The catalogue now contains **308 records**: 306 coordinate-bearing entries and two unpinned academic-directory entries. Twelve shared/alias records are suppressed from marker drawing, leaving **294 visible map markers**. Screenshot-derived locations require field confirmation before being treated as exact building entrances or navigation destinations.

## Remaining work

### 1. Complete geographical research and field verification

- Obtain authoritative FUTO campus data from Physical Planning and Development: official campus boundary, GIS/CAD data, georeferenced master plan, building footprints, roads, pedestrian paths, gates, and entrance data. Obtain written reuse/publication permission where required.
- Audit all 306 coordinate-bearing catalogue records individually. Classify each as an independently mappable destination, shared school/department area anchor, alias, duplicate, catalogue-only/non-mappable item, uncertain, or retired. Check the 101 provisional area references first; a coordinate on a catalogue record is not proof of an exact building or entrance.
- Conduct a systematic field survey of the campus perimeter, gates, named roads, pedestrian paths, buildings, entrances, schools, departments, offices, laboratories, lecture venues, annexes, hostels, public facilities, and relevant service points.
- School/college map locations are user-verified as of 18 December 2026. Individual department buildings and entrances should only inherit that status when they share the confirmed physical point; otherwise verify them separately. A programme listing alone does not prove a physical building location.
- **Deferred for now:** Umuchima, Eziobodo, and Ihiagwa community areas. Their current pins remain approximate area anchors, not verified village centres or individual lodge/property entrances.
- Maintain a consistent field record for every verified place: official name, aliases, type, coordinates, entrance point, coordinate accuracy, evidence/source, date, surveyor, reviewer, access notes, and permitted photo reference.
- Establish a repeatable review process that preserves evidence and explicitly marks unresolved records instead of silently promoting guesses to confirmed locations.

**Specific unresolved records and cautions to resolve:**

- **DGS / Old GST / Architecture Administration:** keep all three separate. DGS is at the latest user-marked reference [6.992084, 5.385500]; Old GST Building moved to [6.992123, 5.385508]; Department of Architecture Administration moved to [6.9918, 5.3844]. Architecture Studio is a fourth distinct named place at [6.99156, 5.38463]. These screenshot/user-observed references still require on-site verification. Keep the older public Plus Code and 2024 GIS references available for reconciliation, not as a reason to merge these places.
- **FUTO ICT Building:** use latitude `5.383365`, longitude `6.998056` (stored as `[6.998056, 5.383365]`); status remains `USER_OBSERVED_NOT_FIELD_VERIFIED`.
- **OLD ICT BUILDING (master-plan item 65):** use latitude `5.387027`, longitude `6.994892` (stored as `[6.994892, 5.387027]`). The exact map label is `OLD ICT BUILDING`; search accepts `OLD ICT BUILDING`, `Old ICT Building`, and `ICT`.
- **Student Affairs Unit:** use latitude `5.378913`, longitude `6.997594` (stored as `[6.997594, 5.378913]`); status `USER_OBSERVED_NOT_FIELD_VERIFIED`.
- **CNG Station FUTO:** added at latitude `5.379584`, longitude `6.997188` (stored as `[6.997188, 5.379584]`); status `USER_OBSERVED_NOT_FIELD_VERIFIED`.
- **New ICT Block and ICTC Building / ICT Centre:** withdrawn from the active catalogue, map pins, labels and search. The SICT Building remains a separate unpinned academic-directory record.
- **Human Physiology Departmental Building:** provisional Plus Code `9XPR+H4`; verify its identity and entrance.
- **PMF 750-Capacity Hall:** moved to the user-indicated arrow position at approximately `[6.99170, 5.38847]`. This screenshot-derived position is not a field-verified entrance; keep it distinct from Hall of Excellence / the 1,000-Capacity Lecture Hall and the 500-Capacity Lecture Theatre.
- **Hostel C:** keep the single canonical Hostel C public listing and verify its exact block and entrance on site.
- **Senate Building:** resolve the pin conflict with the SOES Faculty point through field confirmation.
- **Old SEET Head:** confirm the actual building entrance.
- **College of Medicine / Medicine and Surgery:** both catalogue entries share the user-marked point at approximately [6.99465, 5.38041], with one visible map symbol. The point is screenshot-derived and not a surveyed building entrance.
- **Geology and FUTO JUPEB Lecture Hall III:** their pins were moved to user-indicated positions at approximately [6.99426, 5.38072] and [6.99509, 5.37930], respectively. Both require field confirmation.
- **Postgraduate School:** the former Registry-area placeholder was replaced with the user's marked point at approximately [6.99685, 5.38588]. Confirm the building identity and entrance.
- **FUTO Cafe:** added as a separate food-service record at approximately [6.99645, 5.38578]. Keep it as a separate food-service record; its screenshot-derived point is not a surveyed entrance.
- **Computer Science Laboratory:** moved to the user-marked building at approximately `[6.99430, 5.38215]`; verify its footprint and entrance on site. Keep it distinct from the Computer Science department entry.
- **Banks:** research the current Access Bank / Diamond Bank naming ambiguity; Ecobank has been withdrawn from the app catalogue and search.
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
- Capture or obtain original, permitted, correctly geotagged building and entrance photos for locations still missing suitable images.
- Add geotagged 360-degree panoramas where permission and practical coverage allow.
- Explore a Street-View-like experience using properly licensed imagery.
- Verify remaining uncertain photo identities and gather the missing faculty frontages, building and entrance photos. Keep the [current image inventory](docs/PLACE_IMAGE_INVENTORY.csv) and permissions accurate.

### 6. Expand place profiles

- Expand the existing image-enabled detail panel with verified entrance coordinates, building/facility information, and any remaining photo coverage.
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

- Audit all 306 coordinate-bearing catalogue records and record whether each is confirmed, approximate, outdated, shared, duplicate, or still needs investigation.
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


### Removed campus locations
- **Sports Building** and **Sports Extension** have been removed completely from the active map catalogue, provisional pins, master-plan research catalogue, and searchable destinations. Neither name is returned by campus search.
- **FUTO Bus Park** and its “Bus Park” / “Campus Bus Park” aliases have been removed from the active map catalogue, map pins and search. The separate **FUTO Bus Service Unit** remains at [6.999216, 5.385397] (longitude, latitude), based on the user-supplied coordinate.


- Urban and Regional Planning is mapped at `[6.993195, 5.385165]` (longitude, latitude), using the user-supplied coordinate; it is marked user-observed, not field-verified.

## FUTO Maps accounts and session security

- Dedicated Firebase project: `futo-maps`, Spark plan. Email/password and Google authentication are enabled, with `henry-cee.github.io` authorized. Apple login is intentionally excluded.
- New email accounts must verify their address; returning users may sign in or request a password reset. The map component loads only after authentication and a server-confirmed active browser session.
- The top-right mobile button now opens the profile. Desktop access is provided in the map toolbar; the existing live-location control remains intact.
- Custom avatars are resized and compressed locally, then stored in the user's private Firestore profile. The owner-only `firestore.rules` were published to the new project.
- A fresh login takes over the user's active session. Other connected browsers observe the replacement and sign out; disconnected browsers cannot reopen the map until the session is revalidated. No forced page reload is used. This is an application/session gate, not a restriction on downloading public static GitHub Pages assets or revocation of Firebase refresh tokens on the free plan.
- Run `npm test` and `npm run build` to verify the changes.

- The original branded startup splash paints from the HTML before Firebase or the login form loads; it appears once per page launch.

- Returning confirmed sessions reuse Firebase's cached identity token, warm the map bundle in parallel, and revalidate access without an account-checking screen. The account is now a separate full page; sign-out requires confirmation.

- Map initialization and teardown share visibility/WebGL callbacks, avoiding a runtime error after login or sign-out. A local catalogue-only map shows mapped campus points if the external basemap fails; the normal map remains unchanged when the basemap loads.
