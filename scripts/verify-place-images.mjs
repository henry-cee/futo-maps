import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {campusPlaces} from "../src/data/places.js";
import {APPROVED_PLACE_IMAGES,REVIEW_PLACE_IMAGES,PLACE_IMAGE_CANDIDATES,buildPlaceImageInventory,getPlaceImage} from "../src/data/placePhotos.js";
import {UPLOADED_PHOTO_FILES,PHOTO_IDENTITY_ALIASES,ADDITIONAL_PLACE_PHOTOS,SCHOOL_REPRESENTATIVE_PHOTOS,SCHOOL_FACILITY_PHOTOS} from "../src/data/uploadedPlacePhotos.js";

const inventory=buildPlaceImageInventory(campusPlaces);
const liveIds=new Set(campusPlaces.map(p=>p.id));
const inventoryIds=new Set(inventory.map(row=>row.id));
const byId=new Map(campusPlaces.map(p=>[p.id,p]));
const appSource=await readFile(new URL("../src/App.jsx",import.meta.url),"utf8");
assert.doesNotMatch(appSource, /<a href=\{selectedPhoto\.sourcePage\}/);
assert.doesNotMatch(appSource, /place-photo-credit|place-photo-review-note|visiblePhoto\.credit|visiblePhoto\.caption/);
assert.ok(appSource.includes('src={visiblePhoto.thumbnailSrc||visiblePhoto.src}'),"Gallery must request its small image first.");
assert.ok(appSource.includes('loading="eager" decoding="async" fetchPriority="high"'),"Only the selected image should load immediately.");
assert.ok(appSource.includes("Photo candidate · needs your confirmation"),"Review images retain a distinct label.");
assert.ok(appSource.includes("visiblePhoto.contextLabel"),"School-context photos must be distinguishable.");
assert.equal(inventory.length,campusPlaces.length);
assert.equal(inventoryIds.size,campusPlaces.length);
assert.deepEqual(inventoryIds,liveIds);

const diskFiles=(await readdir(new URL("../public/place-images/",import.meta.url))).filter(file=>/\.(jpe?g|png|webp)$/i.test(file)).sort();
const assigned=Object.values(UPLOADED_PHOTO_FILES).flat();
assert.equal(new Set(assigned).size,assigned.length,"Every original filename has one primary assignment.");
assert.deepEqual([...assigned].sort(),diskFiles,"Every uploaded image must have a reviewed mapping; no image can be silently ignored.");
for(const id of [...Object.keys(UPLOADED_PHOTO_FILES),...Object.keys(PHOTO_IDENTITY_ALIASES),...Object.values(PHOTO_IDENTITY_ALIASES),...Object.keys(ADDITIONAL_PLACE_PHOTOS)])assert.ok(liveIds.has(id),"Unknown catalogue location "+id);
const seen=new Set();
for(const place of campusPlaces){
  const resolved=getPlaceImage(place);
  if(!resolved)continue;
  assert.equal(resolved.rightsStatus,"approved");
  assert.ok(resolved.images.length);
  const keys=resolved.images.map(photo=>photo.filename||photo.src);
  assert.equal(new Set(keys).size,keys.length,"Duplicate gallery entry at "+place.id);
  for(const photo of resolved.images){
    assert.ok(photo.src&&photo.alt&&photo.credit&&photo.sourcePage&&photo.licenseName);
    if(photo.filename){
      assert.ok(assigned.includes(photo.filename),"Unassigned image "+photo.filename);
      assert.equal(decodeURIComponent(photo.src.split("/").at(-1)),photo.filename+".webp");
      assert.equal(decodeURIComponent(photo.originalSrc.split("/").at(-1)),photo.filename);
      assert.equal(decodeURIComponent(photo.thumbnailSrc.split("/").at(-1)),photo.filename+".webp");
      assert.ok(photo.thumbnailSrc.includes("/place-image-thumbnails/"));
      seen.add(photo.filename);
    }else{
      assert.equal(photo.licenseName,"CC BY-SA 4.0");
      assert.ok(photo.licenseUrl);
      assert.ok(photo.thumbnailSrc.includes("/place-image-thumbnails/"));
      assert.ok(photo.src.includes("/place-image-previews/"));
    }
  }
  if(["Department","Programme"].includes(place.kind)){
    const expected=SCHOOL_REPRESENTATIVE_PHOTOS[place.school];
    assert.ok(expected,"No faculty context for "+place.id);
    assert.equal(resolved.images.filter(p=>p.schoolContext).length,1,"Exactly one school photo for "+place.id);
    assert.equal(resolved.images.find(p=>p.schoolContext).filename,expected[0],"Wrong school photo: "+place.id);
  }
}
assert.deepEqual([...seen].sort(),diskFiles,"All uploads appear in at least one actual gallery.");
for(const p of campusPlaces.filter(p=>["Department","Programme"].includes(p.kind)))assert.ok(getPlaceImage(p)?.images.length,"Missing department gallery: "+p.id);
for(const id of Object.keys(APPROVED_PLACE_IMAGES))assert.ok(liveIds.has(id));
for(const id of Object.keys(REVIEW_PLACE_IMAGES)){
  assert.ok(liveIds.has(id));
  assert.equal(getPlaceImage(byId.get(id)).status,"review");
  assert.ok(REVIEW_PLACE_IMAGES[id].reviewNote);
}
for(const [id,candidate] of Object.entries(PLACE_IMAGE_CANDIDATES)){
  assert.ok(liveIds.has(id));
  for(const photo of getPlaceImage(byId.get(id))?.images||[]){
    assert.notEqual(photo.src,candidate.imageUrl,"Unlicensed external candidate cannot render.");
    assert.notEqual(photo.sourcePage,candidate.sourcePage);
  }
}
const filesFor=id=>getPlaceImage(byId.get(id))?.images.map(photo=>photo.filename);
assert.equal(filesFor("futo-secondary-school")[0],"futo secondary school (make this image to be the first in futo secondary school).jpg");
assert.equal(filesFor("futo-secondary-school").length,4,"Preserve previous approved gallery after user's first image.");
assert.ok(filesFor("school-saat").includes("SAAT.jpg"));
assert.ok(filesFor("school-saat").includes("saat 6.jpg"));
assert.ok(filesFor("school-soes").includes("SOES BLOCK C.jpg"),"Keep the uploaded Block C photo as school context without restoring a retired place.");
assert.ok(filesFor("dept-cybersecurity").includes("cyber security .jpg"));
assert.ok(filesFor("dept-software-engineering").includes("software engineering 9.jpg"));
assert.equal(filesFor("dept-computer-engineering").at(-1),"SESET 1.jpg");
assert.equal(filesFor("dept-computer-science").at(-1),"SICT.jpg");
assert.equal(filesFor("dept-forensic-science").at(-1),"biology 1.jpg");
assert.equal(filesFor("dept-architecture").at(-1),"SOES 5.jpg");
assert.equal(filesFor("dept-statistics").at(-1),"geology 1.jpeg");
assert.equal(filesFor("dept-prosthetics-and-orthotics").at(-1),"dept of radiography 2.jpg");
assert.equal(filesFor("dept-human-anatomy").at(-1),"college of medicine.jpeg");
assert.deepEqual(filesFor("teaching-hostels"),filesFor("research-hostel-a"));

