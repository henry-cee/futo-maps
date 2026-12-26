import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";

const read=path=>readFile(new URL("../"+path,import.meta.url),"utf8");
const [app,map,main,css,sw]=await Promise.all([
  read("src/App.jsx"),
  read("src/components/MapCanvas.jsx"),
  read("src/main.jsx"),
  read("src/styles.css"),
  read("public/sw.js")
]);

assert.doesNotMatch(app,/mapStyleMenuOpen|activeMapStyle|setActiveMapStyle|Layers3|Map layers|map-style-label[^\\n]*>\\s*Satellite/i,
  "The App must not contain a layer selector or satellite option.");
assert.doesNotMatch(app,/basemapMode=/,"App must not pass a selectable basemap mode.");
assert.doesNotMatch(map,/basemapMode|futo-satellite-imagery|World_Imagery|Satellite/i,
  "MapCanvas must not contain satellite basemap code.");
assert.match(map,/const LIGHT_STYLE="https:\/\/tiles\.openfreemap\.org\/styles\/liberty"/,
  "The OpenFreeMap standard map style remains the only basemap.");
assert.doesNotMatch(css,/map-style-control|map-style-menu|map-preview-satellite/,
  "Removed layer-picker styling must not remain.");
assert.match(map,/reportStartupError/,"Map startup errors must be caught and reported.");
assert.match(map,/let handleStyleLoad,refreshAfterResume,handleVisibilityChange/,"Map teardown must share callback scope with setup.");
assert.match(map,/localCampusStyle/,"A failed remote basemap must retain local campus pins.");
assert.match(map,/mapStyleReady/,"Map readiness must be separated from the slower basemap tile load.");
assert.match(css,/\.map-canvas\.maplibregl-map\{position:absolute;inset:0;width:100%;height:100%/,
  "A lazy-loaded MapLibre stylesheet must never collapse the map container.");
assert.match(map,/mapContentRendered/,"Do not stop the watchdog until real basemap features have rendered.");
assert.match(map,/resizeObserver=new ResizeObserver/,"Map dimensions must recover after container changes.");
assert.match(map,/loadTimeout/,"A stalled map must trigger a recoverable startup state.");
assert.match(map,/onStatus\?\.\("error"\)/,"Map initialisation failures must be exposed to the app.");
assert.match(app,/mapStatus==="error"/,"A failed basemap must show an in-app retry prompt.");
assert.match(app,/window\.location\.reload\(\)/,"The map fallback must offer a working reload action.");
assert.match(main,/class AppErrorBoundary extends React\.Component/,"Fatal React render errors must be caught.");
assert.match(main,/static getDerivedStateFromError/,"The error boundary must render a fallback after React errors.");
assert.match(main,/futoRetryNow/,"The app-level fallback must let a user recover by reloading.");

// Every full reload starts from a clean app state and a full-region map view.
assert.doesNotMatch(app,/restoredSession|restoredSelectedPlace|saveSession/,
  "Search, selection and routing state must not be restored after a full refresh.");
assert.match(app,/localStorage\.removeItem\("futo-maps-session-v1"\)/,
  "The previous screen snapshot must be cleared on a full refresh.");
assert.match(app,/localStorage\.removeItem\("futo-maps-camera-v1"\)/,
  "The previous zoomed/panned map camera must be cleared on a full refresh.");
assert.ok(app.includes('const [query,setQuery]=useState("");'),
  "Search must start empty after refresh.");
assert.ok(app.includes('const [directions,setDirections]=useState(false);'),
  "Directions must start closed after refresh.");
assert.match(map,/FUTO_MAP_BOUNDS/,"The map must use the full coverage bounds.");
assert.match(map,/map\.fitBounds\(FUTO_MAP_BOUNDS/,"The complete FUTO and nearby-community area must be fitted at startup.");
assert.match(map,/reset:\(\)=>showCampusOverview\(500\)/,
  "The reset control must restore the complete map overview.");

// The blue GPS marker must not be lost when the first fix arrives before map load.
assert.match(map,/const \[mapReady,setMapReady\]=useState\(false\)/);
assert.match(map,/},\[userLocation,mapReady\]\)/);
assert.match(map,/isWithinMapPanBounds/);

// Returning from Recent Apps must not trigger a service-worker-driven reload.
assert.doesNotMatch(main,/controllerchange|reloadedForWorkerUpdate/,
  "Service-worker activation must not force a page reload.");
assert.ok(map.includes("visibilitychange"),"The map must listen for foreground restoration.");
assert.ok(map.includes("pageshow"),"The map must recover after a page-show restoration.");
assert.ok(map.includes("webglcontextlost"),"The map must detect WebGL context loss.");
assert.ok(map.includes("webglcontextrestored"),"The map must handle WebGL context restoration.");
assert.ok(map.includes("map.resize();"),"The map must resize after returning to the foreground.");
assert.ok(map.includes("map.triggerRepaint();"),"The map must request a fresh frame after returning to the foreground.");
assert.match(sw,/const CACHE="futo-maps-shell-v18"/,"The new release must refresh the installed app shell.");
assert.ok(sw.includes('request.destination==="script"||request.destination==="style"'),"Hashed JS and CSS assets must use cache-first delivery.");
assert.ok(sw.includes("fetchWithTimeout(request,cached?1500:8000)"),"Navigation must fall back to its cached app shell quickly on a weak connection.");
assert.ok(sw.includes("fetchWithTimeout(request,30000,\"default\")"),"A missing app script or stylesheet must have a bounded network wait.");
assert.doesNotMatch(sw,/self\.skipWaiting|self\.clients\.claim/,"Service-worker updates must wait until the existing app session is closed.");
const html=await read("index.html");
assert.match(html,/window\.stop\(\);window\.location\.reload\(\)/,"Retry must immediately stop a stuck load and start a reload.");
assert.match(html,/setTimeout\(fail,8000\)/,"The initial HTML must expose recovery even when JS fails.");
assert.match(html,/Poor network connection/);
assert.match(app,/mapStatus==="limited"\|\|mapStatus==="network"/);
assert.match(app,/futoRetryNow/);
assert.match(sw,/app-assets\.json/);
assert.match(sw,/MAP_CACHE_LIMIT=180/);
assert.doesNotMatch(css,/@import url\("https:\/\/fonts/,"Remote fonts must not block app CSS.");
assert.match(html,/id="startup-splash"/,"The original branded splash must be present before the auth application begins loading.");
assert.ok(html.indexOf('id="startup-splash"')<html.indexOf('src="/src/main.jsx"'));
assert.match(main,/startup-splash-ready/);
assert.doesNotMatch(app,/splashVisible/,"The map must not show a duplicate startup splash after login.");
console.log("Startup verification passed: clean full-refresh state, full-area overview, foreground/WebGL recovery, and map-ready GPS marker.");
