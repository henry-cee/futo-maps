# FUTO MAPS regional coverage and routing

## Regional coverage

The old campus-core-only limit has been replaced with a wider local map area containing:

- FUTO and its Main Entrance
- Umuchima
- Eziobodo
- Ihiagwa

The approximate regional display window is 6.9740° E to 7.0650° E and 5.3650° N to 5.4200° N. The map can pan and zoom across this local area. It is not intended to cover all of Imo State.

## Reference pins and their accuracy

The FUTO Main Entrance point uses a published public FUTO site-coordinate record (GPS coordinates associated with address CX2M+4MC). It is a useful map reference, not a surveyed gate-threshold measurement.

Community reference points are based on the coordinate table in the 2017 IJEAB study. Three community labels are searchable. The table includes some longitude entries written as 6°01′ E, which are inconsistent with the map's local 7°E geography; those malformed entries were excluded rather than treated as valid. Umuchima's point is an average of the two internally consistent Umuchima study readings; Ihiagwa's is an average of its three internally consistent readings; Eziobodo is represented by its internally consistent Eziobodo 1 reading. These are community study-area anchors, **not village-centre survey points and not individual hostel/lodge entrances**. All are marked as research references that still need field verification.

Search aliases include "Umuchima lodges", "Eziobodo lodges", "Ihiagwa lodges" and "FUTO lodges in…". A user can select **Pick on map** and tap the exact hostel/building entrance where no exact pin exists.

## Directions and route display

Directions now start at **FUTO Main Entrance** by default. Users can switch to their current GPS, the SEET Head Roundabout, a searched mapped place, or a point selected on the map. The destination can be a searched mapped place or any point selected on the map. The map draws the returned route geometry, then shows distance, estimated time and available turn instructions.

Walking routes use the FOSSGIS foot profile. Road/vehicle routes use the FOSSGIS car profile. The system does not invent straight-line routes: if the routing graph cannot connect the selected endpoints, the app reports that no mapped route was found. OpenStreetMap coverage may omit private campus lanes, pedestrian shortcuts, restricted entrances, new roads or lodge driveways. The displayed route is a useful mapped route suggestion, not a guarantee of access or a live campus transport schedule.

When a user taps **Find route**, the selected start and destination coordinates are sent to the public FOSSGIS routing service. Its published information says route requests are stored in server log files and asks clients to keep to at most one request per second and avoid heavy usage. For sustained public traffic, FUTO MAPS should move to a dedicated or self-hosted routing backend.

## Label placement

FUTO MAPS puts its custom mapped-location and building labels in the upper map-label layer, above building fill polygons and other map labels. Labels use a light/dark text halo and a top-of-pin text anchor so the names read above their mapped locations.

## Important boundary distinction

**The regional rectangle is only a map coverage window. It is not FUTO's cadastral boundary, ownership statement, surveyed perimeter, or a legal geofence.** It intentionally covers nearby settlements where student accommodation is located. Do not use it to resolve property ownership or land disputes. A final high-accuracy layer should use approved FUTO GIS/CAD boundary and road data with documented permissions.

## Sources

1. [Published FUTO geographical map (Eke and Emelue, 2020)](https://www.researchgate.net/figure/Geographical-map-of-FUTO-Source-Eke-and-Emelue-2020_fig1_368866114) — Front Gate, internal road network and nearby communities together.
2. [NEMSA public FUTO site-coordinate record](https://nemsa.gov.ng/admin-request-for-inspection-rea-solar-mini-grid/entry/1541751/) — FUTO site GPS coordinate and address CX2M+4MC.
3. [IJEAB (2017), community study coordinates](https://media.neliti.com/media/publications/238785-quantification-of-heavy-metals-using-con-2d05c589.pdf) — Ihiagwa, Umuchima and Eziobodo study locations.
4. [FOSSGIS routing service information](https://routing.openstreetmap.de/about.html) — routing profiles, request logging and service-use policy.
