import {UPLOADED_PHOTO_FILES, PHOTO_IDENTITY_ALIASES, ADDITIONAL_PLACE_PHOTOS, SCHOOL_REPRESENTATIVE_PHOTOS, UPLOAD_PHOTO_CONTEXT, SCHOOL_FACILITY_PHOTOS} from "./uploadedPlacePhotos.js";

// FUTO MAPS photo catalogue.
// Each image is matched to a specific place and carries its own creator credit and licence.
// Wikimedia Commons files are used only where the file page declares a reusable licence.

const CC_BY_SA_4="Creative Commons Attribution-ShareAlike 4.0 International";
const CC_BY_SA_4_URL="https://creativecommons.org/licenses/by-sa/4.0/";
const assetBase=import.meta.env?.BASE_URL||"/";

const futoSecondarySchoolPhotos=Object.freeze([
  {
    src:assetBase+"place-image-previews/commons-secondary-frontage.webp",
    thumbnailSrc:assetBase+"place-image-thumbnails/commons-secondary-frontage.webp",
    originalSrc:"https://upload.wikimedia.org/wikipedia/commons/0/00/FUTO_secondary_school_Wikimedians_with_the_facilitators_at_an_event.jpg",
    alt:"Students and facilitators outside the FUTO Secondary School building during a school event; the school frontage is visible behind them.",
    credit:"Onwuka Glory · Wikimedia Commons",
    sourcePage:"https://commons.wikimedia.org/wiki/File:FUTO_secondary_school_Wikimedians_with_the_facilitators_at_an_event.jpg",
    licenseName:"CC BY-SA 4.0",
    licenseUrl:CC_BY_SA_4_URL,
    caption:"School-frontage and student event photograph, 30 June 2023."
  },
  {
    src:assetBase+"place-image-previews/commons-secondary-learning.webp",
    thumbnailSrc:assetBase+"place-image-thumbnails/commons-secondary-learning.webp",
    originalSrc:"https://upload.wikimedia.org/wikipedia/commons/3/3b/Peer_to_peer_learning_during_FUTO_secondary_school_event.jpg",
    alt:"FUTO Secondary School students taking part in a peer-to-peer learning session in a classroom.",
    credit:"Onwuka Glory · Wikimedia Commons",
    sourcePage:"https://commons.wikimedia.org/wiki/File:Peer_to_peer_learning_during_FUTO_secondary_school_event.jpg",
    licenseName:"CC BY-SA 4.0",
    licenseUrl:CC_BY_SA_4_URL,
    caption:"Peer-to-peer learning during a FUTO Secondary School event, 30 June 2023."
  },
  {
    src:assetBase+"place-image-previews/commons-secondary-event.webp",
    thumbnailSrc:assetBase+"place-image-thumbnails/commons-secondary-event.webp",
    originalSrc:"https://upload.wikimedia.org/wikipedia/commons/4/4a/Sensitization_Event_at_FUTO_secondary_school.jpg",
    alt:"Students attending a sensitization event inside FUTO Secondary School.",
    credit:"Onwuka Glory · Wikimedia Commons",
    sourcePage:"https://commons.wikimedia.org/wiki/File:Sensitization_Event_at_FUTO_secondary_school.jpg",
    licenseName:"CC BY-SA 4.0",
    licenseUrl:CC_BY_SA_4_URL,
    caption:"Wikipedia sensitization event at FUTO Secondary School, 21 February 2023."
  }
]);

const soesLectureTheatreCandidate=Object.freeze({
  src:assetBase+"place-image-previews/commons-soes-lecture.webp",
    thumbnailSrc:assetBase+"place-image-thumbnails/commons-soes-lecture.webp",
    originalSrc:"https://upload.wikimedia.org/wikipedia/commons/0/06/Learning_at_FUTO.jpg",
  alt:"Students attending a lecture by Professor Jerry Obi-Okogbo in a lecture hall identified by the photographer as the SOES lecture hall at FUTO.",
  credit:"Silverly 07 · Wikimedia Commons",
  sourcePage:"https://commons.wikimedia.org/wiki/File:Learning_at_FUTO.jpg",
  licenseName:"CC BY-SA 4.0",
  licenseUrl:CC_BY_SA_4_URL,
  caption:"The Commons description identifies this as a SOES lecture-hall lecture, 10 October 2017."
});

