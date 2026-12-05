import {researchPlaces} from "./researchPlaces.js";

const groups = [
  { name:"School of Agriculture and Agricultural Technology", code:"SAAT", departments:["Agribusiness","Agricultural Economics","Agricultural Extension","Animal Science and Technology","Crop Science and Technology","Soil Science and Technology","Fisheries and Aquaculture Technology","Forestry and Wildlife Technology"] },
  { name:"School of Engineering and Engineering Technology", code:"SEET", departments:["Agricultural and Biosystem Engineering","Biomedical Engineering","Chemical Engineering","Civil Engineering","Food Science and Technology","Material and Metallurgical Engineering","Mechanical Engineering","Petroleum Engineering","Polymer and Textile Engineering"] },
  { name:"School of Electrical Systems and Engineering Technology", code:"SESET", departments:["Computer Engineering","Electrical (Power Systems) Engineering","Electronics Engineering","Mechatronics Engineering","Telecommunications Engineering"] },
  { name:"School of Basic Medical Sciences", code:"SBMS", departments:["Human Anatomy","Human Physiology"] },
  { name:"School of Information and Communication Technology", code:"SICT", departments:["Computer Science","Cybersecurity","Information Technology","Software Engineering"] },
  { name:"School of Logistics and Innovation Technology", code:"SLIT", departments:["Entrepreneurship and Innovation","Finance and Innovation Technology","Logistics and Transport Technology","Maritime Science and Technology","Project Management Technology","Supply Chain Management"] },
  { name:"School of Biological Sciences", code:"SOBS", departments:["Biochemistry","Biology","Biotechnology","Forensic Science","Microbiology"] },
  { name:"School of Environmental Sciences", code:"SOES", departments:["Architecture","Building Technology","Environmental Management","Estate Management and Valuation","Quantity Surveying","Surveying and Geoinformatics","Urban and Regional Planning"] },
  { name:"School of Physical Sciences", code:"SOPS", departments:["Chemistry","Geology","Mathematics","Physics","Science Laboratory Technology","Statistics"] },
  { name:"School of Health Technology", code:"SOHT", departments:["Dental Technology","Environmental Health Science","Optometry","Prosthetics and Orthotics","Public Health Technology","Radiography"] },
  { name:"College of Medicine", code:"COM", departments:["Medicine and Surgery"] }
];

const departmentAliases = {
  "Animal Science and Technology":["Animal science technology","Animal Science & Technology"],
  "Fisheries and Aquaculture Technology":["Fisheries & Aquaculture Technology"],
  "Forestry and Wildlife Technology":["Forestry & Wildlife Technology"],
  "Crop Science and Technology":["Crop Science & Technology"],
  "Material and Metallurgical Engineering":["Materials and Metallurgical Engineering"],
  "Agricultural and Biosystem Engineering":["Agricultural Engineering"],
  "Polymer and Textile Engineering":["Polymer Engineering"],
  "Electrical (Power Systems) Engineering":["Electrical Power Systems Engineering","Electrical Engineering"],
  "Electronics Engineering":["Electronic Engineering"],
  "Mechatronics Engineering":["Mechatronic Engineering"],
  "Telecommunications Engineering":["Telecommunication Engineering"],
  "Cybersecurity":["Cyber Security"],
  "Entrepreneurship and Innovation":["Entrepreneurship & Innovation","Entrepreneurship Studies and Innovation"],
  "Finance and Innovation Technology":["Finance & Innovation Technology"],
  "Maritime Science and Technology":["Maritime Science & Technology","Maritime Technology and Logistics"],
  "Supply Chain Management":["Logistics and Supply Chain Management"],
  "Biology":["Biological Science"],
  "Estate Management and Valuation":["Estate Management & Valuation","Estate Management and Evaluation"],
  "Food Science and Technology":["Food Science And Technology"],
  "Prosthetics and Orthotics":["Prosthetics & Orthotics"],
  "Medicine and Surgery":["Medicine & Surgery","MBBS"],
  "Urban and Regional Planning":["Urban & Regional Planning"],
  "Surveying and Geoinformatics":["Surveying & Geoinformatics"]
};

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

const schools = groups.map((group) => ({
  id:"school-" + group.code.toLowerCase(),
  name:group.name,
  shortName:group.code,
  kind:group.code === "COM" ? "College" : "School",
  aliases:[group.code].concat(group.aliases || []),
  description:"Academic school listed by FUTO. Its programme name is sourced from university information; its building and entrance are not field-verified.",
  status:"catalogue-only",
  sourceReference:"FUTO_UAO_CURRENT_PROGRAMMES",
  researchSource:"FUTO University Admission Office programme directory",
  researchSourceUrl:"https://futo.edu.ng/center/uao",
  coordinates:null
}));

const departments = groups.flatMap((group) => group.departments.map((name) => ({
  id:"dept-" + slug(name),
  name,
  kind:group.code === "COM" ? "Programme" : "Department",
  school:group.code,
  aliases:departmentAliases[name] || [],
  description:name === "Surveying and Geoinformatics"
    ? "FUTO's official department page places the office in SOES Block C, first floor, last door on the right. The building entrance coordinate is not field-verified."
    : "Undergraduate programme listed by FUTO. This catalogue entry does not claim an exact departmental building or entrance.",
  status:"catalogue-only",
  sourceReference:"FUTO_UAO_CURRENT_PROGRAMMES",
  researchSource:"FUTO University Admission Office programme directory",
  researchSourceUrl:name === "Surveying and Geoinformatics" ? "https://futo.edu.ng/department/svg" : name === "Computer Science" ? "https://www.nacosfuto.com.ng/contact" : name === "Chemical Engineering" ? "https://ecorg-futo.org/contact/" : "https://futo.edu.ng/center/uao",
  locationReference:name === "Surveying and Geoinformatics" ? "SOES Block C, first floor, last door on the right" : name === "Computer Science" ? "SICT Building, FUTO Permanent Site" : name === "Chemical Engineering" ? "Chemical Engineering Building, FUTO" : undefined,
  locationReferenceSourceUrl:name === "Surveying and Geoinformatics" ? "https://futo.edu.ng/department/svg" : name === "Computer Science" ? "https://www.nacosfuto.com.ng/contact" : name === "Chemical Engineering" ? "https://ecorg-futo.org/contact/" : undefined,
  coordinates:null
})));

