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

console.log("Startup verification passed: one standard basemap, no layer picker/satellite code, guarded map loading, React crash fallback and refreshed PWA shell.");