const currentText=campusPlaces.map(p=>[p.name,...(p.aliases||[])].join(" ")).join(" ");
assert.doesNotMatch(currentText,/\bFWT Hall\b|\bBukateria\b|\bBus Park\b|\bSOES GPS Study Reference\b/);
for(const id of ["kingx-lodge","sict-building","futo-secondary-school","cng-station-futo"])assert.ok(liveIds.has(id));
const csv=await readFile(new URL("../docs/PLACE_IMAGE_INVENTORY.csv",import.meta.url),"utf8");
const quote=v=>'"'+String(v??"").replaceAll('"','""')+'"';
const expectedCsv=["id,name,kind,coordinate_state,image_status,source_page",...inventory.map(row=>[row.id,row.name,row.kind,row.coordinateState,row.imageStatus,row.sourcePage].map(quote).join(","))].join("\n")+"\n";
assert.equal(csv,expectedCsv,"Regenerate the current photo inventory after changes.");
console.log("Place-image verification passed: "+diskFiles.length+" uploaded files, "+inventory.filter(row=>row.imageStatus==="approved").length+" approved/context galleries, 62 department/programme galleries, all current catalogue IDs retained.");

// Full-screen viewer is independent of the map and preserves gallery selection.
const fullscreenSource=await readFile(new URL("../src/components/FullscreenPhoto.jsx",import.meta.url),"utf8");
const styleSource=await readFile(new URL("../src/styles.css",import.meta.url),"utf8");
assert.ok(appSource.includes('aria-label="View photo full screen"'));
assert.ok(appSource.includes('onClick={()=>setPhotoViewerOpen(true)}'));
assert.ok(appSource.includes('photoViewerOpen&&visiblePhoto&&<FullscreenPhoto'));
assert.match(appSource,/const closePhotoViewer=\(\)=>\{\s*setPhotoViewerOpen\(false\);\s*requestAnimationFrame/);
assert.match(fullscreenSource,/<dialog[\s\S]*?className="fullscreen-photo"/);
assert.ok(fullscreenSource.includes("dialog.showModal()"));
assert.ok(fullscreenSource.includes('aria-label="Close full-screen photo"'));
assert.ok(fullscreenSource.includes('onClick={onClose}'));
assert.ok(fullscreenSource.includes('onCancel={event=>{event.preventDefault();onClose();}}'));
assert.match(styleSource,/\.fullscreen-photo\{[^}]*height:100dvh[^}]*max-width:none/);
assert.match(styleSource,/\.fullscreen-photo>img\{[^}]*object-fit:contain/);
console.log("Full-screen gallery viewer verification passed.");

