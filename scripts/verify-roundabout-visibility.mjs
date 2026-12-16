import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");

// The wide view groups nearby places; tapping a group expands it.
assert.match(source,/cluster:true[\s\S]*?clusterRadius:48[\s\S]*?clusterMaxZoom:14/);
assert.match(source,/id:"futo-osm-clusters"[\s\S]*?minzoom:11\.2[\s\S]*?filter:\["has","point_count"\]/);
assert.match(source,/id:"futo-osm-cluster-counts"[\s\S]*?minzoom:11\.2[\s\S]*?filter:\["has","point_count"\]/);
assert.match(source,/getClusterExpansionZoom\(Number\(clusterId\)\)\.then/);

// Individual points and names appear only at closer zoom levels.
assert.match(source,/id:"futo-osm-circles"[\s\S]*?minzoom:14\.1[\s\S]*?filter:\["all",\["!",\["has","point_count"\]\]/);
assert.match(source,/id:"futo-osm-labels"[\s\S]*?minzoom:15\.1[\s\S]*?"text-allow-overlap":false[\s\S]*?"text-ignore-placement":false/);
assert.match(source,/id:"futo-building-labels"[\s\S]*?minzoom:14\.6/);
assert.match(source,/id:"futo-poi-labels"[\s\S]*?minzoom:14\.1/);
assert.doesNotMatch(source,/id:"futo-user-observed-labels"/);
assert.match(source,/const mappedStatuses=new Set\([\s\S]*?"USER_OBSERVED_NOT_FIELD_VERIFIED"/);
assert.match(source,/!place\.mapPinAliasOf/);

// Old SEET Roundabout remains a special campus orientation feature, but is not
// forced on-screen at the farthest zoom and follows normal label placement.
assert.match(source,/const oldSeetRoundaboutFilter=\["all",\["==",\["get","id"\],"landmark-seet-head-roundabout"\],\["!",\["has","point_count"\]\]\]/);
assert.match(source,/id:"futo-seet-roundabout-halo"[\s\S]*?minzoom:12\.5[\s\S]*?filter:oldSeetRoundaboutFilter/);
assert.match(source,/id:"futo-seet-roundabout-marker"[\s\S]*?minzoom:12\.5[\s\S]*?filter:oldSeetRoundaboutFilter/);
assert.match(source,/id:"futo-seet-roundabout-label"[\s\S]*?minzoom:12\.6[\s\S]*?filter:oldSeetRoundaboutFilter[\s\S]*?"text-allow-overlap":false[\s\S]*?"text-ignore-placement":false/);
assert.match(source,/"text-field":"OLD SEET ROUNDABOUT"/);
assert.match(source,/id:"futo-seet-complex-label"[\s\S]*?minzoom:14\.1[\s\S]*?"text-field":"SEET COMPLEX"[\s\S]*?"text-allow-overlap":false/);
assert.match(source,/id:"futo-smat-complex-label"[\s\S]*?minzoom:14\.3[\s\S]*?"text-field":"SMAT COMPLEX"[\s\S]*?"text-allow-overlap":false/);
assert.match(source,/smart copmlex road/);
assert.match(source,/id:"futo-smat-complex-road-label"[\s\S]*?minzoom:14\.4[\s\S]*?"text-field":"SMAT Complex Road"[\s\S]*?"text-allow-overlap":false/);
assert.doesNotMatch(source,/map\.addLayer\(\{\s*id:"futo-smat-complex-(?:halo|marker)"/);
console.log("Progressive map visibility, cluster interaction and normal label collision verification passed.");
