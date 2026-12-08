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

The Live Location control warms the coarse and high-accuracy device location providers after permission has already been granted, then starts network/coarse and precise GPS watches concurrently. A recent on-device position (up to five minutes old) is reused immediately when available. The phone and browser still control cold-start GPS acquisition; the app cannot guarantee a fresh satellite fix within one second. The blue marker is refreshed as new fixes arrive and the map recentres only while following. The first fresh fix can still take longer on a cold start, weak GPS signal or a device without a cached/network position. Location access is requested only after the user starts it; the recent fix is stored locally on that device and is not shared with a FUTO MAPS server.

## Coordinate confidence

There are **176 plotted coordinate references** across the current 320-record catalogue, with **144 searchable records still unpinned**. This is the latest checked source-code total (December 8, 2026); older reports in the repository describe the earlier 99-pin research snapshot. **Zero coordinates are field-verified by this project. The ICTC Building / ICT Centre and Human Physiology Departmental Building have been added as separate provisional Plus Code references; neither is presented as a field-surveyed entrance. The ICTC pin is not assumed to be the SICT departmental building. The PMF 750-Capacity Hall now has a provisional co-location reference at FUTO Consult, based on a public Maps listing that gives FUTO Consult Ltd as its address; that reference is not the hall entrance.** Mapped coordinates are source-backed references, including Plus Code cell centres, OpenStreetMap features, published-map digitizations and GIS/user-observed research leads; they are not surveyed building entrances. Accommodation records that have only a village-area reference do not represent individual hostel entrances. See the [geographical audit](docs/GROUP_1_GEOGRAPHY_AUDIT.md) and the [December 2026 location research report](docs/LOCATION_RESEARCH_UPDATE_2026-12-05.md).

## Checks

```bash
npm install
npm test
npm run build
```


The current source audit expects 320 catalogue records: 176 coordinate-bearing references and 144 searchable but unpinned records. None is field-verified.


The regional coverage and unblurred pan-navigation area are included in the verified build pipeline.


Repeated master-plan labels are preserved as separate searchable destinations where the source legend numbers them separately.


Smart Search now combines village, category and name fields when matching multi-part queries.


Accommodation search aliases now include village-specific student-lodge and hostel phrases.


The map has no blur or exterior tint effects. It remains draggable within the small outer pan margin, while search and routing use the FUTO-and-villages coverage window.
