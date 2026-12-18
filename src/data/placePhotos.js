// Image catalogue for the current FUTO MAPS location records.
// Candidate photographs are deliberately not displayed until identity and reuse permission are confirmed.

export const APPROVED_PLACE_IMAGES = Object.freeze({
  "senate-building": {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/The_Senate_Building.jpg/1280px-The_Senate_Building.jpg",
    alt: "Historic exterior view of the Senate Building at FUTO, photographed 18 February 2012.",
    credit: "Can4cool",
    sourcePage: "https://commons.wikimedia.org/wiki/File:The_Senate_Building.jpg",
    licenseName: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    caption: "Archive photograph · 18 February 2012",
    status: "approved",
    rightsStatus: "approved"
  }
});

export const PLACE_IMAGE_CANDIDATES = Object.freeze({
  "saat-building": {
    imageUrl: "https://cms.futo.edu.ng/uploads/saat_building_2_Akachi_Ikwuakolam_a0ce31b657.jpg",
    sourcePage: "https://futo.edu.ng/school/saat",
    credit: "Image filename credits Akachi Ikwuakolam",
    rightsStatus: "permission-pending",
    note: "Candidate image surfaced from the official SAAT page. Confirm that it depicts the exact mapped SAAT Building record and obtain reuse permission before display."
  },
  "seet-complex": {
    imageUrl: "https://cms.futo.edu.ng/uploads/IMG_20250306_WA_0098_Destiny_Ndubueze_91cc2ff8ed.jpg",
    sourcePage: "https://futo.edu.ng/school/seet",
    credit: "Image filename credits Destiny Ndubueze",
    rightsStatus: "permission-pending",
    note: "Candidate image surfaced from the official SEET gallery. Confirm that it depicts the mapped SEET Complex and obtain reuse permission before display."
  }
});

export function getPlaceImage(place) {
  if (!place?.id) return null;
  const image = APPROVED_PLACE_IMAGES[place.id];
  if (!image || image.status !== "approved" || image.rightsStatus !== "approved") return null;
  return image;
}

export function getPlaceImageProgress(place) {
  if (!place?.id) return {status:"pending", message:"A photograph has not yet been matched to this location."};
  const candidate = PLACE_IMAGE_CANDIDATES[place.id];
  if (candidate) return {
    status:"permission-pending",
    message:"A candidate photograph has been found in an official FUTO gallery. Its exact building match and permission to reuse it still need confirmation."
  };
  if (!Array.isArray(place.coordinates)) return {
    status:"location-pending",
    message:"This catalogue entry does not yet have a map coordinate. Its photograph will be matched after its physical location is resolved."
  };
  return {
    status:"pending",
    message:"The photograph for this exact location is still being researched and verified."
  };
}

export function buildPlaceImageInventory(places) {
  return places.map(place => {
    const approvedImage = getPlaceImage(place);
    const candidate = PLACE_IMAGE_CANDIDATES[place.id] || null;
    const progress = getPlaceImageProgress(place);
    return {
      id: place.id,
      name: place.name,
      kind: place.kind,
      coordinateState: Array.isArray(place.coordinates) ? "mapped" : "no-coordinate",
      imageStatus: approvedImage ? "approved" : progress.status,
      sourcePage: approvedImage?.sourcePage || candidate?.sourcePage || ""
    };
  });
}
