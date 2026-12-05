# FUTO MAPS grouped delivery roadmap

The work is developed in coordinated groups. A checked item means the corresponding code exists; it does not mean the underlying real-world data has been field-verified or independently load-tested.

## Group 1 — Geography and place research
- [x] Expand regional view to FUTO, Umuchima, Eziobodo and Ihiagwa.
- [x] Maintain separate status for coordinate-bearing references and name-only research leads.
- [x] Add a wider FUTO Updated Master Plan name catalogue and published accommodation-name leads without inventing coordinates.
- [x] Display source and verification status on place details.
- [ ] Obtain current FUTO-approved geospatial/CAD/GIS data and permission for use.
- [ ] Verify legal campus boundary, entrances, building footprints, roads, footpaths and every hostel/lodge entrance on the ground.
- [ ] Record survey date, accuracy, reviewer, source and licence for every verified feature.

## Group 2 — Search and discovery
- [x] Search names, acronyms, aliases and partial words.
- [x] Add fuzzy matching for common spelling errors.
- [x] Add School, Department, Hostel and Place filters.
- [x] Save places in the current browser.
- [x] Show nearby coordinate-bearing references after the user enables GPS.
- [ ] Add moderated, user-submitted corrections and verified editorial review.
- [ ] Validate search coverage against current school/department and accommodation directories.

## Group 3 — Routing and navigation
- [x] Choose FUTO Main Entrance, current GPS, a searchable place or a map-picked point as origin.
- [x] Choose a searchable or map-picked destination.
- [x] Request walking and road/vehicle routes from the public OSM/FOSSGIS router.
- [x] Display route geometry, provisional distance/duration and available instructions.
- [x] Add opt-in GPS route-progress and off-route distance indication with a Stop control.
- [ ] Replace public general-purpose routing with an approved, surveyed campus path/road graph.
- [ ] Verify access rules, gates, pedestrian shortcuts, road restrictions and accessible routes.
- [ ] Add verified alternative routes, voice guidance, turn-by-turn navigation and safe automatic rerouting.
- [ ] Field-test routes with students and campus operations before presenting them as dependable directions.

## Group 4 — Imagery and place profiles
- [x] Place-detail cards show catalogue descriptions, source and coordinate status where available.
- [ ] Secure permission/licensing for satellite or aerial imagery and select an imagery provider.
- [ ] Build satellite/hybrid layer only after the source and licence are approved.
- [ ] Collect original building/entrance photographs with consent and location metadata.
- [ ] Capture and publish geotagged 360-degree panoramas with consent.
- [ ] Add an indoor/Street View-like viewer only after coverage exists.

## Group 5 — Offline, community services and production infrastructure
- [x] Cache the PWA app shell and same-origin assets after first online load.
- [x] Detect browser online/offline events and explain that external map/route services need connectivity.
- [ ] Package licensed regional vector tiles and place data for offline use.
- [ ] Provide an offline routing graph and downloadable updates.
- [ ] Add a secure backend for moderated corrections, opt-in time-limited sharing and consent-based service updates.
- [ ] Complete privacy impact, data protection and abuse-prevention reviews before any sharing feature.
- [ ] Select production tile/routing infrastructure; add API controls, caching, backups, observability and incident processes.
- [ ] Perform security, accessibility, device, network and load testing.

## Group 6 — Continuous integration, quality and release
- [x] GitHub Actions validates map bounds, fuzzy search and route-progress calculations.
- [x] Production build runs before GitHub Pages deployment.
- [ ] Test all map, search and routing flows on real Android/iOS devices and desktop browsers.
- [ ] Field-check every plotted point and route before public navigation claims.
- [ ] Test actual offline behaviour, GPS permission errors, poor connectivity and service outages.
- [ ] Resolve release-blocking bugs, accessibility defects and performance issues.
- [ ] Publish a release note, source/licence register and operational support process.

## Acceptance principle

A place without verified coordinates remains searchable but unpinned. A route from general-purpose public data remains labelled provisional. Satellite/Street View, full offline maps and community-sharing features must not appear enabled until their required licences, content, backend and safety controls exist.