const LEGACY_APPROVED_PLACE_IMAGES=Object.freeze({
  "futo-secondary-school":Object.freeze({
    status:"approved",
    rightsStatus:"approved",
    ...futoSecondarySchoolPhotos[0],
    images:futoSecondarySchoolPhotos
  })
});

// Vite's production base includes /futo-maps/ on GitHub Pages. Encode the
// literal uploaded names (spaces, ellipses, parentheses, mixed case) once.

const uploadedPhoto=(filename,subject,contextLabel)=>{
  const encoded=encodeURIComponent(filename);
  return {
    src:assetBase+(import.meta.env?.DEV?"place-images/"+encoded:"place-image-previews/"+encoded+".webp"),
    thumbnailSrc:assetBase+(import.meta.env?.DEV?"place-images/"+encoded:"place-image-thumbnails/"+encoded+".webp"),
    originalSrc:assetBase+"place-images/"+encoded,
    filename,
    alt:subject,
    contextLabel:contextLabel||null,
    credit:"User-supplied photograph; original creator not specified",
    sourcePage:"https://github.com/henry-cee/futo-maps/blob/main/public/place-images/"+encoded,
    licenseName:"User supplied for FUTO Maps; no additional licence asserted",
    licenseUrl:null
  };
};
const filenameSubject=filename=>filename.replace(/\.[^.]+$/,"").replace(/\s*\(make this image to be the first in futo secondary school\)/i,"").replace(/[ ._()-]*\d+[ ._()-]*$/,"").trim();
const toPhoto=(filename)=>uploadedPhoto(filename,...(UPLOAD_PHOTO_CONTEXT[filename]||[filenameSubject(filename)+" — FUTO"]));
const gallery=(images)=>{
  const seen=new Set();
  const unique=images.filter(photo=>{const key=photo.filename||photo.src;if(seen.has(key))return false;seen.add(key);return true;});
  return unique.length?Object.freeze({status:"approved",rightsStatus:"approved",...unique[0],images:Object.freeze(unique)}):null;
};
export const APPROVED_PLACE_IMAGES=Object.freeze(Object.fromEntries(
  [...new Set([...Object.keys(UPLOADED_PHOTO_FILES),...Object.keys(LEGACY_APPROVED_PLACE_IMAGES)])].map(id=>[
    id,gallery([...(UPLOADED_PHOTO_FILES[id]||[]).map(toPhoto),...(LEGACY_APPROVED_PLACE_IMAGES[id]?.images||[])])
  ])
));

// This image is licensed for reuse, and its file caption names the SOES lecture hall.
// However, its embedded camera coordinates are about 11.3 km from this catalogue pin.
// It is shown with a clear review warning and must not be treated as a confirmed match.
export const REVIEW_PLACE_IMAGES=Object.freeze({
  "soes-lecture-theatre":Object.freeze({
    status:"review",
    rightsStatus:"approved",
    ...soesLectureTheatreCandidate,
    images:Object.freeze([soesLectureTheatreCandidate]),
    reviewNote:"Please confirm this photograph. Its Commons caption says SOES lecture hall at FUTO, but its embedded camera coordinates are about 11.3 km from the current mapped pin."
  })
});

