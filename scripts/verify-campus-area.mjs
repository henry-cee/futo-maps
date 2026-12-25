import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {campusPlaces,campusSummary,searchCampusPlaces} from "../src/data/places.js";
import {FUTO_MAP_WINDOW,MAP_PAN_BOUNDS,isWithinFutoMapArea,isWithinMapPanBounds} from "../src/data/campusBoundary.js";
import {researchPlaces} from "../src/data/researchPlaces.js";
import {provisionalPins} from "../src/data/provisionalPins.js";
const mapCanvasSource=await readFile(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
assert.match(mapCanvasSource,/USER_OBSERVED_NOT_FIELD_VERIFIED/,"User-observed corrections must remain included in the campus map data.");
assert.doesNotMatch(mapCanvasSource,/id:"futo-user-observed-labels"/,"User-observed labels must not be forced visible at every zoom.");
assert.match(mapCanvasSource,/GIS_FIELD_SURVEY_NOT_FIELD_VERIFIED/,"GIS survey-derived references must enter the campus overlay.");
assert.match(mapCanvasSource,/PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED/,"Plus Code hostel references must enter the campus overlay.");
assert.doesNotMatch(mapCanvasSource,/cluster:true|clusterRadius|clusterMaxZoom|futo-osm-clusters|futo-osm-cluster-counts|getClusterExpansionZoom|point_count/,"Numbered clusters must not be used.");
assert.match(mapCanvasSource,/id:"futo-osm-circles"[\s\S]*?"circle-opacity":0,[\s\S]*?"circle-stroke-opacity":0/,"Ordinary place dots must remain invisible while their hit targets remain.");
assert.match(mapCanvasSource,/id:"futo-osm-labels"[\s\S]*?minzoom:13\.6[\s\S]*?"text-allow-overlap":false[\s\S]*?"text-ignore-placement":false/,"Campus labels must use normal collision management.");
const mapped=campusPlaces.filter(place=>Array.isArray(place.coordinates));
const urbanPlanning=campusPlaces.find(place=>place.id==="dept-urban-and-regional-planning");
assert.ok(urbanPlanning,"Urban and Regional Planning must remain in the searchable campus catalogue.");
assert.deepEqual(urbanPlanning.coordinates,[6.993195,5.385165],"Urban and Regional Planning must use the latest user-supplied coordinate (longitude, latitude).");
assert.equal(urbanPlanning.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED","User-supplied Urban and Regional Planning coordinates must not be described as field-verified.");
assert.equal(mapped.length,307,"All 307 active coordinate-bearing catalogue location records must retain map coordinates after adding the SICT Building, KINGX LODGE and removing the Forestry and Wildlife Technology Hall.");
assert.ok(campusPlaces.some(p=>p.id==="research-lecture-hall-2"&&Array.isArray(p.coordinates)),"Lecture Hall 2 must be in the primary searchable campus catalogue");
assert.ok(mapped.every(place=>isWithinFutoMapArea(place.coordinates)));
const counts={
 osm:mapped.filter(p=>p.coordinateStatus==="OSM_MAPPED_NOT_FIELD_VERIFIED").length,
 google:mapped.filter(p=>p.coordinateStatus==="GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED").length,
 thirdParty:mapped.filter(p=>p.coordinateStatus==="THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED").length,
 research:mapped.filter(p=>p.coordinateStatus==="RESEARCH_REFERENCE_NOT_FIELD_VERIFIED").length,
 field:mapped.filter(p=>p.coordinateStatus==="FIELD_VERIFIED").length,
 provisional:mapped.filter(p=>p.coordinateStatus==="PROVISIONAL_AREA_REFERENCE_NOT_FIELD_VERIFIED").length
};
counts.userObserved=mapped.filter(p=>p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED").length;
counts.gisFieldSurvey=mapped.filter(p=>p.coordinateStatus==="GIS_FIELD_SURVEY_NOT_FIELD_VERIFIED").length;
counts.directoryPlusCode=mapped.filter(p=>p.coordinateStatus==="PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED").length;
counts.userVerified=mapped.filter(p=>p.coordinateStatus==="USER_VERIFIED").length;

assert.deepEqual(counts,{osm:10,google:82,thirdParty:15,research:17,field:0,provisional:98,userObserved:56,gisFieldSurvey:6,directoryPlusCode:11,userVerified:12});
assert.ok(mapped.every(p=>p.coordinateSource));
const collegeOfMedicine=mapped.find(p=>p.id==="school-com");
const medicineAndSurgery=mapped.find(p=>p.id==="dept-medicine-and-surgery");
assert.ok(collegeOfMedicine&&medicineAndSurgery,"College of Medicine and Medicine and Surgery must both be mapped.");
assert.deepEqual(collegeOfMedicine.coordinates,[6.99465,5.38041]);
assert.deepEqual(medicineAndSurgery.coordinates,[6.99465,5.38041]);
assert.equal(collegeOfMedicine.coordinateStatus,"USER_VERIFIED");
assert.equal(medicineAndSurgery.coordinateStatus,"USER_VERIFIED");
assert.equal(collegeOfMedicine.mapPinAliasOf,"dept-medicine-and-surgery","The College must share one visible marker with its programme.");
assert.ok(mapped.some(p=>p.id==="postgraduate-school"&&JSON.stringify(p.coordinates)===JSON.stringify([6.99675,5.385164])&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"),"Postgraduate School must use the centre of the new circle.");
assert.ok(mapped.some(p=>p.id==="futo-cafe"&&JSON.stringify(p.coordinates)===JSON.stringify([6.99645,5.38578])&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"),"FUTO Cafe must be added at the marked point.");
const picnicGround=mapped.find(p=>p.id==="picnic-ground");
assert.ok(picnicGround&&picnicGround.name==="Picnic Ground","Picnic Ground must be a named campus place.");
assert.deepEqual(picnicGround.coordinates,[6.989165,5.388277]);
assert.equal(picnicGround.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
assert.ok(searchCampusPlaces("FUTO Picnic Ground").some(p=>p.id==="picnic-ground"),"Picnic Ground must be searchable by its FUTO name.");
assert.ok(searchCampusPlaces("FUTO Cafe").some(p=>p.id==="futo-cafe"),"FUTO Cafe must be searchable.");
assert.ok(mapCanvasSource.includes("!place.mapPinAliasOf"),"The shared College location must not create a duplicate visible marker.");
assert.ok(mapped.every(p=>["USER_OBSERVED_NOT_FIELD_VERIFIED","USER_VERIFIED"].includes(p.coordinateStatus)||p.coordinateSourceUrl));
const futoPress=mapped.find(p=>p.id==="futo-press");
assert.ok(futoPress,"FUTO Press must remain mapped.");
assert.deepEqual(futoPress.coordinates,[6.994860,5.382035],"FUTO Press must use latitude 5.382035, longitude 6.994860 (stored longitude first).");
assert.equal(futoPress.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
const forestryWildlife=campusPlaces.find(p=>p.id==="dept-forestry-and-wildlife-technology");
assert.ok(forestryWildlife,"Forestry and Wildlife Technology must remain a searchable department destination.");
assert.deepEqual(forestryWildlife.coordinates,[6.992953,5.381788],"Forestry and Wildlife Technology must use latitude 5.381788, longitude 6.992953 (stored longitude first).");
assert.equal(forestryWildlife.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
const guildBuilding=mapped.find(p=>p.id==="guild-building");
assert.ok(guildBuilding,"Guild Building must be pinned from the SUG Secretariat Hall listing");
assert.deepEqual(guildBuilding.coordinates,[7.000765625,5.3873375]);
assert.equal(guildBuilding.coordinateStatus,"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED");
assert.ok(searchCampusPlaces("Student Union Government Secretariat Hall").some(p=>p.id==="guild-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SUG Secretariat Hall").some(p=>p.id==="guild-building"&&Array.isArray(p.coordinates)));
const baptistChurch=mapped.find(p=>p.id==="baptist-church");
assert.ok(baptistChurch,"Baptist Church should be plotted from its Ihiagwa Plus Code");
assert.deepEqual(baptistChurch.coordinates,[7.00459765625,5.3979025]);
assert.equal(baptistChurch.coordinateStatus,"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED");
const expected=[
 ["futo-main-gate",[6.9847783,5.4022068],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["dept-architecture",[6.991390625,5.3844625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["dept-biochemistry",[6.9927343749999995,5.383437499999999],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["biochemistry-laboratory",[6.9922031250000005,5.3834124999999995],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["dept-information-technology",[6.988679,5.381084],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["dept-biomedical-engineering",[6.998078125,5.3811125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["senate-building",[6.986203125,5.3927125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["convocation-ground",[6.98460,5.39135],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["research-lecture-hall-2",[6.996890625,5.3791625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["old-seet-head",[6.996328125,5.3843125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["commercial-building-behind-old-registry",[6.99623,5.37924],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["market-square-catholic-church",[7.00015,5.39005],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["kingx-lodge",[6.999501,5.379453],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["landmark-seet-head-roundabout",[6.996140625,5.3830375],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["macho-man-roundabout",[6.986703125,5.3917375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["community-umuchima",[7.0393056,5.3976389],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["community-eziobodo",[7.0266667,5.3800000],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
 ["community-ihiagwa",[7.0287963,5.4031481],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["futo-mini-market",[6.998390625,5.3892875],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["optometry-dept-building",[6.99,5.38655],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["lecture-theatre-500",[6.992890625,5.3874125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["hall-of-mercy",[6.993015625,5.3877625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["hall-of-excellence",[6.9913215,5.38848135],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["smat-complex",[6.986877,5.381998],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["agricultural-extension",[6.9929531250000005,5.381787500000001],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["microfinance-bank",[6.996703125,5.3819125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["sbms-building",[6.998734375,5.3798875],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["seet-complex",[6.9992343749999995,5.3840125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["plan-old-ict-building",[6.994892,5.387027],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["physiology-building",[6.9903125,5.3864375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
 ["school-seet",[6.999171875,5.383487499999999],"USER_VERIFIED"],
  ["school-soht",[6.991328125,5.3870375],"USER_VERIFIED"],
  ["dept-public-health-technology",[6.991147,5.386389],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["dept-prosthetics-and-orthotics",[6.99112,5.3872],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["dept-environmental-health-science",[6.9903281250000004,5.3863125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["university-library",[6.995421875,5.3862875],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["care-futo",[6.992453125,5.3882625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["futo-ict-building",[6.998056,5.383365],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["dept-urban-and-regional-planning",[6.993195,5.385165],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["soes-lecture-theatre",[6.990719,5.38405],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["gst-building",[6.992084,5.3855],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["dept-public-health-lecture-hall",[6.99013339,5.38938268],"GIS_FIELD_SURVEY_NOT_FIELD_VERIFIED"],
 ["gst-old-building",[6.992123,5.385508],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["dept-forensic-science",[6.991719,5.385979],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["career-services-counseling-center",[6.99055,5.383721],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["dental-technology-department",[6.98988,5.38644],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["school-health-technology-lecture-hall",[6.98771284,5.38393887],"GIS_FIELD_SURVEY_NOT_FIELD_VERIFIED"],
 ["architecture-administration-building",[6.9918,5.3844],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["soes-auditorium",[6.99370037,5.38544128],"GIS_FIELD_SURVEY_NOT_FIELD_VERIFIED"],
 ["architecture-studio-building",[6.99156,5.38463],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["soes-staff-office",[6.99468385,5.38596707],"GIS_FIELD_SURVEY_NOT_FIELD_VERIFIED"],
 ["optometry-dept-hall-administration",[6.99,5.38655],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["research-hostel-a",[7.000265625,5.3854625],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["research-st-judes-hostel",[7.005453125,5.4023375],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["research-koko-mansion-hostel",[7.003359375,5.3944375],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["research-mercy-and-grace-lodge",[7.010328125,5.3955625],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["research-ikechi-ehirim-lodge",[7.009484375,5.3960375],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["research-deprist-hostel",[7.006171875,5.4014125],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["tamara-villa-hostel",[7.000421875,5.3932375],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["his-grace-lodge",[7.001953125,5.3893125],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["philo-extension-lodge",[7.002578125,5.3936125],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
 ["chinedum-lodge",[7.004484375,5.4045125],"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED"],
  ["futowa-event-hall",[6.9927343749999995,5.3895124999999995],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["gender-building",[6.993390625,5.389237499999999],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["sosc-extension-building",[6.995203125,5.3836375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["futo-bus-service-unit",[6.999216,5.385397],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
 ["nuclear-energy-building",[6.993126,5.384055],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["futo-health-centre",[6.995609374999999,5.3885125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["futo-jupeb-lecture-hall-iii",[6.9970,5.3782],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["school-of-science-lecture-theatre",[6.995453125,5.3803375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["workshop-2",[6.996984374999999,5.3812125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["saat-extension",[6.993578125000001,5.3826374999999995],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["senate-conference-hall",[6.987078125,5.3918875],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["institute-environmental-health-justice",[6.993359375,5.3892625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["futo-water",[6.98470,5.39357],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["cep-international-conference-centre",[6.98348,5.39167],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
    ["futo-consult",[6.99370,5.38798],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["asiabakas-square",[7,5.38782],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["pilot-library",[6.99204,5.38119],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["bike-stand",[7.00741,5.38685],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["workshop-iii",[6.99670,5.38012],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["old-registry",[6.99652,5.37857],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["plan-futo-guest-house-55",[7.003578125,5.3833625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["futo-secondary-school",[7.00367,5.38548],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["estate-and-works",[6.998181,5.379375],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["futo-back-gate",[7.00756,5.39262],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["dept-petroleum-engineering",[7.001911,5.382955],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["all-saints-chapel",[6.998140625,5.3855375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["dept-computer-science",[6.989222,5.380919],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["access-bank",[6.98472,5.39156],"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"],
  ["catholic-church",[6.996921875,5.3885125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["anglican-church-outpost",[6.997640625,5.3872375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["hostel-c-dorm",[6.999328125000001,5.387662499999999],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["saat-new-lecture-hall",[6.993203125000001,5.3828625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["stacc-chapel-of-adoration",[6.997609375,5.388387499999999],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["stacc-hall-of-glory",[6.997328125,5.387662499999999],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["stacc-multipurpose-centre",[6.996828125,5.3873375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],

  ["maritime-building",[6.990203125,5.3857875],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["dept-physics",[6.995390625,5.3810375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["sosc-building",[6.995703125,5.3821875],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["centre-continuing-education",[6.998296875,5.3843125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["registry",[6.997546875,5.3788625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["school-registry",[6.996328125,5.3840375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["dept-statistics",[6.995265625,5.3841375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["dept-biology",[6.992609375,5.3840375],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["sobs-hall",[6.992609,5.384037],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["dept-geology",[6.994296875,5.3811125],"USER_OBSERVED_NOT_FIELD_VERIFIED"],
  ["fwt-auditorium",[6.994296875,5.3811125],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
  ["smat-auditorium",[6.987203125,5.3814625],"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"],
];
for(const [id,coords,status] of expected){const p=mapped.find(x=>x.id===id);assert.ok(p,"Missing "+id);assert.deepEqual(p.coordinates,coords);assert.equal(p.coordinateStatus,status);}

const sobsHall=mapped.find(p=>p.id==="sobs-hall");
assert.ok(sobsHall,"SOBS Hall must have its own mapped catalogue record.");
assert.equal(sobsHall.name,"SOBS Hall");
assert.equal(sobsHall.kind,"Lecture hall");
assert.deepEqual(sobsHall.coordinates,[6.992609,5.384037],"SOBS Hall must use latitude 5.384037, longitude 6.992609 (stored longitude first).");
assert.equal(sobsHall.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
assert.equal(sobsHall.status,"user-reported-reference");
assert.ok(searchCampusPlaces("SOBS Hall").some(p=>p.id==="sobs-hall"&&JSON.stringify(p.coordinates)===JSON.stringify([6.992609,5.384037])),"SOBS Hall search must resolve to its corrected map point.");
assert.equal(mapped.filter(p=>p.id==="sobs-hall").length,1,"SOBS Hall must have one canonical mapped record.");
assert.equal(mapped.find(p=>p.id==="old-seet-head")?.aliases.includes("SOBS Hall"),false,"SOBS Hall must not redirect to the old SEET Head Building.");
const futoSecondarySchool=mapped.find(p=>p.id==="futo-secondary-school");
assert.ok(futoSecondarySchool,"FUTO Secondary School must remain mapped after FISO is merged.");
assert.equal(futoSecondarySchool.name,"FUTO Secondary School");
assert.deepEqual(futoSecondarySchool.coordinates,[7.00367,5.38548]);
assert.equal(futoSecondarySchool.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
const estateAndWorks=mapped.find(p=>p.id==="estate-and-works");
assert.ok(estateAndWorks,"Estate and Works must remain a separate mapped service location.");
assert.equal(estateAndWorks.name,"Estate and Works");
assert.deepEqual(estateAndWorks.coordinates,[6.998181,5.379375],"Estate and Works must use latitude 5.379375, longitude 6.998181 (stored longitude first).");
assert.equal(estateAndWorks.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
assert.notDeepEqual(estateAndWorks.coordinates,futoSecondarySchool.coordinates,"Estate and Works must remain at its corrected, separate coordinate from FUTO Secondary School.");
assert.equal(estateAndWorks.mapPinAliasOf,undefined,"Estate and Works stays separately searchable and is not merged into the school record.");
assert.doesNotMatch(mapCanvasSource,/estate-and-works|overviewTextOffset/,"Distinct school and office points must not need special co-location label offsets.");
assert.doesNotMatch(mapCanvasSource,/labelTextOffset/,"Detailed labels must use standard independent placement.");
assert.ok(mapCanvasSource.includes('filter:["!=",["get","id"],"smat-complex"],'),"Estate and Works must receive its own independent map dot.");
assert.doesNotMatch(mapCanvasSource,/isSharedSchoolOfficeCoordinate/,"Selecting Estate and Works or FUTO Secondary School must use the normal individual-place marker.");
assert.ok(futoSecondarySchool.aliases.includes("FISO"));
assert.equal(campusPlaces.some(p=>p.id==="plan-fiso"),false,"The old separate FISO map record must be filtered out.");
assert.equal(Object.hasOwn(provisionalPins,"plan-fiso"),false,"The stale provisional FISO point must be removed.");
assert.match(mapCanvasSource,/"text-allow-overlap":false[\s\S]*?"text-ignore-placement":false/,"School and facility labels must keep normal collision avoidance so they do not overlap.");
const sopsTheatre=mapped.find(p=>p.id==="sops-theatre");
assert.ok(sopsTheatre&&sopsTheatre.name==="SOPS Theatre");
assert.deepEqual(sopsTheatre.coordinates,[6.995453125,5.3804125]);
assert.equal(sopsTheatre.coordinateStatus,"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED");
assert.ok(mapped.some(p=>p.id==="landmark-seet-head-roundabout"&&p.name==="Old SEET Roundabout"));
assert.ok(mapped.some(p=>p.id==="macho-man-roundabout"&&p.name==="Macho Man Roundabout"));
for (const [id,coords] of [
 ["university-bookshop",[6.995328125,5.3860125]],
 ["ies",[6.998515625,5.3782875]],
 ["ace-fuels",[6.984328125,5.4009875]],
 ["wogds",[6.993421875,5.3892625]]
]) {

for (const [id,coords] of [
  ["research-st-nicholas-hostel",[6.999515625,5.3786875]],
  ["research-joj-lounge",[7.001796875,5.3737375]],
  ["research-mac-jay-lodge",[7.001640625,5.3753875]],
  ["research-wisdom-villa-lodge",[7.001953125,5.3745625]],
  ["research-vital-lodge",[6.998609375,5.3759375]],
  ["research-camico-lodge",[6.998546875,5.3751625]],
  ["research-city-global-lodge",[7.000515625,5.3743875]],
  ["research-jabulani-lodge",[7.000078125,5.3807125]],
  ["research-city-of-david-hostel",[7.000828125,5.3760375]],
  ["research-de-noble-lodge",[7.004359375,5.3717125]],
  ["research-holy-family-lodge",[7.001359375,5.3747125]],
  ["research-kings-arena-lodge",[6.996296875,5.3744625]],
]) {
  const place=mapped.find(p=>p.id===id);
  assert.ok(place,"Missing third-party directory location "+id);
  assert.deepEqual(place.coordinates,coords);
  assert.equal(place.coordinateStatus,"THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED");
}

for (const [id,coords] of [
  ["research-koko-mansion-hostel",[7.003359375,5.3944375]],
  ["research-mercy-and-grace-lodge",[7.010328125,5.3955625]],
  ["research-ikechi-ehirim-lodge",[7.009484375,5.3960375]],
  ["research-deprist-hostel",[7.006171875,5.4014125]],
  ["research-st-judes-hostel",[7.005453125,5.4023375]],
]) {
  const place=mapped.find(p=>p.id===id);
  assert.ok(place,"Missing directory Plus Code location "+id);
  assert.deepEqual(place.coordinates,coords);
  assert.equal(place.coordinateStatus,"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED");
}
 const place=mapped.find(p=>p.id===id);
 assert.ok(place,"Missing newly researched location "+id);
 assert.deepEqual(place.coordinates,coords);
 const expectedStatus=id==="research-hostel-a"?"PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED":"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED";
  assert.equal(place.coordinateStatus,expectedStatus,id+" has unexpected coordinate source "+place.coordinateStatus);
}
assert.ok(searchCampusPlaces("FUTO Bookstore").some(p=>p.id==="university-bookshop"));
assert.ok(searchCampusPlaces("Institute of Erosion Studies").some(p=>p.id==="ies"));
assert.ok(searchCampusPlaces("ACE-FUELS").some(p=>p.id==="ace-fuels"));
assert.ok(searchCampusPlaces("IWoGDS").some(p=>p.id==="wogds"));
assert.ok(searchCampusPlaces("Hostel A").some(p=>p.id==="research-hostel-a"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("NDDC Hostel").some(p=>p.id==="research-nddc-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Post Graduate Hostel").some(p=>p.id==="postgraduate-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("TETFund Hostel").some(p=>p.id==="tetfund-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Mac Joe Hostels").some(p=>p.id==="research-mac-joe-hostels"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Honey Due Hostel").some(p=>p.id==="research-honey-due-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Amic Lodge").some(p=>p.id==="research-amic-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Emirate Suite").some(p=>p.id==="research-emirate-suite"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Hostel E").some(p=>p.id==="research-hostel-e"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Golden Empire Lodge").some(p=>p.id==="research-golden-empire-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("F.O.J Lodge").some(p=>p.id==="research-foj-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Lecture Hall 2").some(p=>p.id==="research-lecture-hall-2"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Campus Pilot Park").some(p=>p.id==="research-campus-pilot-park"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Three Trees A-Castle").some(p=>p.id==="research-three-trees-a-castle"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Dominion City Extension").some(p=>p.id==="research-dominion-city-extension"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("FUTO Staff School").some(p=>p.id==="futo-staff-school"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("FUTO Primary School").some(p=>p.id==="futo-staff-school"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SUG Resources Center").some(p=>p.id==="sug-resources-center"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Hostel D").some(p=>p.id==="research-hostel-d"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Koko Mansion").some(p=>p.id==="research-koko-mansion-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Mercy and Grace Lodge").some(p=>p.id==="research-mercy-and-grace-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Ikechi Ehirim Lodge").some(p=>p.id==="research-ikechi-ehirim-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Deprist Hostel").some(p=>p.id==="research-deprist-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("St. Judes Hostel").some(p=>p.id==="research-st-judes-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Stan Villa").some(p=>p.id==="research-stan-villa"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Parliament Lodge").some(p=>p.id==="research-parliament-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Twin Empire Lodge").some(p=>p.id==="research-twin-empire-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Eden Lodge").some(p=>p.id==="research-eden-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("The Brook Lodge").some(p=>p.id==="research-brook-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Ambassador's Villa").some(p=>p.id==="research-ambassadors-villa"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("St Nicholas Hostel").some(p=>p.id==="research-st-nicholas-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("J.O.J Lounge").some(p=>p.id==="research-joj-lounge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Mac-Jay Lodge").some(p=>p.id==="research-mac-jay-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Wisdom Villa Lodge").some(p=>p.id==="research-wisdom-villa-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Vital Lodge").some(p=>p.id==="research-vital-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Camico Lodge").some(p=>p.id==="research-camico-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("City Global Lodge").some(p=>p.id==="research-city-global-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Jabulani Lodge").some(p=>p.id==="research-jabulani-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("City of David Hostel").some(p=>p.id==="research-city-of-david-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("De Noble Lodge").some(p=>p.id==="research-de-noble-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Holy Family Lodge").some(p=>p.id==="research-holy-family-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Kings Arena Lodge").some(p=>p.id==="research-kings-arena-lodge"&&Array.isArray(p.coordinates)));

assert.ok(searchCampusPlaces("Hostel F").some(p=>p.id==="postgraduate-hostel"&&Array.isArray(p.coordinates)));



for (const [id,coords] of [
  ["research-hostel-a",[7.000265625,5.3854625]],
  ["postgraduate-hostel",[7.001265625,5.3858875]],
  ["tetfund-hostel",[7.006078125,5.3858875]],
  ["research-mac-joe-hostels",[6.999765625,5.39003]],
  ["research-honey-due-hostel",[7.001671875,5.3901875]],
  ["research-amic-lodge",[7.001046875,5.3920125]],
  ["research-emirate-suite",[7.008984375,5.3917875]],
  ["research-hostel-e",[7.000859375,5.3870875]],
  ["research-golden-empire-lodge",[7.002234375,5.3915625]],
  ["research-foj-lodge",[7.001703125,5.3922875]],
  ["research-lecture-hall-2",[6.996890625,5.3791625]],
  ["research-campus-pilot-park",[6.999421875,5.3767625]],
  ["research-three-trees-a-castle",[6.999140625,5.3795625]],
  ["research-dominion-city-extension",[7.001796875,5.3762625]],
  ["futo-staff-school",[7.005257,5.383544]],
  ["sug-resources-center",[7.000890625,5.3880375]],
  ["research-hostel-d",[6.999015625,5.3885875]],
  ["research-stan-villa",[6.998671875,5.3769875]],
  ["research-parliament-lodge",[7.000234375,5.3750375]],
  ["research-twin-empire-lodge",[7.002390625,5.3752375]],
  ["research-eden-lodge",[7.001328125,5.3891375]],
  ["research-brook-lodge",[6.998046875,5.3901875]],
  ["research-ambassadors-villa",[6.997296875,5.3752875]],




 ["pprc",[6.9963625,5.3802625]],
 ["dept-environmental-management",[6.99306875,5.3852125]],
 ["academic-planning-development-unit",[6.9952875,5.3840875]],
 ["nasu-building",[6.99870625,5.3818625]],
 ["soht-lecture-hall",[6.98888125,5.3856375]],
 ["school-slit",[6.987484375,5.3813375]],
 ["school-saat",[6.993859375,5.3832875]],
 ["school-seset",[6.992453125,5.3882625]],
 ["school-sict",[6.989359375,5.3813125]],
 ["school-soes",[6.992046875,5.3839625]],
 ["dept-human-physiology",[6.9904375,5.3863125]]
]) {
 const place=mapped.find(p=>p.id===id);
 assert.ok(place,"Missing additional researched location "+id);
 assert.deepEqual(place.coordinates,coords);
 const expectedStatus = ["school-slit","school-saat","school-seset","school-sict","school-soes","school-seet","school-soht"].includes(id) ? "USER_VERIFIED" : id==="futo-staff-school" ? "USER_OBSERVED_NOT_FIELD_VERIFIED" : id==="research-hostel-a" ? "PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED" : "GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED";
  assert.equal(place.coordinateStatus,expectedStatus,id+" has unexpected coordinate source "+place.coordinateStatus);
}
assert.ok(campusPlaces.some(p=>p.id==="plan-futo-guest-house-55"&&p.coordinateStatus==="GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"&&Array.isArray(p.coordinates)));
assert.deepEqual(campusPlaces.find(p=>p.id==="plan-futo-guest-house-55").coordinates,[7.003578125,5.3833625]);
assert.ok(campusPlaces.some(p=>p.id==="hall-of-excellence"&&Array.isArray(p.coordinates)));
assert.ok(campusPlaces.some(p=>p.id==="hall-of-excellence"&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"&&JSON.stringify(p.coordinates)===JSON.stringify([6.9913215,5.38848135])));
assert.ok(!campusPlaces.some(p=>p.id==="female-hostel-c"||p.name==="Female Hostel C"),"Female Hostel C must be removed completely.");
assert.ok(!campusPlaces.some(p=>p.id==="forensic-science-lecture-hall"),"The incorrect Forensic Science Lecture Hall record must be removed.");
assert.ok(!campusPlaces.some(p=>p.id==="pharmacy-building"),"Pharmacy Building must be removed from the catalogue entirely.");
assert.ok(!campusPlaces.some(p=>p.id==="tetfund-1000-capacity-lecture-hall"),"TETFUND 1000-Capacity must be an alias of Hall of Excellence, not a second place.");
assert.equal(campusPlaces.find(p=>p.id==="hall-of-excellence").name,"1000 capacity lecture hall (hall of excellence)","The shared 1,000-capacity hall must use the exact requested display name.");
assert.ok(campusPlaces.find(p=>p.id==="hall-of-excellence").aliases.includes("Hall of Excellence"),"The former Hall of Excellence name must remain searchable.");
assert.ok(campusPlaces.find(p=>p.id==="hall-of-excellence").aliases.includes("TETFUND 1000-Capacity Lecture Hall"),"The TETFUND 1000-Capacity search name must remain available.");
const sesetSchool=campusPlaces.find(p=>p.id==="school-seset");
assert.ok(sesetSchool&&sesetSchool.name==="School of Electrical Systems and Engineering Technology (SESET)","SESET must have one full-name school record.");
assert.deepEqual(sesetSchool.coordinates,[6.992453125,5.3882625],"SESET school record must use the new CARE FUTO-side location, not the old SEET-side Plus Code.");
const sesetDepartmentIds=["dept-computer-engineering","dept-electrical-power-systems-engineering","dept-electronics-engineering","dept-mechatronics-engineering","dept-telecommunications-engineering"];
for(const id of sesetDepartmentIds){
 const p=campusPlaces.find(x=>x.id===id);
 assert.ok(p&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED",id+" must remain mapped as a user-observed search destination.");
 assert.deepEqual(p.coordinates,sesetSchool.coordinates,id+" search destination must use the new SESET location.");
 assert.equal(p.mapPinAliasOf,"school-seset",id+" must not create a separate always-visible map marker or overlapping label.");
}
assert.equal(campusPlaces.filter(p=>p.mapPinAliasOf==="school-seset").length,5,"All five SESET departments remain searchable as children of the single school map point.");
assert.equal(mapped.filter(p=>!p.mapPinAliasOf).length,295,"After adding SICT Building and KINGX LODGE and removing retired locations including Forestry and Wildlife Technology Hall, the map must show 295 unique markers.");
assert.equal(mapped.filter(p=>p.id==="school-seset"&&!p.mapPinAliasOf).length,1,"The single full-name SESET school marker must remain visible.");
for(const [id,coords] of [["career-services-counseling-center",[6.99055,5.383721]],["architecture-laboratory",[6.991,5.385]],["new-futo-cespess-auditorium-complex",[6.99275,5.38895]],["hostel-b",[7.00006,5.38621]],["mac-joe-lodge",[6.99854,5.39066]]]){const p=campusPlaces.find(x=>x.id===id);assert.ok(p&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"&&JSON.stringify(p.coordinates)===JSON.stringify(coords),id+" must be plotted at its screenshot location.");}
assert.ok(campusPlaces.some(p=>p.id==="dept-forensic-science"&&JSON.stringify(p.coordinates)==JSON.stringify([6.991719,5.385979])),"Department of Forensic Science must remain searchable at the newly supplied location, separate from Hall of Excellence.");
assert.ok(campusPlaces.some(p=>p.id==="short-deans-building"&&p.name==="Dean's Building"&&Array.isArray(p.coordinates)));

assert.equal(campusPlaces.filter(p=>p.id==="plan-short-lecture-theatre-9"||p.id==="plan-short-lecture-theatre-10").length,2);
assert.equal(campusPlaces.filter(p=>p.id==="plan-slt-departmental-building-24"||p.id==="plan-slt-departmental-building-32").length,2);
assert.equal(campusPlaces.filter(p=>p.id==="plan-futo-guest-house-55"||p.id==="plan-futo-guest-house-56").length,2);
assert.equal(new Set(campusPlaces.map(p=>p.id)).size,campusPlaces.length);
assert.ok(!campusPlaces.some(p=>p.id==="futo-connect"||p.id==="plan-futo-connect"||p.name==="FUTO Connect"),"FUTO Connect must be completely absent from the active catalogue.");
assert.ok(!Object.hasOwn(provisionalPins,"futo-connect"),"FUTO Connect must not retain a provisional map pin.");
assert.ok(!campusPlaces.some(p=>p.id==="plan-pwd"||p.name==="PWD"),"PWD must be completely absent from the active catalogue.");
assert.ok(!Object.hasOwn(provisionalPins,"plan-pwd"),"PWD must not retain a provisional map pin.");
assert.ok(!campusPlaces.some(p=>p.id==="plan-scan-unit"||p.id==="scan-unit"||p.name==="SCAN Unit"),"SCAN Unit must be completely absent from the active catalogue.");
assert.ok(!Object.hasOwn(provisionalPins,"scan-unit"),"SCAN Unit must not retain a provisional map pin.");
assert.ok(!campusPlaces.some(p=>p.id==="plan-metrology-block-offices"||p.name==="Metrology Block Offices"),"Metrology Block Offices must be completely absent from the active catalogue.");
assert.ok(!Object.hasOwn(provisionalPins,"plan-metrology-block-offices"),"Metrology Block Offices must not retain a provisional map pin.");
assert.ok(!researchPlaces.some(p=>p.id==="plan-metrology-block-offices"||p.name==="Metrology Block Offices"),"Metrology Block Offices must be absent from master-plan research data.");
assert.ok(!campusPlaces.some(p=>p.id==="institute-foundation-studies"||p.id==="plan-institute-foundation-studies"||p.name==="Institute of Foundation Studies"),"Institute of Foundation Studies must be completely absent from the active catalogue.");
assert.ok(!Object.hasOwn(provisionalPins,"institute-foundation-studies"),"Institute of Foundation Studies must not retain a provisional map pin.");
assert.ok(!researchPlaces.some(p=>p.id==="plan-institute-foundation-studies"||p.name==="Institute of Foundation Studies"),"Institute of Foundation Studies must be absent from master-plan research data.");
const foodCooperativeBlock=campusPlaces.find(p=>p.id==="food-cooperative-block");
assert.ok(foodCooperativeBlock,"Food Cooperative Block must remain in the campus catalogue.");
assert.deepEqual(foodCooperativeBlock.coordinates,[6.999196,5.390040],"Food Cooperative Block must use latitude 5.390040, longitude 6.999196 (stored longitude first).");
assert.equal(foodCooperativeBlock.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED","The supplied Food Cooperative Block coordinate must remain marked user-observed, not field-verified.");
assert.ok(searchCampusPlaces("Food Cooperative Block").some(p=>p.id==="food-cooperative-block"&&JSON.stringify(p.coordinates)==="[6.999196,5.39004]"),"Food Cooperative Block search must navigate to the user-supplied coordinate.");
const kingxLodge=campusPlaces.find(p=>p.id==="kingx-lodge");
assert.ok(kingxLodge&&kingxLodge.name==="KINGX LODGE","KINGX LODGE must exist as a distinct campus location.");
assert.deepEqual(kingxLodge.coordinates,[6.999501,5.379453],"KINGX LODGE must use latitude 5.379453, longitude 6.999501 (stored longitude first).");
assert.equal(kingxLodge.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED","KINGX LODGE's supplied coordinate must remain user-observed, not field-verified.");
assert.ok(searchCampusPlaces("KINGX LODGE").some(p=>p.id==="kingx-lodge"&&JSON.stringify(p.coordinates)==="[6.999501,5.379453]"),"KINGX LODGE must resolve to its supplied coordinate.");

assert.ok(!Object.hasOwn(provisionalPins,"food-cooperative-block"),"Food Cooperative Block must not retain its old provisional coordinate override.");
assert.ok(!campusPlaces.some(p=>p.id==="bukateria"||p.id==="plan-bukateria"||p.name==="Bukateria"||(p.aliases||[]).some(a=>String(a).toLowerCase().includes("bukateria"))),"Bukateria must be completely absent from the active catalogue and aliases.");
assert.ok(!Object.hasOwn(provisionalPins,"bukateria"),"Bukateria must not retain a provisional map pin.");
assert.ok(!researchPlaces.some(p=>p.id==="plan-bukateria"||p.name==="Bukateria"),"Bukateria must be absent from master-plan research data.");
assert.ok(!campusPlaces.some(p=>p.id==="soes-study-reference"||p.name==="SOES GPS Study Reference"||(p.aliases||[]).some(a=>["SOES GPS Point","SOES study location","School of Environmental Sciences reference"].includes(a))),"SOES GPS Study Reference and all of its aliases must be absent from the active catalogue.");
assert.equal(searchCampusPlaces("SOES GPS Study Reference").length,0,"SOES GPS Study Reference must be completely removed from campus search.");
assert.equal(searchCampusPlaces("SOES GPS Point").length,0,"The retired SOES GPS Point alias must not return fuzzy suggestions.");
assert.ok(!Object.hasOwn(provisionalPins,"soes-study-reference"),"SOES GPS Study Reference must not retain a provisional map pin.");
assert.ok(!researchPlaces.some(p=>p.id==="soes-study-reference"||p.name==="SOES GPS Study Reference"),"SOES GPS Study Reference must be absent from research-place data.");
assert.ok(!campusPlaces.some(p=>p.id==="fwt-hall"||p.name==="Forestry and Wildlife Technology Hall"||(p.aliases||[]).includes("FWT Hall")),"Forestry and Wildlife Technology Hall must be completely absent from the active catalogue.");
assert.ok(!Object.hasOwn(provisionalPins,"fwt-hall"),"Forestry and Wildlife Technology Hall must not retain a provisional map pin.");
assert.equal(searchCampusPlaces("Forestry and Wildlife Technology Hall").length,0,"The removed Forestry and Wildlife Technology Hall must not be searchable.");
assert.equal(searchCampusPlaces("FWT Hall").length,0,"The removed FWT Hall alias must not be searchable.");
assert.ok(searchCampusPlaces("FWT Auditorium").some(p=>p.id==="fwt-auditorium"),"The separate FWT Auditorium must remain searchable.");


assert.equal(campusSummary.schoolCount,11);
assert.equal(campusSummary.departmentCount,58);
assert.equal(campusSummary.collegeProgrammeCount,1);
assert.equal(campusSummary.totalUndergraduateProgrammes,62);
assert.equal(campusSummary.centreCount,2);
assert.equal(campusSummary.centreProgrammeCount,3);
assert.equal(campusSummary.verifiedCoordinateCount,0,"No locations have been independently GPS field-surveyed.");
assert.equal(campusSummary.userVerifiedCoordinateCount,12,"All 11 school/college destinations are user-verified; College of Medicine shares a visible point with Medicine and Surgery.");
for(const id of ["school-slit","school-saat","school-seset","school-sict","school-soes","school-seet","school-soht","school-sbms","school-sobs","school-sops","school-com"]){const p=campusPlaces.find(x=>x.id===id);assert.ok(p&&p.coordinateStatus==="USER_VERIFIED"&&Array.isArray(p.coordinates),id+" must be marked user-verified.");}
assert.equal(campusPlaces.find(x=>x.id==="dept-medicine-and-surgery").coordinateStatus,"USER_VERIFIED","The shared College of Medicine / Medicine and Surgery visible point must show the verified status.");
assert.ok(["community-umuchima","community-eziobodo","community-ihiagwa"].every(id=>campusPlaces.find(p=>p.id===id)?.coordinateStatus!=="USER_VERIFIED"),"Community area references must remain unverified.");
assert.equal(campusSummary.mappedCoordinateCount,307);
assert.equal(campusSummary.provisionalPinCount,98);
assert.equal(campusSummary.gisFieldSurveyCoordinateCount,6);
assert.equal(campusSummary.directoryPlusCodeCoordinateCount,11);
assert.equal(campusSummary.userObservedCoordinateCount,56);
assert.equal(campusPlaces.find(p=>p.id==="research-nddc-hostel").coordinateStatus,"THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED");
assert.deepEqual(campusPlaces.find(p=>p.id==="research-nddc-hostel").coordinates,[7.007828125,5.3867375]);
assert.equal(campusPlaces.find(p=>p.id==="research-olyfrank-lodge").coordinateStatus,"THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED");
assert.deepEqual(campusPlaces.find(p=>p.id==="research-olyfrank-lodge").coordinates,[7.001953125,5.3892875]);
assert.equal(campusSummary.unpinnedPlaceCount,1);
assert.equal(campusPlaces.length,308);
assert.equal(campusSummary.residentialFacilityCount,5);
assert.equal(campusSummary.masterPlanLegendEntryCount,80);
assert.equal(campusSummary.regionalCommunityCount,3);
assert.equal(researchPlaces.filter(p=>p.sourceReference==="FUTO_UPDATED_MASTER_PLAN_2024").length,80);
assert.ok(researchPlaces.some(p=>p.name==="Mavick Lodge"));
assert.ok(campusPlaces.some(p=>p.id==="research-pmf-750-capacity-hall"&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"&&Array.isArray(p.coordinates)));
assert.ok(researchPlaces.some(p=>p.name==="Stan Lodge"));
assert.ok(campusPlaces.some(p=>p.id==="gender-building"&&Array.isArray(p.coordinates)));
assert.ok(!campusPlaces.some(p=>p.id==="soes-surveying-department"),"The withdrawn SOES Block C / Surveying and Geoinformatics building pin must not remain in the catalogue.");
assert.ok(!campusPlaces.some(p=>p.id==="ecobank"||p.id==="plan-ecobank"),"Ecobank and its master-plan search entry must be absent from the active catalogue.");
assert.ok(campusPlaces.some(p=>p.id==="dept-surveying-and-geoinformatics"&&!Array.isArray(p.coordinates)),"The Surveying and Geoinformatics academic directory entry remains in the catalogue but has no mapped building destination.");
assert.ok(campusPlaces.some(p=>p.id==="futo-bus-service-unit"&&JSON.stringify(p.coordinates)===JSON.stringify([6.999216,5.385397])&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"));
assert.ok(!campusPlaces.some(p=>p.id==="futo-bus-park"||p.name==="FUTO Bus Park"),"FUTO Bus Park must be absent from the active campus catalogue.");
for(const retiredBusParkQuery of ["FUTO Bus Park","Bus Park","Campus Bus Park","FUTO BUS Park near entrance"])assert.equal(searchCampusPlaces(retiredBusParkQuery).length,0,`${retiredBusParkQuery} must remain excluded from campus search.`);
assert.ok(campusPlaces.some(p=>p.id==="nuclear-energy-building"&&JSON.stringify(p.coordinates)===JSON.stringify([6.993126,5.384055])&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"));
assert.equal(searchCampusPlaces("Ecobank").length,0);
assert.equal(searchCampusPlaces("SOES Block C").length,0);
const dgsSurveyReference=mapped.find(p=>p.id==="dgs-administration-gis-reference");
assert.ok(dgsSurveyReference,"DGS Administration GIS survey reference should be plotted separately from the GST OSM footprint.");
assert.deepEqual(dgsSurveyReference.coordinates,[6.99273618,5.38855293]);
assert.equal(dgsSurveyReference.coordinateStatus,"GIS_FIELD_SURVEY_NOT_FIELD_VERIFIED");
assert.deepEqual(dgsSurveyReference.entranceRoadReferenceCoordinates,[[6.99214339,5.38768874],[6.99203482,5.38767239]]);
const sictBuilding=campusPlaces.find(p=>p.id==="sict-building");
assert.ok(sictBuilding&&sictBuilding.name==="SICT Building","SICT Building must remain a distinct searchable academic-building record.");
assert.deepEqual(sictBuilding.coordinates,[6.988918,5.381526],"SICT Building must use latitude 5.381526, longitude 6.988918 (stored longitude first).");
assert.equal(sictBuilding.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED","The SICT Building coordinate is user-provided, not independently GPS-surveyed.");
const oldICT=campusPlaces.find(p=>p.id==="plan-old-ict-building");
assert.ok(oldICT&&oldICT.name==="OLD ICT BUILDING","Master-plan item 65 must display exactly as OLD ICT BUILDING.");
assert.deepEqual(oldICT.coordinates,[6.994892,5.387027]);
assert.equal(oldICT.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
const studentAffairs=campusPlaces.find(p=>p.id==="student-affairs-unit");
assert.deepEqual(studentAffairs.coordinates,[6.997594,5.378913]);
assert.equal(studentAffairs.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
const cngStation=campusPlaces.find(p=>p.id==="cng-station-futo");
assert.ok(cngStation&&cngStation.name==="CNG Station FUTO");
assert.deepEqual(cngStation.coordinates,[6.997188,5.379584]);
assert.equal(cngStation.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
assert.ok(searchCampusPlaces("Student Affairs Unit").some(p=>p.id==="student-affairs-unit"));
assert.ok(searchCampusPlaces("CNG Station FUTO").some(p=>p.id==="cng-station-futo"));

const futoICT=campusPlaces.find(p=>p.id==="futo-ict-building");
assert.deepEqual(futoICT.coordinates,[6.998056,5.383365]);
assert.equal(futoICT.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
assert.ok(!campusPlaces.some(p=>["new-ict-block","old-ict-building","plan-new-ict-block"].includes(p.id)),"New ICT Block and obsolete duplicate Old ICT record must be absent.");
assert.ok(!campusPlaces.some(p=>p.name==="ICTC Building"||(p.aliases||[]).some(a=>["ICTC","ICT Centre","ICT Center","FUTO ICTC Building","University Computer Centre","University Computer Center"].includes(a))),"ICTC must not remain as an active place or alias.");
assert.ok(!("new-ict-block" in provisionalPins)&&!("old-ict-building" in provisionalPins),"Obsolete ICT provisional pin IDs must be absent.");
assert.ok(!researchPlaces.some(p=>p.id==="plan-new-ict-block"),"New ICT Block must be absent from master-plan research data.");
assert.ok(campusPlaces.some(p=>p.id==="chemical-engineering-building"&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"&&JSON.stringify(p.coordinates)===JSON.stringify([7.000916,5.383459])));
assert.ok(campusPlaces.some(p=>p.id==="dept-petroleum-engineering"&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"&&JSON.stringify(p.coordinates)===JSON.stringify([7.001911,5.382955])));
assert.ok(campusPlaces.some(p=>p.id==="futo-staff-school"&&p.name==="FUTO Primary School"&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"&&JSON.stringify(p.coordinates)===JSON.stringify([7.005257,5.383544])));
assert.ok(campusPlaces.some(p=>p.id==="teaching-hostels"&&p.name==="Hostel A"&&p.mapPinAliasOf==="research-hostel-a"));
assert.ok(campusPlaces.some(p=>p.id==="ndic-hostel"&&p.name==="NDDC Hostel"&&p.mapPinAliasOf==="research-nddc-hostel"));
assert.equal(mapped.filter(p=>!p.mapPinAliasOf).length,295,"After adding SICT Building and KINGX LODGE and removing retired locations including Forestry and Wildlife Technology Hall, the map must show 295 unique markers.");
assert.ok(mapped.some(p=>p.id==="smat-complex"&&p.name==="SMAT Complex"&&JSON.stringify(p.coordinates)===JSON.stringify([6.986877,5.381998])),"SMAT Complex must use the newly supplied coordinate.");
assert.ok(searchCampusPlaces("SMAT Complex").some(p=>p.id==="smat-complex"&&Array.isArray(p.coordinates)),"SMAT Complex must remain searchable and coordinate-bearing.");
assert.ok(!mapped.some(p=>p.name==="Teaching Hostels"||p.name==="NDIC Hostel"),"Outdated hostel names must not appear as plotted map labels.");
assert.ok(campusPlaces.some(p=>p.id==="research-mavick-lodge"&&p.communityReferenceName==="Umuchima Community Area"));
assert.ok(Math.abs((FUTO_MAP_WINDOW.west-MAP_PAN_BOUNDS[0][0])-0.015)<1e-10);
assert.ok(Math.abs((MAP_PAN_BOUNDS[1][0]-FUTO_MAP_WINDOW.east)-0.015)<1e-10);
assert.ok(Math.abs((FUTO_MAP_WINDOW.south-MAP_PAN_BOUNDS[0][1])-0.01)<1e-10);
assert.ok(Math.abs((MAP_PAN_BOUNDS[1][1]-FUTO_MAP_WINDOW.north)-0.01)<1e-10);
const bufferPoint=[MAP_PAN_BOUNDS[0][0]+0.001,MAP_PAN_BOUNDS[0][1]+0.001];
assert.ok(isWithinMapPanBounds(bufferPoint));
assert.ok(!isWithinFutoMapArea(bufferPoint));
assert.ok(!isWithinMapPanBounds([7.10,5.40]));
assert.ok(mapped.filter(p=>p.coordinateStatus==="PROVISIONAL_AREA_REFERENCE_NOT_FIELD_VERIFIED").every(p=>p.provisionalPinNote&&p.coordinateSourceUrl));
assert.equal(mapped.filter(p=>p.coordinateStatus==="FIELD_VERIFIED").length,0);
console.log("Regional map verification passed: 315 plotted catalogue references, including 113 provisional references and 49 user-observed points; 0 are field-verified.");

assert.ok(!campusPlaces.some(p=>["sports-building","sports-extension","plan-sports-building","plan-sports-extension"].includes(p.id)),"Sports Building and Sports Extension must be completely absent from the active catalogue.");
assert.equal(searchCampusPlaces("Sports Building").length,0);
assert.equal(searchCampusPlaces("Sports Extension").length,0);
assert.ok(!("sports-building" in provisionalPins)&&!("sports-extension" in provisionalPins),"Sports provisional pins must remain absent.");
assert.ok(!researchPlaces.some(p=>["plan-sports-building","plan-sports-extension"].includes(p.id)),"Sports master-plan records must remain absent.");
