import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {campusPlaces} from "../src/data/places.js";
import {APPROVED_PLACE_IMAGES,PLACE_IMAGE_CANDIDATES,buildPlaceImageInventory,getPlaceImage} from "../src/data/placePhotos.js";

const inventory = buildPlaceImageInventory(campusPlaces);
const liveIds = new Set(campusPlaces.map(place => place.id));
const inventoryIds = new Set(inventory.map(row => row.id));
assert.equal(inventory.length, campusPlaces.length, "Every current catalogue record must receive an image-inventory row.");
const appSource = await readFile(new URL("../src/App.jsx", import.meta.url), "utf8");
assert.doesNotMatch(appSource, /<a href=\{selectedPhoto\.sourcePage\}/, "Place details must not expose clickable source-page links.");

assert.equal(inventoryIds.size, campusPlaces.length, "The image inventory must not duplicate a location ID.");
for (const id of liveIds) assert.ok(inventoryIds.has(id), "Missing image inventory row for " + id);
for (const id of Object.keys(APPROVED_PLACE_IMAGES)) {
  assert.ok(liveIds.has(id), "Approved image points to a removed or unknown location: " + id);
  const image = APPROVED_PLACE_IMAGES[id];
  assert.equal(image.status, "approved", "Approved image must declare approved status: " + id);
  assert.equal(image.rightsStatus, "approved", "Approved image must have approved reuse rights: " + id);
  assert.ok(image.src && image.alt && image.credit && image.sourcePage && image.licenseName && image.licenseUrl, "Approved image needs source, alt text, credit and license: " + id);
  assert.ok(getPlaceImage(campusPlaces.find(place => place.id === id)), "Approved image was not resolved: " + id);
}
for (const id of Object.keys(PLACE_IMAGE_CANDIDATES)) {
  assert.ok(liveIds.has(id), "Photo candidate points to a removed or unknown location: " + id);
  assert.equal(getPlaceImage(campusPlaces.find(place => place.id === id)), null, "Uncleared candidate must never render: " + id);
}
const currentText = campusPlaces.map(place => [place.name,...(place.aliases || [])].join(" ")).join(" ");
assert.doesNotMatch(currentText, /\bFWT Hall\b|\bBukateria\b|\bBus Park\b|\bSOES GPS Study Reference\b/i,
  "Retired locations must not re-enter the image inventory through names or aliases.");
for (const id of ["kingx-lodge","sict-building","futo-secondary-school","cng-station-futo"]) {
  assert.ok(liveIds.has(id), "A recently added current location must stay in the image inventory: " + id);
}
const csv = await readFile(new URL("../docs/PLACE_IMAGE_INVENTORY.csv", import.meta.url), "utf8");
const csvIds = csv.trim().split(/\r?\n/).slice(1).map(line => line.match(/^"([^"]+)"/)?.[1]).filter(Boolean);
assert.deepEqual(new Set(csvIds), inventoryIds, "The committed CSV checklist must match the active catalogue exactly.");
assert.equal(csvIds.length, inventory.length, "The committed CSV checklist must contain one row per current record.");
console.log("Place-image verification passed: " + inventory.length + " active catalogue entries, no retired records, and only cleared images can render.");