const extras = [
  {id:"futo-main-gate",name:"FUTO Main Entrance",kind:"Landmark",aliases:["FUTO Main Gate","Main Gate","Front Gate","FUTO Entrance"],description:"Approximate Main Entrance reference associated with the published FUTO site address CX2M+4MC. Confirm the exact gate threshold on site before relying on it for precise navigation.",status:"research-reference",coordinates:[6.9847783,5.4022068],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"NEMSA public FUTO site record (GPS; address CX2M+4MC)",coordinateSourceUrl:"https://nemsa.gov.ng/admin-request-for-inspection-rea-solar-mini-grid/entry/1541751/"},
  {id:"senate-building",name:"Senate Building",kind:"Building",aliases:["FUTO Senate Building","Senate"],description:"Published 2023 GPS study reference point. It lies very close to a separate OpenStreetMap point labelled SOES Faculty, so the exact building identity and entrance must be reconciled on site before precise navigation.",status:"research-reference",coordinates:[6.9933,5.38499],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"Obiezi, Ejiogu & Verla (2023), handheld GPS sample point · Senate Building",coordinateSourceUrl:"https://hspublishing.org/GRES/article/download/286/307/493#page=2"},
  {id:"chancellors-conference-centre",name:"Chancellor's Conference Centre",kind:"Facility",aliases:["Chancellor Conference Center"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"convocation-ground",name:"Convocation Ground",kind:"Landmark",aliases:["Convocation Square","Convocation Arena"],description:"Moved to the area circled beside Access Bank in the user's annotated FUTO Maps screenshot. The coordinate is digitised from the screenshot and the user's first-hand location correction; it marks the indicated ground area, not a surveyed boundary or entrance.",status:"user-reported-reference",coordinates:[6.98460,5.39135],coordinateStatus:"USER_OBSERVED_NOT_FIELD_VERIFIED",coordinateSource:"User's annotated FUTO Maps screenshot and first-hand location correction, 5 December 2026"},
  {id:"futo-water",name:"FUTO Water",kind:"Facility",aliases:["FUTO Water Processing Building","Water Processing Building"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"access-bank",name:"Access Bank",kind:"Service",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"ecobank",name:"Ecobank",kind:"Service",aliases:["Eco Bank"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"futo-bus-park",name:"FUTO Bus Park",kind:"Transport",aliases:["Bus Park","Campus Bus Park"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"futo-mini-market",name:"FUTO Mini Market",kind:"Shop",aliases:["Mini Market","Campus Market"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"diamond-mini",name:"Diamond Mini",kind:"Shop",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"optometry-dept-building",name:"Optometry Department Building",kind:"Building",aliases:["Department of Optometry","Optometry"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"short-lecture-theatre",name:"Short Lecture Theatre",kind:"Lecture hall",aliases:["Short Lecture Theater"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"maritime-building",name:"Maritime Building",kind:"Building",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"pharmacy-building",name:"Pharmacy Building",kind:"Building",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"gst-building",name:"GST Building",kind:"Building",aliases:["General Studies Building"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"gst-old-building",name:"Old GST Building",kind:"Building",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"architecture-laboratory",name:"Architecture Laboratorium",kind:"Building",aliases:["Architecture Laboratory"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"instrumentation-building",name:"Instrumentation Building",kind:"Building",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"slt-head-building",name:"SLT Head Building",kind:"Building",aliases:["Science Laboratory Technology Head Building"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"sports-building",name:"Sports Building",kind:"Facility",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"futo-press",name:"FUTO Press",kind:"Service",aliases:["University Press"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"physics-central-lab",name:"Physics Central Laboratory",kind:"Building",aliases:["Physics Central Lab"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"plant-science-building",name:"Plant Science Building",kind:"Building",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"physiology-building",name:"Physiology Departmental Building",kind:"Building",aliases:["Physiology Department"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"student-affairs-unit",name:"Student Affairs Unit",kind:"Service",aliases:["Student Affairs"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"maternity-building",name:"Maternity Building",kind:"Facility",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"microfinance-bank",name:"Micro Finance Bank",kind:"Service",aliases:["Microfinance Bank"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"workshops-2-3",name:"Workshops 2 and 3",kind:"Building",aliases:["Campus Workshops"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"scan-unit",name:"SCAN Unit",kind:"Service",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"food-cooperative-block",name:"Food Cooperative Block",kind:"Facility",aliases:["Food Co-operative Block"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"sbms-building",name:"School of Basic Medical Sciences Building",kind:"Building",aliases:["SBMS Building"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"estate-and-works",name:"Estate and Works",kind:"Service",aliases:["Estate & Works"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"institute-foundation-studies",name:"Institute of Foundation Studies",kind:"Academic unit",aliases:["IFS"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"new-ict-block",name:"New ICT Block",kind:"Building",aliases:["ICT Block"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"seet-complex",name:"SEET Complex (Jonathan Building)",kind:"Building",aliases:["Jonathan Building","SEET Building","Goodluck Ebele Jonathan Engineering Complex"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"fst-building",name:"Food Science and Technology Building",kind:"Building",aliases:["FST Building"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"child-development-centre",name:"Child Development Centre",kind:"Facility",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"guild-building",name:"Guild Building",kind:"Facility",aliases:["Student Union Building"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"sports-extension",name:"Sports Extension",kind:"Facility",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"sos-building",name:"SOS Building",kind:"Building",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"staff-quarters",name:"Staff Quarters",kind:"Residential",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"postgraduate-school",name:"Postgraduate School",kind:"Academic unit",aliases:["Post Graduate School"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"administrative-building",name:"Administrative Building",kind:"Building",aliases:["Admin Building","ADMIN"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"old-ict-building",name:"Old ICT Building",kind:"Building",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"lecture-theatre-500",name:"500-Capacity Lecture Theatre",kind:"Lecture hall",aliases:["500 Cap Lecture Theatre","NLT (500cap)","NLT","New Lecture Theatre","New Lecture Theater"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"hall-of-mercy",name:"Hall of Mercy",kind:"Lecture hall",aliases:["Hall of Mercy Lecture Theatre"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"pm-lecture-theatre",name:"P.M. Lecture Theatre",kind:"Lecture hall",aliases:["PM Lecture Theatre"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"hall-of-excellence",name:"Hall of Excellence",kind:"Lecture hall",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"futo-connect",name:"FUTO Connect",kind:"Service",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"health-services",name:"Department of Health Services",kind:"Service",aliases:["Health Services"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"catholic-church",name:"Catholic Church",kind:"Place of worship",aliases:["St. Thomas Catholic Church","St Thomas Catholic Church","St. Thomas Aquinas Chaplaincy FUTO","St Thomas Aquinas Catholic Chaplaincy"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"anglican-church-outpost",name:"Anglican Church Outpost",kind:"Place of worship",aliases:["Anglican Church","Anglican Church of Light"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"all-saints-chapel",name:"All Saints Chapel",kind:"Place of worship",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"hospital-complex",name:"FUTO Hospital Complex",kind:"Health facility",aliases:["FUTO Hospital"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"teaching-hostels",name:"Teaching Hostels",kind:"Residential",aliases:["Teaching Hostel"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"ndic-hostel",name:"NDIC Hostel",kind:"Residential",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"futo-quarters",name:"FUTO Quarters",kind:"Residential",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"bukateria",name:"Bukateria",kind:"Food",aliases:["Cafeteria"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"nasu-building",name:"NASU Building",kind:"Facility",aliases:["Elvis Buka NASU Building","Elvis Buka NASSU Building"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"baptist-church",name:"Baptist Church",kind:"Place of worship",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"bike-stand",name:"Bike Stand",kind:"Transport",aliases:[],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"pilot-library",name:"Pilot Library",kind:"Building",aliases:["Pilot Plant Library"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"smat-complex",name:"SMAT Complex",kind:"Building",aliases:["School of Management Technology Complex","SMAT Building"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"agricultural-extension",name:"Department of Agricultural Extension",kind:"Building",aliases:["Agric. Extension Department"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"care-futo",name:"CARE FUTO",kind:"Facility",aliases:["CARE FUTO Study Site"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"futo-back-gate",name:"FUTO Back Gate",kind:"Landmark",aliases:["Back Gate"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"eziobodo-entrance",name:"Eziobodo Entrance",kind:"Landmark",aliases:["Eziobodo Gate"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"obinze-entrance",name:"Obinze Entrance",kind:"Landmark",aliases:["Obinze Gate"],description:"Listed in a published FUTO campus map or master-plan reference. Current name, operating status, exact position and entrance need field verification.",status:"needs-verification",coordinates:null},
  {id:"landmark-seet-head-roundabout",name:"Old SEET Roundabout",kind:"Landmark",aliases:["SEET Head Roundabout","SEET Head Round About","SEET roundabout","SEET Roundabout","Engineering Roundabout","Old SEET Head Roundabout","main navigation hub","9XMW+6F6"],description:"The Old SEET Roundabout is identified by FUTO notices and nearby campus references. Its point uses the directory-listed Plus Code 9XMW+6F6, resolved relative to FUTO. This is a mapped reference, not a field-surveyed junction centre; verify the exact roundabout position on site before relying on turn-by-turn arrival.",status:"research-reference",coordinates:[6.996140625,5.3830375],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"Directory listing · Plus Code 9XMW+6F6, resolved relative to FUTO; corroborated by FUTO Old SEET Roundabout references",coordinateSourceUrl:"https://www.google.com/maps/search/?api=1&query=9XMW%2B6F6%2C+FUTO+Owerri+Nigeria",researchSource:"FUTO Resources registration notice identifies SOSC Extension as near the Old SEET Roundabout; a local directory lists Plus Code 9XMW+6F6 for SEET Head Round About",researchSourceUrl:"https://resources.futo.edu.ng/news/new-students-registration-procedure/"},
  {id:"macho-man-roundabout",name:"Macho Man Roundabout",kind:"Landmark",aliases:["Macho Man Round About","Macho Man roundabout after the bridge","Macho Man","Ikenga Roundabout"],description:"FUTO's matriculation notice describes the procession starting at the Macho Man roundabout after the bridge. This approximate point is georeferenced from the published FUTO campus map near the bridge-side roundabout. Its exact centre and approach have not been field-survey verified.",status:"research-reference",coordinates:[6.98675,5.39103],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"Approximate georeference from the Eke and Emelue (2020) published FUTO campus map, cross-referenced with FUTO's Macho Man roundabout-after-the-bridge description",coordinateSourceUrl:"https://journals.unizik.edu.ng/index.php/afnrj/article/download/5906/4903/13397#page=2",researchSource:"FUTO's 2021 matriculation notice describes the procession starting at the Macho Man roundabout after the bridge",researchSourceUrl:"https://www.campusinfo.com.ng/federal-university-of-technology-owerri-futo-issues-directive-to-all-matriculating-student-2020-2021/"},
  {id:"cespess",name:"Centre of Excellence in Sustainable Procurement, Environmental and Social Standards (CE-sPESS)",kind:"Centre",aliases:["CE-sPESS","Centre for Excellence in Sustainable Procurement"],description:"FUTO's University Admission Office lists CE-sPESS as a Centre with three undergraduate programmes. The official CE-sPESS contact page identifies its location as Gender Building, FUTO; the exact public entrance and map coordinate remain unverified.",status:"catalogue-only",sourceReference:"FUTO_UAO_CURRENT_PROGRAMMES",researchSource:"FUTO University Admission Office programme directory",researchSourceUrl:"https://futo.edu.ng/center/uao",coordinates:null},
  {id:"cespess-sustainable-environmental-studies",name:"Sustainable Environmental Studies",kind:"Programme",school:"CE-sPESS",aliases:[],description:"Undergraduate programme listed by FUTO under CE-sPESS. This is a programme listing, not a building location.",status:"catalogue-only",sourceReference:"FUTO_UAO_CURRENT_PROGRAMMES",researchSource:"FUTO University Admission Office programme directory",researchSourceUrl:"https://futo.edu.ng/center/uao",coordinates:null},
  {id:"cespess-sustainable-social-development",name:"Sustainable Social Development",kind:"Programme",school:"CE-sPESS",aliases:[],description:"Undergraduate programme listed by FUTO under CE-sPESS. This is a programme listing, not a building location.",status:"catalogue-only",sourceReference:"FUTO_UAO_CURRENT_PROGRAMMES",researchSource:"FUTO University Admission Office programme directory",researchSourceUrl:"https://futo.edu.ng/center/uao",coordinates:null},
  {id:"cespess-procurement-management",name:"Procurement Management",kind:"Programme",school:"CE-sPESS",aliases:[],description:"Undergraduate programme listed by FUTO under CE-sPESS. This is a programme listing, not a building location.",status:"catalogue-only",sourceReference:"FUTO_UAO_CURRENT_PROGRAMMES",researchSource:"FUTO University Admission Office programme directory",researchSourceUrl:"https://futo.edu.ng/center/uao",coordinates:null},
  {id:"ies",name:"Institute of Erosion Studies",kind:"Institute",aliases:["IES"],description:"Institute. Exact building pin requires verification.",status:"catalogue-only",coordinates:null},
  {id:"ace-fuels",name:"African Centre of Excellence in Future Energies and Electrochemical Systems",kind:"Research centre",aliases:["ACE-FUELS"],description:"Research centre. Exact facility location requires verification.",status:"catalogue-only",coordinates:null},
  {id:"wogds",name:"Institute for Women, Gender and Development Studies",kind:"Institute",aliases:["WoGDS"],description:"Institute. Exact facility location requires verification.",status:"catalogue-only",coordinates:null},
  {id:"pprc",name:"Public Procurement Research Centre",kind:"Research centre",aliases:["PPRC"],description:"Research centre. Exact facility location requires verification.",status:"catalogue-only",coordinates:null},
  {id:"gender-building",name:"Gender Building",kind:"Building",aliases:["Institute of Women Gender and Development Studies Building","CE-sPESS Building"],description:"CE-sPESS's official contact page identifies Gender Building as its location. A short Plus Code shown on that page is associated with a separately linked institution, so it is not used as this building's coordinate. The exact public entrance remains unverified.",status:"needs-verification",sourceReference:"CESPESS_OFFICIAL_CONTACT",researchSource:"CE-sPESS official Contact page",researchSourceUrl:"https://cespess.org.ng/contact-us/",coordinates:null},
  {id:"soes-block-c",name:"SOES Block C",kind:"Academic building",aliases:["Block C SOES"],description:"FUTO's official Surveying and Geoinformatics page places the department office in SOES Block C, first floor, last door on the right. The block's building footprint and entrance coordinate are not field-verified.",status:"needs-verification",sourceReference:"FUTO_OFFICIAL_SURVEYING_DEPARTMENT_PAGE",researchSource:"FUTO Surveying and Geoinformatics department page",researchSourceUrl:"https://futo.edu.ng/department/svg",coordinates:null},
  {id:"sict-building",name:"SICT Building",kind:"Academic building",aliases:["School of Information and Communication Technology Building"],description:"The Computer Science department contact page identifies its location as the SICT Building at FUTO Permanent Site. The public entrance has not been independently surveyed.",status:"needs-verification",sourceReference:"NACOS_FUTO_COMPUTER_SCIENCE_CONTACT",researchSource:"NACOS FUTO Department of Computer Science contact page",researchSourceUrl:"https://www.nacosfuto.com.ng/contact",coordinates:null},
  {id:"chemical-engineering-building",name:"Chemical Engineering Building",kind:"Academic building",aliases:["Department of Chemical Engineering Building"],description:"An FUTO research group identifies its facilities as being in the Chemical Engineering Building. The public entrance and building pin remain unverified.",status:"needs-verification",sourceReference:"FUTO_ECORG_CONTACT",researchSource:"FUTO Environmental, Composite & Optimization Research Group contact page",researchSourceUrl:"https://ecorg-futo.org/contact/",coordinates:null}
];

const googleMapReference = (id,name,kind,plusCode,coordinates,aliases=[],extra={}) => ({
  id,name,kind,aliases,
  description:"Google Maps place listing with Plus Code " + plusCode + ". The plotted coordinate is the centre of the recovered Plus Code cell, not a surveyed building entrance or footprint. Confirm the exact entrance on site before relying on it for precise arrival.",
  status:"google-maps-mapped",
  coordinates,
  coordinateStatus:"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED",
  coordinateSource:"Google Maps place listing · Plus Code " + plusCode + " (recovered relative to FUTO; cell centre)",
  coordinateSourceUrl:"https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(plusCode + ", FUTO, Owerri, Imo, Nigeria"),
  ...extra
});
const researchMapReference = (id,name,kind,coordinates,aliases=[],extra={}) => ({
  id,name,kind,aliases,
  description:"Approximate position digitized from the coordinate grid on the published FUTO campus map reproduced as Figure 1 in Duruanyim et al. (2025), citing Eke and Emelue (2020). This is a schematic map reference, not a surveyed building footprint or entrance; field confirmation is required.",
  status:"research-reference",
  coordinates,
  coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",
  coordinateSource:"Duruanyim et al. (2025), Fig. 1 (reproducing Eke & Emelue, 2020) · approximate grid digitization",
  coordinateSourceUrl:"https://journals.unizik.edu.ng/index.php/afnrj/article/download/5906/4903/13397#page=2",
  ...extra
});

const mappedCampusPlaces = [
  {id:"administrative-building",name:"Administrative Building",kind:"Building",aliases:["ADMIN","Admin Building"],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99147,5.38443],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197261872",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197261872",coordinateLicense:"ODbL"},
  {id:"dept-architecture",name:"Architecture",kind:"Department",school:"SOES",aliases:["Department of Architecture"],description:"Google Maps-listed department location (Plus Code 9XMR+QHJ). The pin uses the centre of the expanded full Plus Code cell; the exact building entrance has not been field-survey verified.",status:"google-maps-mapped",coordinates:[6.991390625,5.3844625],coordinateStatus:"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED",coordinateSource:"Google Maps place listing · Plus Code 9XMR+QHJ",coordinateSourceUrl:"https://www.google.com/maps/search/?api=1&query=9XMR%2BQHJ%2C+Eziobo+460115%2C+Imo"},
  {id:"dept-biochemistry",name:"Biochemistry",kind:"Department",school:"SOBS",aliases:["Biochemistry Department","Department of Biochemistry Office Complex"],description:"Google Maps-listed department office complex (Plus Code 9XMV+93H). The pin uses the centre of the expanded full Plus Code cell; the exact building entrance has not been field-survey verified.",status:"google-maps-mapped",coordinates:[6.9927343749999995,5.383437499999999],coordinateStatus:"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED",coordinateSource:"Google Maps place listing · Plus Code 9XMV+93H",coordinateSourceUrl:"https://www.google.com/maps/search/?api=1&query=9XMV%2B93H%2C+FUTO+Owerri+Imo"},
  {id:"biochemistry-laboratory",name:"Biochemistry Laboratory",kind:"Laboratory",aliases:["Biochemistry Lab","SOBS Biochemistry Lab"],description:"Separate Google Maps-listed Biochemistry Lab location (Plus Code 9XMR+9V8); this is a laboratory point, not the department office complex.",status:"google-maps-mapped",coordinates:[6.9922031250000005,5.3834124999999995],coordinateStatus:"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED",coordinateSource:"Google Maps place listing · Plus Code 9XMR+9V8",coordinateSourceUrl:"https://www.google.com/maps/search/?api=1&query=9XMR%2B9V8%2C+FUTO+Owerri+Imo"},
  {id:"gst-building",name:"GST Building",kind:"Building",aliases:["General Studies Building","Directorate of General Studies","DGS"],description:"OpenStreetMap-mapped FUTO building feature. Google Maps also lists the Directorate of General Studies (DGS) at Plus Code 9XPR+5VJ and describes it as the GST Building. That listing cell centre is about 55 m from this OSM feature centre, so the OSM point is retained as the building reference and the identity/entrance remains provisional pending field verification.",status:"osm-mapped",coordinates:[6.99177,5.38587],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"OpenStreetMap way/1197265487; Google Maps DGS/GST Building cross-reference · Plus Code 9XPR+5VJ",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197265487",coordinateLicense:"ODbL",researchSource:"FUTO Directorate of General Studies official news; Google Maps DGS listing",researchSourceUrl:"https://futo.edu.ng/news/general-studies-futo-s-directorate-pledges-support-for-dozie-s-academic-excellence-agenda"},
  {id:"saat-building",name:"SAAT Building",kind:"Building",aliases:["SAAT Faculty Building"],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99342,5.38405],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264691",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264691",coordinateLicense:"ODbL"},
  {id:"saat-faculty",name:"SAAT Faculty",kind:"Academic building",aliases:[],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99375,5.38362],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264690",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264690",coordinateLicense:"ODbL"},
  {id:"soes-auditorium",name:"SOES Auditorium",kind:"Building",aliases:[],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99079,5.38404],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264110",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264110",coordinateLicense:"ODbL"},
  {id:"studio-2",name:"Studio 2",kind:"Building",aliases:[],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99105,5.38447],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264109",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264109",coordinateLicense:"ODbL"},
  {id:"studio-4",name:"Studio 4",kind:"Building",aliases:[],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99145,5.38402],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264108",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264108",coordinateLicense:"ODbL"},
  {id:"soes-surveying-department",name:"SOES Surveying Department",kind:"Building",aliases:["Surveying Department"],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99304,5.38522],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264111",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264111",coordinateLicense:"ODbL"},
  {id:"soes-faculty-building",name:"SOES Faculty Building",kind:"Building",aliases:["School of Environmental Technology"],description:"OpenStreetMap-mapped FUTO feature. A Google Maps listing named School of Environmental Technology uses Plus Code 9XPV+3C5, whose cell centre is within a few metres of this OSM building feature. The formal current FUTO school name is School of Environmental Sciences (SOES); identity and entrance still need field verification.",status:"osm-mapped",coordinates:[6.99365,5.38512],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"OpenStreetMap way/1197264112; Google Maps School of Environmental Technology · Plus Code 9XPV+3C5 cross-reference",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264112",coordinateLicense:"ODbL"},
  {id:"soes-lecture-theatre",name:"SOES Lecture Theatre",kind:"Lecture hall",aliases:["SOES Lecture Theater"],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99397,5.38535],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264113",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264113",coordinateLicense:"ODbL"},
  {id:"soes-faculty",name:"SOES Faculty",kind:"Academic unit",aliases:[],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99334,5.38504],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"node/11109037935",coordinateSourceUrl:"https://www.openstreetmap.org/node/11109037935",coordinateLicense:"ODbL"},
  {id:"entrepreneurship-building",name:"Entrepreneurship Studies Building",kind:"Building",aliases:["Entrepreneurial Studies Building"],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99021,5.38384],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264106",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264106",coordinateLicense:"ODbL"},
  {id:"soes-extension",name:"SOES Extension",kind:"Building",aliases:[],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99197,5.38382],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264107",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264107",coordinateLicense:"ODbL"},
  {id:"architecture-studio-5",name:"Architecture Studio 5",kind:"Building",aliases:["Studio 5"],description:"OpenStreetMap-mapped FUTO feature. Its point and current use have not yet been field-survey verified.",status:"osm-mapped",coordinates:[6.99048,5.38298],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264104",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264104",coordinateLicense:"ODbL"},
  {id:"department-building-osm",name:"DEPARTMENT",kind:"Building",aliases:["Department Building","Unnamed Department Block"],description:"This generic name is the exact OpenStreetMap label for a mapped university-building feature; its specific department identity has not been confirmed.",status:"osm-mapped",coordinates:[6.9927,5.38335],coordinateStatus:"OSM_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"way/1197264689",coordinateSourceUrl:"https://www.openstreetmap.org/way/1197264689",coordinateLicense:"ODbL"},
  {id:"sops-theatre",name:"SOPS Theatre",kind:"Lecture hall",aliases:["Sops Theatre Futo","School of Physical Sciences Theatre","School of Physical Sciences Lecture Theatre"],description:"Google Maps lists SOPS Theatre FUTO at Plus Code 9XJW+558. The Plus Code cell centre replaces the older third-party location, which plotted noticeably farther away. It is close to the separate School of Science Lecture Theatre listing, so both records are retained until their building identities and entrances can be checked on site.",status:"google-maps-mapped",coordinates:[6.995453125,5.3804125],coordinateStatus:"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED",coordinateSource:"Google Maps listing · SOPS Theatre FUTO · Plus Code 9XJW+558 (decoded cell centre)",coordinateSourceUrl:"https://www.google.com/maps/search/?api=1&query=9XJW%2B558%20FUTO%20Owerri"},
  {id:"sos-building",name:"SOS Building",kind:"Building",aliases:["SOS Building Futo"],description:"Third-party GPS listing position. This pin is provisional and has not been checked by a FUTO field survey.",status:"third-party-mapped",coordinates:[6.99592,5.38213],coordinateStatus:"THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED",coordinateSource:"WorldPlaces GPS listing",coordinateSourceUrl:"https://nigeria.worldplaces.me/view-place/83010501-sos-building-futo.html"},
  {id:"dept-information-technology",name:"Information Technology",kind:"Department",school:"SICT",aliases:["Information Technology Department, FUTO","ICT Department","IFT Department"],description:"Google Maps-listed Department of Information Technology location (Plus Code 9XPR+CXP), cross-checked against FUTO’s official departmental page and official building photograph. Google categorises this listing inconsistently, so confirm the current entrance with SICT before relying on it for precise arrival.",status:"google-maps-mapped",coordinates:[6.992453125,5.3860875],coordinateStatus:"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED",coordinateSource:"Google Maps place listing · Plus Code 9XPR+CXP; FUTO official IFT page/photo",coordinateSourceUrl:"https://www.google.com/maps/search/?api=1&query=9XPR%2BCXP%2C+FUTO+Owerri+Imo"},
  {id:"dept-biomedical-engineering",name:"Biomedical Engineering",kind:"Department",school:"SEET",aliases:["Department of Biomedical Engineering FUTO"],description:"Google Maps-listed main Department of Biomedical Engineering location (Plus Code 9XJX+C6W). A separate annex listing exists, but this pin uses the main department listing. The exact entrance has not been field-survey verified.",status:"google-maps-mapped",coordinates:[6.998078125,5.3811125],coordinateStatus:"GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED",coordinateSource:"Google Maps place listing · Plus Code 9XJX+C6W",coordinateSourceUrl:"https://www.google.com/maps/search/?api=1&query=9XJX%2BC6W%2C+Eziobo+460115%2C+Imo"},
  {id:"female-hostel-c",name:"Female Hostel C",kind:"Residential",aliases:["Hostel C Female","Hostel C Female Hostel","Female Hostel C FUTO"],description:"Published 2023 GPS sample reference associated with Female Hostel C. This is not a surveyed hostel entrance; confirm the exact block and approach on site.",status:"research-reference",coordinates:[6.99713,5.37874],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"Obiezi, Ejiogu & Verla (2023), handheld GPS sample point · Female Hostel C",coordinateSourceUrl:"https://hspublishing.org/GRES/article/download/286/307/493#page=2"},
  {id:"old-seet-head",name:"Old SEET Head Building",kind:"Academic building",aliases:["Old SEET Head","Old Seat Head","Old SEET Head Building"],description:"Published 2023 GPS sample reference. The paper's table spells this once as “Old Seat Head”; its study description identifies it as Old SEET Head. Exact building footprint and entrance need field verification.",status:"research-reference",coordinates:[6.99609,5.3835],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"Obiezi, Ejiogu & Verla (2023), handheld GPS sample point · Old SEET Head (table typo: Old Seat Head)",coordinateSourceUrl:"https://hspublishing.org/GRES/article/download/286/307/493#page=2"},
  {id:"commercial-building-behind-old-registry",name:"Commercial Building behind Old Registry",kind:"Building",aliases:["Behind Old Registry","Old Registry Commercial Building","Commercial Building behind the Old Registry"],description:"Published 2023 GPS sample reference described as a commercial building behind Old Registry. This is a study point, not an entrance survey.",status:"research-reference",coordinates:[6.99623,5.37924],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"Obiezi, Ejiogu & Verla (2023), handheld GPS sample point · Behind Old Registry",coordinateSourceUrl:"https://hspublishing.org/GRES/article/download/286/307/493#page=2"},
  {id:"soes-study-reference",name:"SOES GPS Study Reference",kind:"Reference point",aliases:["SOES GPS Point","SOES study location","School of Environmental Sciences reference"],description:"Published 2023 GPS sample point recorded as SOES. It is kept separate from the mapped SOES Faculty building because the study coordinate lies several hundred metres away; confirm the intended facility on site.",status:"research-reference",coordinates:[6.99955,5.38924],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"Obiezi, Ejiogu & Verla (2023), handheld GPS sample point · SOES",coordinateSourceUrl:"https://hspublishing.org/GRES/article/download/286/307/493#page=2"},
  {id:"market-square-catholic-church",name:"Market Square behind Catholic Church",kind:"Market",aliases:["Market Square","Market behind Catholic Church","FUTO Market Square"],description:"Published 2023 GPS sample reference for the Market Square behind the Catholic church. The pin is a research location reference, not a surveyed market entrance.",status:"research-reference",coordinates:[7.00015,5.39005],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"Obiezi, Ejiogu & Verla (2023), handheld GPS sample point · Market Square behind Catholic Church",coordinateSourceUrl:"https://hspublishing.org/GRES/article/download/286/307/493#page=2"},

  // Google Maps Plus Code locations researched in December 2026.
  googleMapReference("futo-mini-market","FUTO Mini Market","Shop","9XQX+P96",[6.998390625,5.3892875],["Mini Market","Campus Market"]),
  googleMapReference("optometry-dept-building","Optometry Department Building","Building","9XQW+F6P",[6.995578125,5.3887125],["Department of Optometry","Optometry"]),
  googleMapReference("lecture-theatre-500","500-Capacity Lecture Theatre","Lecture hall","9XPV+X56",[6.992890625,5.3874125],["500 Cap Lecture Theatre","NLT (500cap)","NLT","New Lecture Theatre","New Lecture Theater"]),
  googleMapReference("hall-of-mercy","Hall of Mercy","Lecture hall","9XQV+462",[6.993015625,5.3877625],["Hall of Mercy Lecture Theatre","HOM"]),
  googleMapReference("hall-of-excellence","Hall of Excellence","Lecture hall","9XQR+FC6",[6.991015625,5.3886625],[],{description:"Google Maps has a separate “Hall of Excellence 1000 Cap FUTO” listing at Plus Code 9XQR+FC6. A different listing also associates the SOPS Theatre name with Hall of Excellence, so the two catalogue records are deliberately kept separate pending a campus field check. This pin is the mapped 1000-capacity Hall of Excellence listing, not a field-verified entrance."}),
  googleMapReference("smat-complex","SMAT Complex","Building","9XPR+MM6",[6.991640625,5.3866625],["School of Management Technology Complex","SMAT Building"]),
  googleMapReference("school-slit","School of Logistics and Innovation Technology (SLIT)","School","9XJP+GXG",[6.987484375,5.3813375],["School of Management Technology","SMAT"],{description:"Google Maps lists the School of Management Technology (SMAT) at Plus Code 9XJP+GXG in FUTO. FUTO’s current official programme directory lists the School of Logistics and Innovation Technology (SLIT); its Information Technology department history confirms the earlier SMAT structure. This is a provisional school-area reference from the Plus Code cell centre, not a surveyed building entrance. The nearby SLIT Auditorium is already mapped as the existing SMAT Auditorium pin.",researchSource:"Google Maps SMAT listing; FUTO official Schools and Departments directory; FUTO Department of Information Technology history",researchSourceUrl:"https://futo.edu.ng/schools"}),
  googleMapReference("school-saat","School of Agriculture and Agricultural Technology (SAAT)","School","9XMV+8G4",[6.993859375,5.3832875],["SAAT"],{description:"Google Maps lists the School of Agriculture and Agricultural Technology at Plus Code 9XMV+8G4. FUTO's official Schools and Departments directory confirms SAAT as a current school. The Plus Code cell centre is a school-area reference near the separate SAAT Building pin, not a surveyed entrance.",researchSource:"Google Maps listing; FUTO official University Admission Office school directory",researchSourceUrl:"https://futo.edu.ng/center/uao"}),
  googleMapReference("school-seset","School of Electrical Systems and Engineering Technology (SESET)","School","9XMX+FCX",[6.998578125,5.3837625],["School of Electrical Systems Engineering Technology","SESET"],{description:"Google Maps lists the School of Electrical Systems Engineering Technology at Plus Code 9XMX+FCX. FUTO's official programme directory confirms the current school name as School of Electrical Systems and Engineering Technology (SESET). This is the Plus Code cell centre, not a surveyed building entrance.",researchSource:"Google Maps listing; FUTO official University Admission Office school directory",researchSourceUrl:"https://futo.edu.ng/center/uao"}),
  googleMapReference("school-sict","School of Information and Communication Technology (SICT)","School","9XJQ+GP8",[6.989359375,5.3813125],["School of Computing and Information Technology","SCIT","SICT"],{description:"Google Maps lists a FUTO academic-school location at Plus Code 9XJQ+GP8 under the name School of Computing and Information Technology. FUTO's current official directory calls the school School of Information and Communication Technology (SICT), so the Google listing name is preserved as an alternate search name. The cell centre is provisional and must not be treated as a surveyed building entrance.",researchSource:"Google Maps School of Computing and Information Technology listing; FUTO official SICT directory and legacy school profile",researchSourceUrl:"https://futo.edu.ng/schools"}),
  googleMapReference("school-soes","School of Environmental Sciences (SOES) Staff Offices","School","9XMR+HRC",[6.992046875,5.3839625],["School of Environmental Sciences","SOES","SOES Staff Offices"],{description:"Google Maps lists School of Environmental Sciences Staff Offices at Plus Code 9XMR+HRC. FUTO's official directory confirms the current school name as School of Environmental Sciences (SOES). This pin represents the staff-office location, not every SOES building or department, and the exact entrance is not field-verified.",researchSource:"Google Maps School of Environmental Sciences Staff Offices listing; FUTO official school directory",researchSourceUrl:"https://futo.edu.ng/center/uao"}),
  googleMapReference("dept-human-physiology","Human Physiology","Department","9XPR+H4",[6.9904375,5.3863125],["Department of Human Physiology","HPH"],{school:"SBMS",description:"Google Maps lists the Department of Human Physiology at Plus Code 9XPR+H4. FUTO's official programme directory lists Human Physiology under the School of Basic Medical Sciences (SBMS). This is the recovered Plus Code cell centre, not a surveyed departmental entrance.",researchSource:"Google Maps Department of Human Physiology listing; FUTO official programme directory",researchSourceUrl:"https://futo.edu.ng/center/uao"}),

  googleMapReference("agricultural-extension","Department of Agricultural Extension","Building","9XJV+P58",[6.9929531250000005,5.381787500000001],["Agric. Extension Department","Agricultural Extension Building"]),
  googleMapReference("microfinance-bank","Micro Finance Bank","Service","9XJW+QM8",[6.996703125,5.3819125],["Microfinance Bank","FUTO Microfinance Bank"]),
  googleMapReference("sbms-building","School of Basic Medical Sciences Building","Building","9XHX+XF5",[6.998734375,5.3798875],["SBMS Building","School of Medical Sciences"],{description:"Google Maps listing is labelled “School of Medical Sciences” at Plus Code 9XHX+XF5 and is associated with FUTO. It is provisionally matched to the School of Basic Medical Sciences Building in the FUTO master-plan inventory; confirm the current building identity and entrance on site."}),
  googleMapReference("seet-complex","SEET Complex (Jonathan Building)","Building","9XMX+JM5",[6.9992343749999995,5.3840125],["Jonathan Building","SEET Building","Goodluck Ebele Jonathan Engineering Complex"]),
  googleMapReference("school-seet","School of Engineering and Engineering Technology","School","9XMX+9MV",[6.999171875,5.383487499999999],["SEET"],{school:"SEET"}),
  googleMapReference("school-soht","School of Health Technology","School","9XPR+RG8",[6.991328125,5.3870375],["SOHT"],{school:"SOHT"}),
  googleMapReference("dept-public-health-technology","Public Health Technology","Department","9XPR+VFP",[6.991203125,5.3872125],["Department of Public Health Technology"],{school:"SOHT"}),
  googleMapReference("dept-prosthetics-and-orthotics","Prosthetics and Orthotics","Department","9XPR+X9M",[6.990921875,5.3874625],["Department of Prosthetics and Orthotics"],{school:"SOHT"}),
  googleMapReference("dept-environmental-health-science","Environmental Health Science","Department","9XPR+G4G",[6.9903281250000004,5.3863125],["Department of Environmental Health Science"],{school:"SOHT"}),
  googleMapReference("university-library","University Library","Library","9XPW+G57",[6.995421875,5.3862875],["FUTO Library","Central Library","E-Library"]),
  googleMapReference("care-futo","CARE FUTO","Research centre","9XQR+8X4",[6.992453125,5.3882625],["CARE FUTO Study Site","Centre for Agricultural Research","Centre for Agricultural Research and Extension"]),
  {id:"futo-ict-building",name:"FUTO ICT Building",kind:"Academic building",aliases:["ICT Building","Computer Centre","University Computer Centre"],description:"Moved to the building circled by the user in the annotated FUTO Maps screenshot. The user reports passing this building in person on 5 December 2026. The coordinate is digitised from the screenshot and nearby map features; it is not an independent GPS survey.",status:"user-reported-reference",coordinates:[6.99813,5.38332],coordinateStatus:"USER_OBSERVED_NOT_FIELD_VERIFIED",coordinateSource:"User's annotated FUTO Maps screenshot and first-hand on-site report, 5 December 2026"},
  googleMapReference("futowa-event-hall","FUTOWA Event Hall","Event venue","9XQV+R35",[6.9927343749999995,5.3895124999999995],["FUTOWA Complex","FUTO Women Association Event Hall"]),
  googleMapReference("gender-building","Gender Building","Building","9XQV+M9R",[6.993390625,5.389237499999999],["CE-sPESS Building"]),
  googleMapReference("sosc-extension-building","SOSC Extension Building","Academic building","9XMW+F34",[6.995203125,5.3836375],["SOSC Extension Ground Floor","SOSC Extension"]),
  googleMapReference("futo-bus-service-unit","FUTO Bus Service Unit","Transport service","9XMW+23W",[6.995203125,5.3826125],["University Bus Service Unit"]),
  googleMapReference("futo-health-centre","FUTO Health Centre","Health facility","9XQW+C65",[6.995609374999999,5.3885125],["FUTO Medicals"]),
  googleMapReference("futo-jupeb-lecture-hall-iii","FUTO JUPEB Lecture Hall III","Lecture hall","9XJW+7PC",[6.996765625,5.3806875000000005],["JUPEB Lecture Hall 3","Lecture Hall III"]),
  googleMapReference("school-of-science-lecture-theatre","School of Science Lecture Theatre","Lecture hall","9XJW+45P",[6.995453125,5.3803375],["School of Science Lecture Theater"]),
  googleMapReference("workshop-2","Workshop 2","Workshop","9XJW+FQQ",[6.996984374999999,5.3812125],["Engineering Workshop 2"]),
  googleMapReference("saat-extension","SAAT Extension","Academic building","9XMV+3C4",[6.993578125000001,5.3826374999999995],["Agricultural Extension SAAT location"]),
  googleMapReference("senate-conference-hall","Senate Conference Hall","Conference facility","9XRP+QR4",[6.987078125,5.3918875],["FUTO Senate Conference Hall"]),
  googleMapReference("institute-environmental-health-justice","Institute of Environmental Health and Justice","Research institute","9XQV+P85",[6.993359375,5.3892625],["Institute of Environmental Health & Justice"]),

  // Additional references digitized from a published campus map with longitude/latitude grid ticks.
  researchMapReference("futo-bus-park","FUTO Bus Park","Transport",[6.98467,5.40286],["Bus Park","Campus Bus Park"]),
  researchMapReference("futo-water","FUTO Water","Facility",[6.98470,5.39357],["FUTO Water Processing Building","Water Processing Building"]),
  researchMapReference("cep-international-conference-centre","CEP International Conference Centre","Conference facility",[6.98348,5.39167],["CEP Intl Conference Centre","CEP Conference Centre"]),
  researchMapReference("tetfund-1000-capacity-lecture-hall","TETFUND 1000-Capacity Lecture Hall","Lecture hall",[6.99222,5.38929],["TETFUND 1000 Cap. Lecture Hall","TETFUND 1000 Capacity Lecture Hall"]),
  researchMapReference("futo-consult","FUTO Consult","Service",[6.99370,5.38798],["FUTO Consultancy"]),
  researchMapReference("asiabakas-square","Asiabaka's Square","Landmark",[6.99881,5.38839],["Asiabaka Square","Asiaba's Square"]),
  researchMapReference("pilot-library","Pilot Library","Library",[6.99204,5.38119],["Pilot Plant Library"]),
  researchMapReference("bike-stand","Bike Stand","Transport",[7.00741,5.38685],["Motorcycle Stand"]),
  researchMapReference("workshop-iii","Workshop III","Workshop",[6.99670,5.38012],["Workshop 3","Workshop Three"]),
  researchMapReference("old-registry","Old Registry","Office",[6.99652,5.37857],["FUTO Old Registry"]),
  googleMapReference("plan-futo-guest-house-55","FUTO Guest House","Guest house","92M3+8CW",[7.003578125,5.3833625],["FUTO Guest House · first master-plan listing"],{description:"Google Maps lists FUTO Guest House at Plus Code 92M3+8CW. The code is recovered relative to the FUTO campus grid and plotted at its exact cell centre; this is a map reference, not a surveyed entrance.",researchSource:"Google Maps FUTO Guest House listing; FUTO Updated Master Plan (items 55 and 56)",researchSourceUrl:"https://www.afdb.org/sites/default/files/environmental_and_social_impact_assessment_futo_nep_p-ng-f00-020.pdf#page=59"}),
  researchMapReference("futo-secondary-school","FUTO Secondary School","School",[7.00367,5.38548],["Federal Government Secondary School FUTO","FUTO International Secondary School"]),
  researchMapReference("futo-back-gate","FUTO Back Gate","Landmark",[7.00756,5.39262],["Back Gate"]),
  researchMapReference("dept-petroleum-engineering","Petroleum Engineering","Department",[7.00341,5.38310],["Department of Petroleum Engineering"],{school:"SEET"}),



  // Additional campus Google Maps listings cross-checked on 5 December 2026.
  googleMapReference("catholic-church","St. Thomas Aquinas Catholic Chaplaincy","Place of worship","9XQW+CQ3",[6.996921875,5.3885125],["St. Thomas Catholic Church","St Thomas Catholic Church","St Thomas Aquinas Catholic Chaplaincy","STACC FUTO"]),
  googleMapReference("anglican-church-outpost","Anglican Chapel of Light","Place of worship","9XPX+V3R",[6.997640625,5.3872375],["Anglican Church Outpost","Anglican Church of Light","ACOL FUTO"]),
  googleMapReference("hostel-c-dorm","Hostel C","Hostel","9XQX+3P8",[6.999328125000001,5.387662499999999],["Hostel C Dorm","FUTO Hostel C"],{description:"Google Maps lists Hostel C at Plus Code 9XQX+3P8. This Google listing is separate from the Female Hostel C GPS sample point already in the catalogue, whose published coordinate is about 1 km away. Keep the two records distinct until their building identities are checked on site."}),
  googleMapReference("saat-new-lecture-hall","SAAT New Lecture Hall","Lecture hall","9XMV+47W",[6.993203125000001,5.3828625],["SAAT New Lecture Theatre","SAAT Auditorium"]),
  googleMapReference("stacc-chapel-of-adoration","STACC Chapel of Adoration","Place of worship","9XQX+925",[6.997609375,5.388387499999999],["Chapel of Adoration FUTO","St Thomas Aquinas Chapel of Adoration"]),
  googleMapReference("stacc-hall-of-glory","STACC Hall of Glory","Hall","9XQW+3W8",[6.997328125,5.387662499999999],["STACC Hall of Glory FUTO"]),
  googleMapReference("stacc-multipurpose-centre","STACC Multipurpose Centre","Event venue","9XPW+WPP",[6.996828125,5.3873375],["St Thomas Aquinas Multipurpose Centre","STACC Centre"]),

  // Additional Google Maps campus listings verified in the second research pass.
  googleMapReference("maritime-building","Maritime Building","Building","9XPR+838",[6.990203125,5.3857875],["Maritime Science and Technology Building"]),
  googleMapReference("dept-physics","Physics","Department","9XJW+C56",[6.995390625,5.3810375],["Physics Department","Department of Physics"],{school:"SOPS"}),
  googleMapReference("sosc-building","SOSC Building","Academic building","9XJW+V7G",[6.995703125,5.3821875],["SOSC","School of Sciences Complex"]),
  googleMapReference("centre-continuing-education","Centre for Continuing Education (CCE)","Centre","9XMX+P8F",[6.998296875,5.3843125],["CCE","FUTO CCE","Centre for Continuing Education"]),
  googleMapReference("registry","Registry, Federal University of Technology, Owerri","Office","9XHX+G2V",[6.997546875,5.3788625],["FUTO Registry","Registry FUTO"]),
  googleMapReference("school-registry","School Registry","Office","9XMW+JG8",[6.996328125,5.3840375],["Registry School Office"],{description:"Google Maps has a separate “School Registry” listing at 9XMW+JG8, close to but not identical with the separate Registry listing and the mapped Old Registry reference. Keep the three names distinct until signage and their exact office functions are checked on site."}),
  googleMapReference("dept-statistics","Statistics","Department","9XMW+M42",[6.995265625,5.3841375],["Statistics Department","Department of Statistics"],{school:"SOPS"}),
  googleMapReference("dept-biology","Biology","Department","9XMW+J29",[6.992609375,5.3840375],["Biology Department","Department of Biology","Biological Science"],{school:"SOBS"}),
  googleMapReference("dept-geology","Geology","Department","9XJW+JM6",[6.996640625,5.3815375],["Geology Department","Department of Geology"],{school:"SOPS"}),

  googleMapReference("fwt-auditorium","FWT Auditorium","Auditorium","9XJV+CPV",[6.994296875,5.3811125],["FWT Theatre","FWT Auditorium FUTO"]),
  googleMapReference("smat-auditorium","SMAT Auditorium","Auditorium","9XJP+HVP",[6.987203125,5.3814625],["SMAT Auditorium II","SLIT Auditorium","SMAT Hall"]),
  googleMapReference("senate-building","Senate Building","Building","9XVP+3FP",[6.986203125,5.3927125],["FUTO Senate Building","Senate"],{description:"Google Maps has a current Senate Building listing at 9XVP+3FP. Its point is spatially consistent with the published grid-map location. A 2023 GPS study table reports a conflicting point very close to the OSM SOES Faculty feature, so the Google listing is used as the primary Senate pin pending field survey; the older sample is not treated as a second Senate building."}),
  googleMapReference("old-seet-head","Old SEET Head Building","Academic building","9XMW+PGG",[6.996328125,5.3843125],["Old SEET Head","Old Seat Head","Old SEET Head Building","SOBS Hall","School of Biological Sciences Hall"],{description:"Google Maps lists Old SEET Head at 9XMW+PGG. FUTO’s official 2024/2025 freshmen screening notice identifies SOBS Hall as the first floor of the Old SEET Head Building, so SOBS Hall is searchable as a floor/location inside this building and is not added as a separate pin. The entrance and current hall signage still need on-site confirmation.",researchSource:"Google Maps Old SEET Head listing; FUTO 2024/2025 freshmen screening notice",researchSourceUrl:"https://resources.futo.edu.ng/news/screening-and-registration-for-2024-2025-freshmen-commences/"}),
  googleMapReference("pprc","Public Procurement Research Centre","Research centre","9XJW+3HR",[6.9963625,5.3802625],["PPRC","Public Procurement Research Center"],{description:"Google Maps lists PPRC at Plus Code 9XJW+3HR. The Bureau of Public Procurement's 2025 FUTO training timetable gives the campus address as opposite Workshop 3 and beside BJ Business Centre, which corroborates this location cluster. The plotted point is the Plus Code cell centre, not a surveyed entrance.",researchSource:"Google Maps listing; Bureau of Public Procurement, Updated FUTO PPRC 2025 timetable",researchSourceUrl:"https://www.bpp.gov.ng/wp-content/uploads/2025/02/Updated-FUTO-PPRC-2025-TIME-TABLE.pdf#page=6"}),
  googleMapReference("dept-environmental-management","Environmental Management","Department","9XPV+36F",[6.99306875,5.3852125],["Department of Environmental Management","EVM Department"],{school:"SOES",description:"Google Maps lists the FUTO Department of Environmental Management at Plus Code 9XPV+36F. FUTO's official department page confirms the department and its current academic role. The plotted point is the Plus Code cell centre, not a surveyed building entrance.",researchSource:"Google Maps listing; FUTO Department of Environmental Management official page",researchSourceUrl:"https://futo.edu.ng/department/evm"}),
  googleMapReference("academic-planning-development-unit","Academic Planning and Development Unit","Administrative unit","9XMW+J4C",[6.9952875,5.3840875],["Academic Planning Unit","Academic Planning & Development Unit","APDU","AP&D Unit"],{description:"Google Maps lists the Academic Planning and Development Unit at Plus Code 9XMW+J4C, on the FUTO campus. The ACE-FUELS handbook independently names the Academic Planning & Development Unit among FUTO's academic and administrative resources. The plotted point is the Plus Code cell centre; confirm the current office entrance on site.",researchSource:"Google Maps listing; ACE-FUELS Handbook for PhD Programmes, university resources table",researchSourceUrl:"https://acefuels-futo.org/wp-content/uploads/2023/12/ACE-FUELS-Handbook-4-PhD-Programmes.pdf#page=8"}),
  googleMapReference("nasu-building","NASU Building (Elvis Buka)","Facility","9XJX+PFQ",[6.99870625,5.3818625],["NASU Building","Elvis Buka NASU Building","Elvis Buka NASSU Building","Elvis Bukateria","Elvis Bukateria NASU Building"],{description:"Google Maps lists Elvis Bukateria at the NASU Building area under Plus Code 9XJX+PFQ. A published FUTO campus study map separately labels “Elvis Buka NASU Building” in this same campus sector. The Plus Code cell centre is used as a provisional building-area reference, not a surveyed entrance.",researchSource:"Google Maps listing; Duruanyim et al. (2021), FUTO campus study map showing Elvis Buka NASU Building",researchSourceUrl:"https://www.researchgate.net/figure/Map-of-Federal-University-of-Technology-Owerri-Showing-Study-Site_fig1_348945310"}),
  googleMapReference("soht-lecture-hall","School of Health Technology Lecture Hall","Lecture hall","9XPQ+6GX",[6.98888125,5.3856375],["SOHT Lecture Hall","School of Health Technology Hall","SOHT Hall"],{description:"Google Maps lists a separate School of Health Technology Lecture Hall at Plus Code 9XPQ+6GX within FUTO. FUTO's official SOHT page confirms the School of Health Technology and its six departments. The plotted point is the Plus Code cell centre, not a surveyed entrance.",researchSource:"Google Maps listing; FUTO School of Health Technology official page",researchSourceUrl:"https://futo.edu.ng/school/soht"}),




  // Additional Google Maps and directory references verified in the second research pass.
  googleMapReference("all-saints-chapel","All Saints Chapel","Place of worship","9XPX+676",[6.998140625,5.3855375],["All Saints' Chapel","StASC FUTO"]),
  googleMapReference("dept-computer-science","Computer Science","Department","9XVP+3FC",[6.986140625,5.3926875],["Computer Science Department","Department of Computer Science FUTO"],{school:"SICT"}),
  {id:"access-bank",name:"Access Bank",kind:"Service",aliases:["Diamond Bank","Access Bank FUTO","Access Bank Plc Ret Shop - Futo (017)"],description:"Access Bank Plc Ret Shop – Futo (017) is listed on Llile-Obinze Road at FUTO. A public branch directory provides coordinates 6.98472 E, 5.39156 N from open map data (checked October 2026). The point is a directory map reference, not a surveyed entrance. The separate 2020 map label “Diamond Mini” is not assumed to be this branch until checked on site.",status:"research-reference",coordinates:[6.98472,5.39156],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"BusyBuddies Access Bank FUTO branch record · open map coordinates (checked October 2026)",coordinateSourceUrl:"https://busybuddiesng.com/business/access-bank-plc-ret-shop-futo-017-owerri"},
  // Google Maps references cross-checked with FUTO institutional sources on 5 December 2026.
  googleMapReference("university-bookshop","University Bookshop","Shop","9XPW+C44",[6.995328125,5.3860125],["FUTO Bookstore","FUTO Bookshop","University Book Shop"],{description:"Google Maps lists FUTO Bookstore at Plus Code 9XPW+C44. FUTO's official registration notice calls this the University Bookshop. It is kept separate from the nearby main University Library listing at 9XPW+G57; this is the Plus Code cell centre, not a surveyed entrance."}),
  googleMapReference("ies","Institute of Erosion Studies","Institute","9XHX+8C6",[6.998515625,5.3782875],["IES","Institute of Erosion Studies FUTO"]),
  googleMapReference("ace-fuels","ACE-FUELS Complex","Research centre","CX2M+9PW",[6.984328125,5.4009875],["African Centre of Excellence in Future Energies and Electrochemical Systems","ACE-FUELS"]),
  googleMapReference("wogds","Institute for Women, Gender and Development Studies","Institute","9XQV+P93",[6.993421875,5.3892625],["WoGDS","IWoGDS","Institute of Women, Gender and Development Studies"],{description:"Google Maps lists the Institute for Women, Gender and Development Studies at Plus Code 9XQV+P93. This point is only a few metres from the existing Gender Building / CE-sPESS reference, so the institute may share the same complex; the separate searchable pin is retained pending signage and entrance verification."}),
  googleMapReference("macho-man-roundabout","Macho Man Roundabout","Landmark","9XRP+MMW",[6.986703125,5.3917375],["Macho Man Round About","Macho Man","Ikenga Roundabout"],{description:"Google Maps lists the FUTO Macho Man landmark at Plus Code 9XRP+MMW. The Google Maps cell-centre reference replaces the earlier broad campus-map estimate; the exact roundabout centre and safe pedestrian approach still need field verification."}),
  googleMapReference("futo-staff-school","FUTO Staff School","School","92M4+MFC",[7.006140625,5.3841875],["FUTO Primary School","FUTO Staff Primary School"],{description:"Google Maps lists FUTO Primary School (also referred to as FUTO Staff School) at Plus Code 92M4+MFC in Ihiagwa. The short code is recovered relative to FUTO and plotted at its exact cell centre; the school entrance is not field-survey verified."}),
  googleMapReference("sug-resources-center","SUG Resources Center, FUTO","Student facility","92Q2+696",[7.000890625,5.3880375],["SUG Resources Centre","Student Union Government Resources Center","SUG Secretariat"],{description:"Google Maps lists SUG Resources Center at Plus Code 92Q2+696 in Ihiagwa. It is retained as a separate searchable location from the master-plan Guild Building because the exact building identity has not been confirmed. The short code is plotted at its cell centre, not a surveyed entrance."}),
  googleMapReference("postgraduate-hostel","Post Graduate Hostel","Hostel","92P2+9G2",[7.001265625,5.3858875],["Postgraduate Hostel","PG Hostel","Hostel F","FUTO Hostel F"],{description:"Google Maps lists Post Graduate Hostel at Plus Code 92P2+9G2. The short Plus Code is recovered relative to FUTO and plotted at the cell centre; this is a hostel location reference, not a surveyed entrance."}),
  googleMapReference("tetfund-hostel","TETFund Hostel","Hostel","92P4+9C4",[7.006078125,5.3858875],["TETFUND Hostel","TETFund Hostels"],{description:"Google Maps lists TETFund Hostel at Plus Code 92P4+9C4 in the FUTO/Ihiagwa area. The short Plus Code is recovered relative to FUTO and plotted at the cell centre; confirm the correct block and entrance on site."}),



];

const researchLabelEntries = [
  {id:"dental-technology-department",name:"Dental Technology Department",kind:"Department building",aliases:["Department of Dental Technology"],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"short-deans-building",name:"Short Dean's Building",kind:"Building",aliases:[],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"short-departmental-building",name:"Short Departmental Building",kind:"Building",aliases:[],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"short-lecture-hall",name:"Short Lecture Hall",kind:"Lecture hall",aliases:[],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"public-health-building",name:"Department of Public Health",kind:"Department building",aliases:["Public Health Building"],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"sos-office",name:"SOS Office",kind:"Office",aliases:[],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"slt-departmental-building",name:"SLT Departmental Building",kind:"Building",aliases:["Science Laboratory Technology Departmental Building"],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"slt-building",name:"SLT Building",kind:"Building",aliases:["Science Laboratory Technology Building"],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"slat-deans-office",name:"SLAT Dean's Office",kind:"Office",aliases:[],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"slat-departmental-building",name:"SLAT Departmental Building",kind:"Building",aliases:[],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"computer-science-laboratory",name:"Computer Science Laboratory",kind:"Laboratory",aliases:["Computer Science Lab"],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"lecture-halls",name:"Lecture Halls",kind:"Lecture hall",aliases:["FUTO Lecture Halls"],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"instrumentation-block",name:"Instrumentation Block",kind:"Building",aliases:["Instrumentation Block Offices"],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"engineering-education-building",name:"Engineering Building Education",kind:"Academic building",aliases:["Engineering Education Building"],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"soes-sos-departmental-building",name:"SOES/SOS Departmental Building",kind:"Building",aliases:[],sourceReference:"FUTO_UPDATED_MASTER_PLAN"},
  {id:"cep-international-conference-centre",name:"CEP International Conference Centre",kind:"Conference facility",aliases:["CEP Intl Conference Centre","CEP Conference Centre"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"tetfund-1000-capacity-lecture-hall",name:"TETFUND 1000-Capacity Lecture Hall",kind:"Lecture hall",aliases:["TETFUND 1000 Cap. Lecture Hall","TETFUND 1000 Capacity Lecture Hall"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"futo-consult",name:"FUTO Consult",kind:"Service",aliases:["FUTO Consultancy"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"asiabakas-square",name:"Asiabaka's Square",kind:"Landmark",aliases:["Asiabaka Square","Asiaba's Square"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"futo-secondary-school",name:"FUTO Secondary School",kind:"School",aliases:["Federal Government Secondary School FUTO"],sourceReference:"DURUANYIM_2025_MAP"},
  {id:"futo-staff-school",name:"FUTO Staff School",kind:"School",aliases:["FUTO Staff Primary School"],sourceReference:"PUBLISHED_FUTO_CAMPUS_MAP"},
  {id:"st-thomas-catholic-church",name:"St. Thomas Catholic Church",kind:"Church",aliases:["Saint Thomas Catholic Church"],sourceReference:"PUBLISHED_FUTO_CAMPUS_MAP"},
  {id:"anglican-chapel-of-light",name:"Anglican Chapel of Light",kind:"Church",aliases:["Anglican Church of Light"],sourceReference:"PUBLISHED_FUTO_CAMPUS_MAP"},
  {id:"care-futo",name:"CARE FUTO",kind:"Research centre",aliases:["Centre for Agricultural Research and Extension"],sourceReference:"PUBLISHED_FUTO_CAMPUS_MAP"},
  {id:"smat-complex",name:"SMAT Complex",kind:"Academic complex",aliases:["SMAT Building"],sourceReference:"PUBLISHED_FUTO_CAMPUS_MAP"},
  {id:"pilot-library",name:"Pilot Library",kind:"Library",aliases:["Pilot Plant Library"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"bike-stand",name:"Bike Stand",kind:"Transport",aliases:["Motorcycle Stand"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"workshop-iii",name:"Workshop III",kind:"Workshop",aliases:["Workshop 3","Workshop Three"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"old-registry",name:"Old Registry",kind:"Office",aliases:["FUTO Old Registry"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"futo-ict-building",name:"FUTO ICT Building",kind:"Academic building",aliases:["ICT Building","Computer Centre"],sourceReference:"EKE_EMELUE_2020_MAP"},
  {id:"elvis-buka-nasu-building",name:"Elvis Buka NASU Building",kind:"Building",aliases:["Elvis Buka NASSU Building","NASU Building"],sourceReference:"DURUANYIM_2025_MAP"},
  {id:"department-of-agricultural-extension-building",name:"Department of Agricultural Extension",kind:"Department building",aliases:["Agricultural Extension Building"],sourceReference:"DURUANYIM_2025_MAP"},
  {id:"saint-of-the-sea-church",name:"Saint of the Sea Church",kind:"Church",aliases:["St. of the Sea Church"],sourceReference:"REA_FUTO_INFRASTRUCTURE_MAP"},
  {id:"otamiri-river",name:"Otamiri River",kind:"Natural feature",aliases:["Otamiri"],sourceReference:"FUTO_HISTORY_AND_MASTER_PLAN"},
  {id:"nuclear-energy-building",name:"Nuclear Energy Building",kind:"Research facility",aliases:["Nuclear Energy Building FUTO"],sourceReference:"INDEPENDENT_CAMPUS_DIRECTORY"},
  {id:"sosc-building",name:"SOSC Building",kind:"Academic building",aliases:["SOSC","School of Sciences Complex"],sourceReference:"INDEPENDENT_CAMPUS_DIRECTORY"},
  {id:"sosc-extension-building",name:"SOSC Extension",kind:"Academic building",aliases:["SOSC Extension Ground Floor","SOSC Extension Building"],sourceReference:"INDEPENDENT_CAMPUS_DIRECTORY"},
  {id:"sobs-building",name:"SOBS Building",kind:"Academic building",aliases:["SOBS Building FUTO"],sourceReference:"INDEPENDENT_CAMPUS_DIRECTORY"},
  {id:"hostel-c-dorm",name:"Hostel C",kind:"Hostel",aliases:["Hostel C Dorm"],sourceReference:"INDEPENDENT_CAMPUS_DIRECTORY"},
  {id:"university-library",name:"University Library",kind:"Library",aliases:["FUTO Library","Central Library","E-Library"],sourceReference:"FUTO_OFFICIAL_HISTORY_AND_REGISTRATION"},
  {id:"university-bookshop",name:"University Bookshop",kind:"Shop",aliases:["FUTO Bookshop","University Book Shop"],sourceReference:"FUTO_OFFICIAL_REGISTRATION_NOTICE"},
  {id:"old-seet-head-building",name:"Old SEET Head Building",kind:"Academic building",aliases:["Old SEET Head"],sourceReference:"FUTO_OFFICIAL_REGISTRATION_NOTICE"},
  {id:"sobs-hall",name:"SOBS Hall",kind:"Lecture hall",aliases:["School of Biological Sciences Hall"],sourceReference:"FUTO_OFFICIAL_REGISTRATION_NOTICE"},
  {id:"admissions-unit",name:"Admissions Unit",kind:"Office",aliases:["Admission Unit","University Admissions Office"],sourceReference:"FUTO_OFFICIAL_REGISTRATION_NOTICE"},
  {id:"fwt-hall",name:"Forestry and Wildlife Technology Hall",kind:"Lecture hall",aliases:["FWT Hall"],sourceReference:"FUTO_OFFICIAL_EVENTS"},
  {id:"prof-onwuliri-conference-hall",name:"Prof. C.O.E. Onwuliri Conference Hall",kind:"Conference facility",aliases:["Prof. C.O. Onwuliri Conference Hall","Celestine Onwuliri Conference Centre"],sourceReference:"FUTO_OFFICIAL_EVENTS"},
  {id:"smat-auditorium",name:"SMAT Auditorium",kind:"Auditorium",aliases:["SMAT Hall"],sourceReference:"FUTO_OFFICIAL_EVENTS"},
  {id:"cyb-auditorium",name:"CYB Auditorium",kind:"Auditorium",aliases:["Cyber Security Auditorium"],sourceReference:"FUTO_OFFICIAL_EVENTS"},
  {id:"fwt-auditorium",name:"FWT Auditorium",kind:"Auditorium",aliases:[],sourceReference:"FUTO_OFFICIAL_EVENTS"},
  {id:"ace-fuels-multipurpose-hall",name:"ACE-FUELS Multipurpose Hall",kind:"Conference facility",aliases:["ACE-FUELS Multi-Purpose Hall"],sourceReference:"FUTO_OFFICIAL_EVENTS"},
  {id:"futowa-event-hall",name:"FUTOWA Event Hall",kind:"Event venue",aliases:["FUTO Women Association Event Hall"],sourceReference:"FUTO_OFFICIAL_EVENTS"}
].filter((place) => !extras.some((existing) =>
  existing.id === place.id ||
  (place.id === "elvis-buka-nasu-building" && existing.id === "nasu-building") ||
  normalise(existing.name) === normalise(place.name) ||
  (existing.aliases || []).some((alias) => normalise(alias) === normalise(place.name)) ||
  (place.aliases || []).some((alias) => normalise(alias) === normalise(existing.name))
)).map((place) => ({
  ...place,
  description:"This name appears in a FUTO institutional notice, current university events listing, or published campus map. Its precise map pin, entrance and current status still need verification.",
  status:"needs-verification",
  coordinates:null
}));

const regionalCommunityPlaces = [
 {id:"community-umuchima",name:"Umuchima Community Area",kind:"Community",aliases:["Umuchima","Umuchima village","Umuchima lodges","Umuchima student lodges","FUTO lodges in Umuchima","Hostels around Umuchima"],description:"Approximate community-area reference calculated from published Umuchima study locations. It identifies the surrounding village area, not a surveyed village centre or an individual hostel entrance.",status:"research-reference",coordinates:[7.0393056,5.3976389],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"IJEAB 2017 published FUTO-area study-location table (Umuchima sites)",coordinateSourceUrl:"https://media.neliti.com/media/publications/238785-quantification-of-heavy-metals-using-con-2d05c589.pdf"},
 {id:"community-eziobodo",name:"Eziobodo Community Area",kind:"Community",aliases:["Eziobodo","Eziobodo village","Eziobodo lodges","Eziobodo student lodges","FUTO lodges in Eziobodo","Hostels around Eziobodo"],description:"Approximate Eziobodo study-area reference from a published GPS location. It is not a surveyed village centre or an individual hostel entrance.",status:"research-reference",coordinates:[7.0266667,5.3800000],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"IJEAB 2017 published FUTO-area study-location table (Eziobodo site)",coordinateSourceUrl:"https://media.neliti.com/media/publications/238785-quantification-of-heavy-metals-using-con-2d05c589.pdf"},
 {id:"community-ihiagwa",name:"Ihiagwa Community Area",kind:"Community",aliases:["Ihiagwa","Ihiagwa village","Ihiagwa lodges","Ihiagwa student lodges","FUTO lodges in Ihiagwa","Hostels around Ihiagwa"],description:"Approximate community-area reference calculated from published Ihiagwa study locations. It is not a surveyed village centre or an individual hostel entrance.",status:"research-reference",coordinates:[7.0287963,5.4031481],coordinateStatus:"RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",coordinateSource:"IJEAB 2017 published FUTO-area study-location table (Ihiagwa sites)",coordinateSourceUrl:"https://media.neliti.com/media/publications/238785-quantification-of-heavy-metals-using-con-2d05c589.pdf"}
];

const existingCatalogueEntries = extras.concat(mappedCampusPlaces,regionalCommunityPlaces,researchLabelEntries,schools,departments);
const preserveSeparateMasterPlanLabels = new Set([
 "plan-short-lecture-theatre-9","plan-short-lecture-theatre-10",
 "plan-slt-departmental-building-24","plan-slt-departmental-building-32",
 "plan-futo-guest-house-55","plan-futo-guest-house-56",
 "plan-hospital-a","plan-hospital-b","plan-hospital-c",
 "plan-hospital-d","plan-hospital-e","plan-hospital-f"
]);
const curatedResearchPlaces = researchPlaces
 .filter(candidate=>preserveSeparateMasterPlanLabels.has(candidate.id)||!existingCatalogueEntries.some(existing=>
  normalise(existing.name)===normalise(candidate.name)||
  (existing.aliases||[]).some(alias=>normalise(alias)===normalise(candidate.name))||
  (candidate.aliases||[]).some(alias=>normalise(alias)===normalise(existing.name))
 ))
 .map(candidate=>{
  const communityAnchor=regionalCommunityPlaces.find(place=>candidate.community&&normalise(place.name.replace(" Community Area",""))===normalise(candidate.community));
  return communityAnchor?{...candidate,communityReferenceName:communityAnchor.name,communityReferenceCoordinates:communityAnchor.coordinates,communityReferenceSourceUrl:communityAnchor.coordinateSourceUrl}:candidate;
 });
const baseCampusPlaces = extras.concat(regionalCommunityPlaces,researchLabelEntries,curatedResearchPlaces,schools,departments);
const uniqueMappedCampusPlaces = [...new Map(mappedCampusPlaces.map((place) => [place.id, place])).values()];
const osmMappedById = new Map(uniqueMappedCampusPlaces.map((place) => [place.id, place]));
export const campusPlaces = baseCampusPlaces.map((place) => {
  const mapped = osmMappedById.get(place.id);
  return mapped ? {...place, ...mapped} : place;
}).concat(uniqueMappedCampusPlaces.filter((place) => !baseCampusPlaces.some((existing) => existing.id === place.id)));
export const campusSummary = {
  schoolCount:schools.length,
  departmentCount:departments.filter((place) => place.school !== "COM").length,
  collegeProgrammeCount:departments.filter((place) => place.school === "COM").length,
  centreCount:campusPlaces.filter((place) => place.kind === "Centre").length,
  centreProgrammeCount:campusPlaces.filter((place) => place.kind === "Programme" && place.school === "CE-sPESS").length,
  totalUndergraduateProgrammes:departments.length + campusPlaces.filter((place) => place.kind === "Programme" && place.school === "CE-sPESS").length,
  mappedCoordinateCount:campusPlaces.filter((place) => Array.isArray(place.coordinates) && ["OSM_MAPPED_NOT_FIELD_VERIFIED","THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED","RESEARCH_REFERENCE_NOT_FIELD_VERIFIED","GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED","USER_OBSERVED_NOT_FIELD_VERIFIED"].includes(place.coordinateStatus)).length,
  userObservedCoordinateCount:campusPlaces.filter((place) => Array.isArray(place.coordinates) && place.coordinateStatus === "USER_OBSERVED_NOT_FIELD_VERIFIED").length,
  googleMapsCoordinateCount:campusPlaces.filter((place) => place.coordinateStatus === "GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED").length,
  thirdPartyCoordinateCount:campusPlaces.filter((place) => Array.isArray(place.coordinates) && place.coordinateStatus === "THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED").length,
  researchReferenceCoordinateCount:campusPlaces.filter((place) => Array.isArray(place.coordinates) && place.coordinateStatus === "RESEARCH_REFERENCE_NOT_FIELD_VERIFIED").length,
  verifiedCoordinateCount:campusPlaces.filter((place) => place.coordinateStatus === "FIELD_VERIFIED").length,
  researchLeadCount:campusPlaces.filter((place) => place.coordinateStatus === "NAME_ONLY_RESEARCH_LEAD").length,
  residentialFacilityCount:campusPlaces.filter((place) => place.kind === "Residential").length,
  masterPlanLegendEntryCount:researchPlaces.filter(place=>place.sourceReference==="FUTO_UPDATED_MASTER_PLAN_2024").length,
  regionalCommunityCount:regionalCommunityPlaces.length,
  communityAccommodationLeadCount:campusPlaces.filter(place=>place.community).length,
  unpinnedPlaceCount:campusPlaces.filter(place=>!Array.isArray(place.coordinates)).length
};

function normalise(value){return String(value??"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();}
function editDistance(a,b){
 if(a===b)return 0;if(!a.length)return b.length;if(!b.length)return a.length;if(Math.abs(a.length-b.length)>2)return 3;
 const d=Array.from({length:a.length+1},()=>Array(b.length+1).fill(0));
 for(let i=0;i<=a.length;i++)d[i][0]=i;
 for(let j=0;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){
  d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));
  if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
 }
 return d[a.length][b.length];
}
function scoreWord(queryWord,candidateWord){
 if(queryWord===candidateWord)return 100;
 if(queryWord.length>=2&&candidateWord.startsWith(queryWord))return 94;
 if(queryWord.length>=3&&candidateWord.includes(queryWord))return 82;
 if(queryWord.length>=4&&candidateWord.length>=3&&queryWord.startsWith(candidateWord))return 72;
 if(queryWord.length>=5&&candidateWord.length>=4){
  const distance=editDistance(queryWord,candidateWord);
  const limit=queryWord.length>=8?2:1;
  if(distance>0&&distance<=limit)return distance===1?76:65;
 }
 return 0;
}
const SEARCH_FILLER_WORDS=new Set(["the","of","and","in","on","at","to","for","near","around","within","campus","university","futo"]);
function scoreText(candidate,query){
 if(!candidate)return 0;
 const text=normalise(candidate);
 if(!text)return 0;
 if(text===query)return 220;
 if(text.includes(query))return 190;
 const rawTokens=query.split(" ").filter(Boolean);
 let tokens=rawTokens.length>1?rawTokens.filter(token=>!SEARCH_FILLER_WORDS.has(token)):rawTokens;
 if(!tokens.length)tokens=rawTokens;
 const words=text.split(" ").filter(Boolean);
 if(!tokens.length||!words.length)return 0;
 const scores=tokens.map(token=>words.reduce((best,word)=>Math.max(best,scoreWord(token,word)),0));
 const coverage=scores.filter(score=>score>0).length/tokens.length;
 if(coverage<(tokens.length>1?0.5:1))return 0;
 const average=scores.reduce((sum,score)=>sum+score,0)/tokens.length;
 return average*(0.7+0.3*coverage)+coverage*22+(coverage===1?6:0);
}
const ACADEMIC_FILTER_KINDS=new Set(["School","College","Department","Programme","Centre"]);
function placeMatchesFilter(place,filter){if(filter==="All")return true;if(filter==="Unpinned")return !Array.isArray(place.coordinates);if(filter==="Place")return !ACADEMIC_FILTER_KINDS.has(place.kind);return place.kind===filter;}
export function searchCampusPlaces(rawQuery,filter="All"){
 const query=normalise(rawQuery);
 if(!query)return [];
 const ranked=campusPlaces.map(place=>{
  const fields=[place.name,place.shortName,place.school,place.kind,place.community,place.publicAddress,place.locationReference,...(place.aliases||[])].filter(Boolean);
  const individualScore=Math.max(0,...fields.map((value,index)=>scoreText(value,query)*(index===0?1.12:1)));
  // Combine fields too: "hostel in Umuchima" matches its lodge name and community field.
  const combinedScore=scoreText(fields.join(" "),query)*0.94;
  return {...place,score:Math.max(individualScore,combinedScore)};
 })
 .filter(place=>place.score>=43)
 .sort((a,b)=>b.score-a.score||Number(Boolean(b.coordinates))-Number(Boolean(a.coordinates))||a.name.localeCompare(b.name));
 const filtered=ranked.filter(place=>placeMatchesFilter(place,filter));
 // Preserve cross-category matches when the selected filter has no result.
 return (filtered.length?filtered:ranked).slice(0,40);
}

export const featuredDestinations = [
  campusPlaces.find((place) => place.id === "landmark-seet-head-roundabout"),
  ...schools.filter((school) => ["SEET", "SAAT", "SICT"].includes(school.shortName))
];
