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

There are **173 plotted coordinate references** across the current 319-record catalogue, with **146 searchable records still unpinned**. This is the latest checked source-code total (December 8, 2026); older reports in the repository describe the earlier 99-pin research snapshot. **Zero coordinates are field-verified by this project.** Mapped coordinates are source-backed references, including Plus Code cell centres, OpenStreetMap features, published-map digitizations and GIS/user-observed research leads; they are not surveyed building entrances. Accommodation records that have only a village-area reference do not represent individual hostel entrances. See the [geographical audit](docs/GROUP_1_GEOGRAPHY_AUDIT.md) and the [December 2026 location research report](docs/LOCATION_RESEARCH_UPDATE_2026-12-05.md).

## Checks

```bash
npm install
npm test
npm run build
```


The current source audit expects 319 catalogue records: 173 coordinate-bearing references and 146 searchable but unpinned records. None is field-verified.


The regional coverage and unblurred pan-navigation area are included in the verified build pipeline.


Repeated master-plan labels are preserved as separate searchable destinations where the source legend numbers them separately.


Smart Search now combines village, category and name fields when matching multi-part queries.


Accommodation search aliases now include village-specific student-lodge and hostel phrases.


The map has no blur or exterior tint effects. It remains draggable within the small outer pan margin, while search and routing use the FUTO-and-villages coverage window.
