import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");

// A default foreground watcher keeps the user's location live without opening Directions.
assert.match(app,/const \[liveLocationActive,setLiveLocationActive\]=useState\(false\)/);
assert.match(app,/const liveLocationWatchRef=useRef\(null\)/);
assert.match(app,/navigator\.geolocation\.watchPosition\(position=>/);
assert.match(app,/enableHighAccuracy:true,timeout:20000,maximumAge:5000/);
assert.match(app,/liveLocationWatchRef\.current=navigator\.geolocation\.watchPosition/);
assert.match(app,/gpsTrackingActive=\{liveLocationActive\|\|navigation\?\.status==="active"\|\|navigation\?\.status==="acquiring"\}/,
  "The normal live watcher must activate the blue/pulsing current-location marker.");
assert.match(app,/document\.addEventListener\("visibilitychange",handleVisibility\)/,
  "Live tracking must pause/resume with foreground visibility.");
assert.match(app,/navigator\.geolocation\.clearWatch\(liveLocationWatchRef\.current\)/,
  "The default live watcher must stop on background/cleanup.");
assert.match(app,/setLiveLocationActive\(inside\)/,
  "The live marker and follow state must reflect whether the fix is inside the FUTO map extent.");
assert.match(app,/actions\.showLocation\?\.\(\[current\.longitude,current\.latitude\]\)/,
  "When the map finishes loading after GPS, it must centre on the latest available position.");
assert.match(app,/const locationButtonActive=liveLocationActive\|\|locationState==="loading"/,
  "The location button must show when live location is active.");

// The manual Locate action remains a fresh one-shot refresh/recenter control.
const locateStart=app.indexOf("const locate=(forDirections=false)=>{");
const locateEnd=app.indexOf("const openDirections=()=>",locateStart);
assert.ok(locateStart>=0&&locateEnd>locateStart,"One-shot Locate handler must remain available");
const locate=app.slice(locateStart,locateEnd);
assert.match(locate,/getCurrentPosition\(applyPosition,\(\)=>\{\},quickOptions\)/);
assert.match(locate,/getCurrentPosition\(applyPosition,handleAccurateError,accurateOptions\)/);
assert.match(locate,/maximumAge:0/);
assert.match(locate,/mapActions\.current\?\.showLocation\?\./);

// Route progress may still maintain its own route-specific watcher.
assert.match(app,/navigationWatchRef\.current=navigator\.geolocation\.watchPosition/);

// A live GPS update must move both the marker and map camera.
const gpsStart=map.indexOf("const markerClass=gpsTrackingActive?");
const gpsEnd=map.indexOf("},[userLocation,gpsTrackingActive]);",gpsStart);
assert.ok(gpsStart>=0&&gpsEnd>gpsStart,"GPS marker effect must exist");
const gpsEffect=map.slice(gpsStart,gpsEnd);
assert.match(gpsEffect,/gpsMarker\.current\.setLngLat\(coordinates\)/);
assert.match(gpsEffect,/if\(gpsTrackingActive&&map\.isStyleLoaded\(\)\)/);
assert.match(gpsEffect,/map\.easeTo\(\{center:coordinates/);
assert.match(map,/showLocation:\(coordinates\)=>[\s\S]*?map\.easeTo\(/);
assert.match(css,/\.live-location-active/);

console.log("Live location verification passed: default foreground GPS watch, live marker and camera follow, background pause/resume, and manual recenter.");
