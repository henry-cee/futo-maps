import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");

// Refresh starts with no stale screen state or active live tracker.
assert.match(app,/const \[liveLocationRequested,setLiveLocationRequested\]=useState\(false\)/);
assert.match(app,/const \[liveLocationActive,setLiveLocationActive\]=useState\(false\)/);
assert.match(app,/const \[gps,setGps\]=useState\(null\)/);
assert.match(app,/const \[directions,setDirections\]=useState\(false\)/);

// GPS watch is user-initiated, not auto-started on page load.
const watchStart=app.indexOf("const startLiveWatch=()=>{");
const watchEnd=app.indexOf("const installApplication=async()=>",watchStart);
assert.ok(watchStart>=0&&watchEnd>watchStart,"Live location watcher effect must exist");
const watch=app.slice(watchStart,watchEnd);
assert.match(watch,/if\(liveLocationRequested&&"geolocation" in navigator\)startLiveWatch\(\)/);
assert.match(watch,/navigator\.geolocation\.watchPosition\(position=>/);
assert.match(watch,/enableHighAccuracy:true,timeout:20000,maximumAge:5000/);
assert.match(watch,/document\.addEventListener\("visibilitychange",handleVisibility\)/);
assert.match(watch,/navigator\.geolocation\.clearWatch\(liveLocationWatchRef\.current\)/);

// Both explicit actions request the user's location and start live tracking.
const locateStart=app.indexOf("const locate=(forDirections=false)=>{");
const locateEnd=app.indexOf("const openDirections=()=>",locateStart);
assert.ok(locateStart>=0&&locateEnd>locateStart,"Locate handler must exist");
const locate=app.slice(locateStart,locateEnd);
assert.match(locate,/setLiveLocationRequested\(true\)/);
assert.match(locate,/getCurrentPosition\(applyPosition/);
assert.match(locate,/mapActions\.current\?\.showLocation\?\./);
const directionsStart=app.indexOf("const openDirections=()=>");
const directionsEnd=app.indexOf("const closeDirectionsPanel=()=>",directionsStart);
assert.match(app.slice(directionsStart,directionsEnd),/locate\(true\)/,
  "The Directions button must centre on the current position and set the current place as the route origin.");
assert.match(app,/const locationButtonActive=locationState==="loading"/,
  "The live tracker must not latch the location button into an on/follow state.");

// A GPS fix that arrives before map load must still get a marker after load.
assert.match(map,/const \[mapReady,setMapReady\]=useState\(false\)/);
assert.match(map,/setMapReady\(true\)/);
assert.match(map,/},\[userLocation,mapReady\]\)/);
const gpsStart=map.indexOf('el.className="gps-marker";');
const gpsEnd=map.indexOf("},[userLocation,mapReady]);",gpsStart);
assert.ok(gpsStart>=0&&gpsEnd>gpsStart,"GPS marker effect must exist");
const gpsEffect=map.slice(gpsStart,gpsEnd);
assert.match(gpsEffect,/gpsMarker\.current\.setLngLat\(coordinates\)/,
  "Every new GPS fix must move the blue location dot.");
assert.match(gpsEffect,/el\.className="gps-marker"/,
  "The live position uses the plain blue marker without an active-follow indicator.");
assert.doesNotMatch(gpsEffect,/easeTo|flyTo|fitBounds|panTo/,
  "Live GPS fixes must move only the blue marker; map panning and zooming remain under the user's control.");
assert.match(map,/showLocation:\(coordinates\)=>[\s\S]*?map\.easeTo\(/,
  "The explicit locate/directions action may still centre the map on the current position.");
assert.doesNotMatch(map,/gpsTrackingActive/,
  "MapCanvas must not use live GPS state to drive automatic camera following.");
assert.match(map,/isWithinMapPanBounds/);
assert.match(css,/\.gps-marker\{[^}]*background:#2877e6/s);

console.log("Location verification passed: fresh overview until explicitly located, Directions centres and starts live GPS, the blue marker continues updating, and manual map movement is never overridden.");
