# FUTO MAPS place-image workflow

## Current catalogue baseline

This inventory is generated from `campusPlaces` in `src/data/places.js`, not from an older location count or a manually maintained list. At the baseline commit `24ac5dc55324512ec608ead5cbe355d138ebd147`, the active catalogue resolves to **308 records**: **307 have coordinates** and one catalogue-only department record has no coordinate. The 307 coordinate-bearing records occupy **197 distinct coordinate pairs**. Coordinate overlap is not proof that two names refer to the same building; do not remove or merge records on that basis alone.

The register includes all current mapped categories, not only faculties: academic buildings, halls, offices, laboratories, libraries, research facilities, hostels, student services, community references, gates, worship places, shops and other campus destinations. Department/programme entries are included too, but an image must only be assigned when it actually represents that exact place or a confirmed shared building.

## Change-aware inventory rules

- The current `campusPlaces` array is the sole source of truth. The image inventory is regenerated from it, so newly added records enter the checklist automatically and removed records disappear.
- Retired entries must not receive candidate or approved image records. In the current catalogue, FWT Hall, Bukateria, Bus Park and the SOES GPS Study Reference are absent; the verification script protects these removals.
- Recently added/current records including KINGX LODGE, SICT Building, FUTO Secondary School and CNG Station FUTO are checked to remain in the inventory.
- Do not infer that two records share a building merely because their map coordinates match. There are 110 record overlaps among the 197 distinct coordinate pairs in the baseline.
- The single no-coordinate record remains in the checklist with `no-coordinate` status; its photo must not be used to imply that its exact map pin is resolved.

## Photograph acceptance requirements

1. The photograph must show the actual FUTO building or exact physical destination, not a generic university building, AI-generated substitute, unrelated campus block or an approximate community scene.
2. Confirm the building identity against official signage, the official FUTO source page, a trustworthy record, or a user-provided photograph of the correct location.
3. Record the original source page, direct image URL, creator/credit and permission/licence. A publicly viewable image is not automatically licensed for reuse.
4. Add an entry to `APPROVED_PLACE_IMAGES` only after both the exact match and reuse rights are confirmed. The detail panel deliberately hides candidate images until then.
5. Keep photographs reasonably sized and optimized. Use descriptive alt text, lazy loading and a stable hosted asset URL.
6. If a location has no reliable photograph, keep it marked pending rather than display a misleading substitute.

## First research candidates (not displayed)

- **SAAT Building** — candidate image URL: `https://cms.futo.edu.ng/uploads/saat_building_2_Akachi_Ikwuakolam_a0ce31b657.jpg`; official source page: `https://futo.edu.ng/school/saat`; filename credits Akachi Ikwuakolam. Exact building match and reuse permission still need confirmation.
- **SEET Complex** — candidate image URL: `https://cms.futo.edu.ng/uploads/IMG_20250306_WA_0098_Destiny_Ndubueze_91cc2ff8ed.jpg`; official source page: `https://futo.edu.ng/school/seet`; filename credits Destiny Ndubueze. Exact building match and reuse permission still need confirmation.

The FUTO pages identify their school galleries and state that all rights are reserved. These candidates are therefore not treated as licensed assets and are not shown in FUTO MAPS yet.

## Regenerating and checking the checklist

- Run `npm run generate:place-image-inventory` after catalogue changes.
- Run `npm run verify:place-images` to confirm every active record has exactly one checklist row, image references still point to active records, retired locations remain absent, and candidate images cannot render.
- `npm test` includes the same image-inventory verification.

## Detail-panel behaviour

When a photograph is approved, the place detail panel displays it with alt text and a credit. Until then it displays a clearly labelled pending state. It never silently substitutes a photograph of a different school or building.


## Photos added in the December 2026 review

### FUTO Secondary School — approved three-photo gallery

The following Commons files are displayed on the `FUTO Secondary School` place card. Each file page identifies the school/event and declares CC BY-SA 4.0; the UI shows the photographer credit and licence link for each image.

- [School frontage and student event](https://commons.wikimedia.org/wiki/File:FUTO_secondary_school_Wikimedians_with_the_facilitators_at_an_event.jpg) — Onwuka Glory. The photo visibly shows the school frontage and students at the 30 June 2023 school event.
- [Peer-to-peer learning session](https://commons.wikimedia.org/wiki/File:Peer_to_peer_learning_during_FUTO_secondary_school_event.jpg) — Onwuka Glory. The file description identifies the activity as a FUTO Secondary School training session on 30 June 2023.
- [School sensitization event](https://commons.wikimedia.org/wiki/File:Sensitization_Event_at_FUTO_secondary_school.jpg) — Onwuka Glory. The file page identifies the event as taking place at FUTO Secondary School on 21 February 2023.

Licence for all three: [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). No crop, recolour or other image alteration is applied by FUTO MAPS.

### SOES Lecture Theatre — visible review candidate, not confirmed

[Learning at FUTO](https://commons.wikimedia.org/wiki/File:Learning_at_FUTO.jpg), by Silverly 07, is licensed CC BY-SA 4.0 and its Commons description identifies a lecture in the SOES lecture hall. However, the embedded camera-location metadata is approximately 11.3 km from the current SOES Lecture Theatre catalogue coordinate. It is therefore displayed with a prominent **Photo candidate — needs your confirmation** label and is not treated as a verified building match. Please confirm whether the room shown is the mapped SOES Lecture Theatre before it is promoted to approved.

The official FUTO LinkedIn, SAAT and SEET images remain hidden because permission to reuse them has not been established. No generic, unrelated or AI-generated building photograph has been substituted.
