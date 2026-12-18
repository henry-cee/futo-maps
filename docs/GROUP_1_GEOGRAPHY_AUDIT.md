# Group 1 — Geography and place-research audit

## Latest catalogue reconciliation — 18 December 2026

The current source-code verification expects **316 catalogue records: 314 with coordinates and two searchable but unpinned**. The field-verified-coordinate count remains **zero**. Coordinate-bearing records include user-supplied positions, Plus Code cell centres, user/GIS research leads and published-map digitizations; none should be represented as a surveyed entrance unless it has been independently field-verified. The assertions in `scripts/verify-campus-area.mjs` are the count authority for the active catalogue.

### ICT destination correction and withdrawals (18 December 2026)

The former ICTC Building / ICT Centre reference at Plus Code `9XPV+RRG` has been removed from the active catalogue, map pins, labels and search. New ICT Block (master-plan item 49) has also been withdrawn entirely. Earlier public listings and the registration notice remain only as historical research context, not active destinations.

Master-plan item 65 is displayed exactly as **OLD ICT BUILDING** (searchable as `OLD ICT BUILDING`, `Old ICT Building` and `ICT`) at latitude `5.387027`, longitude `6.994892` (stored map coordinate `[6.994892, 5.387027]`). **FUTO ICT Building** is a separate destination at latitude `5.383365`, longitude `6.998056` (stored map coordinate `[6.998056, 5.383365]`). Both points are user-supplied and not independently field-survey verified. **SICT Building** remains a separate name-only academic-directory entry with no coordinate; it is not an alias for ICTC.

### Latest user-supplied campus pins (18 December 2026)

- **Student Affairs Unit:** latitude `5.378913`, longitude `6.997594` (stored map coordinate `[6.997594, 5.378913]`). This replaces the old broad administrative-area reference.
- **CNG Station FUTO:** latitude `5.379584`, longitude `6.997188` (stored map coordinate `[6.997188, 5.379584]`). It is a separate searchable fuel-station destination.

Both new positions are recorded as `USER_OBSERVED_NOT_FIELD_VERIFIED` until independently checked on site.

### Human Physiology Departmental Building map reference

FUTO's official Human Physiology department page confirms the department, and a public Google Maps listing gives Plus Code 9XPR+H4. The app resolves this short code relative to FUTO and adds the Plus Code cell centre as a provisional building-area reference. It is not a field-surveyed entrance.

### PMF 750-Capacity Hall location association

A public Google Maps listing for PMF (750 capacity) gives **FUTO Consult Ltd, Ihiagwa** as its address. The catalogue now associates that listing with the existing approximate FUTO Consult coordinate digitized from the grid-marked campus map. The marker is deliberately labelled `RESEARCH_REFERENCE_NOT_FIELD_VERIFIED`: it is a provisional co-location only, not a surveyed hall footprint or entrance. It is not merged with the separately named master-plan P.M. Lecture Theatre.

### Additional published venue leads

- **PMF — 750-Capacity Hall:** A publicly shared FUTO Chemical Engineering 2024/2025 timetable defines PMF as the 750-Capacity Hall. A public Google Maps listing associates PMF (750 capacity) with FUTO Consult Ltd; the app now uses the separate approximate published-map reference for FUTO Consult as a provisional co-location marker. This does not establish the hall's precise building entrance or prove it is inside the FUTO Consult structure. It remains separate from the master-plan P.M. Lecture Theatre pending confirmation.
- **Prof. C.O.E. Onwuliri Conference Hall:** FUTO’s All Events page lists the venue for public lectures and conferences. Its map entrance remains unlocated, and it is not assumed to be the master-plan Chancellor’s Conference Centre.

**Audit date:** 5 December 2026 · **Scope:** FUTO and nearby communities Umuchima, Eziobodo and Ihiagwa

## Result

The current FUTO Admission Office undergraduate list identifies 11 schools and one Centre. The active searchable catalogue represents 58 departmental entries across ten conventional schools, Medicine & Surgery under the College of Medicine, and three CE-sPESS programmes. The map contains 96 sourced campus reference points plus three nearby-community reference points (99 plotted references total); **zero are field-verified**. Another 173 searchable records remain unpinned. The December 2026 desk-research passes added 47 Google Maps Plus Code references and 14 approximate digitizations from published map imagery, and updated the Senate Building and Old SEET Head references using current Google listings.

Umuchima, Eziobodo and Ihiagwa area references and published accommodation leads are included as non-field-verified map/search references.

## Academic inventory

