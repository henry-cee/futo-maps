// Research leads only. Do not add coordinates until independently verified.
// The source drawing/listings establish names, not surveyed point positions.
const plan = (id,name,kind,aliases=[]) => ({id,name,kind,aliases,
  description:"Name transcribed from the numbered legend in the FUTO Updated Master Plan reproduced in the African Development Bank's 2024 project assessment. The plan is a reference drawing, not a georeferenced point for this entry; confirm the current name, position and entrance before routing.",
  status:"needs-verification",coordinateStatus:"NAME_ONLY_RESEARCH_LEAD",coordinates:null,sourceReference:"FUTO_UPDATED_MASTER_PLAN_2024",
  researchSource:"FUTO Updated Master Plan (reproduced in African Development Bank ESIA, 2024)",researchSourceUrl:"https://www.afdb.org/sites/default/files/environmental_and_social_impact_assessment_futo_nep_p-ng-f00-020.pdf#page=59"});
const articleHostel = (id,name,kind="Hostel",aliases=[],community=null) => ({id:"research-"+id,name,kind,aliases,community,
  description:"Accommodation name recorded in a published 2023 study of FUTO's built environment. The study map is not used to infer a coordinate or an individual entrance; confirm the active name and exact address before adding a pin.",
  status:"needs-verification",coordinateStatus:"NAME_ONLY_RESEARCH_LEAD",coordinates:null,sourceReference:"NWACHUKWU_FUTO_STUDY_2023",
  researchSource:"Nwachukwu et al., Saudi Journal of Civil Engineering (2023)",researchSourceUrl:"https://saudijournals.com/media/articles/SJCE_79_227-240.pdf#page=3"});
const communityLead = (entry) => ({...entry,aliases:[],
  description:"Community accommodation or landmark reference from a public student/community information page. This is a searchable research lead only; it is not an exact lodge address or map position.",
  status:"needs-verification",coordinateStatus:"NAME_ONLY_RESEARCH_LEAD",coordinates:null,sourceReference:"PUBLIC_COMMUNITY_REFERENCE"});
