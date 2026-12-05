import {isWithinFutoMapArea} from "../data/campusBoundary.js";

let lastRequestAt = 0;
const MIN_REQUEST_SPACING_MS = 1100;
const REQUEST_TIMEOUT_MS = 18000;
const VALHALLA_CLIENT_ID = "futo-maps.github.io";

function assertPoint(point,label){
  if(!Array.isArray(point)||point.length<2||!Number.isFinite(point[0])||!Number.isFinite(point[1]))throw new Error(label+" has no mapped coordinate. Choose a point directly on the map.");
  if(!isWithinFutoMapArea(point))throw new Error(label+" is outside the FUTO and nearby-community regional map area.");
}
async function waitForSharedService(){
  const waitMs=Math.max(0,MIN_REQUEST_SPACING_MS-(Date.now()-lastRequestAt));
  if(waitMs)await new Promise(resolve=>setTimeout(resolve,waitMs));
  lastRequestAt=Date.now();
}
async function requestJson(url,options,provider){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),REQUEST_TIMEOUT_MS);
  try{
    const response=await fetch(url,{...options,signal:controller.signal});
    if(!response.ok)throw new Error(provider+" returned HTTP "+response.status+".");
    try{return await response.json();}catch{throw new Error(provider+" returned an unreadable response.");}
  }catch(error){
    if(error?.name==="AbortError")throw new Error(provider+" timed out. Please try again.");
    if(error instanceof Error&&/returned HTTP|unreadable response|timed out/.test(error.message))throw error;
    throw new Error(provider+" could not be reached. Check your internet connection.");
  }finally{clearTimeout(timeout);}
}
function instructionFor(step){
  const maneuver=step.maneuver||{};
  const explicit=maneuver.instruction||step.instruction||step.verbal_instruction;
  if(typeof explicit==="string"&&explicit.trim())return explicit.trim();
  const road=step.name?" onto "+step.name:"";
  const modifier=maneuver.modifier?" "+maneuver.modifier.replace(/_/g," "):"";
  switch(maneuver.type){
    case "depart":return "Start"+(step.name?" on "+step.name:" along the mapped route");
    case "arrive":return "Arrive at your destination";
    case "turn":return "Turn"+modifier+road;
    case "fork":return "Keep"+modifier+road;
    case "merge":return "Merge"+modifier+road;
    case "roundabout":case "rotary":return "At the roundabout, continue"+modifier+road;
    case "continue":return "Continue"+modifier+road;
    case "end of road":return "At the end of the road, turn"+modifier+road;
    case "new name":return "Continue"+road;
    case "notification":return step.name?"Continue on "+step.name:"Continue along the mapped route";
    default:return (maneuver.type||"Continue").replace(/_/g," ")+road;
  }
}
function normaliseOsrmRoute(payload,profile,source){
  const route=payload?.routes?.[0],coordinates=route?.geometry?.coordinates;
  if(payload?.code!=="Ok"||!route||route.geometry?.type!=="LineString"||!Array.isArray(coordinates)||coordinates.length<2){
    throw new Error(source+" did not return a usable route ("+(payload?.code||payload?.status||"no route")+").");
  }
  const steps=(route.legs||[]).flatMap(leg=>leg.steps||[]).map(step=>({instruction:instructionFor(step),distanceMeters:Number(step.distance)||0})).filter(step=>step.instruction);
  const distanceMeters=Number(route.distance),durationSeconds=Number(route.duration);
  if(!Number.isFinite(distanceMeters)||distanceMeters<0||!Number.isFinite(durationSeconds)||durationSeconds<0)throw new Error(source+" returned invalid distance or time values.");
  return {geometry:route.geometry,distanceMeters,durationSeconds,profile,steps,source};
}
async function requestOsrmRoute(origin,destination,profile){
  const url="https://routing.openstreetmap.de/routed-"+profile+"/route/v1/driving/"+origin.join(",")+";"+destination.join(",")+"?overview=full&geometries=geojson&steps=true&alternatives=false";
  await waitForSharedService();
  const payload=await requestJson(url,{method:"GET",headers:{Accept:"application/json"}},"FOSSGIS "+profile+" router");
  return normaliseOsrmRoute(payload,profile,"FOSSGIS OSRM / OpenStreetMap ("+profile+")");
}
async function requestValhallaRoute(origin,destination,mode,profile){
  const body={
    locations:[{lat:origin[1],lon:origin[0],type:"break"},{lat:destination[1],lon:destination[0],type:"break"}],
    costing:mode==="walk"?"pedestrian":"auto",units:"kilometers",format:"osrm",shape_format:"geojson",
    directions_type:"instructions",id:"futo-maps-route"
  };
  await waitForSharedService();
  const payload=await requestJson("https://valhalla1.openstreetmap.de/route",{
    method:"POST",headers:{Accept:"application/json","Content-Type":"application/json","X-Client-Id":VALHALLA_CLIENT_ID},body:JSON.stringify(body)
  },"Valhalla backup router");
  return normaliseOsrmRoute(payload,profile,"Valhalla / OpenStreetMap ("+profile+")");
}
export async function requestCampusRoute(origin,destination,mode="walk"){
  assertPoint(origin,"Starting point");assertPoint(destination,"Destination");
  const selectedMode=mode==="walk"?"walk":"car",profile=selectedMode==="walk"?"foot":"car";
  let primaryError;
  try{return await requestOsrmRoute(origin,destination,profile);}catch(error){primaryError=error;}
  try{return await requestValhallaRoute(origin,destination,selectedMode,profile);}catch(error){
    const first=primaryError instanceof Error?primaryError.message:"The primary router failed.";
    const second=error instanceof Error?error.message:"The backup router failed.";
    throw new Error("Both routing services failed. Primary: "+first+" Backup: "+second+" Check your connection or choose points nearer to mapped roads and paths.");
  }
}
