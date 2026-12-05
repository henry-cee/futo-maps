# FUTO MAPS

**Explore Every Corner.** A mobile-first campus discovery and navigation project for FUTO, with nearby villages included in the regional map.

Live app: https://henry-cee.github.io/futo-maps/

## Map coverage

The map covers FUTO and **Umuchima, Eziobodo and Ihiagwa**. Its regional search/routing window is 6.9740°–7.0650° E and 5.3650°–5.4200° N. A small outer pan margin extends 0.015° longitude and 0.01° latitude beyond it. The basemap remains fully visible and unblurred throughout the allowed map area. These are display extents, not legal property boundaries.

## Catalogue

- 11 school/college entries and 58 conventional departmental entries.
- College of Medicine — Medicine & Surgery.
- CE-sPESS Centre — three programmes.
- 90 FUTO master-plan labels indexed as research leads.
- FUTO facilities, landmarks, lecture venues and building references.
- Regional village references and published accommodation names.

## Smart Search

Search official names, abbreviations, buildings, roundabouts, aliases, villages and accommodation leads. Smart Search supports partial multiword queries and common typing mistakes. Filters include schools, colleges, departments, programmes, centres, hostels, residential facilities, communities, accommodation areas, general places and unpinned records. When a chosen category has no match, strong cross-category results remain visible.

## Live location

The Live Location control uses continuous high-accuracy browser GPS updates, moves the blue position marker as the device moves and recentres the map while following. It works without planning a route; route-follow mode also continues to show live GPS progress. Location access is requested only when the user starts it.

## Coordinate confidence

There are 97 source-backed reference pins: 94 campus references and three approximate village-area references. The source breakdown is 15 OpenStreetMap features, 54 Google Maps Plus Code cell-centre references, three third-party directory points and 25 other research references. **None is field-verified.** The December 2026 desk-research passes added 59 map points (45 Google Maps Plus Code records and 14 digitizations from a published coordinate-grid campus map), and refined two earlier research pins using current Google listings. These are approximate building/area references, not surveyed entrances. Another 175 records remain searchable but unpinned. Selecting an accommodation lead associated with a village shows that village-area reference, not the individual entrance. See [the December 2026 location research report](docs/LOCATION_RESEARCH_UPDATE_2026-12-05.md).

## Checks

```bash
npm install
npm test
npm run build
```


Regional map restoration verified in source; production workflow triggered from this commit.


The regional coverage and unblurred pan-navigation area are included in the verified build pipeline.


Repeated master-plan labels are preserved as separate searchable destinations where the source legend numbers them separately.


Smart Search now combines village, category and name fields when matching multi-part queries.


Accommodation search aliases now include village-specific student-lodge and hostel phrases.


The map has no blur or exterior tint effects. It remains draggable within the small outer pan margin, while search and routing use the FUTO-and-villages coverage window.
