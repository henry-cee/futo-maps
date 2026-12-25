import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const source=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");

// FUTO Maps should behave like a normal map: no numbered cluster bubbles.
// Names appear progressively, while the map engine manages collisions.
assert.doesNotMatch(source,/cluster:true|clusterRadius|clusterMaxZoom|futo-osm-clusters|futo-osm-cluster-counts|getClusterExpansionZoom|point_count/,"No numbered clustering should be used.");
assert.doesNotMatch(source,/id:"futo-faculty-circles"/,"The added green faculty dots must be removed.");
assert.match(source,/id:"futo-campus-overview-labels"[\s\S]*?minzoom:12\.3[\s\S]*?maxzoom:13\.6[\s\S]*?filter:\["==",\["get","overviewPlace"\],true\][\s\S]*?"text-allow-overlap":false[\s\S]*?"text-ignore-placement":false/,"More mapped campus places must be named at the opening zoom with normal collision placement.");
assert.match(source,/overviewPlace:true/,"The overview layer should include the mapped campus place catalogue.");
assert.match(source,/const START=\{center:\[[^\]]+\],zoom:12\.65\}/,"The faculty overview layer must cover the initial zoom.");
const regularHitTargets=source.slice(source.indexOf('id:"futo-osm-circles"'),source.indexOf('id:"futo-osm-labels"'));
assert.match(regularHitTargets,/"circle-opacity":0/,"Ordinary colored markers must be hidden.");
assert.match(regularHitTargets,/"circle-stroke-opacity":0/,"Ordinary marker outlines must also be hidden.");
assert.match(source,/id:"futo-fallback-circles"[^\n]*"circle-opacity":0[^\n]*"circle-stroke-opacity":0/,"The network fallback must not reintroduce colored dots.");
assert.match(source,/id:"futo-fallback-labels"[\s\S]*?"text-field":\["get","name"\]/,"The fallback must retain location text labels.");
assert.doesNotMatch(source,/estate-and-works|overviewTextOffset|labelTextOffset|isSharedSchoolOfficeCoordinate/,"No obsolete school-office co-location workaround may remain.");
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

// Clearing a selected search removes only its marker; it must preserve the camera.
const clearEffectStart=source.indexOf("// Clearing search selection removes only its highlight; preserve the current camera.");
assert.notEqual(clearEffectStart,-1,"The selection effect must explicitly handle cleared search selection.");
const clearEffectEnd=source.indexOf("},[selectedPlace]);",clearEffectStart);
assert.ok(clearEffectEnd>clearEffectStart,"The selected-place effect must be present.");
const clearEffect=source.slice(clearEffectStart,clearEffectEnd);
assert.match(clearEffect,/if\(!selectedPlace\)return;/,"Clearing selection must remove the highlight and stop.");
assert.doesNotMatch(clearEffect,/map\.flyTo\(\{\.\.\.START/,"Clearing search must not return to the initial camera.");