Primary programme names follow FUTO's current University Admission Office list, cross-checked against the official Schools directory. The ten conventional schools contain 58 departmental entries.

| School | Department/programme inventory |
|---|---|
| SAAT (8) | Agribusiness; Agricultural Economics; Agricultural Extension; Animal Science and Technology; Crop Science and Technology; Soil Science and Technology; Fisheries and Aquaculture Technology; Forestry and Wildlife Technology |
| SEET (9) | Agricultural and Biosystem Engineering; Biomedical Engineering; Chemical Engineering; Civil Engineering; Food Science and Technology; Material and Metallurgical Engineering; Mechanical Engineering; Petroleum Engineering; Polymer and Textile Engineering |
| SESET (5) | Computer Engineering; Electrical (Power Systems) Engineering; Electronics Engineering; Mechatronics Engineering; Telecommunications Engineering |
| SBMS (2) | Human Anatomy; Human Physiology |
| SICT (4) | Computer Science; Cybersecurity; Information Technology; Software Engineering |
| SLIT (6) | Entrepreneurship and Innovation; Finance and Innovation Technology; Logistics and Transport Technology; Maritime Science and Technology; Project Management Technology; Supply Chain Management |
| SOBS (5) | Biochemistry; Biology; Biotechnology; Forensic Science; Microbiology |
| SOES (7) | Architecture; Building Technology; Environmental Management; Estate Management and Valuation; Quantity Surveying; Surveying and Geoinformatics; Urban and Regional Planning |
| SOPS (6) | Chemistry; Geology; Mathematics; Physics; Science Laboratory Technology; Statistics |
| SOHT (6) | Dental Technology; Environmental Health Science; Optometry; Prosthetics and Orthotics; Public Health Technology; Radiography |

**Ten-school total = 58.** The UAO also lists **College of Medicine — Medicine & Surgery** and the **CE-sPESS Centre — Sustainable Environmental Studies, Sustainable Social Development and Procurement Management**. These are separate from the 58 departmental entries above; the app stores Medicine & Surgery as a College programme and the three CE-sPESS offerings as Centre programmes rather than falsely presenting them as departments.

### Official-page differences

- SOPS UAO list includes Geology; the SOPS school page lists five departments and omits it. Geology remains because it appears in the current UAO undergraduate programme list.
- SOES UAO says "Estate Management & Valuation"; the school page says "Estate Management and Evaluation". Both resolve to one entry.
- SLIT UAO includes Finance and Innovation Technology and Maritime Science and Technology; the school directory lists Estate Management and Valuation and Maritime Technology and Logistics. The catalogue follows the UAO's six-programme list and records this discrepancy rather than silently moving Estate Management into SOES or creating a seventh SLIT entry.
- SEET/SESET have small published name differences retained as aliases.
- Biology is the SOBS name; "Biological Science" remains searchable as an alias.

Sources: https://futo.edu.ng/center/uao and https://futo.edu.ng/schools.

## Coordinates and confidence

| Source type | Count | Status |
|---|---:|---|
| OpenStreetMap objects | 15 | Mapped, not field-verified |
| Google Maps Plus Code cell centres | 56 | Listed, not field-verified (47 added in this research pass) |
| Third-party directory points | 3 | Mapped, not field-verified |
| Published GPS study reference points | 6 | Readings reported in a 2023 study; not independently field-verified by our project |
| Roundabout map references | 2 | One Plus Code reference and one approximate published-map georeference; neither field-verified |
| NEMSA FUTO site reference | 1 | Approximate reference, not field-verified |
| Published campus-map grid digitizations | 14 | Approximate references digitized from labelled grid map; not survey-grade |
| Nearby community-area anchors | 3 | Approximate area references, not individual facility positions |
| Field survey | 0 | None |

Google Plus Code references: Architecture (9XMR+QHJ), Biochemistry Office Complex (9XMV+93H), Biochemistry Laboratory (9XMR+9V8), Information Technology (9XPR+CXP), Biomedical Engineering (9XJX+C6W), FUTO Mini Market (9XQX+P96), Optometry Department (9XQW+F6P), 500-Capacity Lecture Theatre (9XPV+X56), Hall of Mercy (9XQV+462), Hall of Excellence 1000-capacity listing (9XQR+FC6), SMAT Complex (9XPR+MM6), Agricultural Extension (9XJV+P58), FUTO Micro Finance Bank (9XJW+QM8), SBMS Building (9XHX+XF5), SEET Complex (9XMX+JM5), SEET and SOHT school listings, Public Health Technology, Prosthetics and Orthotics, Environmental Health Science, University Library, CARE FUTO, FUTO ICT Building, FUTOWA Event Hall, Gender Building, SOSC Extension, FUTO Bus Service Unit, Health Centre, JUPEB Lecture Hall III, School of Science Lecture Theatre, Workshop 2, SAAT Extension, Senate Conference Hall and the Institute of Environmental Health and Justice. These are cell centres, not surveyed entrances. The IT Maps category is inconsistent; BME's pin refers to the main listing, not the separate annex. All 45 new Plus Code records and cell-centre coordinates are listed in [the December 2026 research report](LOCATION_RESEARCH_UPDATE_2026-12-05.md).

