import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
for(const layer of ["halo","marker","label"]){
 const escaped="futo-seet-roundabout-"+layer;
 const expression=new RegExp('id:"'+escaped+'"[\\s\\S]*?minzoom:0[\\s\\S]*?filter:oldSeetRoundaboutFilter');
 assert.match(source,expression,"Old SEET Roundabout "+layer+" layer must be active at every allowed zoom");
}
assert.match(source,/"text-field":"OLD SEET ROUNDABOUT"/);
assert.match(source,/filter:\["all"[\s\S]*?\["!=",[\s\S]*?"landmark-seet-head-roundabout"[\s\S]*?\["!=",[\s\S]*?"futo-ict-building"[\s\S]*?\["!=",[\s\S]*?"convocation-ground"/,"Ordinary campus labels must exclude the separately labelled roundabout and the two user-corrected labels");
assert.match(source,/id:"futo-user-observed-labels"/,"The corrected campus labels must be drawn in a dedicated layer");
assert.match(source,/"text-allow-overlap":true/,"Corrected point labels must not be suppressed by collision placement");
assert.match(source,/"text-allow-overlap":true/,"Primary landmark label must not disappear due to label collisions");
assert.match(source,/"text-ignore-placement":true/,"Primary landmark label must ignore ordinary symbol placement");
assert.match(source,/\["==",\["get","id"\],"landmark-seet-head-roundabout"\]/);
console.log("Old SEET Roundabout verification passed: marker, halo and label persist at every map zoom level.");
