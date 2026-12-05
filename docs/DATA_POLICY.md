# Mapping data and imagery policy

FUTO MAPS is an independent mapping project. Do not copy Google Maps tiles, Street View imagery or proprietary place databases, and do not digitise features by tracing protected Google imagery.

Acceptable inputs:
- OpenStreetMap data under the ODbL, with required attribution and notices.
- FUTO-approved campus plans or GIS/CAD data, within their permission and licence terms.
- Original field surveys with coordinates and documented accuracy.
- Third-party GPS directory coordinates may be stored as provisional research leads only when the source explicitly publishes the coordinate and the source URL is retained. Do not copy that provider's basemap, photography or proprietary map database; keep the feature marked unverified until field checked.
- Original photographs and 360-degree imagery with appropriate permissions.
- Aerial/satellite imagery with a licence permitting map display and derivative work.

Each published feature must record a stable ID, geometry, source, source URL, licence basis where applicable, survey date, accuracy, verification status and reviewer. The map point overlay includes OpenStreetMap-derived features, third-party GPS directory leads, a FUTO entrance coordinate from a public site record, and community-area reference coordinates from a published study. Research-reference points are marked unverified and are not represented as surveyed village centres or individual lodge entrances.

The current prototype uses the OpenFreeMap Liberty style with MapLibre GL JS as a development basemap connection. This is not a guarantee of unlimited capacity or the final production tile-hosting arrangement. The public OpenStreetMap raster tile endpoint is not used. Before broad public launch, select a tile service sized for usage or self-host vector tiles.

Privacy:
- GPS is requested only after a user action.
- GPS is requested only after a user action and the app does not persist location history.
- When a user explicitly requests a route, the chosen start and destination coordinates are sent to the public FOSSGIS OSRM routing server. FOSSGIS says these requests are saved in server log files.
- Live location sharing must be visible, opt-in, time-limited and revocable.
- Transport tracking requires explicit participant consent.
- Do not expose student location histories by default.

When OpenStreetMap-derived data is used, display the attribution required by its licence and keep source/licence records with the dataset. FUTO MAPS displays © OpenStreetMap contributors and records OSM way/node IDs for OSM-derived campus features. OSM data is used under the Open Database Licence (ODbL); see https://www.openstreetmap.org/copyright. Third-party directory coordinates retain their individual source URLs and are explicitly identified as provisional, not OSM or field-survey data.
