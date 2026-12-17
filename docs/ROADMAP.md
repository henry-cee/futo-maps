# FUTO MAPS grouped delivery roadmap

**Latest source audit (12 December 2026):** 321 catalogue records, all 321 with coordinate references, and 0 coordinate-less records. The map renders 320 visible markers because College of Medicine and Medicine and Surgery intentionally share one marker. A total of 134 records still use provisional area references; 8 are user-observed; 0 are field-verified. Five screenshot-led location actions have been applied and remain user-observed, not surveyed.

A checked item means the software or a research record exists; it does not mean a boundary, building entrance or route has been field-verified.

## Group 1 — Geography and place research

- [x] Restrict active catalogue, map-picked endpoints and GPS display to a clear FUTO-and-villages region.
- [x] Keep all three nearby-community anchors and published accommodation leads.
- [x] Reconcile the UAO list of 11 schools and one Centre: 58 departmental entries across ten conventional schools, Medicine & Surgery under College of Medicine, and three CE-sPESS Centre programmes.
- [x] Preserve published name variations as aliases and document discrepancies between university pages.
- [x] Keep plan-only names searchable but unpinned if no reliable coordinate exists.
- [x] Separate SOPS Theatre from Hall of Excellence.
- [x] Store source URLs and verification states for plotted coordinates.
- [x] Add a Group 1 audit register and the complete 90-number master-plan label index.
- [x] Restore FUTO, Umuchima, Eziobodo and Ihiagwa coverage with a larger unblurred pannable buffer.
- [x] Add the FUTO-published ACE-FUELS campus schematic as a visual layout reference, clearly distinguished from legal boundaries and survey-grade GIS.
- [x] Add the publicly documented, but unapproved, 2024 student GIS survey as a research-only source; do not ingest its coordinates without datum and accuracy confirmation.
- [x] Add official room-level references for Surveying and Geoinformatics (SOES Block C) and CE-sPESS (Gender Building), leaving both unpinned.
- [x] Retire New ICT Block and ICTC Building / ICT Centre from active navigation, map pins, labels and search. Keep corrected `ICT` (Old ICT Building) and FUTO ICT Building as distinct destinations; SICT Building remains a separate unpinned academic-directory entry.
- [x] Map the Human Physiology Departmental Building using FUTO's official department page and the public 9XPR+H4 Plus Code.
- [x] Apply the 12 December screenshot corrections for the shared College of Medicine / Medicine and Surgery location, Geology, FUTO JUPEB Lecture Hall III, and Postgraduate School; add FUTO Cafe as a separate place. Preserve user-observed, not-field-verified provenance.
- [x] Add the PMF 750-Capacity Hall as a provisional co-location reference using its public FUTO Consult Ltd address and the existing approximate FUTO Consult map reference; do not treat it as a surveyed entrance.
- [ ] Obtain approved FUTO GIS/CAD/cadastral boundary and reuse permission from Physical Planning and Development.
- [ ] Continue source research and field review across all 321 coordinate-bearing catalogue records; prioritize the 134 provisional area references, Old/New ICT, Pharmacy, lecture theatres, laboratories, duplicate master-plan entries, and exact entrances for hostels in Umuchima, Eziobodo and Ihiagwa.
- [ ] Verify full campus perimeter, gates, roads, footpaths, building footprints and public entrances.
- [ ] Survey departments, offices, labs, lecture venues, annexes and facilities with coordinate, method, accuracy, date, surveyor and reviewer.
- [ ] Field-verify the screenshot-derived shared College of Medicine / Medicine and Surgery point and the CE-sPESS / Gender Building entrance; the College point is user-observed, not a surveyed building entrance.
- [ ] Resolve duplicated/unclear master-plan entries, including repeated Short Lecture Theatre and Guest House labels and unreadable entry 43 against original plan/signage.

## Group 2 — Search and discovery

- [x] Search names, acronyms, aliases, partial words and misspellings.
- [x] Add School, Department, Programme, Centre, Residential and Place filters.
- [x] Save places in the current browser.
- [ ] Add reviewed user-submitted corrections.
- [ ] Validate against current school, department and campus-facility directories.

## Group 3 — Routing and navigation

- [x] Select FUTO Main Entrance, GPS, a searchable place or map-picked origin/destination.
- [x] Request walking/road routes through public OSM/FOSSGIS routing with fallback.
- [x] Show route geometry, provisional distance/duration and available instructions.
- [x] Add opt-in GPS progress and off-route distance.
- [x] Restrict route endpoints to the provisional campus working extent.
- [ ] Replace the rectangle guard with approved boundary data.
- [ ] Survey paths, roads, gates, access rules, restricted areas and accessible routes.
- [ ] Field-test directions before presenting them as dependable navigation.

## Group 4 — Imagery and place profiles

- [x] Details show descriptions, sources and coordinate status.
- [ ] Secure satellite/aerial imagery licences and permissions.
- [ ] Collect original building/entrance photos with consent and location metadata.
- [ ] Capture geotagged 360-degree panoramas with consent.

## Group 5 — Offline and production infrastructure

- [x] Cache PWA app shell and same-origin assets after first online load.
- [x] Explain external map/routing connectivity requirements.
- [ ] Package licensed FUTO vector tiles and place data for offline use.
- [ ] Add offline routing and update packages.
- [ ] Select production tile/routing infrastructure, API controls, caching, backups and monitoring.

## Group 6 — Quality and release

- [x] GitHub Actions validates campus scope, search, route progress and routing.
- [x] Build runs before GitHub Pages deployment.
- [ ] Test on real Android/iOS and desktop browsers.
- [ ] Field-check all 321 coordinate-bearing catalogue records and every route; promote a point to FIELD_VERIFIED only when its required evidence is complete.
- [ ] Test offline behaviour, GPS permission errors and weak connectivity.
- [ ] Complete accessibility, security and performance reviews.

## Acceptance principle

A place without reliable coordinates remains searchable but unpinned. Map-listed coordinates remain provisional until surveyed. The current rectangle is not a legal property boundary.
