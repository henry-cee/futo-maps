# FUTO MAPS

**Explore Every Corner.** A mobile-first campus discovery and navigation project for FUTO, with nearby villages included in the regional map.

Live app: https://henry-cee.github.io/futo-maps/

## Map coverage

The clear map includes FUTO and **Umuchima, Eziobodo and Ihiagwa**. Its regional window is 6.9740°–7.0650° E and 5.3650°–5.4200° N. A larger pannable buffer extends around it; that buffer is strongly blurred and tinted so people can move the map without mistaking the extra space for core coverage. These are display extents, not legal property boundaries.

## Catalogue

- 11 school/college entries and 58 conventional departmental entries.
- College of Medicine — Medicine & Surgery.
- CE-sPESS Centre — three programmes.
- 90 FUTO master-plan labels indexed as research leads.
- FUTO facilities, landmarks, lecture venues and building references.
- Regional village references and published accommodation names.

## Smart Search

Search official names, abbreviations, buildings, aliases, villages and accommodation leads. Smart Search supports partial multiword queries and common typing mistakes. Filters include schools, colleges, departments, programmes, centres, hostels, residential facilities, communities, accommodation areas, general places and unpinned records. When a chosen category has no match, strong cross-category results remain visible.

## Coordinate confidence

There are 26 source-backed reference pins: 23 campus references and three approximate village-area references. **None is field-verified.** Name-only building and accommodation entries remain searchable without invented entrance coordinates. Selecting an accommodation lead associated with a village shows that village-area reference, not the individual entrance.

## Checks

```bash
npm install
npm test
npm run build
```


Regional map restoration verified in source; production workflow triggered from this commit.


The regional coverage and blurred pan-buffer repair is now in the verified build pipeline.


Repeated master-plan labels are preserved as separate searchable destinations where the source legend numbers them separately.


Smart Search now combines village, category and name fields when matching multi-part queries.


Accommodation search aliases now include village-specific student-lodge and hostel phrases.


The outer map buffer is intentionally generous and uses a 30px blur; only the clear regional coverage is treated as searchable/routable map area.
