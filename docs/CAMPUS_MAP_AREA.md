# FUTO MAPS operational map area

## What the outline means

FUTO MAPS now restricts the interactive basemap to a bounded operational map window around the currently mapped FUTO campus core. The map camera cannot pan beyond the window, the basemap outside it is covered, and map-picked route endpoints and GPS markers are accepted only inside it.

**This is a map-display restriction, not a cadastral boundary, ownership statement, surveyed perimeter, or legal geofence for all FUTO land.** Do not use it to resolve land ownership, security, access, or boundary disputes.

## Why the distinction matters

FUTO's official history describes the permanent site as spanning land contributed by several surrounding communities and explains that the Otamiri River traverses the site. The university's public land notice dated 2 September 2025 explicitly directs members of the public to the Physical Planning and Development Unit for confirmation of the extent and boundaries of the university's permanent site. The prototype therefore does not claim to reproduce an authoritative property polygon.

The ACE-FUELS FUTO Environmental and Social Management Plan (2019) contains a campus schematic with a coordinate grid, river, internal roads, and mapped building footprints. The African Development Bank's 2024 ESIA reproduces the updated FUTO master plan and a 90-entry facility legend. These are valuable map references, but they are not a downloadable, survey-approved parcel polygon.

## Current operational window

The current window is:

- West: 6.9875° E
- East: 7.0045° E
- South: 5.3795° N
- North: 5.3980° N

It was defined to contain the existing source-mapped campus point catalogue, with a modest display margin. It includes the current 21 OSM- and third-party-mapped campus points. A deployment check verifies that every coordinate-bearing catalogue entry remains within the window.

The rectangular edges are intentionally called the **operational map window**. They must not be interpreted as the university's actual property shape. The window focuses this release on the mapped campus core; it does not make a completeness claim about all university-owned land or every remote campus facility.

## Technical enforcement

- MapLibre maxBounds restricts camera movement to the operational window.
- The app draws an inverse mask over all visible basemap content outside the window.
- The dashed outline marks the edge of the map-display window only.
- Map taps outside the window are ignored.
- GPS positions outside the window are not rendered, and cannot be used as a current-location route origin.
- Selected-place, route-origin, route-destination, and campus point-overlay markers are checked before display.
- npm run verify:campus checks the full coordinate-bearing place catalogue. GitHub Actions runs this check before the production build.

## Sources and next step

1. [FUTO official history](https://futo.edu.ng/history) — describes the site and surrounding communities.
2. [FUTO public land notice (2 September 2025)](https://nigeriahornnews.com/2025/09/13/caveat-public-notice-on-federal-university-of-technology-owerri-futo-land/) — states that the Physical Planning and Development Unit should confirm the extent and boundaries.
3. [ACE-FUELS FUTO ESMP (2019)](https://acefuels-futo.org/wp-content/uploads/2024/03/ACE-FUELS-FUTO-ESMP-2019-v2.pdf) — includes the coordinate-referenced campus schematic.
4. [African Development Bank ESIA, updated FUTO master plan (2024)](https://www.afdb.org/sites/default/files/environmental_and_social_impact_assessment_futo_nep_p-ng-f00-020.pdf) — reproduces the campus master plan and numbered facility legend.

The final replacement for this approximate map window should be an approved FUTO GIS/CAD/KML boundary obtained from the university's Physical Planning and Development Unit, with permission and metadata recorded before publication.