// Viewer arrows reuse the normal gallery's index; only the image, not the
// dialog, is keyed on the photo so the modal stays open during navigation.
assert.ok(appSource.includes('onPrevious={previousPhoto} onNext={nextPhoto}'));
assert.ok(appSource.includes('index={selectedPhotoIndex} count={selectedPhotos.length}'));
assert.ok(!appSource.includes('<FullscreenPhoto key='));
assert.ok(fullscreenSource.includes('key={photo.src}'));
assert.ok(fullscreenSource.includes('aria-label="Previous photo" disabled={index<=0} onClick={onPrevious}'));
assert.ok(fullscreenSource.includes('aria-label="Next photo" disabled={index>=count-1} onClick={onNext}'));
assert.ok(fullscreenSource.includes('count>1'));
assert.ok(fullscreenSource.includes('event.key==="ArrowLeft"'));
assert.ok(fullscreenSource.includes('event.key==="ArrowRight"'));
assert.match(styleSource,/\.fullscreen-photo-previous\{left:/);
assert.match(styleSource,/\.fullscreen-photo-next\{right:/);
console.log("Full-screen previous/next navigation verification passed.");

// Related facilities must have context from their correct school. Retain the
// previous galleries, village records, and deliberately unknown identities.
for(const [id,codes] of Object.entries(SCHOOL_FACILITY_PHOTOS)){
  assert.ok(liveIds.has(id),"Unknown school facility "+id);
  const photo=getPlaceImage(byId.get(id));
  assert.equal(photo.status,"approved");
  assert.deepEqual(photo.images.map(p=>p.filename),codes.map(code=>SCHOOL_REPRESENTATIVE_PHOTOS[code][0]),"Incorrect school photo for "+id);
  assert.ok(photo.images.every(p=>p.schoolContext&&p.contextLabel),"Clearly label school context: "+id);
}
for(const p of campusPlaces.filter(p=>p.school&&SCHOOL_REPRESENTATIVE_PHOTOS[p.school]))assert.ok(getPlaceImage(p),"Missing school-affiliated location: "+p.id);
for(const id of ["community-umuchima","community-eziobodo","community-ihiagwa"]){
  assert.ok(liveIds.has(id),"Village map entry must not be deleted.");
  assert.equal(getPlaceImage(byId.get(id)),null,"No unrelated school image for a village.");
}
for(const id of ["department-building-osm","short-deans-building"])assert.equal(getPlaceImage(byId.get(id)),null,"Unconfirmed school affiliation must not be guessed: "+id);
console.log("School facility photo verification passed: "+Object.keys(SCHOOL_FACILITY_PHOTOS).length+" affiliated locations now have school context.");

// A thumbnail displays immediately; the full-size image is separate and
// becomes visible only after decoding/loading successfully.
assert.ok(fullscreenSource.includes('src={thumbnail}'));
assert.ok(fullscreenSource.includes('src={photo.src}'));
assert.ok(fullscreenSource.includes('fetchPriority="low"'));
assert.ok(fullscreenSource.includes('onLoad={()=>setEnhancedSrc(photo.src)}'));
assert.doesNotMatch(fullscreenSource,/image\.src=photo\.originalSrc/);
assert.doesNotMatch(appSource,/event\.currentTarget\.src=visiblePhoto\.originalSrc/);
const swSource=await readFile(new URL("../public/sw.js",import.meta.url),"utf8");
assert.match(swSource,/const PHOTO_CACHE="futo-maps-photo-assets-v1"/);
assert.ok(swSource.includes('/place-image-thumbnails/'));
assert.ok(swSource.includes('/place-image-previews/'));
assert.ok(swSource.includes('const response=await fetch(request);'));
assert.ok(swSource.includes('cache.put(request,response.clone()).catch'));
const optimizer=await readFile(new URL("./prepare-place-image-previews.mjs",import.meta.url),"utf8");
assert.ok(optimizer.includes('thumbnailLimit=36*1024'));
assert.ok(optimizer.includes('size:')===false||optimizer.includes('withoutEnlargement:true'));
console.log("Weak-network image delivery verification passed: thumbnail first, on-demand full preview, cached photos.");

// User-confirmed medical and chaplaincy parent galleries must be complete.
for(const id of ["plan-hospital-a","plan-hospital-b","plan-hospital-c","plan-hospital-d","plan-hospital-e","plan-hospital-f","hospital-complex"]){
  const photos=getPlaceImage(byId.get(id)).images;
  assert.deepEqual(photos.map(p=>p.filename),UPLOADED_PHOTO_FILES["futo-health-centre"]);
  assert.ok(photos.every(p=>p.contextLabel==="Medical Centre photo"));
}
for(const id of ["stacc-chapel-of-adoration","stacc-hall-of-glory","stacc-multipurpose-centre"]){
  const photos=getPlaceImage(byId.get(id)).images;
  assert.deepEqual(photos.map(p=>p.filename),UPLOADED_PHOTO_FILES["catholic-church"]);
  assert.ok(photos.every(p=>p.contextLabel==="St. Thomas chaplaincy photo"));
}
for(const id of ["slat-deans-office","slat-departmental-building"])assert.equal(getPlaceImage(byId.get(id)).images[0].filename,SCHOOL_REPRESENTATIVE_PHOTOS.SLIT[0]);
console.log("User-confirmed hospital, STACC and SLAT photo associations verified.");
