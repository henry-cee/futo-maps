import assert from "node:assert/strict";
import vm from "node:vm";
import {readFile} from "node:fs/promises";
const html=await readFile(new URL("../index.html",import.meta.url),"utf8");
const inline=html.match(/<script>\s*([\s\S]+?)<\/script>/)[1];
function startup(online=true){
 let calls=[],timers=[],listeners={},button={textContent:"Retry",disabled:false,addEventListener:(e,f)=>button.click=f},warning={hidden:true};
 const splash={isConnected:true,classList:{contains:()=>false}};
 const window={addEventListener:(e,f)=>listeners[e]=f,removeEventListener:(e)=>delete listeners[e],stop:()=>calls.push("stop"),location:{reload:()=>calls.push("reload")}};
 const document={getElementById:id=>({"startup-splash":splash,"startup-network":warning,"startup-retry":button}[id])};
 vm.runInNewContext(inline,{window,document,navigator:{onLine:online},setTimeout:(f,ms)=>{timers.push({f,ms});return 1;},clearTimeout:()=>calls.push("clear")});
 return {calls,timers,listeners,button,warning,window};
}
const slow=startup();assert.equal(slow.warning.hidden,true);assert.equal(slow.timers[0].ms,8000);slow.timers[0].f();assert.equal(slow.warning.hidden,false);
slow.button.click();assert.deepEqual(slow.calls,["stop","reload"]);assert.equal(slow.button.disabled,true);
const broken=startup();broken.listeners.error({target:{tagName:"SCRIPT",type:"module"}});assert.equal(broken.warning.hidden,false);
const offline=startup(false);assert.equal(offline.warning.hidden,false);
const good=startup();good.window.futoStartupReady();assert(!good.listeners.error);assert.equal(good.warning.hidden,true);
console.log("Network splash recovery: stalled JS, failed JS, offline, one-tap reload and successful startup passed.");

const sw=await readFile(new URL("../public/sw.js",import.meta.url),"utf8");
const handlers={},buckets=new Map(),scope="https://example.test/futo-maps/",key=r=>typeof r==="string"?new URL(r,scope).href:r.url;
const bucket=name=>{if(!buckets.has(name))buckets.set(name,new Map());const map=buckets.get(name);return{
 match:async r=>map.get(key(r))?.clone(),put:async(r,response)=>map.set(key(r),response.clone()),keys:async()=>[...map.keys()].map(url=>new Request(url)),delete:async r=>map.delete(key(r))
};};
let requests=[],fail=false;
const caches={open:async n=>bucket(n),match:async request=>{for(const n of buckets.keys()){const r=await bucket(n).match(request);if(r)return r;}}};
vm.runInNewContext(sw,{self:{location:{origin:"https://example.test"},registration:{scope},addEventListener:(n,f)=>handlers[n]=f},caches,URL,Request,Response,AbortController,setTimeout,clearTimeout,fetch:async(r)=>{requests.push(key(r));if(fail)throw Error("network failed");return new Response("public asset");}});
async function request(url,mode="cors",destination=""){
 let response,background=[];
 handlers.fetch({request:{url,method:"GET",mode,destination},respondWith:p=>response=p,waitUntil:p=>background.push(p)});
 if(!response)return null;
 const result=await response;await Promise.all(background);return result;
}
const publicTile="https://tiles.openfreemap.org/planet/2026/12/123/456.pbf";
assert.equal(await (await request(publicTile)).text(),"public asset");
fail=true;assert.equal(await (await request(publicTile)).text(),"public asset");assert.equal(requests.length,1);
assert.equal(await request("https://firestore.googleapis.com/v1/projects/futo-maps/databases"),null);
assert.equal(await request("https://identitytoolkit.googleapis.com/v1/accounts:lookup"),null);
assert.equal(await request("https://routing.openstreetmap.de/routed-foot/route/v1/driving/test"),null);
await bucket("futo-maps-shell-v17").put("./index.html",new Response("cached app splash"));
assert.equal(await (await request(scope,"navigate")).text(),"cached app splash");
console.log("Network cache checks: public tiles reusable; private authentication and routes never intercepted; cached navigation recovers.");