export const PLACE_IMAGE_CANDIDATES=Object.freeze({
  "senate-building":{
    sourcePage:"https://www.linkedin.com/company/federal-university-technology-owerri",
    credit:"Federal University of Technology Owerri official LinkedIn page",
    rightsStatus:"permission-pending",
    note:"The official university company-page cover photograph visually appears to show the actual FUTO Senate Building. Reuse permission has not been confirmed, so it must not be displayed."
  },
  "saat-building":{
    imageUrl:"https://cms.futo.edu.ng/uploads/saat_building_2_Akachi_Ikwuakolam_a0ce31b657.jpg",
    sourcePage:"https://futo.edu.ng/school/saat",
    credit:"Image filename credits Akachi Ikwuakolam",
    rightsStatus:"permission-pending",
    note:"Candidate image surfaced from the official SAAT page. Exact building match and reuse permission still need confirmation."
  },
  "seet-complex":{
    imageUrl:"https://cms.futo.edu.ng/uploads/IMG_20250306_WA_0098_Destiny_Ndubueze_91cc2ff8ed.jpg",
    sourcePage:"https://futo.edu.ng/school/seet",
    credit:"Image filename credits Destiny Ndubueze",
    rightsStatus:"permission-pending",
    note:"Candidate image surfaced from the official SEET gallery. Exact building match and reuse permission still need confirmation."
  }
});

export function getPlaceImage(place){
  if(!place?.id)return null;
  const id=PHOTO_IDENTITY_ALIASES[place.id]||place.id;
  const direct=APPROVED_PLACE_IMAGES[id]?.images||[];
  const extra=(ADDITIONAL_PLACE_PHOTOS[place.id]||[]).map(args=>uploadedPhoto(...args));
  const school=["Department","Programme"].includes(place.kind)?SCHOOL_REPRESENTATIVE_PHOTOS[place.school]:null;
  const merge=[...direct,...extra];
  if(school){
    // Only one school-context image per department. If an upload is also
    // the same exact photograph, keep it once with its proper subject.
    const existing=merge.findIndex(photo=>photo.filename===school[0]);
    if(existing===-1)merge.push({...uploadedPhoto(...school),schoolContext:true});
    else merge[existing]={...merge[existing],schoolContext:true};
  }
  if(merge.length)return gallery(merge);
  if(REVIEW_PLACE_IMAGES[id])return REVIEW_PLACE_IMAGES[id];
  // Preserve a verified school association without claiming the shared photo
  // depicts this facility. Do not overwrite exact or review-only photographs.
  const schoolCodes=SCHOOL_FACILITY_PHOTOS[place.id]||[];
  const schoolGallery=schoolCodes.map(code=>SCHOOL_REPRESENTATIVE_PHOTOS[code])
    .filter(Boolean).map(args=>({...uploadedPhoto(...args),schoolContext:true}));
  return gallery(schoolGallery);
}

export function getPlaceImageProgress(place){
  if(!place?.id)return {status:"pending",message:"A photograph has not yet been matched to this location."};
  const image=getPlaceImage(place);
  if(image?.status==="approved")return {status:"approved",message:""};
  if(image?.status==="review")return {status:"review",message:image.reviewNote};
  const candidate=PLACE_IMAGE_CANDIDATES[place.id];
  if(candidate)return {
    status:"permission-pending",
    message:"A candidate photograph has been identified, but its exact match and permission to reuse it still need confirmation."
  };
  if(!Array.isArray(place.coordinates))return {
    status:"location-pending",
    message:"This catalogue entry does not yet have a map coordinate. Its photograph will be matched after its physical location is resolved."
  };
  return {status:"pending",message:"No photograph available yet."};
}

export function buildPlaceImageInventory(places){
  return places.map(place=>{
    const image=getPlaceImage(place);
    const candidate=PLACE_IMAGE_CANDIDATES[place.id]||null;
    const progress=getPlaceImageProgress(place);
    return {
      id:place.id,
      name:place.name,
      kind:place.kind,
      coordinateState:Array.isArray(place.coordinates)?"mapped":"no-coordinate",
      imageStatus:image?.status||progress.status,
      sourcePage:image?.sourcePage||candidate?.sourcePage||""
    };
  });
}
