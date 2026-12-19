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

// Keep the restored original single-basemap experience; no layer picker or satellite code remains.
assert.doesNotMatch(app,/mapStyleMenuOpen|activeMapStyle|setActiveMapStyle|Layers3|Images|Map layers|map-style-label[^\\n]*>\\s*Satellite/i,
  "The App must not contain the layer selector or satellite option.");
assert.doesNotMatch(app,/basemapMode=/,"App must not pass a selectable basemap mode.");
assert.doesNotMatch(map,/basemapMode|futo-satellite-imagery|World_Imagery|Satellite/i,
  "MapCanvas must not contain satellite basemap code.");
assert.match(map,/const LIGHT_STYLE="https:\/\/tiles\.openfreemap\.org\/styles\/liberty"/,
  "The original OpenFreeMap standard map style must remain the only basemap.");
assert.doesNotMatch(css,/map-style-control|map-style-menu|map-preview-satellite/,
  "Removed layer-picker styling must not remain.");
assert.match(map,/reportStartupError/,"Map startup errors must be caught and reported.");
assert.match(map,/loadTimeout/,"A stalled map must trigger a recoverable startup state.");
assert.match(map,/onStatus\?\.\("error"\)/,"Map initialisation failures must be exposed to the app.");
assert.match(app,/mapStatus==="error"/,"A failed basemap must show an in-app retry prompt.");
assert.match(app,/window\.location\.reload\(\)/,"The map fallback must offer a working reload action.");
assert.match(main,/class AppErrorBoundary extends React\.Component/,"Fatal React render errors must be caught.");
assert.match(main,/static getDerivedStateFromError/,"The error boundary must render a fallback after React errors.");
assert.match(main,/Reload FUTO MAPS/,"The app-level fallback must let a user recover by reloading.");
assert.match(sw,/futo-maps-shell-v6/,"Installed apps must receive a refreshed app-shell cache.");
assert.doesNotMatch(sw,/futo-maps-shell-v5/,"The previous shell cache must be retired.");

// Returning from Recent Apps must not trigger a service-worker-driven reload.
assert.doesNotMatch(main,/controllerchange|reloadedForWorkerUpdate/,
  "Service-worker activation must not force a page reload.");
assert.ok(map.includes("visibilitychange"),"The map must listen for foreground restoration.");
assert.ok(map.includes("pageshow"),"The map must recover after a page-show restoration.");
assert.ok(map.includes("webglcontextlost"),"The map must detect WebGL context loss.");
assert.ok(map.includes("webglcontextrestored"),"The map must handle WebGL context restoration.");
assert.ok(map.includes("map.resize();"),"The map must resize after returning to the foreground.");
assert.ok(map.includes("map.triggerRepaint();"),"The map must request a fresh frame after returning to the foreground.");
assert.ok(map.includes("futo-maps-camera-v1"),"The map camera must survive page recreation.");
assert.ok(map.includes("skipInitialPlaceFlyRef")&&map.includes("skipInitialRouteFitRef"),"Restoring a saved camera must not be overridden by automatic place or route camera animations.");
assert.ok(app.includes("futo-maps-session-v1"),"The app must persist a recoverable screen snapshot.");
assert.ok(app.includes('window.addEventListener("pagehide",saveSession)'),"The app must save its screen when hidden or discarded.");
assert.ok(sw.includes('request.destination==="script"||request.destination==="style"'),"Hashed JS and CSS assets must use cache-first delivery.");
assert.ok(sw.includes("fetchWithTimeout"),"App-shell requests must have a bounded network wait and cache fallback.");
assert.doesNotMatch(sw,/self\.skipWaiting|self\.clients\.claim/,"Service-worker updates must wait until the existing app session is closed instead of taking over a live background page.");
console.log("Startup verification passed: guarded startup, no forced service-worker reload, foreground/WebGL recovery, and persisted screen/camera state.");
