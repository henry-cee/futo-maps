import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");

// Live GPS starts automatically as soon as FUTO MAPS opens.
assert.match(app,/const \[liveLocationRequested,setLiveLocationRequested\]=useState\(true\)/);
assert.match(app,/const \[gps,setGps\]=useState\(\(\)=>readRecentGpsFix\(\)\)/);
assert.match(app,/age>120000\)return null/,"A recent cached fix should make the marker appear immediately on re-entry.");
const watchStart=app.indexOf("const startLiveWatch=()=>{");
const watchEnd=app.indexOf("const installApplication=async()=>",watchStart);
assert.ok(watchStart>=0&&watchEnd>watchStart,"The continuous live GPS watcher must exist.");
const watch=app.slice(watchStart,watchEnd);
assert.match(watch,/if\(liveLocationRequested&&"geolocation" in navigator\)startLiveWatch\(\)/,
  "The watcher must start on page entry, not wait for a button tap.");
assert.match(watch,/navigator\.geolocation\.watchPosition\(position=>/);
assert.match(watch,/enableHighAccuracy:true,timeout:10000,maximumAge:60000/,
  "The watcher should accept a recent provider fix quickly, then keep receiving fresh fixes.");
assert.match(watch,/document\.addEventListener\("visibilitychange",handleVisibility\)/);
assert.match(watch,/navigator\.geolocation\.clearWatch\(liveLocationWatchRef\.current\)/);

// A granted permission must turn the warm-up requests into usable marker fixes.
const warmStart=app.indexOf("const acceptWarmFix=(position,finish)=>{");
const warmEnd=app.indexOf("const onVisible=()=>",warmStart);
assert.ok(warmStart>=0&&warmEnd>warmStart,"The warm provider flow must be present.");
const warm=app.slice(warmStart,warmEnd);
assert.match(warm,/persistGpsFix\(position\)/,"Warm-up positions must be saved and displayed, not discarded.");
assert.match(warm,/timeout:2500,maximumAge:120000/,"Use a quick cached/coarse location request on app entry.");
assert.match(warm,/timeout:2500,maximumAge:120000/,"Use a fast cached/network-assisted location request on app entry.");
assert.doesNotMatch(warm,/enableHighAccuracy:true/,"The continuous high-accuracy watcher must be the only active precision request.");
assert.match(warm,/permissionStatus\.addEventListener\?\.\("change",onPermissionChange\)/,
  "If permission is granted after entry, the provider should warm immediately.");
// Permission changes after the initial prompt must restart continuous tracking.
assert.match(app,/const liveLocationRestartRef=useRef\(null\)/);
assert.match(app,/liveLocationRestartRef\.current\?\.\(\)/,
  "A later permission grant must restart a watcher that previously failed.");
assert.match(app,/const restartLiveWatch=\(\)=>\{/);
const warmSectionStart=app.indexOf("const warmLocationProvider=async()=>{");
const warmSectionEnd=app.indexOf("const onVisible=()=>",warmSectionStart);
const warmSection=app.slice(warmSectionStart,warmSectionEnd);
assert.match(warmSection,/liveLocationPermissionDeniedRef\.current=false/);
assert.match(warmSection,/navigator\.geolocation\.getCurrentPosition\(/);
assert.doesNotMatch(warmSection,/enableHighAccuracy:true/,
  "Do not run a second competing high-accuracy one-shot request alongside the live watch.");
// Starting or refreshing GPS must never zoom the opening map away from its overview.
const readyStart=app.indexOf("const onMapReady=useCallback((actions)=>{");
const readyEnd=app.indexOf("const toggleSaved=",readyStart);
assert.ok(readyStart>=0&&readyEnd>readyStart,"Map-ready handler must exist.");
const ready=app.slice(readyStart,readyEnd);
assert.match(ready,/pendingLocationCenterRef\.current/);
assert.doesNotMatch(ready,/latestGpsRef\.current|centerMapOnLocation\(\[current\./,
  "A location fix on initial map load must not automatically zoom the camera.");
assert.match(map,/showCampusOverview\(0\)/,
  "On entry, the map must continue to start zoomed out at full-area coverage.");

// The location button is a momentary recenter action; it never stays highlighted.
assert.match(app,/const locationButtonActive=false/);
assert.match(app,/const locationButtonLabel="Show my current location"/);
assert.match(app,/const centerMapOnLocation=useCallback\(\(coordinates\)=>/);
assert.match(app,/pendingLocationCenterRef\.current=coordinates/,
  "A location-button tap before map load must recenter as soon as the map becomes ready.");
const locateStart=app.indexOf("const locate=(forDirections=false)=>{");
const locateEnd=app.indexOf("const openDirections=()=>",locateStart);
assert.ok(locateStart>=0&&locateEnd>locateStart,"Locate handler must exist.");
const locate=app.slice(locateStart,locateEnd);
assert.match(locate,/inMemoryAge<=30000/,"The manual button must not centre on an outdated saved position.");
assert.match(locate,/age<=30000/,"The manual button must not centre on an outdated persisted position.");
assert.match(locate,/timeout:2500,maximumAge:60000/,"Manual locate should use the quick provider cache before waiting for high accuracy.");
assert.match(locate,/centerMapOnLocation\(coordinates\)/,
  "A manual locate tap must centre on the latest available position immediately.");
assert.match(locate,/setLiveLocationRequested\(true\)/);
const directionsStart=app.indexOf("const openDirections=()=>");
const directionsEnd=app.indexOf("const closeDirectionsPanel=()=>",directionsStart);
assert.match(app.slice(directionsStart,directionsEnd),/locate\(true\)/,
  "Directions must still use the current GPS fix as the route origin.");

// Every GPS fix moves only the blue marker, never the map camera.
assert.match(map,/const \[mapReady,setMapReady\]=useState\(false\)/);
assert.match(map,/mapStyleReady=true;[\s\S]*?setMapReady\(true\)/,
  "The live marker must be allowed to render as soon as the map style loads, not after all map tiles.");
assert.match(map,/},\[userLocation,mapReady\]\)/);
const gpsStart=map.indexOf('el.className="gps-marker";');
const gpsEnd=map.indexOf("},[userLocation,mapReady]);",gpsStart);
assert.ok(gpsStart>=0&&gpsEnd>gpsStart,"GPS marker effect must exist.");
const gpsEffect=map.slice(gpsStart,gpsEnd);
assert.match(gpsEffect,/gpsMarker\.current\.setLngLat\(coordinates\)/);
assert.doesNotMatch(gpsEffect,/easeTo|flyTo|fitBounds|panTo/,
  "Live position updates must never override user map panning or zoom.");
assert.match(map,/showLocation:\(coordinates\)=>[\s\S]*?map\.easeTo\(/,
  "Only the explicit locate action may centre the map.");
assert.doesNotMatch(map,/gpsTrackingActive/);
assert.match(map,/isWithinMapPanBounds/);
assert.match(css,/\.gps-marker\{[^}]*background:#2877e6/s);

console.log("Live location verification passed: GPS starts on entry, overview stays zoomed out, the button recentres then stays off, and the live blue marker continues moving without camera-follow.");
