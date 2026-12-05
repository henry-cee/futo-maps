import assert from "node:assert/strict";
import {campusPlaces,campusSummary,searchCampusPlaces} from "../src/data/places.js";
import {FUTO_MAP_WINDOW,isWithinFutoMapArea} from "../src/data/campusBoundary.js";
import {researchPlaces} from "../src/data/researchPlaces.js";
const mapped=campusPlaces.filter(place=>Array.isArray(place.coordinates));
const outside=mapped.filter(place=>!isWithinFutoMapArea(place.coordinates));
assert.equal(mapped.length,23,"Expected 23 FUTO reference points after nearby-area removal");
assert.equal(outside.length,0,"Every point must fit the FUTO working extent");
const counts={
 osm:mapped.filter(p=>p.coordinateStatus==="OSM_MAPPED_NOT_FIELD_VERIFIED").length,
 google:mapped.filter(p=>p.coordinateStatus==="GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED").length,
 thirdParty:mapped.filter(p=>p.coordinateStatus==="THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED").length,
 research:mapped.filter(p=>p.coordinateStatus==="RESEARCH_REFERENCE_NOT_FIELD_VERIFIED").length,
 field:mapped.filter(p=>p.coordinateStatus==="FIELD_VERIFIED").length
};
assert.deepEqual(counts,{osm:15,google:5,thirdParty:2,research:1,field:0});
assert.ok(mapped.every(p=>p.coordinateSource&&p.coordinateSourceUrl),"Every mapped point needs a source and URL");
const expected=[
 ["futo-main-gate",[6.9847783,5.4022068],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["dept-architecture",[6.991390625,5.3847625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["dept-biochemistry",[6.993015625,5.3836375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["biochemistry-laboratory",[6.992390625,5.3835125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["dept-information-technology",[6.992640625,5.3863875],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["dept-biomedical-engineering",[6.998265625,5.3815125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"]
];
for(const [id,coords,status] of expected){const p=mapped.find(x=>x.id===id);assert.ok(p,"Missing "+id);assert.deepEqual(p.coordinates,coords);assert.equal(p.coordinateStatus,status);}
assert.ok(mapped.some(p=>p.id==="sops-theatre"&&p.name==="SOPS Theatre"));
assert.ok(campusPlaces.some(p=>p.id==="hall-of-excellence"&&p.coordinates===null));
assert.equal(new Set(campusPlaces.map(p=>p.id)).size,campusPlaces.length);
assert.equal(campusSummary.schoolCount,11);
assert.equal(campusSummary.departmentCount,58);
assert.equal(campusSummary.collegeProgrammeCount,1);
assert.equal(campusSummary.totalUndergraduateProgrammes,62);
assert.equal(campusSummary.centreCount,1);
assert.equal(campusSummary.centreProgrammeCount,3);
assert.equal(campusSummary.verifiedCoordinateCount,0);
assert.equal(campusSummary.residentialFacilityCount,4);
assert.equal(campusSummary.masterPlanLegendEntryCount,90);
assert.equal(researchPlaces.length,90);
assert.equal(new Set(researchPlaces.map(place=>place.id)).size,90);
assert.ok(researchPlaces.every(place=>place.coordinates===null&&place.coordinateStatus==="NAME_ONLY_RESEARCH_LEAD"));
assert.ok(researchPlaces.every(place=>place.sourceReference==="FUTO_UPDATED_MASTER_PLAN_2024"&&place.masterPlanNumber>=1&&place.masterPlanNumber<=90));
assert.ok(campusPlaces.some(place=>place.id==="gender-building"&&place.coordinates===null));
assert.ok(campusPlaces.some(place=>place.id==="soes-block-c"&&place.coordinates===null));
assert.equal(campusPlaces.filter(place=>["Hospital A","Hospital B","Hospital C","Hospital D","Hospital E","Hospital F"].includes(place.name)).length,6);
assert.equal(campusPlaces.filter(place=>place.name.includes("Short Lecture Theatre")).length,2);
assert.equal(campusPlaces.filter(place=>place.name.includes("SLT Departmental Building")).length,2);
assert.equal(campusPlaces.filter(place=>place.name.includes("FUTO Guest House")).length,2);
assert.ok(campusPlaces.some(place=>place.id==="sict-building"&&place.coordinates===null));
assert.ok(campusPlaces.some(place=>place.id==="chemical-engineering-building"&&place.coordinates===null));
assert.equal(searchCampusPlaces("umuchima").length,0);
assert.equal(searchCampusPlaces("ihiagwa").length,0);
assert.equal(searchCampusPlaces("mavick lodge").length,0);
assert.ok(!campusPlaces.some(p=>/^community-(umuchima|eziobodo|ihiagwa)$/.test(p.id)));
for(const p of [[7.0393056,5.3976389],[7.0266667,5.38],[7.0287963,5.4031481]])assert.ok(!isWithinFutoMapArea(p));
assert.ok(isWithinFutoMapArea([6.9847783,5.4022068]));
assert.ok(isWithinFutoMapArea([6.998265625,5.3815125]));
assert.ok(FUTO_MAP_WINDOW.west<6.9847783&&FUTO_MAP_WINDOW.east>6.998265625);
console.log("Campus verification passed: 23 FUTO reference points; 10 schools, 58 departments; zero field-verified.");
