import assert from "node:assert/strict";
import {campusPlaces} from "../src/data/places.js";
import {FUTO_MAP_WINDOW,isWithinFutoMapArea} from "../src/data/campusBoundary.js";

const mapped = campusPlaces.filter(place => Array.isArray(place.coordinates));
const outside = mapped.filter(place => !isWithinFutoMapArea(place.coordinates));
assert.equal(mapped.length,26,"Expected the existing 25 mapped points plus the separate Biochemistry Laboratory pin");
assert.equal(outside.length,0,"Every coordinate must be inside expanded coverage: "+outside.map(place=>place.name).join(", "));

const expected = [
  ["futo-main-gate",[6.9847783,5.4022068]],
  ["community-umuchima",[7.0393056,5.3976389]],
  ["community-eziobodo",[7.0266667,5.3800000]],
  ["community-ihiagwa",[7.0287963,5.4031481]]
];
for (const [id,coordinates] of expected) {
  const place = mapped.find(entry=>entry.id===id);
  assert.ok(place,"Missing regional reference: "+id);
  assert.deepEqual(place.coordinates,coordinates,"Unexpected reference coordinate for "+id);
  assert.equal(place.coordinateStatus,"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED");
}
const googleDepartmentPins = [
  ["dept-architecture",[6.991390625,5.3847625]],
  ["dept-biochemistry",[6.993015625,5.3836375]],
  ["biochemistry-laboratory",[6.992390625,5.3835125]],
  ["dept-information-technology",[6.992640625,5.3863875]],
  ["dept-biomedical-engineering",[6.998265625,5.3815125]]
];
for (const [id,coordinates] of googleDepartmentPins) {
  const place = mapped.find(entry=>entry.id===id);
  assert.ok(place,"Missing Google Maps department or laboratory pin: "+id);
  assert.deepEqual(place.coordinates,coordinates,"Unexpected Google Maps Plus Code centre for "+id);
  assert.equal(place.coordinateStatus,"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED");
  assert.ok(place.coordinateSourceUrl?.includes("google.com/maps"),"Google Maps source link missing for "+id);
}
assert.ok(FUTO_MAP_WINDOW.west<6.9847783 && FUTO_MAP_WINDOW.east>7.0393056);
assert.ok(FUTO_MAP_WINDOW.south<5.3800000 && FUTO_MAP_WINDOW.north>5.4031481);
console.log("Campus verification passed: "+mapped.length+" mapped points fit coverage; five Google Maps department/lab pins match their Plus Code centres.");
