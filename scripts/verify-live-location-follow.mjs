import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");

assert.doesNotMatch(app,/toggleLiveLocation|liveLocationFollowing|liveLocationWatchRef|setLiveLocationActive/,
  "The general location control must not start a continuous live-location tracker");
assert.equal((app.match(/onClick=\{\(\)=>locate\(false\)\}/g)||[]).length,2,
  "Both mobile and desktop location buttons must request a one-shot location fix");
assert.match(app,/onClick=\{\(\)=>locate\(true\)\}/,
  "The Directions origin shortcut must use the same one-shot location handler");

const locateStart=app.indexOf("const locate=(forDirections=false)=>{");
const locateEnd=app.indexOf("const openDirections=()=>",locateStart);
assert.ok(locateStart>=0&&locateEnd>locateStart,"One-shot location handler must exist");
const locate=app.slice(locateStart,locateEnd);
assert.match(locate,/getCurrentPosition\(applyPosition,\(\)=>\{\},quickOptions\)/,
  "A fast fresh estimate should be requested first");
assert.match(locate,/getCurrentPosition\(applyPosition,handleAccurateError,accurateOptions\)/,
  "A fresh high-accuracy reading should refine the first estimate");
assert.match(locate,/maximumAge:0/,"Locate must request a fresh provider reading instead of stale browser cache");
assert.doesNotMatch(locate,/watchPosition|clearWatch/,"A Locate tap must not create a persistent GPS watch");
assert.match(locate,/age<=30000/,"Only a very recent stored position may be shown immediately");
assert.match(locate,/hasCenteredOnLocation/,"One tap may centre the map only once");
assert.match(locate,/mapActions\.current\?\.showLocation\?\./,"A valid fix must centre the map once");
assert.match(locate,/setLocationMarkerActive\(true\)/,"The blue location indicator remains active after a valid fix");
assert.match(app,/const locationButtonActive=locationState==="loading";/,"The location button is highlighted only while a one-shot request is in progress");
assert.match(app,/locationState==="loading"\?"Getting current location":"Show my current location"/,"The button returns to its off appearance after the location request completes");
assert.match(app,/setLocationMarkerActive\(true\)/,"The saved map marker remains visible independently of the button state");
assert.match(app,/gpsTrackingActive=\{navigation\?\.status==="active"\|\|navigation\?\.status==="acquiring"\}/,
  "Only route guidance may keep a separate GPS progress watch");
assert.match(app,/navigationWatchRef\.current=navigator\.geolocation\.watchPosition/,
  "Follow route with GPS keeps its own route-progress watcher");

const mapAction=map.slice(map.indexOf("showLocation:(coordinates)=>"),map.indexOf("clearInspectionMarker:",map.indexOf("showLocation:(coordinates)=>")));
assert.match(mapAction,/map\.easeTo\(/,"The explicit Locate action should centre the map");
const gpsStart=map.indexOf("const markerClass=gpsTrackingActive?");
const gpsEnd=map.indexOf("},[userLocation,gpsTrackingActive]);",gpsStart);
assert.ok(gpsStart>=0&&gpsEnd>gpsStart,"GPS marker effect must exist");
const gpsEffect=map.slice(gpsStart,gpsEnd);
assert.match(gpsEffect,/gpsMarker\.current\.setLngLat\(coordinates\)/);
assert.doesNotMatch(gpsEffect,/easeTo|flyTo|followUserLocation/,
  "GPS marker refreshes must never pull the map camera");
assert.doesNotMatch(map,/followUserLocation|liveLocationActive/,
  "MapCanvas must not retain the old continuous camera-follow interface");
assert.match(css,/\.live-location-active/,"The blue location marker state styling must remain available");

console.log("Location control verification passed: one-shot Locate, temporary button loading state, persistent map marker, and unrestricted manual map movement.");
