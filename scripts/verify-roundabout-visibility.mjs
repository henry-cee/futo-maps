import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");

// FUTO Maps should behave like a normal map: no numbered cluster bubbles.
// Points and names appear progressively, while the map engine manages collisions.
assert.doesNotMatch(source,/cluster:true|clusterRadius|clusterMaxZoom|futo-osm-clusters|futo-osm-cluster-counts|getClusterExpansionZoom|point_count/,"No numbered clustering should be used.");
assert.match(source,/id:"futo-faculty-circles"[\s\S]*?minzoom:12\.3[\s\S]*?filter:\["==",\["get","overviewFaculty"\],true\]/,"Mapped faculty points must be visible at the opening campus-wide zoom.");\nassert.match(source,/id:"futo-faculty-overview-labels"[\s\S]*?minzoom:12\.45[\s\S]*?maxzoom:13\.6[\s\S]*?"text-allow-overlap":false[\s\S]*?"text-ignore-placement":false/,"Faculty overview labels must use short codes and normal collision placement.");\nassert.match(source,/const START=\{center:\[[^\]]+\],zoom:12\.65\}/,"The faculty overview layer must cover the initial zoom.");\nassert.match(source,/id:"futo-osm-circles"[\s\S]*?minzoom:13\.2[\s\S]*?filter:\["all",\["!=",\["get","id"\],"smat-complex"\],\["!=",\["get","overviewFaculty"\],true\]\]/,"Ordinary points remain progressive and do not duplicate faculty markers.");
assert.match(source,/id:"futo-osm-labels"[\s\S]*?minzoom:13\.6[\s\S]*?"text-allow-overlap":false[\s\S]*?"text-ignore-placement":false/,"Place labels must appear progressively and follow normal collision placement.");
assert.match(source,/id:"futo-building-labels"[\s\S]*?minzoom:13\.1/);
assert.match(source,/id:"futo-poi-labels"[\s\S]*?minzoom:13/);
assert.doesNotMatch(source,/id:"futo-user-observed-labels"/,"User-observed labels must not be forced to appear together.");
assert.match(source,/const mappedStatuses=new Set\([\s\S]*?"USER_OBSERVED_NOT_FIELD_VERIFIED"/);
assert.match(source,/!place\.mapPinAliasOf/);

// Orientation labels are still present, but obey normal zoom and collision rules.
assert.match(source,/const oldSeetRoundaboutFilter=\["==",\["get","id"\],"landmark-seet-head-roundabout"\]/);
assert.match(source,/id:"futo-seet-roundabout-halo"[\s\S]*?minzoom:12\.5[\s\S]*?filter:oldSeetRoundaboutFilter/);
assert.match(source,/id:"futo-seet-roundabout-marker"[\s\S]*?minzoom:12\.5[\s\S]*?filter:oldSeetRoundaboutFilter/);
assert.match(source,/id:"futo-seet-roundabout-label"[\s\S]*?minzoom:12\.6[\s\S]*?filter:oldSeetRoundaboutFilter[\s\S]*?"text-allow-overlap":false[\s\S]*?"text-ignore-placement":false/);
assert.match(source,/"text-field":"OLD SEET ROUNDABOUT"/);
assert.match(source,/id:"futo-seet-complex-label"[\s\S]*?minzoom:13\.4[\s\S]*?"text-field":"SEET COMPLEX"[\s\S]*?"text-allow-overlap":false/);
assert.match(source,/id:"futo-smat-complex-label"[\s\S]*?minzoom:13\.6[\s\S]*?"text-field":"SMAT COMPLEX"[\s\S]*?"text-allow-overlap":false/);
assert.match(source,/smart copmlex road/);
assert.match(source,/id:"futo-smat-complex-road-label"[\s\S]*?minzoom:13\.5[\s\S]*?"text-field":"SMAT Complex Road"[\s\S]*?"text-allow-overlap":false/);
assert.doesNotMatch(source,/map\.addLayer\(\{\s*id:"futo-smat-complex-(?:halo|marker)"/);
console.log("Simple progressive map visibility and normal label-collision verification passed.");
