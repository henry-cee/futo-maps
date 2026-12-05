# FUTO place-label and coordinate sources

## Scope

FUTO MAPS covers FUTO and nearby communities Umuchima, Eziobodo and Ihiagwa. Accommodation leads are searchable, but exact hostel entrances are not inferred. Google Maps is linked only where a Plus Code is recorded; Google tiles, imagery, Street View and proprietary labels are not copied.

## Academic catalogue

FUTO's current University Admission Office page says its undergraduate academic programmes are offered across **11 schools and one Centre**. The active catalogue reflects:
- 58 departmental entries across the ten conventional academic schools;
- Medicine & Surgery under the College of Medicine (the 11th school/college entry);
- three CE-sPESS Centre programmes: Sustainable Environmental Studies, Sustainable Social Development and Procurement Management.

Sources:
- https://futo.edu.ng/center/uao
- https://futo.edu.ng/schools

Published-page differences are preserved:
- The UAO lists Geology under SOPS; the current SOPS school page lists five departments and omits Geology. The app retains Geology because it appears in the UAO's current undergraduate programme list.
- SOES uses "Estate Management & Valuation" in the UAO and "Estate Management and Evaluation" on its school page; both resolve to one entry.
- SLIT's UAO programme list includes Finance and Innovation Technology and Maritime Science and Technology; the school directory instead lists Estate Management and Valuation and Maritime Technology and Logistics. The app follows the UAO six-programme list and documents the difference.
- SEET/SESET have minor naming variations retained as aliases.
- Biology is the SOBS programme name; "Biological Science" remains a search alias.

## Coordinate references

The active plotted set contains 33 references: 30 FUTO campus points and three nearby community-area references. None is field-verified.

### Google Maps Plus Code cell centres (5)

These are Plus Code cell centres, not surveyed entrance readings.

| Place | Plus Code | Longitude | Latitude |
|---|---|---:|---:|
| Architecture | 9XMR+QHJ | 6.991390625 | 5.3847625 |
| Biochemistry Office Complex | 9XMV+93H | 6.993015625 | 5.3836375 |
| Biochemistry Laboratory | 9XMR+9V8 | 6.992390625 | 5.3835125 |
| Information Technology | 9XPR+CXP | 6.992640625 | 5.3863875 |
| Biomedical Engineering | 9XJX+C6W | 6.998265625 | 5.3815125 |

The Information Technology listing has an inconsistent Google Maps category. The Biomedical Engineering point refers to the main listing, not its separate annex.

### OpenStreetMap points (15)

Direct OSM source links are stored on each record; status is `OSM_MAPPED_NOT_FIELD_VERIFIED`:

- Administrative Building — way/119726187
- GST Building — way/1197265487
- SAAT Building — way/1197264691
- SAAT Faculty — way/1197264690
- SOES Auditorium — way/1197264110
- Studio 2 — way/1197264109
- Studio 4 — way/1197264108
- SOES Surveying Department — OSM building feature
- SOES Faculty Building — way/1197264112
- SOES Lecture Theatre — way/1197264113
- SOES Faculty — node/11109037935
- Entrepreneurship Studies Building — OSM building feature
- SOES Extension — way/1197264107
- Architecture Studio 5 — way/1197264104
- Unnamed `DEPARTMENT` building — way/1197264689; department identity unknown

### Third-party points (3)

- SOPS Theatre — https://nigeria.worldplaces.me/view-place/74161848-sops-theatre-futo.html
- SOS Building — https://nigeria.worldplaces.me/view-place/83010501-sos-building-futo.html
- Convocation Ground — GPS 7.00085 E, 5.38679 N; https://nigeria.worldplaces.me/view-place/54681668-convocation-ground-federal-university-of-technology-owerri.html

### Published GPS study points (6)

A November 2023 study of FUTO facilities reports handheld GPS sample coordinates in Table 1 (printed page 55). The map uses these as research-reference pins, not surveyed entrances or verified building footprints.

| Place | Longitude | Latitude |
|---|---:|---:|
| Senate Building | 6.99330 | 5.38499 |
| Old SEET Head Building | 6.99609 | 5.38350 |
| Female Hostel C | 6.99713 | 5.37874 |
| Commercial Building behind Old Registry | 6.99623 | 5.37924 |
| SOES GPS Study Reference | 6.99955 | 5.38924 |
| Market Square behind Catholic Church | 7.00015 | 5.39005 |

