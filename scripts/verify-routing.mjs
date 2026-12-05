import assert from "node:assert/strict";
import {requestCampusRoute} from "../src/lib/routing.js";

const successfulPayload={code:"Ok",routes:[{geometry:{type:"LineString",coordinates:[[6.9847783,5.4022068],[6.9855,5.401],[6.99229,5.38336]]},distance:1400,duration:900,legs:[{steps:[{distance:500,name:"Campus Road",maneuver:{type:"turn",modifier:"right"}},{distance:900,name:"Academic Road",maneuver:{type:"arrive"}}]}]}]};
let originalFetch=globalThis.fetch,originalNow=Date.now,now=100000;
const calls=[];
Date.now=()=>{const value=now;now+=1500;return value;};
try{
  globalThis.fetch=async(url,options={})=>{
    calls.push({url:String(url),options});
    return new Response(JSON.stringify(successfulPayload),{status:200,headers:{"Content-Type":"application/json"}});
  };
  const foot=await requestCampusRoute([6.9847783,5.4022068],[6.99229,5.38336],"walk");
  assert.equal(foot.profile,"foot");
  assert.ok(calls[0].url.includes("/routed-foot/route/v1/driving/"),"Walking must call the foot routing profile");
  assert.equal(foot.geometry.coordinates.length,3);
  assert.ok(foot.steps.some(step=>step.instruction.includes("Turn right")));

  calls.length=0;
  const car=await requestCampusRoute([6.9847783,5.4022068],[6.99229,5.38336],"transport");
  assert.equal(car.profile,"car");
  assert.ok(calls[0].url.includes("/routed-car/route/v1/driving/"),"Road/vehicle must call the car routing profile");

  calls.length=0;
  globalThis.fetch=async(url,options={})=>{
    calls.push({url:String(url),options});
    if(String(url).includes("routing.openstreetmap.de"))return new Response("temporarily unavailable",{status:503});
    return new Response(JSON.stringify(successfulPayload),{status:200,headers:{"Content-Type":"application/json"}});
  };
  const backup=await requestCampusRoute([6.9847783,5.4022068],[6.99229,5.38336],"walk");
  assert.ok(calls[1].url.includes("valhalla1.openstreetmap.de/route"),"A failed primary route must invoke the Valhalla fallback");
  assert.equal(JSON.parse(calls[1].options.body).costing,"pedestrian");
  assert.equal(calls[1].options.headers["X-Client-Id"],"futo-maps.github.io");
  assert.ok(backup.source.includes("Valhalla"));

  await assert.rejects(()=>requestCampusRoute([6,5],[6.99,5.39],"walk"),/outside/);
  console.log("Routing verification passed: walking profile, road profile, Valhalla fallback and FUTO and nearby-community regional extent guards.");
}finally{
  globalThis.fetch=originalFetch;
  Date.now=originalNow;
}
