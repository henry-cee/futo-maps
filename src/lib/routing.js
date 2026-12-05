import {isWithinFutoMapArea} from "../data/campusBoundary.js";
let lastRequestAt = 0;

function assertPoint(point,label){
  if(!Array.isArray(point)||point.length<2||!Number.isFinite(point[0])||!Number.isFinite(point[1]))throw new Error(label+" has no mapped coordinate. Choose a point directly on the map.");
  if(!isWithinFutoMapArea(point))throw new Error(label+" is outside the FUTO and nearby-community coverage area.");
}
function instructionFor(step){
  const maneuver=step.maneuver||{};
  const road=step.name?" onto "+step.name:"";
  const modifier=maneuver.modifier?" "+maneuver.modifier.replace(/_/g,""):"";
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
export async function requestCampusRoute(origin,destination,mode="walk"){
  assertPoint(origin,"Starting point");assertPoint(destination,"Destination");
  const profile=mode==="walk"?"foot":"car";
  const routeUrl="https://routing.openstreetmap.de/routed-"+profile+"/route/v1/driving/"+origin.join(",")+";"+destination.join(",")+"?overview=full&geometries=geojson&steps=true&alternatives=false";
  const waitMs=Math.max(0,1100-(Date.now()-lastRequestAt));
  if(waitMs)await new Promise(resolve=>setTimeout(resolve,waitMs));
  lastRequestAt=Date.now();
  let response;
  try{response=await fetch(routeUrl,{headers:{Accept:"application/json"}});}
  catch{throw new Error("The routing service could not be reached. Check your internet connection and try again.");}
  if(!response.ok)throw new Error("The public routing service is temporarily unavailable (HTTP "+response.status+").");
  let payload;
  try{payload=await response.json();}
  catch{throw new Error("The routing service returned an unreadable response. Please try again.");}
  const route=payload.routes&&payload.routes[0];
  if(payload.code!=="Ok"||!route||!route.geometry||!Array.isArray(route.geometry.coordinates)||route.geometry.coordinates.length<2)
    throw new Error("No mapped "+(profile==="foot"?"walking path":"road")+" route was found between these points. Try a point closer to a mapped road or path.");
  const steps=(route.legs||[]).flatMap(leg=>leg.steps||[]).map(step=>({instruction:instructionFor(step),distanceMeters:Number(step.distance)||0})).filter(step=>step.instruction);
  return {geometry:route.geometry,distanceMeters:Number(route.distance)||0,durationSeconds:Number(route.duration)||0,profile,steps,source:"FOSSGIS OSRM using OpenStreetMap road/path data"};
}
