import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {classifySession,getDeviceId} from "../src/lib/accountSession.js";
const id="b90c49f1-d7ae-4b98-a2e7-74bc14ca3897",other="b90c49f1-d7ae-4b98-a2e7-74bc14ca3898";
const snap=(deviceId,authTime,fromCache=false,hasPendingWrites=false,exists=true)=>({metadata:{fromCache,hasPendingWrites},exists:()=>exists,data:()=>({deviceId,authTime})});
assert.equal(classifySession(snap(id,10),id,10),"active");
assert.equal(classifySession(snap(other,11),id,10),"displaced");
assert.equal(classifySession(snap(id,10,true),id,10),"checking");
assert.equal(classifySession(snap(id,10,false,true),id,10),"checking");
assert.equal(classifySession(snap(id,11),id,10),"displaced");
assert.equal(classifySession(snap(id,10,false,false,false),id,10),"displaced");
const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
assert.equal(getDeviceId(storage),getDeviceId(storage));
const [main,gate,app,rules]=await Promise.all(["src/main.jsx","src/AuthGate.jsx","src/App.jsx","firestore.rules"].map(f=>readFile(f,"utf8")));
assert.match(main,/<AuthGate\s*\/>/);assert.match(gate,/import\("\.\/App\.jsx"\)/);assert.match(gate,/lazy\(loadMap\)/);
assert.match(app,/mobile-actions"><AccountButton/);assert.match(app,/map-tool-button.*locate\(false\)/);
assert.match(rules,/request.auth.uid == uid/);assert.match(rules,/request.auth.token.email_verified == true/);
assert.doesNotMatch(gate,/Checking your account|Checking your session/);
assert.match(gate,/className="account-page"/);assert.match(gate,/role="alertdialog"/);assert.match(gate,/getIdTokenResult\(user\)/);
console.log("Auth checks passed: server-confirmed active session, displacement, cache lock, stable device key, protected map entry and retained GPS control.");

const homeModule=await import("../src/lib/homeLocation.js");
const {validHomePoint,normalizeHomePoint,homeCoordinates,privateHomePlace,HOME_PLACE_ID}=homeModule;
assert.equal(validHomePoint({latitude:5.3854,longitude:6.996}),true);
for(const invalid of [{latitude:90,longitude:6.996},{latitude:5.3854,longitude:9},{latitude:"5.3854",longitude:6.996},null,{latitude:NaN,longitude:6.996}]){
  assert.equal(validHomePoint(invalid),false);assert.equal(normalizeHomePoint(invalid),null);
}
assert.deepEqual(normalizeHomePoint({latitude:5.38541234,longitude:6.99612345}),{latitude:5.385412,longitude:6.996123});
assert.deepEqual(homeCoordinates({latitude:5.3854,longitude:6.996}),[6.996,5.3854]);
assert.deepEqual(privateHomePlace({latitude:5.3854,longitude:6.996}),{id:HOME_PLACE_ID,name:"Home",kind:"Private saved location",coordinates:[6.996,5.3854]});
assert.match(rules,/match \/homes\/\{uid\} \{[\s\S]*?allow get, delete: if currentSession\(uid\)/);
assert.match(rules,/request.resource.data.latitude >= 5\.3650[\s\S]*?request.resource.data.longitude <= 7\.0650/);
assert.match(gate,/doc\(db,"homes",uid\)/);assert.match(gate,/snapshot.metadata.fromCache\|\|snapshot.metadata.hasPendingWrites/);
assert.match(gate,/setDoc\(reference,\{\.\.\.point,updatedAt:serverTimestamp\(\)\}\)/);
assert.match(app,/originMode==="home"\?savedHomeCoordinates/);
assert.match(app,/isHomeDestination\?savedHomeCoordinates/);
assert.match(app,/Start from Home/);assert.match(app,/Go to Home/);
assert.match(app,/homePicker.onPick\(point\);return;/,"Home map taps must not change routing endpoints");
console.log("Private Home checks passed: regional bounds, account-only storage, exact coordinates, both route endpoints, separate map picker.");

const avatarComponent=await readFile("src/components/AccountAvatar.jsx","utf8");
assert.doesNotMatch(gate,/changeAvatar|processAvatar|avatarDataUrl|doc\(db,"profiles"|type="file"/,"Account must not upload or read stored profile photos.");
assert.match(avatarComponent,/account\?\.photoURL/,"Use existing sign-in provider photo without duplicating it.");
assert.doesNotMatch(avatarComponent,/account\?\.avatar/);
assert.match(rules,/match \/profiles\/\{uid\} \{[\s\S]*?allow create, update: if false;/,"Old app versions must not be able to upload pictures.");
console.log("Profile storage checks passed: no upload input, no image reads or writes, provider photo or initials retained.");