export const researchPlaces = [
  plan("plan-chancellors-conference","Chancellor's Conference Center","Conference facility",[])
  plan("plan-access-bank","Access Bank","Bank",[])
  plan("plan-ecobank","Ecobank","Bank",[])
  plan("plan-maritime-building","Maritime Building","Academic building",[])
  plan("plan-pharmacy-building","Pharmacy Building","Academic building",[])
  plan("plan-dept-chemistry","Department of Chemistry","Department building",["Chemistry Department"])
  plan("plan-architecture-laboratorium","Architecture Laboratorium","Academic building",[])
  plan("plan-instrumentation-building","Instrumentation Building","Academic building",[])
  plan("plan-slt-head-building","SLT Head Building","Academic building",[])
  plan("plan-sports-building","Sports Building","Sports facility",[])
  plan("plan-futo-press","FUTO Press","Service",[])
  plan("plan-physics-central-lab","Physics Central Laboratory","Laboratory",["Physics Central Lab"])
  plan("plan-plant-science-building","Plant Science Building","Academic building",[])
  plan("plan-physiology-dept-building","Physiology Departmental Building","Department building",[])
  plan("plan-student-affairs-unit","Student Affairs Unit","Office",[])
  plan("plan-maternity-building","Maternity Building","Health facility",[])
  plan("plan-microfinance-bank","Micro Finance Bank","Bank",["Microfinance Bank"])
  plan("plan-scan-unit","Scan Unit","Service",[])
  plan("plan-food-cooperative","Food Cooperative Block","Shop",[])
  plan("plan-school-basic-medical","School of Basic Medical Sciences Building","Academic building",[])
  plan("plan-estate-works","Estate and Works","Office",["Estate & Works"])
  plan("plan-institute-foundation-studies","Institute of Foundation Studies","Academic unit",[])
  plan("plan-new-ict-block","New ICT Block","Academic building",[])
  plan("plan-engineering-building-education","Engineering Building Education","Academic building",[])
  plan("plan-seet-jonathan-complex","SEET Complex (Jonathan Building)","Academic complex",[])
  plan("plan-fst-building","Food Science and Technology Building","Academic building",["FST Building"])
  plan("plan-child-development-centre","Child Development Centre","Facility",[])
  plan("plan-guild-building","Guild Building","Facility",[])
  plan("plan-sports-extension","Sports Extension","Sports facility",[])
  plan("plan-old-gst-building","Old GST Building","Academic building",[])
  plan("plan-staff-quarters","Staff Quarters","Residential",[])
  plan("plan-old-ict-building","Old ICT Building","Academic building",[])
  plan("plan-500-capacity-lecture-theatre","500-Capacity Lecture Theatre","Lecture hall",["500 Cap Lecture Theater","500 Capacity Lecture Theater"])
  plan("plan-metrology-block-offices","Metrology Block Offices","Office",[])
  plan("plan-hall-of-mercy","Hall of Mercy","Lecture hall",["Hall of Mercy Lecture Theatre"])
  plan("plan-pmt-lecture-theatre","PMT Lecture Theatre","Lecture hall",["P.M. Lecture Theatre"])
  plan("plan-twins-building","Twins Building","Academic building",[])
  plan("plan-futo-connect","FUTO Connect","Service",[])
  plan("plan-health-services","Department of Health Services","Health facility",["FUTO Health Services"])
  plan("plan-all-saints-chapel","All Saints Chapel","Place of worship",[])
  plan("plan-fiso","FISO","Facility",[])
  plan("plan-pwd","PWD","Facility",[])
  plan("plan-futo-water-building","FUTO Water Building","Facility",["FUTO Water Processing Building"])
  articleHostel("hostel-a","Hostel A","Hostel",[],null)
  articleHostel("nddc-hostel","NDDC Hostel","Hostel",["NDDC"],null)
  articleHostel("stan-lodge","Stan Lodge","Hostel",[],null)
  articleHostel("heros-lodge","Hero's Lodge","Hostel",["Heros Lodge"],null)
  articleHostel("mac-joe-hostels","Mac Joe Hostels","Hostel",["Mac Joe Hostel"],"Umuchima")
  articleHostel("honey-due-hostel","Honey Due Hostel","Hostel",["Honeydew Hostel"],null)
  articleHostel("olyfrank-lodge","Olyfrank Lodge","Hostel",[],null)
  articleHostel("amic-lodge","Amic Lodge","Hostel",[],"Umuchima")
  articleHostel("mavick-lodge","Mavick Lodge","Hostel",["Mavick Lodge Umuchima"],"Umuchima")
  articleHostel("arushi-estate","Arushi Estate","Residential",[],null)
  articleHostel("emirate-suite","Emirate Suite","Hostel",[],null)
  communityLead({"id":"research-eagles-lodge","name":"Eagles Lodge","kind":"Hostel","community":"Eziobodo","publicAddress":"Off Holiness Lodge, Eziobodo (published fellowship directions)","researchSource":"Deeper Life Campus Fellowship, FUTO locations page","researchSourceUrl":"https://dlcffuto.wordpress.com/about/"})
  communityLead({"id":"research-holiness-lodge","name":"Holiness Lodge","kind":"Hostel","community":"Eziobodo","publicAddress":"Eziobodo (published fellowship directions)","researchSource":"Deeper Life Campus Fellowship, FUTO locations page","researchSourceUrl":"https://dlcffuto.wordpress.com/about/"})
  communityLead({"id":"research-onyia-towers","name":"Onyia Towers","kind":"Landmark","community":"Umuchima","publicAddress":"Umuchima (published fellowship directions)","researchSource":"Deeper Life Campus Fellowship, FUTO locations page","researchSourceUrl":"https://dlcffuto.wordpress.com/about/"})
  communityLead({"id":"research-amausa-lodge-area","name":"Amausa Student Accommodation Area","kind":"Accommodation area","community":"Amausa","researchSource":"Heartland Homes public FUTO accommodation overview","researchSourceUrl":"https://www.heartlandhomes.com.ng/"})
  communityLead({"id":"research-backgate-lodge-area","name":"FUTO Back Gate Student Accommodation Area","kind":"Accommodation area","community":"FUTO Back Gate","researchSource":"Heartland Homes public FUTO accommodation overview","researchSourceUrl":"https://www.heartlandhomes.com.ng/"})
];