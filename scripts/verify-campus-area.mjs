import assert from "node:assert/strict";
import {campusPlaces} from "../src/data/places.js";
import {FUTO_MAP_WINDOW,isWithinFutoMapArea} from "../src/data/campusBoundary.js";

const mapped = campusPlaces.filter(place => Array.isArray(place.coordinates));
const outside = mapped.filter(place => !isWithinFutoMapArea(place.coordinates));
assert.equal(mapped.length,21,"The expected 21 source-mapped FUTO points should be present");
assert.equal(outside.length,0, "Every mapped campus point must remain inside the operational map window: "+outside.map(p=>p.name).join(", "));
assert.ok(FUTO_MAP_WINDOW.west<FUTO_MAP_WINDOW.east);
assert.ok(FUTO_MAP_WINDOW.south<FUTO_MAP_WINDOW.north);
console.log("FUTO map-window verification passed: "+mapped.length+" mapped places are inside the restricted area.");