The 15 OSM references are Administrative Building, GST Building, SAAT Building, SAAT Faculty, SOES Auditorium, Studio 2, Studio 4, SOES Surveying Department, SOES Faculty Building, SOES Lecture Theatre, SOES Faculty, Entrepreneurship Studies Building, SOES Extension, Architecture Studio 5 and an unnamed `DEPARTMENT` building. The generic building is not assigned to a specific department.

Third-party points are SOPS Theatre, SOS Building and Convocation Ground. Convocation Ground uses the WorldPlaces GPS listing and remains provisional. SOPS Theatre is distinct from Hall of Excellence; the old data incorrectly attached the SOPS Theatre point to Hall of Excellence. The Main Entrance marker is a public NEMSA FUTO site reference, not a surveyed gate threshold.

### Roundabout references (2)

- **Old SEET Roundabout:** a local directory identifies “SEET Head Round About” with Plus Code **9XMW+6F6**. The shortened code is resolved relative to FUTO to a map point near the published Old SEET Head Building GPS reference. FUTO notices also identify the Old SEET Roundabout as a campus landmark. The centre of the junction has not been field-surveyed.
- **Macho Man Roundabout:** FUTO's 2021 matriculation notice describes it as the roundabout after the bridge. Its provisional point is estimated from the georeferenced published FUTO campus map at the bridge-side roundabout; it is not a surveyed coordinate.

