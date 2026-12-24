# FUTO MAPS place-image workflow

## 24 December 2026 upload integration

The 172 user-supplied photo files in `public/place-images/` have been reviewed against their filenames, the active catalogue, and visible image content. The explicit manifest `src/data/uploadedPlacePhotos.js` maps all 172 files to 84 primary galleries. The expanded inventory includes additional school-context and known alias galleries, including 43 further school-affiliated facilities; all 58 departments and four programmes have one image representing their parent academic unit. The image inventory CSV is generated from the active catalogue and includes 197 approved or contextual galleries plus the separate existing SOES lecture-theatre review candidate. These counts are catalogue rows, not independently verified building entrances or distinct photographic subjects.

Numbering is optional. Incomplete names, spelling variations and abbreviations are resolved by reviewed mapping, not by guessing at runtime. All relevant uploads are included even when several names refer to the same place. The requested FUTO Secondary School file is first, with the previous three licensed photos retained. The uploaded SOES Block C photo is school context only; the removed map/search building is not restored. The old SEET Head and Old SEET Roundabout remain separate. CE-sPESS main building and centre photographs are not proof of the exact auditorium entrance. Workshop numbering is not established, so that view is labelled as campus-workshop context.

A parent-school photo is used once in each department gallery, after any actual department views. The SOBS photo is its school sign. The SBMS photo identifies the Dean's Office on the College of Medicine sign. SOPS and SOHT have school-member reference photos (Geology sign and Environmental Health Science/Radiography building respectively), not separately verified faculty frontages. The SLIT representative is the Logistics and Transport Technology building. These are labelled as school context, not as photos of the department being searched. Replace a contextual reference with a suitable genuine faculty photograph when one becomes available.

All original filenames and bytes remain unchanged. `npm run build` generates lightweight gallery thumbnails (maximum 36 KiB per uploaded photo) and larger 1200-pixel, orientation-corrected WebP previews. Full-screen viewers keep the thumbnail visible until the larger photo loads. Photos are cached on demand without delaying map startup or forcing original-size downloads. The gallery displays full photographs with no source/credit captions. The original filename, source path, user-supplied status and any known licences are kept separately. User upload for FUTO Maps does not independently establish authorship or an open licence; do not remove embedded photographer watermarks or assert unconfirmed rights.

## Future upload checks

- Review the actual subject, using visible signage and user-provided filenames. Do not force an uncertain photo to the nearest similar name.
- Map each file once to an active primary location; use explicitly related academic/alias records only where appropriate. Keep retired records retired.
- Add a school-context photo from the correct school, distinguish it from exact departmental entrance images, and never use an unrelated image.
- Run `npm run generate:place-image-inventory`, `npm test`, and `npm run build`. The photo verifier checks every upload, every active catalogue ID, the school grouping, the requested first photo, and absence of unlicensed remote candidates.
- Keep the UI free of attribution and source clutter while preserving necessary attribution separately.

## Previously licensed and review images

The following FUTO Secondary School photos remain available, after the user-uploaded cover photograph:

- [School frontage and student event](https://commons.wikimedia.org/wiki/File:FUTO_secondary_school_Wikimedians_with_the_facilitators_at_an_event.jpg), Onwuka Glory, CC BY-SA 4.0.
- [Peer-to-peer learning session](https://commons.wikimedia.org/wiki/File:Peer_to_peer_learning_during_FUTO_secondary_school_event.jpg), Onwuka Glory, CC BY-SA 4.0.
- [School sensitization event](https://commons.wikimedia.org/wiki/File:Sensitization_Event_at_FUTO_secondary_school.jpg), Onwuka Glory, CC BY-SA 4.0.

[Learning at FUTO](https://commons.wikimedia.org/wiki/File:Learning_at_FUTO.jpg), Silverly 07, CC BY-SA 4.0, remains a separate SOES Lecture Theatre review candidate. Its photo location metadata conflicts with the map pin, so it remains explicitly provisional.

Licence: [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). The same credited Commons images are now served as locally hosted resized WebP copies; no cropping or content alteration is applied, and CC BY-SA 4.0 remains applicable. The historic remote Senate, SAAT and SEET permission-pending candidates remain excluded; the new user-supplied local photos replace those unresolved external candidates.

## Additional school-location coverage

The school photo rule now extends to 43 further school-associated buildings, labs, offices and halls previously lacking an image. The explicit `SCHOOL_FACILITY_PHOTOS` map keeps the image as context, not an assertion of the exact entrance. Existing galleries and the outstanding review candidate are preserved. Legacy School of Science facilities have both SOPS and SOBS context where the old school's identity is established: see the [FUTO 2011–2015 report, section on expansion of existing schools](https://education.gov.ng/wp-content/uploads/2023/09/FUTO-Report-2011-2015.pdf#page=74). The user subsequently instructed the two SLAT locations to use the SLIT faculty image; this is a user-confirmed photo association, not an independent expansion of their historical names. No village, coordinate, search record or navigation functionality is removed.

## User-confirmed parent facilities (25 December 2026 WAT)

Hospitals A–F now receive the two Medical Centre gallery photos; the STACC Chapel of Adoration, Hall of Glory and Multipurpose Centre receive all four St. Thomas Chaplaincy context photos. SLAT Dean's Office and SLAT Departmental Building use the SLIT school image at the user's direction. All remain separate mapped destinations. The photo count has increased by 11 catalogue records; broad village and nearby accommodation entries remain on the map and are excluded only from the user's campus-only photo checklist.
