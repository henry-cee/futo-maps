// Canonical expansions for abbreviations used by FUTO location records.
// Keep the short source label on the map; surface this fullName in search and details.
export const LOCATION_FULL_NAMES = Object.freeze({
  "gst-old-building":"Old General Studies Building (Old GST Building)",
  "saat-faculty":"School of Agriculture and Agricultural Technology (SAAT) Faculty",
  "soes-study-reference":"School of Environmental Sciences (SOES) Global Positioning System (GPS) Study Reference",
  "lecture-theatre-500":"New Lecture Theatre (NLT) — 500-Capacity Lecture Theatre",
  "workshop-iii":"Workshop 3 (Workshop III)",
  "ies":"Institute of Erosion Studies (IES)",
  "wogds":"Institute for Women, Gender and Development Studies (IWoGDS)",
  "pprc":"Public Procurement Research Centre (PPRC)",
  "prof-onwuliri-conference-hall":"Professor Celestine Onyemobi Elihe Onwuliri Conference Hall",
  "sug-resources-center":"Student Union Government (SUG) Resources Center",
  "school-health-technology-lecture-hall":"School of Health Technology (SOHT) Lecture Hall",
  "slt-head-building":"Science Laboratory Technology Head Building (SLT Head Building)",
  "plan-slt-departmental-building-24":"Science Laboratory Technology Departmental Building (SLT Departmental Building)",
  "plan-slt-departmental-building-32":"Science Laboratory Technology Departmental Building — second master-plan listing (SLT Departmental Building)",
  "plan-slt-building":"Science Laboratory Technology Building (SLT Building)",
  "seet-complex":"School of Engineering and Engineering Technology Complex (SEET Complex)",
  "sos-building":"School of Sciences Building (SOS Building)",
  "plan-sos-office":"School of Sciences Office (SOS Office)",
  "soes-sos-departmental-building":"School of Environmental Sciences / School of Sciences Departmental Building (SOES/SOS Departmental Building)",
  "ndic-hostel":"Niger Delta Development Commission Hostel (NDDC Hostel)",
  "research-nddc-hostel":"Niger Delta Development Commission Hostel (NDDC Hostel)",
  "nasu-building":"Non-Academic Staff Union (NASU) Building",
  "smat-complex":"School of Management Technology (SMAT) Complex",
  "care-futo":"Centre for Agricultural Research and Extension (CARE FUTO)",
  "sict-building":"School of Information and Communication Technology (SICT) Building",
  "saat-building":"School of Agriculture and Agricultural Technology (SAAT) Building",
  "soes-faculty-building":"School of Environmental Sciences (SOES) Faculty Building",
  "soes-faculty":"School of Environmental Sciences (SOES) Faculty",
  "soes-extension":"School of Environmental Sciences (SOES) Extension",
  "sops-theatre":"School of Physical Sciences (SOPS) Theatre",
  "old-seet-head":"Old School of Engineering and Engineering Technology (SEET) Head Building",
  "futo-ict-building":"Federal University of Technology, Owerri Information and Communication Technology Building (FUTO ICT Building)",
  "plan-old-ict-building":"Old Information and Communication Technology Building (OLD ICT BUILDING)",
  "cng-station-futo":"Compressed Natural Gas (CNG) Station — Federal University of Technology, Owerri (FUTO)",
  "sobs-hall":"School of Biological Sciences (SOBS) Hall",
  "sobs-building":"School of Biological Sciences (SOBS) Building",
  "futowa-event-hall":"Federal University of Technology, Owerri Women Association (FUTOWA) Event Hall",
  "sosc-building":"School of Sciences Complex (SOSC) Building",
  "sosc-extension-building":"School of Sciences Complex (SOSC) Extension Building",
  "smat-auditorium":"School of Management Technology (SMAT) Auditorium",
  "cyb-auditorium":"Cybersecurity (CYB) Auditorium",
  "fwt-auditorium":"Forestry and Wildlife Technology (FWT) Auditorium",
  "ace-fuels-multipurpose-hall":"Africa Centre of Excellence in Future Energies and Electrochemical Systems (ACE-FUELS) Multipurpose Hall",
  "plan-fiso":"Federal University of Technology, Owerri International Secondary School (FISO)",
  "futo-secondary-school":"Federal University of Technology, Owerri International Secondary School (FISO)",
  "dgs-administration-gis-reference":"Directorate of General Studies Administration — 2024 Geographic Information System (GIS) Survey Reference",
  "new-futo-cespess-auditorium-complex":"New Federal University of Technology, Owerri Centre of Excellence in Sustainable Procurement, Environmental and Social Standards (CE-sPESS) Auditorium Complex",
  "research-pmf-750-capacity-hall":"750-Capacity Hall (PMF)"
});

export const LOCATION_FULL_NAME_NOTES = Object.freeze({
  "scan-unit":"The published FUTO master-plan label says “SCAN Unit”, but an authoritative expansion of SCAN was not found. The abbreviation is retained pending confirmation from FUTO.",
  "plan-pwd":"The published FUTO master-plan gives only “PWD”. Its full form has not been verified, so it is not expanded.",
  "pm-lecture-theatre":"The published master-plan label is “P.M. Lecture Theatre”; the initials have not been reliably expanded.",
  "plan-slat-deans-office":"The 2024 master-plan uses “SLAT”. FUTO's current published school name is School of Logistics and Innovation Technology (SLIT), but the historical SLAT expansion and its relationship to this office have not been confirmed.",
  "plan-slat-departmental-building":"The 2024 master-plan uses “SLAT”. FUTO's current published school name is School of Logistics and Innovation Technology (SLIT), but the historical SLAT expansion and its relationship to this building have not been confirmed.",
  "cep-international-conference-centre":"The source label says “CEP International Conference Centre”, but the expansion of CEP has not been verified.",
  "research-pmf-750-capacity-hall":"A published FUTO timetable identifies PMF as the 750-Capacity Hall, but does not spell out the initials PMF."
});

export function applyLocationFullNames(places){
  return places.map(place=>{
    const explicitFullName=LOCATION_FULL_NAMES[place.id];
    const schoolCodeExpansion=place.shortName&&place.shortName!==place.name
      ?place.name+" ("+place.shortName+")"
      :null;
    const institutionExpandedName=!explicitFullName&&/\bFUTO\b/.test(place.name)
      ?place.name.replace(/\bFUTO\b/g,"Federal University of Technology, Owerri (FUTO)")
      :null;
    const fullName=explicitFullName||schoolCodeExpansion||institutionExpandedName||null;
    const fullNameNote=LOCATION_FULL_NAME_NOTES[place.id]||null;
    const aliases=[...new Set([
      ...(Array.isArray(place.aliases)?place.aliases:[]),
      ...(fullName&&fullName!==place.name?[fullName]:[])
    ])];
    return{
      ...place,
      ...(fullName?{fullName}:{}),
      ...(fullNameNote?{fullNameNote}:{}),
      ...(!fullName&&!fullNameNote&&/\b[A-Z]{2,}(?:-[A-Z]+)?\b|(?:[A-Z]\.){2,}/.test(place.name)?{fullNameNote:"This source label contains an abbreviation whose official full form has not been verified. The original label is retained until FUTO confirms its expansion."}:{}),
      aliases
    };
  });
}