Both points are searchable and labelled on the map as research references, not verified junction centres. Sources: [FUTO Resources registration notice](https://resources.futo.edu.ng/news/new-students-registration-procedure/), [Macho Man roundabout procession reference](https://www.campusinfo.com.ng/federal-university-of-technology-owerri-futo-issues-directive-to-all-matriculating-student-2020-2021/), [published georeferenced FUTO map](https://journals.unizik.edu.ng/index.php/afnrj/article/download/5906/4903/13397#page=2).

### Published GPS study points (6)

A November 2023 FUTO-environment study reports GPS sample coordinates for six locations. We added them as visible research-reference pins, not as verified building footprints or entrance positions:

| Place | Longitude | Latitude | Note |
|---|---:|---:|---|
| Senate Building | 6.99330 | 5.38499 | Very close to the OSM point labelled SOES Faculty; identity conflict needs field resolution |
| Old SEET Head Building | 6.99609 | 5.38350 | The source table says “Old Seat Head”; the paper's description uses Old SEET Head |
| Female Hostel C | 6.99713 | 5.37874 | GPS sampling point; not a hostel entrance survey |
| Commercial Building behind Old Registry | 6.99623 | 5.37924 | GPS sampling point |
| SOES GPS Study Reference | 6.99955 | 5.38924 | Kept distinct from the separate SOES Faculty point |
| Market Square behind Catholic Church | 7.00015 | 5.39005 | GPS sampling point, not a market entrance survey |

Source: Obiezi, Ejiogu & Verla (2023), *Assessment and Characterization of Indoor and Outdoor Air Quality of Selected Facilities in a University Environment Using Different Fuel Sources*, Table 1, printed page 55. The authors state that GPS readings were taken for the sample locations. Our project has not independently checked the readings or their current facility identity. [Study PDF](https://hspublishing.org/GRES/article/download/286/307/493#page=2).

## Published map digitizations

Thirteen additional locations were digitized approximately from the labelled FUTO campus schematic with geographic grid ticks: FUTO Bus Park, FUTO Water Processing Building, CEP International Conference Centre, TETFUND 1000-Capacity Lecture Hall, FUTO Consult, Asiabaka's Square, Pilot Library, Bike Stand, Workshop III, Old Registry, the first FUTO Guest House listing, FUTO Back Gate and Petroleum Engineering. FUTO Secondary School is now represented separately at the user-supplied coordinate below. These are rough reference positions, not surveyed entrances. The map reproduced in the 2026 IPS Journal of Toxicology article names further landmarks such as Front Gate, FUTO Block Gate, Senate Building, Optometry, Computer Science and ICT; the article credits Chinaza et al. (2023) for this figure. See the [full December 2026 research report](LOCATION_RESEARCH_UPDATE_2026-12-05.md).

## Master-plan review

The Updated FUTO Master Plan reproduced in the African Development Bank's February 2024 ESIA contains a 90-entry legend (printed page 58). It is a name/relationship drawing, not a georeferenced coordinate layer. Two Short Lecture Theatre labels and two Guest House labels repeat; entry 43 is unreadable in the extracted text and is not guessed. Repeated-name locations need confirmation from the original plan, signage and field observation.

## Regional coverage controls

- Umuchima, Eziobodo and Ihiagwa community-area reference points are included.
- Published accommodation leads are searchable but do not have individual verified pins.
- FUTO-campus residential facilities remain searchable.
- Search, GPS display, map picking and route endpoints use the wider FUTO-and-villages clear coverage window. Live Location can continuously update the device marker and follow the user without a planned route.
- The regional rectangle and small unblurred outer pan margin are display extents, not cadastral boundaries. The outer margin is about 0.015° longitude by 0.01° latitude. Basemap imagery remains fully visible throughout the allowed map area.



## FUTO-published georeferenced campus schematic

FUTO's ACE-FUELS Environmental and Social Management Plan includes a campus schematic (printed page 6) with longitude/latitude graticule ticks, building footprints, major/minor road symbols and the Otamiri River. Its tick labels cover approximately 6°59′30″E–7°00′00″E and 5°23′00″N–5°23′20″N. The map is useful for visual cross-checking the arrangement of central-campus buildings and roads, but its labels are too small for a dependable full transcription and the figure is not a legal property boundary or a survey-grade GIS dataset. It covers the depicted campus core, not necessarily all FUTO land. No new pins were derived from this raster figure.

Source: [ACE-FUELS FUTO Environmental and Social Management Plan, Figure 2 (2019), printed page 6](https://acefuels-futo.org/wp-content/uploads/2024/03/ACE-FUELS-FUTO-ESMP-2019-v2.pdf#page=6).

## Supplemental campus GIS survey reference (not approved as app coordinates)

A student project titled **Development of a GIS Based Land Information System: A Case Study of FUTO** (December 2024) reports a field survey covering a section of FUTO and an approximately 2 km² study area. It presents 20 building coordinate records and 26 road/access records, labels the coordinates as UTM Zone 32N, and lists a Tersus GPS and Nuwa Tersus for field data collection, with AutoCAD 2021 and ArcGIS 10.8 in the processing workflow.

This is a student project hosted on Scribd, not a FUTO-approved GIS deliverable. The public report does not clearly state a datum, coordinate epoch, control/benchmark basis, independent accuracy assessment or coordinate uncertainty for each point. Its study area is only a section of FUTO, not the entire campus property. Its coordinates are therefore **not converted, not loaded as pins and not used as the campus boundary**.

The report is a valuable lead for the next verification pass. Request the author's original geodatabase, raw survey files, equipment settings, datum/CRS definition, survey-control details, point-accuracy metadata and written permission through the Department of Surveying and Geoinformatics. Then compare the records against current signage and an independent survey before adopting any coordinate.

Source: [Development of a GIS Based Land Information System: A Case Study of FUTO (December 2024)](https://www.scribd.com/document/889270621/Final-Completion-To-Be-Corrected).

## Additional official building references

- **CE-sPESS / Gender Building:** The official CE-sPESS contact page identifies its location as Gender Building, FUTO. Gender Building now has a Google Maps Plus Code cell-centre reference (9XQV+M9R), while the CE-sPESS Centre's separate catalogue entry remains unpinned until its own identity and entrance are confirmed. St. Thomas Aquinas Catholic Chaplaincy, Anglican Chapel of Light, Hostel C, several STACC facilities, Maritime Building, Physics, SOSC Building, CCE, Registry, School Registry, Statistics, Biology, Geology, FWT Theatre and SMAT Auditorium II also have Google Maps Plus Code cell-centre references. [CE-sPESS contact page](https://cespess.org.ng/contact-us/).
- **Surveying and Geoinformatics:** FUTO's official departmental page says its office is in SOES Block C, first floor, last door on the right. This is useful room-level written guidance, but it does not establish the block's verified footprint or a public entrance coordinate. [FUTO department page](https://futo.edu.ng/department/svg).

## Evidence still required

1. Obtain the FUTO-approved GIS/CAD/cadastral boundary and written permission from Physical Planning and Development.
2. Obtain a georeferenced campus plan with building footprints, roads, pedestrian paths, entrances and access constraints.
3. Survey every department, office, lab, lecture venue, annex, gate and facility entrance. Record WGS84 coordinate, method/device, horizontal accuracy, date/time, surveyor and reviewer.
4. Verify the College of Medicine and CE-sPESS building entrances; the UAO page confirms programmes and academic units, not their physical positions.
5. Confirm current signage, operating status and the distinct locations behind repeated master-plan labels.

Until these inputs are received, searchable-but-unpinned or mapped-but-not-field-verified is the correct status. No location is marked `FIELD_VERIFIED`. The six published GPS sample points, 45 new Google Maps Plus Code cell centres, 14 published-map digitizations and the other research references are provisional map references; none should be treated as an exact public entrance.

## Primary references

- FUTO University Admission Office (11 schools, one Centre, College of Medicine and CE-sPESS programmes): https://futo.edu.ng/center/uao
- FUTO Schools directory: https://futo.edu.ng/schools
- Updated FUTO Master Plan, African Development Bank ESIA (February 2024): https://www.afdb.org/sites/default/files/environmental_and_social_impact_assessment_futo_nep_p-ng-f00-020.pdf#page=59
- SAAT: https://futo.edu.ng/school/saat
- SEET: https://futo.edu.ng/school/seet
- SESET: https://futo.edu.ng/school/seset
- SOES: https://futo.edu.ng/school/soes
- SOPS: https://futo.edu.ng/school/sops
- SOHT: https://futo.edu.ng/school/soht


### FUTO Secondary School / FISO correction — 18 December 2026

FISO is an abbreviation and searchable alias for FUTO Secondary School, not a separate facility. The former plan-fiso master-plan pin at the generic administrative-zone coordinate has been removed and consolidated into the canonical school record.

- Canonical map label: **FUTO Secondary School**
- Search abbreviation: **FISO**
- Latitude: **5.385480**
- Longitude: **7.003670**
- Stored order: **[7.003670, 5.385480]** (longitude, latitude)
- Status: **USER_OBSERVED_NOT_FIELD_VERIFIED**

The map draws one school point and uses MapLibre's standard label collision handling; labels are not forced to overlap.


### Independent FUTO Secondary School / FISO and Estate and Works locations — correction, 18 December 2026

FISO remains a searchable abbreviation for **FUTO Secondary School**. The earlier instruction placing Estate and Works at the school's coordinate was a mistake and is superseded by the corrected Estate and Works point below. The two remain distinct catalogue and map records:

**FUTO Secondary School (FISO)**
- Latitude: **5.385480**
- Longitude: **7.003670**
- Stored map coordinate: **[7.003670, 5.385480]** (longitude, latitude)
- Status: **USER_OBSERVED_NOT_FIELD_VERIFIED**

**Estate and Works — latest user-supplied update, 18 December 2026**
- Latitude: **5.379375**
- Longitude: **6.998181**
- Stored map coordinate: **[6.998181, 5.379375]** (longitude, latitude)
- Status: **USER_OBSERVED_NOT_FIELD_VERIFIED**

This latest coordinate supersedes the earlier Estate and Works point recorded in this audit.

Each place has its own map point and its own selectable/searchable label. The map uses ordinary label collision handling rather than forcing either label to overlap. Selecting either place uses its own point and standard selected-place marker. These user-supplied coordinates are not independently field-survey verified.

### SOBS Hall coordinate correction — 18 December 2026

SOBS Hall is maintained as its own searchable lecture-hall record. Its former provisional point at the Old SEET Head Building reference is superseded by the user-supplied location below. Old SEET Head remains a separate building destination.

- Latitude: **5.384037**
- Longitude: **6.992609**
- Stored map coordinate: **[6.992609, 5.384037]** (longitude, latitude)
- Status: **USER_OBSERVED_NOT_FIELD_VERIFIED**

The canonical search result for “SOBS Hall” and “School of Biological Sciences Hall” opens this point. Its label follows the normal MapLibre collision rules and is not forced to overlap nearby SOBS-area labels. The coordinate is user-provided and has not been independently field-survey verified.


### Urban and Regional Planning coordinate update (18 December 2026)

Urban and Regional Planning now uses the user-supplied coordinate latitude **5.385165**, longitude **6.993195**, stored as `[6.993195, 5.385165]` (longitude, latitude). This supersedes the earlier GIS-derived point for the active pin. The new coordinate is classified `USER_OBSERVED_NOT_FIELD_VERIFIED`; it is not represented as an independently field-verified building entrance.
