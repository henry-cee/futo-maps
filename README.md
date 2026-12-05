# FUTO MAPS

**Explore Every Corner.** A mobile-first campus discovery and navigation project for the Federal University of Technology, Owerri (FUTO).

Live app: https://henry-cee.github.io/futo-maps/

## Scope

FUTO MAPS is limited to FUTO campus destinations. Nearby towns and off-campus accommodation areas such as Umuchima, Eziobodo and Ihiagwa are excluded from search, pins and route endpoints.

The current university catalogue is based on FUTO's University Admission Office page: 11 schools and one Centre, with 58 departmental entries across the ten conventional schools, Medicine & Surgery under the College of Medicine, and three additional CE-sPESS programmes.

The displayed campus working extent is a provisional rectangle around currently mapped FUTO references. It is **not** FUTO's legal/cadastral boundary. The approved GIS/CAD boundary must be obtained from the university before the app can claim an exact campus perimeter.

## Current features

- 11 university schools/college entries and 58 departmental entries across the ten conventional schools.
- College of Medicine's Medicine & Surgery programme and three CE-sPESS Centre programmes.
- FUTO campus facilities, landmarks, lecture venues and name-only research leads.
- Search by official names, acronyms, aliases, partial words and common misspellings.
- Coordinate source and verification status for OSM, Google Maps-listed Plus Codes, third-party directories and site references.
- Direct source links for mapped points.
- Walking/road routing guarded to the provisional campus working extent.
- GPS display restricted to the same working extent.
- Light/dark themes, PWA installation, saved places and live GPS route progress.

## Coordinate confidence

There are 23 coordinate-bearing campus references: 15 OpenStreetMap points, five Google Maps-listed Plus Code cell centres, two third-party directory points and one public FUTO site reference for the Main Entrance. **None is field-verified.**

A Plus Code cell centre is not a surveyed building entrance. OSM and third-party map points are not automatically the correct public entrance. Places without reliable coordinates remain searchable but unpinned.

## Checks

```bash
npm install
npm test
npm run build
```

## Required for exact mapping

1. Obtain a current FUTO-approved GIS/CAD/cadastral boundary and permission to use it from the Physical Planning and Development Unit.
2. Survey each department/building entrance, laboratory, lecture hall, annex, gate, facility and accessible approach.
3. Record WGS84 coordinates, survey method, accuracy, date, reviewer, source, licence and access restrictions for each feature.
4. Field-verify campus roads, paths, gates, restricted areas and route connections.

Until those inputs exist, positions remain provisional or unpinned. No coordinates are invented to make the map look complete.
