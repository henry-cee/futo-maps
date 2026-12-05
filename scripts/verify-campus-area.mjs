import assert from "node:assert/strict";
import {campusPlaces} from "../src/data/places.js";
import {FUTO_MAP_WINDOW,isWithinFutoMapArea} from "../src/data/campusBoundary.js";

const mapped = campusPlaces.filter(place => Array.isArray(place.coordinates));
const outside = mapped.filter(place => !isWithinFutoMapArea(place.coordinates));
assert.equal(mapped.length,25,"Expected 21 existing campus points plus Main Entrance and three regional references");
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
assert.ok(FUTO_MAP_WINDOW.west<6.9847783 && FUTO_MAP_WINDOW.east>7.0393056);
assert.ok(FUTO_MAP_WINDOW.south<5.3800000 && FUTO_MAP_WINDOW.north>5.4031481);
console.log("Regional verification passed: "+mapped.length+" points fit FUTO + Umuchima + Eziobodo + Ihiagwa.");