Source: Obiezi, Ejiogu & Verla (2023), *Assessment and Characterization of Indoor and Outdoor Air Quality of Selected Facilities in a University Environment Using Different Fuel Sources*, Table 1. The Senate sample coordinate is very close to an OSM point labelled SOES Faculty; those identities need on-site reconciliation. The paper spells Old SEET Head as “Old Seat Head” in the table, but its description elsewhere uses Old SEET Head. [Study PDF](https://hspublishing.org/GRES/article/download/286/307/493#page=2).

SOPS Theatre is distinct from Hall of Excellence; the old dataset incorrectly reused the Hall of Excellence ID and alias.

### Main Entrance reference (1)

- FUTO Main Entrance — https://nemsa.gov.ng/admin-request-for-inspection-rea-solar-mini-grid/entry/1541751/. This is an approximate FUTO site reference, not a surveyed gate threshold.

## Additional FUTO building references

- **Gender Building:** The official CE-sPESS contact page names Gender Building, FUTO, as the centre's location. Its embedded shortened Plus Code is linked to a separate institution and is not used as a CE-sPESS coordinate. [CE-sPESS contact page](https://cespess.org.ng/contact-us/).
- **SOES Block C:** FUTO's official Surveying and Geoinformatics page places the department office on the first floor, last door on the right. No coordinate for the building entrance is supplied. [Official department page](https://futo.edu.ng/department/svg).

## Supplemental student GIS survey reference

A December 2024 student project, [Development of a GIS Based Land Information System: A Case Study of FUTO](https://www.scribd.com/document/889270621/Final-Completion-To-Be-Corrected), reports 20 building points and 26 road/access points for a section of campus covering about 2 km². It lists UTM Zone 32N coordinates and a Tersus GPS/Nuwa Tersus field-survey workflow. The public copy does not give enough datum, control, per-point accuracy or approval information to safely convert and publish its coordinates. None of these points has been loaded into the map. Request original files and metadata through the Surveying and Geoinformatics Department, and independently verify before use.

## FUTO-published georeferenced campus schematic

FUTO's ACE-FUELS Environmental and Social Management Plan includes a campus schematic (printed page 6) with longitude/latitude graticule ticks, building footprints, major/minor road symbols and the Otamiri River. Its tick labels cover approximately 6°59′30″E–7°00′00″E and 5°23′00″N–5°23′20″N. The map is useful for visual cross-checking the arrangement of central-campus buildings and roads, but its labels are too small for a dependable full transcription and the figure is not a legal property boundary or a survey-grade GIS dataset. It covers the depicted campus core, not necessarily all FUTO land. No new pins were derived from this raster figure.

Source: [ACE-FUELS FUTO Environmental and Social Management Plan, Figure 2 (2019), printed page 6](https://acefuels-futo.org/wp-content/uploads/2024/03/ACE-FUELS-FUTO-ESMP-2019-v2.pdf#page=6).

## Nearby villages and accommodation leads

Approximate area references are included for Umuchima, Eziobodo and Ihiagwa. Accommodation leads such as Hostel A, NDDC Hostel, Stan Lodge, Hero's Lodge, Mac Joe Hostels, Honey Due Hostel, Olyfrank Lodge, Amic Lodge, Mavick Lodge, Arushi Estate, Emirate Suite, Eagles Lodge, Holiness Lodge and Onyia Towers are searchable. They do not have invented individual entrance coordinates.

## Name-only campus research leads

The Updated FUTO Master Plan in the African Development Bank's February 2024 ESIA has a 90-entry numbered legend (printed page 58): https://www.afdb.org/sites/default/files/environmental_and_social_impact_assessment_futo_nep_p-ng-f00-020.pdf#page=59.

The plan is a name inventory, not a georeferenced point layer. It repeats two Short Lecture Theatre labels and two Guest House labels; entry 43 is not legible enough in the extracted legend to guess. Other FUTO institutional notices and events add searchable venue names. Plan-only names remain unpinned until independently geolocated.

## Boundary and field limitations

The ESIA provides beacon coordinates for a separate 11.150-hectare energy-project site, not the full campus boundary. The Registrar's September 2025 notice directs permanent-site boundary enquiries to the Director, Physical Planning and Development Unit. The approved campus GIS/CAD boundary and reuse permission have not been supplied. The map rectangle is provisional only.

No point is marked `FIELD_VERIFIED`; use the field survey guide before upgrading coordinate confidence.
