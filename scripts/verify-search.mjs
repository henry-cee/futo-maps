import assert from "node:assert/strict";
import {campusPlaces,searchCampusPlaces,resolveMapDestination} from "../src/data/places.js";
import {prioritizeSelectedPlace} from "../src/lib/placeSearchPriority.js";
assert.ok(searchCampusPlaces("biochmistry").some(p=>p.name==="Biochemistry"));
assert.ok(searchCampusPlaces("biochemsitry").some(p=>p.name==="Biochemistry"));
assert.ok(searchCampusPlaces("biology").some(p=>p.name==="Biology"));
assert.ok(searchCampusPlaces("biological science").some(p=>p.name==="Biology"));
assert.ok(searchCampusPlaces("estate management and evaluation").some(p=>p.name==="Estate Management and Valuation"));
assert.ok(searchCampusPlaces("Hostel A").some(p=>p.id==="research-hostel-a"&&p.name==="Hostel A"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("FUTO Hostel A").some(p=>p.id==="research-hostel-a"&&p.name==="Hostel A"));
assert.ok(searchCampusPlaces("NDDC Hostel").some(p=>p.id==="research-nddc-hostel"&&p.name==="NDDC Hostel"&&Array.isArray(p.coordinates)));
assert.ok(!searchCampusPlaces("Teaching Hostels").some(p=>p.name==="Teaching Hostels"));
assert.ok(searchCampusPlaces("medicine and surgery","Programme").some(p=>p.name==="Medicine and Surgery"));
assert.ok(searchCampusPlaces("MBBS","Programme").some(p=>p.name==="Medicine and Surgery"));
assert.ok(searchCampusPlaces("College of Medicine","College").some(p=>p.id==="school-com"));
assert.ok(searchCampusPlaces("CE-sPESS","Centre").some(p=>p.kind==="Centre"));
assert.ok(searchCampusPlaces("Gender Building").some(p=>p.id==="gender-building"));
assert.equal(searchCampusPlaces("Ecobank").length,0,"Ecobank must be removed from the active search catalogue.");
assert.equal(searchCampusPlaces("Eco Bank").length,0,"The former Eco Bank alias must also be absent from search.");
assert.equal(searchCampusPlaces("SOES Block C").length,0,"The withdrawn SOES Block C location must not appear in search.");
assert.ok(!searchCampusPlaces("SVG Department").some(p=>p.id==="soes-surveying-department"),"The withdrawn SOES Block C / SVG building record must not appear in search.");
assert.ok(!searchCampusPlaces("Administration & Lecture Hall SVG Dept").some(p=>p.id==="soes-surveying-department"),"The withdrawn GIS-derived SOES Block C building alias must not appear in search.");
assert.ok(searchCampusPlaces("Surveying and Geoinformatics").some(p=>p.id==="dept-surveying-and-geoinformatics"&&!Array.isArray(p.coordinates)),"The academic programme may remain searchable as an unpinned directory entry, not as the removed building pin.");
assert.ok(searchCampusPlaces("Hospital A").some(p=>p.name==="Hospital A"));
assert.ok(searchCampusPlaces("Short Lecture Theatre").length>=2);
assert.ok(searchCampusPlaces("ICT Building").some(p=>p.id==="futo-ict-building"&&JSON.stringify(p.coordinates)===JSON.stringify([6.998056,5.383365])),"Generic ICT Building search must resolve to FUTO ICT Building.");
assert.ok(searchCampusPlaces("Human Physiology").some(p=>p.id==="physiology-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Physiology Departmental Building").some(p=>p.id==="physiology-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("FUTO ICT Building").some(p=>p.id==="futo-ict-building"&&JSON.stringify(p.coordinates)===JSON.stringify([6.998056,5.383365])));
assert.ok(searchCampusPlaces("Old ICT Building").some(p=>p.id==="plan-old-ict-building"&&p.name==="OLD ICT BUILDING"&&JSON.stringify(p.coordinates)===JSON.stringify([6.994892,5.387027])),"Old ICT Building alias must locate the renamed OLD ICT BUILDING map pin.");
assert.ok(searchCampusPlaces("ICT").some(p=>p.id==="plan-old-ict-building"&&p.name==="OLD ICT BUILDING"&&JSON.stringify(p.coordinates)===JSON.stringify([6.994892,5.387027])),"ICT must remain a search alias for the renamed OLD ICT BUILDING destination.");
assert.ok(searchCampusPlaces("OLD ICT BUILDING").some(p=>p.id==="plan-old-ict-building"&&p.name==="OLD ICT BUILDING"&&JSON.stringify(p.coordinates)===JSON.stringify([6.994892,5.387027])),"The exact OLD ICT BUILDING label must be searchable.");
assert.ok(searchCampusPlaces("Student Affairs Unit").some(p=>p.id==="student-affairs-unit"&&JSON.stringify(p.coordinates)===JSON.stringify([6.997594,5.378913])),"Student Affairs Unit must search to its supplied coordinate.");
assert.ok(searchCampusPlaces("Student Affairs").some(p=>p.id==="student-affairs-unit"&&JSON.stringify(p.coordinates)===JSON.stringify([6.997594,5.378913])),"Student Affairs alias must resolve to the corrected unit position.");
assert.ok(searchCampusPlaces("CNG Station FUTO").some(p=>p.id==="cng-station-futo"&&JSON.stringify(p.coordinates)===JSON.stringify([6.997188,5.379584])),"CNG Station FUTO must be searchable at its supplied coordinate.");
assert.ok(searchCampusPlaces("CNG Station").some(p=>p.id==="cng-station-futo"&&JSON.stringify(p.coordinates)===JSON.stringify([6.997188,5.379584])),"CNG Station alias must resolve to the FUTO location.");
assert.ok(searchCampusPlaces("FUTO CNG Station").some(p=>p.id==="cng-station-futo"),"FUTO CNG alias must resolve to the new station.");
for(const retiredICTQuery of ["New ICT Block","ICT Block","ICTC","ICTC Building","ICT Centre","ICT Center","FUTO ICTC Building","University Computer Centre","University Computer Center"]){assert.equal(searchCampusPlaces(retiredICTQuery).length,0,`${retiredICTQuery} must not return an active destination.`);}
assert.ok(searchCampusPlaces("Chemical Engineering Building").some(p=>p.id==="chemical-engineering-building"));
assert.ok(searchCampusPlaces("Sustainable Environmental Studies","Programme").some(p=>p.school==="CE-sPESS"));
assert.ok(searchCampusPlaces("Umuchima").some(p=>p.id==="community-umuchima"));
assert.ok(searchCampusPlaces("Eziobodo").some(p=>p.id==="community-eziobodo"));
assert.ok(searchCampusPlaces("Ihiagwa").some(p=>p.id==="community-ihiagwa"));
assert.ok(searchCampusPlaces("Umuchima student lodges").some(p=>p.name==="Mac Joe Hostels"||p.name==="Amic Lodge"||p.id==="community-umuchima"));
assert.ok(searchCampusPlaces("Mavick Lodge","Hostel").some(p=>p.name==="Mavick Lodge"));
assert.ok(searchCampusPlaces("Stan Lodge").some(p=>p.name==="Stan Lodge"));
assert.ok(searchCampusPlaces("Eagles Lodge").some(p=>p.name==="Eagles Lodge"));
assert.ok(searchCampusPlaces("Eziobodo hostel").some(p=>p.community==="Eziobodo"));
assert.ok(searchCampusPlaces("student lodges in Umuchima").some(p=>p.community==="Umuchima"));
assert.ok(searchCampusPlaces("hostel Umuchima").some(p=>p.community==="Umuchima"));
assert.ok(searchCampusPlaces("futo main gate","Hostel").some(p=>p.id==="futo-main-gate"));
assert.ok(searchCampusPlaces("umuchi").some(p=>p.id==="community-umuchima"));
assert.ok(searchCampusPlaces("computer sci").some(p=>p.name.includes("Computer Science")));
assert.equal(searchCampusPlaces("zzzxqv123").length,0);
assert.equal(searchCampusPlaces(" ","All").length,0);
assert.ok(searchCampusPlaces("senate building").some(p=>p.name==="Senate Building"));
assert.ok(campusPlaces.some(p=>p.id==="chancellors-conference-centre"&&Array.isArray(p.coordinates)&&p.coordinateStatus==="PROVISIONAL_AREA_REFERENCE_NOT_FIELD_VERIFIED"));
assert.ok(campusPlaces.some(p=>p.id==="hall-of-excellence"&&Array.isArray(p.coordinates)));
assert.equal(new Set(campusPlaces.map(p=>p.id)).size,campusPlaces.length);

assert.ok(searchCampusPlaces("FUTO Computer Science").some(p=>p.name.includes("Computer Science")));
assert.ok(searchCampusPlaces("computer sci").some(p=>p.name.includes("Computer Science")));
assert.ok(searchCampusPlaces("FUTO biochmistry").some(p=>p.name==="Biochemistry"));
assert.ok(searchCampusPlaces("hostel in Umuchima").some(p=>p.community==="Umuchima"||p.id==="community-umuchima"));
assert.ok(searchCampusPlaces("near Eziobodo student lodge").some(p=>p.community==="Eziobodo"||p.id==="community-eziobodo"));
assert.ok(searchCampusPlaces("Ihiagwa village").some(p=>p.id==="community-ihiagwa"));

assert.ok(searchCampusPlaces("Old SEET Head").some(p=>p.id==="old-seet-head"));
assert.ok(searchCampusPlaces("Old SEET Roundabout").some(p=>p.id==="landmark-seet-head-roundabout"));
assert.ok(searchCampusPlaces("SEET Head Round About").some(p=>p.id==="landmark-seet-head-roundabout"));
assert.ok(searchCampusPlaces("Macho Man Roundabout").some(p=>p.id==="macho-man-roundabout"));
assert.ok(searchCampusPlaces("Macho Man roundabout after the bridge").some(p=>p.id==="macho-man-roundabout"));
assert.ok(searchCampusPlaces("Convocation Ground").some(p=>p.id==="convocation-ground"));
assert.ok(searchCampusPlaces("Lecture Hall 2").some(p=>p.id==="research-lecture-hall-2"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("9XHW+MQ6").some(p=>p.id==="research-lecture-hall-2"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Market Square behind Catholic Church").some(p=>p.id==="market-square-catholic-church"));
assert.ok(searchCampusPlaces("commercial building behind old registry").some(p=>p.id==="commercial-building-behind-old-registry"));
assert.equal(searchCampusPlaces("SOES GPS study reference").length,0,"The retired SOES GPS Study Reference must not appear in search.");
assert.ok(searchCampusPlaces("FUTO Mini Market").some(p=>p.id==="futo-mini-market"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Optometry Department").some(p=>p.id==="dept-optometry"&&JSON.stringify(p.coordinates)==JSON.stringify([6.99,5.38655])));
assert.ok(searchCampusPlaces("Department of Optometry").some(p=>p.id==="dept-optometry"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("500 Capacity Hall").some(p=>p.id==="lecture-theatre-500"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Hall of Mercy").some(p=>p.id==="hall-of-mercy"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Hall of Excellence 1000").some(p=>p.id==="hall-of-excellence"&&p.name==="1000 capacity lecture hall (hall of excellence)"&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Hall of Excellence").some(p=>p.id==="hall-of-excellence"&&p.name==="1000 capacity lecture hall (hall of excellence)"));
assert.ok(searchCampusPlaces("1000 capacity lecture hall").some(p=>p.id==="hall-of-excellence"&&p.name==="1000 capacity lecture hall (hall of excellence)"));
assert.ok(searchCampusPlaces("CARE FUTO").some(p=>p.id==="care-futo"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Micro Finance Bank").some(p=>p.id==="microfinance-bank"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Petroleum Engineering").some(p=>p.id==="dept-petroleum-engineering"&&Array.isArray(p.coordinates)));
for(const retiredBusParkQuery of ["FUTO Bus Park","Bus Park","Campus Bus Park","FUTO BUS Park near entrance"])assert.equal(searchCampusPlaces(retiredBusParkQuery).length,0,`${retiredBusParkQuery} must not return a place.`);
assert.ok(!campusPlaces.some(p=>p.id==="futo-bus-park"||p.name==="FUTO Bus Park"));
assert.ok(searchCampusPlaces("FUTO Secondary School").some(p=>p.id==="futo-secondary-school"&&Array.isArray(p.coordinates)));
const estateAndWorksResults=searchCampusPlaces("Estate and Works");
assert.ok(estateAndWorksResults.some(p=>p.id==="estate-and-works"&&p.name==="Estate and Works"&&JSON.stringify(p.coordinates)===JSON.stringify([6.998181,5.379375])&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"),"Estate and Works must resolve to latitude 5.379375, longitude 6.998181 (stored longitude first).");
assert.ok(searchCampusPlaces("Estate & Works").some(p=>p.id==="estate-and-works"),"The ampersand alias must also find the same Estate and Works record.");
const futoSchoolResult=searchCampusPlaces("FISO").find(p=>p.id==="futo-secondary-school");
assert.ok(futoSchoolResult,"FISO must still resolve to FUTO Secondary School.");
assert.deepEqual(futoSchoolResult.coordinates,[7.00367,5.38548],"FISO must retain the school coordinate at latitude 5.385480, longitude 7.003670.");
assert.notDeepEqual(estateAndWorksResults[0].coordinates,futoSchoolResult.coordinates,"Estate and Works and FUTO Secondary School must remain separate map locations.");
assert.equal(estateAndWorksResults.filter(p=>p.id==="estate-and-works").length,1,"Estate and Works must not produce duplicate search records.");
assert.ok(searchCampusPlaces("All Saints Chapel").some(p=>p.id==="all-saints-chapel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Computer Science FUTO").some(p=>p.id==="dept-computer-science"&&JSON.stringify(p.coordinates)===JSON.stringify([6.989222,5.380919])));
assert.ok(searchCampusPlaces("Information Technology").some(p=>p.id==="dept-information-technology"&&JSON.stringify(p.coordinates)===JSON.stringify([6.988679,5.381084])));
assert.ok(searchCampusPlaces("Access Bank").some(p=>p.id==="access-bank"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Computer Centre").some(p=>p.id==="futo-ict-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Maritime Building").some(p=>p.id==="maritime-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Physics Department").some(p=>p.id==="dept-physics"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SOSC Building").some(p=>p.id==="sosc-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Centre for Continuing Education").some(p=>p.id==="centre-continuing-education"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Registry FUTO").some(p=>p.id==="registry"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School Registry").some(p=>p.id==="school-registry"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Statistics Department").some(p=>p.id==="dept-statistics"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Biology Department").some(p=>p.id==="dept-biology"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Geology Department").some(p=>p.id==="dept-geology"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("FWT Theatre").some(p=>p.id==="fwt-auditorium"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SMAT Auditorium II").some(p=>p.id==="smat-auditorium"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Public Procurement Research Centre").some(p=>p.id==="pprc"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Environmental Management").some(p=>p.id==="dept-environmental-management"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Academic Planning and Development Unit").some(p=>p.id==="academic-planning-development-unit"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("APDU").some(p=>p.id==="academic-planning-development-unit"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Directorate of General Studies").some(p=>p.id==="gst-building"&&p.name==="Directorate of General Studies (DGS)"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Directorate of General Studies (DGS)").some(p=>p.id==="gst-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("DGS").some(p=>p.id==="gst-building"&&JSON.stringify(p.coordinates)===JSON.stringify([6.992084,5.3855])));
assert.ok(searchCampusPlaces("DGS Administration").some(p=>p.id==="dgs-administration-gis-reference"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Directorate of General Studies Administration").some(p=>p.id==="dgs-administration-gis-reference"&&Array.isArray(p.coordinates)));
assert.ok(!searchCampusPlaces("SOES Block C").some(p=>p.id==="soes-block-c"));
assert.ok(searchCampusPlaces("GST Building").some(p=>p.id==="gst-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("General Studies Building").some(p=>p.id==="gst-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("NASU Building").some(p=>p.id==="nasu-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Elvis Buka NASU Building").some(p=>p.id==="nasu-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Health Technology Lecture Hall").some(p=>p.id==="soht-lecture-hall"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Logistics and Innovation Technology").some(p=>p.id==="school-slit"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Management Technology").some(p=>p.id==="school-slit"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SMAT").some(p=>p.id==="school-slit"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SMAT Complex").some(p=>p.id==="smat-complex"&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"&&JSON.stringify(p.coordinates)===JSON.stringify([6.986877,5.381998])));
assert.ok(searchCampusPlaces("CSCC").some(p=>p.id==="career-services-counseling-center"&&JSON.stringify(p.coordinates)===JSON.stringify([6.99055,5.383721])));
assert.ok(searchCampusPlaces("Career Services and Counseling Center").some(p=>p.id==="career-services-counseling-center"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Architecture Laboratorium").some(p=>p.id==="architecture-laboratory"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("New FUTO CE-sPESS Auditorium Complex").some(p=>p.id==="new-futo-cespess-auditorium-complex"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Hostel B").some(p=>p.id==="hostel-b"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Mac Joe Lodge").some(p=>p.id==="mac-joe-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Mac Joe Hostels").some(p=>p.id==="research-mac-joe-hostels"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Dean's Building").some(p=>p.id==="short-deans-building"&&JSON.stringify(p.coordinates)==JSON.stringify([6.991,5.38755])));
assert.ok(searchCampusPlaces("Prosthetics and Orthotics").some(p=>p.id==="dept-prosthetics-and-orthotics"&&JSON.stringify(p.coordinates)==JSON.stringify([6.99112,5.3872])));
assert.ok(searchCampusPlaces("Public Health Technology").some(p=>p.id==="dept-public-health-technology"&&JSON.stringify(p.coordinates)==JSON.stringify([6.991147,5.386389])));
assert.ok(searchCampusPlaces("Old GST Building").some(p=>p.id==="gst-old-building"&&JSON.stringify(p.coordinates)==JSON.stringify([6.992123,5.385508])));
assert.ok(searchCampusPlaces("Admin Block Architecture").some(p=>p.id==="architecture-administration-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("TETFUND 1000-Capacity Lecture Hall").some(p=>p.id==="hall-of-excellence"&&p.name==="1000 capacity lecture hall (hall of excellence)"&&JSON.stringify(p.coordinates)==JSON.stringify([6.9913215,5.38848135])));
assert.ok(searchCampusPlaces("1000 Capacity Lecture Hall").some(p=>p.id==="hall-of-excellence"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Computer Science Laboratory").some(p=>p.id==="computer-science-laboratory"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("FUTO Bus Service Unit").some(p=>p.id==="futo-bus-service-unit"&&JSON.stringify(p.coordinates)===JSON.stringify([6.999216,5.385397])));
assert.ok(searchCampusPlaces("University Bus Service Unit").some(p=>p.id==="futo-bus-service-unit"&&JSON.stringify(p.coordinates)===JSON.stringify([6.999216,5.385397])));
assert.ok(searchCampusPlaces("KINGX LODGE").some(p=>p.id==="kingx-lodge"&&JSON.stringify(p.coordinates)===JSON.stringify([6.999501,5.379453])),"KINGX LODGE must be searchable at its supplied coordinate.");

assert.ok(searchCampusPlaces("Nuclear Energy Building").some(p=>p.id==="nuclear-energy-building"&&JSON.stringify(p.coordinates)===JSON.stringify([6.993126,5.384055])));
assert.equal(searchCampusPlaces("Pharmacy Building").length,0,"Pharmacy Building must not appear in the search library.");
const exactSesetResults=searchCampusPlaces("SESET");
assert.equal(exactSesetResults.length,6,"Exact SESET search must return the school plus its five departments.");
assert.ok(exactSesetResults.every(p=>p.id==="school-seset"||p.school==="SESET"),"SESET search must not return SEET records or unrelated places.");
const sesetSearchCases=[
 ["Computer Engineering","dept-computer-engineering"],
 ["Electrical Power Systems Engineering","dept-electrical-power-systems-engineering"],
 ["Electronics Engineering","dept-electronics-engineering"],
 ["Mechatronics Engineering","dept-mechatronics-engineering"],
 ["Telecommunications Engineering","dept-telecommunications-engineering"]
];
for(const [name,id] of sesetSearchCases){
 const result=searchCampusPlaces(name).find(p=>p.id===id);
 assert.ok(result,name+" must resolve to its own SESET department record.");
 assert.deepEqual(result.coordinates,[6.992453125,5.3882625],name+" search must navigate to the new SESET location, never the old SEET-side coordinate.");
 assert.equal(result.mapPinAliasOf,"school-seset",name+" must remain searchable without creating a duplicate map point.");
 const mapDestination=resolveMapDestination(result);
 assert.deepEqual(mapDestination.coordinates,[6.992453125,5.3882625],name+" must navigate to the corrected shared SESET school-area point.");
 const departmentPrefixed=searchCampusPlaces("Department of "+name)[0];
 assert.equal(departmentPrefixed?.id,id,"Department-prefixed search must place the matching SESET department first, not an older nearby map listing.");
 assert.deepEqual(resolveMapDestination(departmentPrefixed)?.mapDestinationCoordinates,[6.992453125,5.3882625],name+" prefixed search must also navigate to the corrected SESET area.");
}

assert.ok(searchCampusPlaces("Picnic Ground").some(p=>p.id==="picnic-ground"&&JSON.stringify(p.coordinates)==JSON.stringify([6.989165,5.388277])));
assert.ok(searchCampusPlaces("SOES Lecture Hall").some(p=>p.id==="soes-lecture-theatre"&&JSON.stringify(p.coordinates)==JSON.stringify([6.990719,5.38405])));
assert.ok(searchCampusPlaces("SLIT Auditorium").some(p=>p.id==="smat-auditorium"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Agriculture and Agricultural Technology").some(p=>p.id==="school-saat"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Electrical Systems and Engineering Technology").some(p=>p.id==="school-seset"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Information and Communication Technology").some(p=>p.id==="school-sict"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Computing and Information Technology").some(p=>p.id==="school-sict"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Environmental Sciences Staff Offices").some(p=>p.id==="school-soes"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Human Physiology").some(p=>p.id==="dept-human-physiology"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("School of Environmental Technology").some(p=>p.id==="soes-faculty-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SOPS Theatre").some(p=>p.id==="sops-theatre"&&Array.isArray(p.coordinates)));
const sobsHallSearch=searchCampusPlaces("SOBS Hall").find(p=>p.id==="sobs-hall");
assert.ok(sobsHallSearch,"SOBS Hall must resolve to its dedicated searchable record.");
assert.deepEqual(sobsHallSearch.coordinates,[6.992609,5.384037],"SOBS Hall must navigate to latitude 5.384037, longitude 6.992609.");
assert.ok(searchCampusPlaces("School of Biological Sciences Hall").some(p=>p.id==="sobs-hall"&&JSON.stringify(p.coordinates)===JSON.stringify([6.992609,5.384037])));
assert.ok(searchCampusPlaces("Old SEET Head Building").some(p=>p.id==="old-seet-head"&&Array.isArray(p.coordinates)),"Old SEET Head must remain separately searchable.");



assert.ok(searchCampusPlaces("St Thomas Aquinas Catholic Chaplaincy").some(p=>p.id==="catholic-church"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Anglican Chapel of Light").some(p=>p.id==="anglican-church-outpost"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Hostel C Dorm").some(p=>p.id==="hostel-c-dorm"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SAAT New Lecture Hall").some(p=>p.id==="saat-new-lecture-hall"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("STACC Chapel of Adoration").some(p=>p.id==="stacc-chapel-of-adoration"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("STACC Hall of Glory").some(p=>p.id==="stacc-hall-of-glory"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("STACC Multipurpose Centre").some(p=>p.id==="stacc-multipurpose-centre"&&Array.isArray(p.coordinates)));


assert.ok(searchCampusPlaces("Urban and Regional Planning").some(p=>p.id==="dept-urban-and-regional-planning"&&Array.isArray(p.coordinates)));
assert.equal(searchCampusPlaces("FUTO Connect").length,0,"FUTO Connect must be fully removed from campus search.");
assert.ok(!campusPlaces.some(p=>p.id==="futo-connect"||p.id==="plan-futo-connect"||p.name==="FUTO Connect"),"FUTO Connect must not remain as a hidden catalogue record.");
assert.ok(searchCampusPlaces("Urban & Regional Planning").some(p=>p.id==="dept-urban-and-regional-planning"&&JSON.stringify(p.coordinates)==="[6.993195,5.385165]"),"Urban & Regional Planning must resolve to the corrected map pin.");
assert.ok(searchCampusPlaces("Department of Urban and Regional Planning").some(p=>p.id==="dept-urban-and-regional-planning"&&Array.isArray(p.coordinates)),"The full department name must resolve to the same location.");
assert.ok(searchCampusPlaces("URP").some(p=>p.id==="dept-urban-and-regional-planning"&&Array.isArray(p.coordinates)),"The URP abbreviation must resolve to the same location.");

assert.ok(!searchCampusPlaces("Forensic Science Lecture Hall").some(p=>p.id==="forensic-science-lecture-hall"),"The obsolete Forensic Science Lecture Hall must not be searchable.");
assert.ok(searchCampusPlaces("Department of Forensic Science").some(p=>p.id==="dept-forensic-science"&&JSON.stringify(p.coordinates)===JSON.stringify([6.991719,5.385979])));
assert.ok(searchCampusPlaces("Public Health Lecture Hall").some(p=>p.id==="dept-public-health-lecture-hall"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Dental Technology Department").some(p=>p.id==="dental-technology-department"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SOHT Lecture Hall").some(p=>p.id==="school-health-technology-lecture-hall"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Architecture Administration").some(p=>p.id==="architecture-administration-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Architecture Studio").some(p=>p.id==="architecture-studio-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SOES Staff Office").some(p=>p.id==="soes-staff-office"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Optometry Department Hall").some(p=>p.id==="optometry-dept-hall-administration"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Hostel A").some(p=>p.id==="research-hostel-a"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("St. Judes Hostel").some(p=>p.id==="research-st-judes-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Koko Mansion Hostel").some(p=>p.id==="research-koko-mansion-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Mercy and Grace Lodge").some(p=>p.id==="research-mercy-and-grace-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Ikechi Ehirim Lodge").some(p=>p.id==="research-ikechi-ehirim-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Deprist Hostel").some(p=>p.id==="research-deprist-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Tamara Villa Hostel").some(p=>p.id==="tamara-villa-hostel"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("His Grace Lodge").some(p=>p.id==="his-grace-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Philo Extension Lodge").some(p=>p.id==="philo-extension-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Chinedum Lodge").some(p=>p.id==="chinedum-lodge"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Baptist Church").some(p=>p.id==="baptist-church"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("First Baptist Church Ihiagwa").some(p=>p.id==="baptist-church"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Guild Building").some(p=>p.id==="guild-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Student Union Building").some(p=>p.id==="guild-building"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("SUG Resources Center").some(p=>p.id==="sug-resources-center"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("FUTO Press").some(p=>p.id==="futo-press"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("University Press").some(p=>p.id==="futo-press"&&Array.isArray(p.coordinates)));
assert.ok(searchCampusPlaces("Forestry and Wildlife Technology").some(p=>p.id==="dept-forestry-and-wildlife-technology"&&JSON.stringify(p.coordinates)==="[6.992953,5.381788]"),"Forestry and Wildlife Technology must navigate to its newly supplied coordinate.");
assert.ok(searchCampusPlaces("Forestry & Wildlife Technology").some(p=>p.id==="dept-forestry-and-wildlife-technology"),"The department's ampersand alias must remain searchable.");
assert.ok(searchCampusPlaces("FWT Auditorium").some(p=>p.id==="fwt-auditorium"),"FWT Auditorium must remain separate from the removed Hall.");
assert.ok(searchCampusPlaces("PMF").some(p=>p.id==="research-pmf-750-capacity-hall"&&Array.isArray(p.coordinates)&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"));
assert.ok(searchCampusPlaces("750 Capacity Hall").some(p=>p.id==="research-pmf-750-capacity-hall"&&Array.isArray(p.coordinates)&&p.coordinateStatus==="USER_OBSERVED_NOT_FIELD_VERIFIED"));

const requiredFullNames=[
 ["gst-old-building","Old General Studies Building (Old GST Building)"],
 ["slt-head-building","Science Laboratory Technology Head Building (SLT Head Building)"],
 ["seet-complex","School of Engineering and Engineering Technology Complex (SEET Complex)"],
 ["sos-building","School of Sciences Building (SOS Building)"],
 ["ndic-hostel","Niger Delta Development Commission Hostel (NDDC Hostel)"],
 ["nasu-building","Non-Academic Staff Union (NASU) Building"],
 ["smat-complex","School of Management Technology (SMAT) Complex"],
 ["care-futo","Centre for Agricultural Research and Extension (CARE FUTO)"],
 ["sict-building","School of Information and Communication Technology (SICT) Building"],
 ["saat-building","School of Agriculture and Agricultural Technology (SAAT) Building"],
 ["soes-faculty-building","School of Environmental Sciences (SOES) Faculty Building"],
 ["soes-faculty","School of Environmental Sciences (SOES) Faculty"],
 ["soes-extension","School of Environmental Sciences (SOES) Extension"],
 ["sops-theatre","School of Physical Sciences (SOPS) Theatre"],
 ["old-seet-head","Old School of Engineering and Engineering Technology (SEET) Head Building"],
 ["futo-ict-building","Federal University of Technology, Owerri Information and Communication Technology Building (FUTO ICT Building)"],
 ["cng-station-futo","Compressed Natural Gas (CNG) Station — Federal University of Technology, Owerri (FUTO)"],
 ["futowa-event-hall","Federal University of Technology, Owerri Women Association (FUTOWA) Event Hall"],
 ["sosc-building","School of Sciences Complex (SOSC) Building"],
 ["smat-auditorium","School of Management Technology (SMAT) Auditorium"],
 ["cyb-auditorium","Cybersecurity (CYB) Auditorium"],
 ["fwt-auditorium","Forestry and Wildlife Technology (FWT) Auditorium"],
 ["ace-fuels-multipurpose-hall","Africa Centre of Excellence in Future Energies and Electrochemical Systems (ACE-FUELS) Multipurpose Hall"],
 ["futo-secondary-school","Federal University of Technology, Owerri Secondary School"],
 ["plan-old-ict-building","Old Information and Communication Technology Building (OLD ICT BUILDING)"]
];
for(const [id,fullName] of requiredFullNames){
 const place=campusPlaces.find(item=>item.id===id);
 assert.ok(place, `Full-name record ${id} must exist in the catalogue`);
 assert.equal(place.fullName,fullName,`Full name for ${id} must match the verified expansion`);
 assert.ok(place.aliases.includes(fullName),`Full name for ${id} must be searchable as an alias`);
 assert.ok(searchCampusPlaces(fullName).some(item=>item.id===id),`Searching the full name for ${id} must resolve to the same location`);
}
assert.ok(campusPlaces.find(item=>item.id==="plan-old-ict-building")?.name==="OLD ICT BUILDING","The exact previously requested OLD ICT BUILDING map label must remain unchanged.");
assert.ok(searchCampusPlaces("Old Information and Communication Technology Building").some(item=>item.id==="plan-old-ict-building"),"The expanded Old ICT Building name must be searchable.");
assert.ok(searchCampusPlaces("Compressed Natural Gas Station").some(item=>item.id==="cng-station-futo"),"The expanded CNG station name must be searchable.");
assert.ok(searchCampusPlaces("Niger Delta Development Commission Hostel").some(item=>item.id==="research-nddc-hostel"||item.id==="ndic-hostel"),"The expanded NDDC name must be searchable.");
assert.ok(searchCampusPlaces("Federal University of Technology, Owerri Secondary School").some(item=>item.id==="futo-secondary-school"),"The expanded FUTO Secondary School name must be searchable.");
const fisoResults=searchCampusPlaces("FISO");
assert.equal(fisoResults.length,1,"FISO must resolve to one canonical school, not a separate overlapping master-plan pin.");
assert.equal(fisoResults[0].id,"futo-secondary-school","FISO must select the canonical FUTO Secondary School record.");
assert.equal(fisoResults[0].name,"FUTO Secondary School");
assert.deepEqual(fisoResults[0].coordinates,[7.00367,5.38548],"FISO must navigate to latitude 5.385480, longitude 7.003670 (stored longitude first).");
assert.equal(fisoResults[0].coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED");
assert.ok(fisoResults[0].aliases.includes("FISO"),"FISO must remain a searchable alias of FUTO Secondary School.");
assert.equal(campusPlaces.filter(item=>item.id==="futo-secondary-school").length,1,"The school must have one catalogue record.");
assert.equal(campusPlaces.some(item=>item.id==="plan-fiso"),false,"The separate FISO master-plan pin must no longer appear as a second place.");
assert.ok(!fisoResults[0].aliases.includes("FUTO International Secondary School"),"The unconfirmed International-name alias must not be retained in the school record.");
assert.equal(searchCampusPlaces("PWD").length,0,"PWD must be completely removed from campus search.");
assert.ok(!campusPlaces.some(item=>item.id==="plan-pwd"||item.name==="PWD"),"PWD must not remain as a hidden catalogue record.");
assert.equal(searchCampusPlaces("SCAN Unit").length,0,"SCAN Unit must be completely removed from campus search, including fuzzy suggestions.");
assert.ok(!campusPlaces.some(item=>item.id==="plan-scan-unit"||item.id==="scan-unit"||item.name==="SCAN Unit"),"SCAN Unit must not remain as a hidden catalogue record.");
assert.equal(searchCampusPlaces("Metrology Block Offices").length,0,"Metrology Block Offices must be completely removed from campus search.");
assert.ok(!campusPlaces.some(item=>item.id==="plan-metrology-block-offices"||item.name==="Metrology Block Offices"),"Metrology Block Offices must not remain as a hidden catalogue record.");
assert.equal(searchCampusPlaces("Institute of Foundation Studies").length,0,"Institute of Foundation Studies must be completely removed from campus search.");
assert.equal(searchCampusPlaces("Foundation Studies").length,0,"The retired Foundation Studies name must not return fuzzy suggestions.");
assert.equal(searchCampusPlaces("IFS").length,0,"The retired IFS abbreviation must not return fuzzy suggestions.");
assert.equal(searchCampusPlaces("Bukateria").length,0,"Bukateria must be completely removed from campus search.");
assert.equal(searchCampusPlaces("Cafeteria").length,0,"The retired Cafeteria alias must not return fuzzy suggestions.");
assert.equal(searchCampusPlaces("Elvis Bukateria").length,0,"The retired Elvis Bukateria name must not return fuzzy suggestions.");
assert.equal(searchCampusPlaces("SOES GPS").length,0,"The retired SOES GPS reference and short alias must not return fuzzy suggestions.");
assert.equal(searchCampusPlaces("SOES study location").length,0,"The retired SOES study-location alias must not return fuzzy suggestions.");
assert.equal(searchCampusPlaces("Forestry and Wildlife Technology Hall").length,0,"Forestry and Wildlife Technology Hall must be completely removed from campus search.");
assert.equal(searchCampusPlaces("FWT Hall").length,0,"FWT Hall must not return a retired alias or fuzzy suggestion.");
assert.equal(searchCampusPlaces("FUTO Forestry and Wildlife Technology Hall").length,0,"The removed Hall must remain blocked inside longer queries.");
assert.ok(!campusPlaces.some(item=>item.id==="fwt-hall"||item.name==="Forestry and Wildlife Technology Hall"||(item.aliases||[]).includes("FWT Hall")),"The deleted Hall must not remain as a hidden catalogue record or alias.");
assert.ok(!campusPlaces.some(item=>item.id==="bukateria"||item.id==="plan-bukateria"||item.name==="Bukateria"||(item.aliases||[]).some(alias=>String(alias).toLowerCase().includes("bukateria"))),"Bukateria must not remain as an active catalogue record or alias.");
assert.ok(searchCampusPlaces("NASU Building").some(item=>item.id==="nasu-building"),"The separate NASU Building destination must remain searchable.");
assert.ok(searchCampusPlaces("Elvis Buka NASU Building").some(item=>item.id==="nasu-building"),"The NASU Building's distinct Elvis Buka NASU Building name must remain searchable.");
assert.ok(searchCampusPlaces("Food Cooperative Block").some(item=>item.id==="food-cooperative-block"&&JSON.stringify(item.coordinates)==="[6.999196,5.39004]"),"Food Cooperative Block must resolve to its latest user-supplied coordinate.");

assert.ok(!campusPlaces.some(item=>item.id==="institute-foundation-studies"||item.id==="plan-institute-foundation-studies"||item.name==="Institute of Foundation Studies"||(item.aliases||[]).includes("IFS")),"Institute of Foundation Studies and its IFS alias must not remain in the catalogue.");
const unresolvedAbbreviationIds=["pm-lecture-theatre","plan-slat-deans-office","plan-slat-departmental-building","cep-international-conference-centre","research-pmf-750-capacity-hall"];
for(const id of unresolvedAbbreviationIds){
 const place=campusPlaces.find(item=>item.id===id);
 if(place)assert.ok(place.fullNameNote,`Unexpanded acronym ${id} must explain why its official full form is not asserted`);
}


assert.equal(campusPlaces.find(item=>item.id==="ies")?.fullName,"Institute of Erosion Studies (IES)");
assert.equal(campusPlaces.find(item=>item.id==="wogds")?.fullName,"Institute for Women, Gender and Development Studies (IWoGDS)");
assert.equal(campusPlaces.find(item=>item.id==="pprc")?.fullName,"Public Procurement Research Centre (PPRC)");
assert.equal(campusPlaces.find(item=>item.id==="lecture-theatre-500")?.fullName,"New Lecture Theatre (NLT) — 500-Capacity Lecture Theatre");
assert.equal(campusPlaces.find(item=>item.id==="saat-faculty")?.fullName,"School of Agriculture and Agricultural Technology (SAAT) Faculty");
assert.equal(campusPlaces.some(item=>item.id==="soes-study-reference"||item.name==="SOES GPS Study Reference"),false,"The retired SOES GPS study reference must not remain in the full-name catalogue.");
assert.equal(campusPlaces.find(item=>item.id==="workshop-iii")?.fullName,"Workshop 3 (Workshop III)");
assert.equal(campusPlaces.find(item=>item.id==="prof-onwuliri-conference-hall")?.fullName,"Professor Celestine Onyemobi Elihe Onwuliri Conference Hall");
assert.ok(searchCampusPlaces("Institute of Erosion Studies").some(item=>item.id==="ies"));
assert.ok(searchCampusPlaces("Institute for Women Gender and Development Studies").some(item=>item.id==="wogds"));
assert.ok(searchCampusPlaces("Public Procurement Research Centre").some(item=>item.id==="pprc"));
assert.ok(searchCampusPlaces("New Lecture Theatre").some(item=>item.id==="lecture-theatre-500"));
assert.ok(searchCampusPlaces("Professor Celestine Onyemobi Elihe Onwuliri Conference Hall").some(item=>item.id==="prof-onwuliri-conference-hall"));
assert.ok(campusPlaces.filter(item=>item.name&&/\b[A-Z]{2,}(?:-[A-Z]+)?\b|(?:[A-Z]\.){2,}/.test(item.name)).every(item=>item.fullName||item.fullNameNote),"Every location name containing an acronym must expose an expansion or a clear unverified-expansion note.");

const sictBuildingRecord=campusPlaces.find(place=>place.id==="sict-building");
assert.ok(sictBuildingRecord,"SICT Building must remain a distinct catalogue entry.");
assert.deepEqual(sictBuildingRecord.coordinates,[6.988918,5.381526],"SICT Building must use the supplied latitude 5.381526, longitude 6.988918 (stored longitude first).");
assert.equal(sictBuildingRecord.coordinateStatus,"USER_OBSERVED_NOT_FIELD_VERIFIED","The supplied coordinate must not be represented as an independent field survey.");
assert.ok(searchCampusPlaces("SICT Building").some(place=>place.id==="sict-building"&&JSON.stringify(place.coordinates)==="[6.988918,5.381526]"),"SICT Building must remain searchable at its supplied point.");

console.log("Smart Search verification passed: names, aliases, villages, hostels, partial terms, typo tolerance and filter fallback.");

assert.equal(searchCampusPlaces("Sports Building").length,0,"Sports Building must be fully removed from search.");
assert.equal(searchCampusPlaces("Sports Extension").length,0,"Sports Extension must be fully removed from search.");
assert.equal(searchCampusPlaces("FUTO Sports Building").length,0,"Sports Building must remain blocked inside longer queries.");
assert.equal(searchCampusPlaces("Sports Extension FUTO").length,0,"Sports Extension must remain blocked inside longer queries.");
assert.ok(!campusPlaces.some(p=>["sports-building","sports-extension","plan-sports-building","plan-sports-extension"].includes(p.id)),"Both sports building records must be absent from the active catalogue.");

assert.ok(searchCampusPlaces("Urban and Regional Planning").some(p=>p.id==="dept-urban-and-regional-planning"&&JSON.stringify(p.coordinates)===JSON.stringify([6.993195,5.385165])),"Urban and Regional Planning search must resolve to its latest user-supplied pin.");


const prioritySelected={id:"priority-selected",name:"Selected FUTO location"};
const priorityRelatedOne={id:"priority-related-one"};
const priorityRelatedTwo={id:"priority-related-two"};
const prioritizedResults=prioritizeSelectedPlace([priorityRelatedOne,prioritySelected,priorityRelatedTwo,prioritySelected],prioritySelected);
assert.deepEqual(prioritizedResults.map(place=>place.id),["priority-selected","priority-related-one","priority-related-two"],"The selected route place must be first and must not be duplicated.");
assert.equal(prioritizeSelectedPlace([priorityRelatedOne],prioritySelected)[0],prioritySelected,"A selected route place remains first even when it is outside the other matches.");
assert.deepEqual(prioritizeSelectedPlace([priorityRelatedOne],null),[priorityRelatedOne],"Without a selection, normal search ordering is preserved.");
console.log("Selected-place priority verification passed.");
