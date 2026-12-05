import assert from "node:assert/strict";
import {campusPlaces,campusSummary,searchCampusPlaces} from "../src/data/places.js";
import {FUTO_MAP_WINDOW,MAP_PAN_BOUNDS,isWithinFutoMapArea,isWithinMapPanBounds} from "../src/data/campusBoundary.js";
import {researchPlaces} from "../src/data/researchPlaces.js";
const mapped=campusPlaces.filter(place=>Array.isArray(place.coordinates));
assert.equal(mapped.length,35,"Expected 32 campus references plus three village-area references, including two roundabouts");
assert.ok(mapped.every(place=>isWithinFutoMapArea(place.coordinates)));
const counts={
 osm:mapped.filter(p=>p.coordinateStatus==="OSM_MAPPED_NOT_FIELD_VERIFIED").length,
 google:mapped.filter(p=>p.coordinateStatus==="GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED").length,
 thirdParty:mapped.filter(p=>p.coordinateStatus==="THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED").length,
 research:mapped.filter(p=>p.coordinateStatus==="RESEARCH_REFERENCE_NOT_FIELD_VERIFIED").length,
 field:mapped.filter(p=>p.coordinateStatus==="FIELD_VERIFIED").length
};
assert.deepEqual(counts,{osm:15,google:5,thirdParty:3,research:12,field:0});
assert.ok(mapped.every(p=>p.coordinateSource&&p.coordinateSourceUrl));
const expected=[
 ["futo-main-gate",[6.9847783,5.4022068],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["dept-architecture",[6.991390625,5.3847625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["dept-biochemistry",[6.993015625,5.3836375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["biochemistry-laboratory",[6.992390625,5.3835125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["dept-information-technology",[6.992640625,5.3863875],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["dept-biomedical-engineering",[6.998265625,5.3815125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["senate-building",[6.9933,5.38499],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["convocation-ground",[7.00085,5.38679],"THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED"],
 ["female-hostel-c",[6.99713,5.37874],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["old-seet-head",[6.99609,5.3835],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["commercial-building-behind-old-registry",[6.99623,5.37924],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["soes-study-reference",[6.99955,5.38924],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["market-square-catholic-church",[7.00015,5.39005],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["landmark-seet-head-roundabout",[6.996140625,5.3830375],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["macho-man-roundabout",[6.98675,5.39103],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["community-umuchima",[7.0393056,5.3976389],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["community-eziobodo",[7.0266667,5.3800000],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["community-ihiagwa",[7.0287963,5.4031481],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"]
];
for(const [id,coords,status] of expected){const p=mapped.find(x=>x.id===id);assert.ok(p,"Missing "+id);assert.deepEqual(p.coordinates,coords);assert.equal(p.coordinateStatus,status);}
assert.ok(mapped.some(p=>p.id==="sops-theatre"&&p.name==="SOPS Theatre"));
assert.ok(mapped.some(p=>p.id==="landmark-seet-head-roundabout"&&p.name==="Old SEET Roundabout"));
assert.ok(mapped.some(p=>p.id==="macho-man-roundabout"&&p.name==="Macho Man Roundabout"));
assert.ok(campusPlaces.some(p=>p.id==="hall-of-excellence"&&p.coordinates===null));
assert.equal(campusPlaces.filter(p=>p.id==="plan-short-lecture-theatre-9"||p.id==="plan-short-lecture-theatre-10").length,2);
assert.equal(campusPlaces.filter(p=>p.id==="plan-slt-departmental-building-24"||p.id==="plan-slt-departmental-building-32").length,2);
assert.equal(campusPlaces.filter(p=>p.id==="plan-futo-guest-house-55"||p.id==="plan-futo-guest-house-56").length,2);
assert.equal(new Set(campusPlaces.map(p=>p.id)).size,campusPlaces.length);
assert.equal(campusSummary.schoolCount,11);
assert.equal(campusSummary.departmentCount,58);
assert.equal(campusSummary.collegeProgrammeCount,1);
assert.equal(campusSummary.totalUndergraduateProgrammes,62);
assert.equal(campusSummary.centreCount,1);
assert.equal(campusSummary.centreProgrammeCount,3);
assert.equal(campusSummary.verifiedCoordinateCount,0);
assert.equal(campusSummary.residentialFacilityCount,6);
assert.equal(campusSummary.masterPlanLegendEntryCount,90);
assert.equal(campusSummary.regionalCommunityCount,3);
assert.equal(researchPlaces.filter(p=>p.sourceReference==="FUTO_UPDATED_MASTER_PLAN_2024").length,90);
assert.ok(researchPlaces.some(p=>p.name==="Mavick Lodge"));
assert.ok(researchPlaces.some(p=>p.name==="Stan Lodge"));
assert.ok(campusPlaces.some(p=>p.id==="gender-building"&&p.coordinates===null));
assert.ok(campusPlaces.some(p=>p.id==="soes-block-c"&&p.coordinates===null));
assert.ok(campusPlaces.some(p=>p.id==="sict-building"&&p.coordinates===null));
assert.ok(campusPlaces.some(p=>p.id==="chemical-engineering-building"&&p.coordinates===null));
assert.ok(campusPlaces.some(p=>p.id==="research-mavick-lodge"&&p.communityReferenceName==="Umuchima Community Area"));
assert.ok(Math.abs((FUTO_MAP_WINDOW.west-MAP_PAN_BOUNDS[0][0])-0.015)<1e-10);
assert.ok(Math.abs((MAP_PAN_BOUNDS[1][0]-FUTO_MAP_WINDOW.east)-0.015)<1e-10);
assert.ok(Math.abs((FUTO_MAP_WINDOW.south-MAP_PAN_BOUNDS[0][1])-0.01)<1e-10);
assert.ok(Math.abs((MAP_PAN_BOUNDS[1][1]-FUTO_MAP_WINDOW.north)-0.01)<1e-10);
const bufferPoint=[MAP_PAN_BOUNDS[0][0]+0.001,MAP_PAN_BOUNDS[0][1]+0.001];
assert.ok(isWithinMapPanBounds(bufferPoint));
assert.ok(!isWithinFutoMapArea(bufferPoint));
assert.ok(!isWithinMapPanBounds([7.10,5.40]));
console.log("Regional map verification passed: FUTO + three villages, 35 plotted references (32 campus + 3 village), including both roundabouts, 90 master-plan labels and unblurred pannable buffer.");
