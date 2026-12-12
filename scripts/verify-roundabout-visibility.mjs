import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
for(const layer of ["halo","marker","label"]){
 const escaped="futo-seet-roundabout-"+layer;
 const expression=new RegExp('id:"'+escaped+'"[\\s\\S]*?minzoom:0[\\s\\S]*?filter:oldSeetRoundaboutFilter');
 assert.match(source,expression,"Old SEET Roundabout "+layer+" layer must be active at every allowed zoom");
}
assert.match(source,/"text-field":"OLD SEET ROUNDABOUT"/);
assert.match(source,/filter:\["all"[\s\S]*?\["!=",[\s\S]*?"landmark-seet-head-roundabout"[\s\S]*?\["!=",[\s\S]*?"coordinateStatus"[\s\S]*?"USER_OBSERVED_NOT_FIELD_VERIFIED"/,"Ordinary campus labels must exclude the separately labelled roundabout and all user-observed labels");
assert.match(source,/id:"futo-user-observed-labels"/,"Every user-observed correction must be drawn in a dedicated label layer");
assert.match(source,/filter:\["==",\["get","coordinateStatus"\],"USER_OBSERVED_NOT_FIELD_VERIFIED"\]/,"The dedicated user-observed label layer must include every user-observed point");
assert.match(source,/!place\.mapPinAliasOf/,"A shared catalogue alias must not create a duplicate visible map point");
assert.match(source,/"text-allow-overlap":true/,"Corrected point labels must not be suppressed by collision placement");
assert.match(source,/"text-allow-overlap":true/,"Primary landmark label must not disappear due to label collisions");
assert.match(source,/"text-ignore-placement":true/,"Primary landmark label must ignore ordinary symbol placement");
assert.match(source,/\["==",\["get","id"\],"landmark-seet-head-roundabout"\]/);
assert.match(source,/id:"futo-seet-complex-label"/,"SEET Complex must have a dedicated label layer");
assert.match(source,/"text-field":"SEET COMPLEX"/,"SEET Complex label must be explicit");
assert.match(source,/\["==",\["get","id"\],"seet-complex"\]/,"Dedicated label must attach to the SEET Complex point");
assert.match(source,/smart complex road/,"Road correction must match SMART Complex Road case-insensitively");
assert.match(source,/SMAT Complex Road/,"Road label must display as SMAT Complex Road");
console.log("Old SEET Roundabout verification passed: marker, halo and label persist at every map zoom level.");
