import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
for(const layer of ["halo","marker","label"]){
 const escaped="futo-seet-roundabout-"+layer;
 const expression=new RegExp('id:"'+escaped+'"[\\s\\S]*?minzoom:0[\\s\\S]*?filter:oldSeetRoundaboutFilter');
 assert.match(source,expression,"Old SEET Roundabout "+layer+" layer must be active at every allowed zoom");
}
assert.match(source,/"text-field":"OLD SEET ROUNDABOUT"/);
assert.match(source,/filter:\["!="\s*,\s*\["get","id"\]\s*,\s*"landmark-seet-head-roundabout"\]/,"General green campus labels must exclude Old SEET Roundabout so only the dedicated large orange label remains");
assert.match(source,/"text-allow-overlap":true/,"Primary landmark label must not disappear due to label collisions");
assert.match(source,/"text-ignore-placement":true/,"Primary landmark label must ignore ordinary symbol placement");
assert.match(source,/\["==",\["get","id"\],"landmark-seet-head-roundabout"\]/);
console.log("Old SEET Roundabout verification passed: marker, halo and label persist at every map zoom level.");
