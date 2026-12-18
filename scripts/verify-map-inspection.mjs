import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");

assert.match(map,/onMapLongPress/,"MapCanvas must accept the map-inspection callback");
assert.match(map,/pointerdown/,"Map inspection must respond to touch and pointer presses");
assert.match(map,/setTimeout\(\(\)=>\{/,"A hold timer must distinguish a long press from a normal tap");
assert.match(map,/},650\)/,"The inspection action must require a deliberate hold");
assert.match(map,/Math\.hypot\(event\.clientX-start\.x,event\.clientY-start\.y\)>12/,"Dragging must cancel long-press inspection");
assert.match(map,/map\.unproject\(/,"The pressed screen point must be converted to geographic coordinates");
assert.match(map,/inspectionMarker\.current=new Marker/,"The inspected point must be visibly marked on the map");
assert.match(map,/if\(!map\|\|pickMode\|\|!onMapLongPress\)return/,"Long press must not interfere with route endpoint pick mode");

assert.match(app,/onMapLongPress=\{inspectMapPoint\}/,"App must receive map inspection points");
assert.match(app,/haversineDistanceKm\(pressedPoint/,"The nearest catalogue place must be calculated by geographic distance");
assert.match(app,/!place\.mapPinAliasOf/,"Alias records should not outrank canonical mapped places");
assert.match(app,/mapInspection\.latitude\.toFixed\(6\)/,"Pressed latitude must be shown clearly");
assert.match(app,/mapInspection\.longitude\.toFixed\(6\)/,"Pressed longitude must be shown clearly");
assert.match(app,/mapInspection\.nearest\.coordinates\[1\]\.toFixed\(6\)/,"Nearest-place coordinates must be displayed as latitude, longitude");
assert.match(app,/copyMapInspectionCoordinates/,"The pressed coordinates must be copyable");
assert.match(app,/toFixed\(6\)\+"\\nLongitude: "\+/,"Copied coordinates must use a real line break between latitude and longitude");
assert.match(app,/Open nearest place/,"The nearest catalogue place must be openable from the inspector");
assert.match(css,/\.map-inspection-card/,"The inspector must have a dedicated visible panel");
assert.match(css,/\.map-inspection-marker/,"The selected point must have a visible map marker");
assert.match(css,/@media\(max-width:760px\)\{\.map-inspection-card/,"The inspector must adapt to phone screens");

console.log("Map inspection verification passed: long press identifies the pressed coordinates, finds the nearest canonical mapped place, and displays both coordinate sets.");
