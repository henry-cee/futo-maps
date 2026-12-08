import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");

assert.match(app,/const \[liveLocationFollowing,setLiveLocationFollowing\]=useState\(false\)/);
assert.match(app,/const followingCurrentLocation=liveLocationFollowing\|\|navigation\?\.status/);
assert.match(app,/userLocation=\{gps\} liveLocationActive=\{liveLocationActive\} followUserLocation=\{followingCurrentLocation\}/);

const toggleStart=app.indexOf("const toggleLiveLocation=()=>{");
const navigationStart=app.indexOf("const startNavigation=()=>",toggleStart);
assert.ok(toggleStart>=0&&navigationStart>toggleStart,"Live GPS toggle handler must exist");
const toggle=app.slice(toggleStart,navigationStart);
const activeToggleStart=toggle.indexOf("if(liveLocationActive){");
const activeToggleEnd=toggle.indexOf("if(!navigator.geolocation?.watchPosition)",activeToggleStart);
assert.ok(activeToggleStart>=0&&activeToggleEnd>activeToggleStart,"Existing GPS tracking must expose a separate follow toggle");
const activeToggle=toggle.slice(activeToggleStart,activeToggleEnd);
assert.match(activeToggle,/setLiveLocationFollowing\(false\)/);
assert.match(activeToggle,/setNotice\("Map follow paused\. Your GPS marker will keep moving live\."\)/);
assert.match(activeToggle,/setLiveLocationFollowing\(true\)/);
assert.doesNotMatch(activeToggle,/stopLiveLocation\(\)/,"Turning map-follow off must not stop the live GPS watch");

assert.match(toggle,/futo-maps-last-location/,"A recent saved location should be reused immediately when available");
assert.match(app,/gpsFixRef\.current/,"GPS fixes should be ordered to prevent stale readings from replacing newer positions");
assert.match(app,/olderThanCurrent/,"Reject late-arriving older GPS fixes");
assert.match(toggle,/getCurrentPosition\(position=>/,"The map GPS button should request a quick one-shot fix");
assert.match(toggle,/enableHighAccuracy:false,timeout:1000,maximumAge:60000/,"The fast path should use cached/network location with a one-second timeout");
assert.match(toggle,/watchPosition\(position=>/,"Continuous high-accuracy GPS should refine the quick fix");
assert.match(toggle,/timeout:15000,maximumAge:15000/,"The high-accuracy watch should accept a recent cached fix");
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


const locateStart=app.indexOf("const locate=(forDirections=false)=>{");
const locateEnd=app.indexOf("const openDirections=()=>",locateStart);
assert.ok(locateStart>=0&&locateEnd>locateStart,"Current-location action must use its fast-first acquisition handler");
const locateHandler=app.slice(locateStart,locateEnd);
assert.match(locateHandler,/futo-maps-last-location/,"Directions current-location should also display a recent saved fix immediately");
assert.match(locateHandler,/enableHighAccuracy:false,timeout:1000,maximumAge:60000/,"Try a recent cached/network position with a one-second fast-path bound");
assert.match(locateHandler,/enableHighAccuracy:true,timeout:18000,maximumAge:15000/,"Continue with a precise GPS position in parallel");
assert.match(locateHandler,/getCurrentPosition\(applyPosition,\(\)=>\{\},quickOptions\)/,"Fast first position must be applied immediately when available");
assert.match(locateHandler,/getCurrentPosition\(applyPosition,handleAccurateError,accurateOptions\)/,"Accurate GPS position must refine the quick location");
assert.match(locateHandler,/locationRequestRef\.current/,"Older location requests must not overwrite the latest request");

console.log("Live GPS verification passed: marker updates continuously, camera follows only when requested, and no LIVE LOCATION pill remains.");
