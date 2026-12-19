import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");

assert.match(app,/const \[liveLocationFollowing,setLiveLocationFollowing\]=useState\(false\)/);
assert.match(app,/const followingCurrentLocation=liveLocationFollowing;/,"Camera-follow state must be separate from route GPS progress");
assert.match(app,/const locationButtonActive=locationMarkerActive\|\|liveLocationFollowing\|\|navigation\?\.status/,"The location button stays highlighted after a one-time position fix");
assert.match(app,/userLocation=\{gps\} liveLocationActive=\{liveLocationActive\|\|navigation\?\.status/);
assert.match(app,/followUserLocation=\{followingCurrentLocation\}/);

const toggleStart=app.indexOf("const toggleLiveLocation=()=>{");
const navigationStart=app.indexOf("const startNavigation=()=>",toggleStart);
assert.ok(toggleStart>=0&&navigationStart>toggleStart,"Live GPS toggle handler must exist");
const toggle=app.slice(toggleStart,navigationStart);
const activeToggleStart=toggle.indexOf("if(liveLocationActive){");
const activeToggleEnd=toggle.indexOf("if(!navigator.geolocation?.watchPosition)",activeToggleStart);
assert.ok(activeToggleStart>=0&&activeToggleEnd>activeToggleStart,"Existing GPS tracking must expose a separate follow toggle");
const routeToggleStart=toggle.indexOf("if(routeTracking){");
const routeToggleEnd=toggle.indexOf("if(liveLocationActive){",routeToggleStart);
assert.ok(routeToggleStart>=0&&routeToggleEnd>routeToggleStart,"Route GPS should expose a separate camera-follow toggle");
const routeToggle=toggle.slice(routeToggleStart,routeToggleEnd);
assert.match(routeToggle,/setLiveLocationFollowing\(shouldFollow\)/,"The location button must toggle camera-follow during route progress");
assert.match(routeToggle,/setNavigation\(current=>current\?\{/,"The route progress panel must describe the map-follow state");
assert.doesNotMatch(routeToggle,/stopNavigation\(\)/,"Toggling map-follow must not stop route GPS progress");
assert.match(toggle,/Route GPS progress is independent from camera-follow/,"Route progress and camera movement must stay independent");
const activeToggle=toggle.slice(activeToggleStart,activeToggleEnd);
assert.match(activeToggle,/setLiveLocationFollowing\(false\)/);
assert.match(activeToggle,/setNotice\("Map follow paused\. Your GPS marker will keep moving live\."\)/);
assert.match(activeToggle,/setLiveLocationFollowing\(true\)/);
assert.doesNotMatch(activeToggle,/stopLiveLocation\(\)/,"Turning map-follow off must not stop the live GPS watch");

assert.match(toggle,/futo-maps-last-location/,"A recent saved location should be reused immediately when available");
assert.match(app,/gpsFixRef\.current/,"GPS fixes should be ordered to prevent stale readings from replacing newer positions");
assert.match(app,/olderThanCurrent/,"Reject late-arriving older GPS fixes");
assert.match(toggle,/getCurrentPosition\(position=>/,"The map GPS button should request a quick one-shot fix");
assert.match(toggle,/enableHighAccuracy:false,timeout:4500,maximumAge:120000/,"The quick path should accept a recent coarse/network cache and allow a bounded fresh estimate");
assert.match(toggle,/watches\.quick=navigator\.geolocation\.watchPosition/,"A quick low-power watcher should run in parallel");
assert.match(toggle,/watches\.precise=navigator\.geolocation\.watchPosition/,"A precise GPS watcher should run in parallel");
assert.match(toggle,/enableHighAccuracy:false,timeout:12000,maximumAge:120000/,"The quick watcher should use the coarse/network provider and allow a useful cache");
assert.match(toggle,/enableHighAccuracy:true,timeout:20000,maximumAge:30000/,"The precise watcher should refine the first position and accept a recent same-mode fix");
assert.match(app,/majorAccuracyRegression/,"A weaker late fix must not replace a fresh, much more accurate position");
assert.match(app,/watches\.quick!==null/,"The coarse watcher should stop after a sufficiently accurate precise fix");
assert.match(app,/navigator\.permissions\.query\(\{name:"geolocation"\}\)/,"A previously granted device location provider should warm before the user taps Locate");
assert.match(app,/enableHighAccuracy:true,timeout:9000,maximumAge:120000/,"Warm the high-accuracy location cache when the user has already granted permission");
assert.match(app,/data-theme="light"/,"The application should remain in light appearance");
assert.doesNotMatch(app,/settingsOpen|setTheme|settings-trigger|settings-dialog|Appearance settings/,"Appearance controls should be removed");
assert.doesNotMatch(map,/DARK_STYLE|themeRef|lastTheme/,"The map should not expose dynamic dark styling");
assert.doesNotMatch(css, /\.settings-|\.app-shell\[data-theme="dark"\]/,"Unused appearance-picker and dark-mode styles should be removed");

const gpsEffectStart=map.indexOf("const showLiveGps=liveLocationActive||followUserLocation;");
assert.ok(gpsEffectStart>=0,"GPS marker must keep its live styling independently of map following");
const gpsEffectEnd=map.indexOf("},[userLocation,liveLocationActive,followUserLocation]);",gpsEffectStart);
assert.ok(gpsEffectEnd>gpsEffectStart,"GPS marker effect dependency list must include both states");
const gpsEffect=map.slice(gpsEffectStart,gpsEffectEnd);
assert.match(gpsEffect,/gpsMarker\.current\.setLngLat\(coordinates\)/);
assert.match(gpsEffect,/if\(followUserLocation\)map\.easeTo/);
assert.doesNotMatch(gpsEffect,/map\.flyTo/,"GPS updates must not automatically move the map outside explicit follow mode");

assert.doesNotMatch(app,/LIVE LOCATION|live-location-pill|Start live location|Stop live location/,"The LIVE LOCATION text pill and wording must be removed");
assert.doesNotMatch(css,/live-location-pill/,"The old LIVE LOCATION pill styling must be removed");


assert.match(app,/className="section-title-row directions-header"/,"Directions panel needs a dedicated sticky header");
assert.match(app,/className="directions-close-button" onClick=\{closeDirectionsPanel\}/,"Directions header needs an obvious close action");
assert.match(app,/const closeDirectionsPanel=\(\)=>\{[\s\S]*?setDirections\(false\);[\s\S]*?setPanel\(false\)/,"Close action must dismiss the entire sidebar on desktop");
assert.match(app,/Keep the selected places and route on the map/,"Closing the directions sidebar should preserve the chosen route");
assert.match(css,/\.directions-header\{position:sticky/,"Close control should remain visible while the directions panel scrolls");
assert.match(css,/\.directions-close-button\{display:grid[\s\S]*?width:38px/,"Desktop close control should have a sufficiently large hit area");

const locateStart=app.indexOf("const locate=(forDirections=false)=>{");
const locateEnd=app.indexOf("const openDirections=()=>",locateStart);
assert.ok(locateStart>=0&&locateEnd>locateStart,"Current-location action must use its fast-first acquisition handler");
const locateHandler=app.slice(locateStart,locateEnd);
assert.match(locateHandler,/futo-maps-last-location/,"Directions current-location should also display a recent saved fix immediately");
assert.match(locateHandler,/enableHighAccuracy:false,timeout:3500,maximumAge:120000/,"Try a recent cached/network position first");
assert.match(locateHandler,/enableHighAccuracy:true,timeout:15000,maximumAge:30000/,"Continue with a recent or newly acquired precise GPS position");
assert.match(locateHandler,/getCurrentPosition\(applyPosition,\(\)=>\{\},quickOptions\)/,"Fast first position must be applied immediately when available");
assert.match(locateHandler,/getCurrentPosition\(applyPosition,handleAccurateError,accurateOptions\)/,"Accurate GPS position must refine the quick location");
assert.match(locateHandler,/locationRequestRef\.current/,"Older location requests must not overwrite the latest request");
assert.match(locateHandler,/if\(forDirections\)\{[\s\S]*?stopLiveLocation\(\)[\s\S]*?setLiveLocationFollowing\(false\)/,"Choosing Current location for directions must stop continuous map-follow");
assert.match(locateHandler,/mapActions\.current\?\.showLocation\?\./,"The one-time GPS fix must centre the map on the user");
assert.doesNotMatch(locateHandler,/watchPosition/,"The directions Current location action must not leave a continuous GPS watch running");
assert.match(app,/className=\{locationButtonActive\?/,"The current-location indicator remains highlighted after map-follow stops");
assert.match(map,/showLocation:\(coordinates\)=>/,"MapCanvas must expose a one-time centre-on-location action");
assert.match(app,/the map remains free to pan/,"Route tracking must not imply that the map camera is locked to GPS");
assert.match(app,/locationMarkerActive\?"Follow my location"/,"A stored location can remain highlighted while the user is free to pan");

console.log("Live GPS verification passed: marker updates continuously, camera follows only when requested, and no LIVE LOCATION pill remains.");
