import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

const app=readFileSync(new URL("../src/App.jsx",import.meta.url),"utf8");
const map=readFileSync(new URL("../src/components/MapCanvas.jsx",import.meta.url),"utf8");
const css=readFileSync(new URL("../src/styles.css",import.meta.url),"utf8");

assert.match(map,/onMapLongPress/,"MapCanvas must accept the map-inspection callback");
assert.match(map,/getMapFeatureAtPoint/,"Map inspection must resolve the actual rendered building, POI or FUTO place");
assert.match(map,/feature\.source==="futo-osm-campus"/,"FUTO-owned mapped pins must take priority over the generic basemap");
assert.match(map,/sourceLayer==="building"\|\|sourceLayer==="poi"/,"Named basemap buildings and POIs must be inspectable");
assert.doesNotMatch(map,/handleFeatureClick/,"An ordinary map tap must never open the coordinate inspector");
assert.match(map,/canvas\.addEventListener\("pointerdown",handlePointerDown\)/,"Inspection must begin from a deliberate pointer press");
assert.match(map,/onMapLongPress\(\{longitude:lngLat\.lng,latitude:lngLat\.lat,mapFeature\}\)/,"The inspector must only receive the held map point after the long-press timer");
assert.match(map,/pointerdown/,"Map inspection must respond to touch and pointer presses");
assert.match(map,/setTimeout\(\(\)=>\{/,"A hold timer must distinguish a long press from a normal tap");
assert.match(map,/},650\)/,"The inspection action must require a deliberate hold");
assert.match(map,/Math\.hypot\(event\.clientX-start\.x,event\.clientY-start\.y\)>12/,"Dragging must cancel long-press inspection");
assert.match(map,/map\.unproject\(/,"The pressed screen point must be converted to geographic coordinates");
assert.match(map,/inspectionMarker\.current=new Marker/,"The inspected point must be visibly marked on the map");
assert.match(map,/if\(!map\|\|pickMode\|\|!onMapLongPress\)return/,"Long press must not interfere with route endpoint pick mode");

assert.doesNotMatch(app,/activeMapStyle|setActiveMapStyle|mapStyleMenuOpen|Layers3|Map layers/,"The restored app must not have a basemap selector or layer button.");
assert.doesNotMatch(map,/basemapMode|futo-satellite-imagery|World_Imagery/,"MapCanvas must use the fixed standard basemap only.");
assert.match(app,/onMapLongPress=\{inspectMapPoint\}/,"App must receive map inspection points");
assert.match(app,/haversineDistanceKm\(pressedPoint/,"The nearest catalogue place must be calculated by geographic distance");
assert.match(app,/const featureName=mapFeature\?\.fullName\|\|mapFeature\?\.name\|\|null/,"The inspector must prefer the expanded full place name, then fall back to the basemap label");
assert.match(map,/fullName:properties\.fullName\|\|null/,"Mapped FUTO GeoJSON features must carry their expanded full name into map inspection");
assert.match(app,/placeName,/,"The inspector must show the selected building or place name before its coordinates");
assert.match(app,/!place\.mapPinAliasOf/,"Alias records should not outrank canonical mapped places");
assert.match(app,/mapInspection\.latitude\.toFixed\(6\)/,"Pressed latitude must be shown clearly");
assert.match(app,/mapInspection\.longitude\.toFixed\(6\)/,"Pressed longitude must be shown clearly");
assert.match(app,/mapInspection\.nearest\.coordinates\[1\]\.toFixed\(6\)/,"Nearest-place coordinates must be displayed as latitude, longitude");
assert.match(app,/copyMapInspectionCoordinates/,"The pressed coordinates must be copyable");
assert.match(app,/toFixed\(6\)\+"\\nLongitude: "\+/,"Copied coordinates must use a real line break between latitude and longitude");
assert.match(app,/Open place details/,"A recognized catalogue place must be openable from the inspector");
assert.doesNotMatch(app,/notice-toast|map-bottom-note/,"Unnecessary floating bottom notification bars must be removed");
assert.match(app,/const setNotice=\(\)=>\{\}/,"Transient GPS/status notices must no longer create bottom toast messages");
assert.match(app,/mapInspection\.placeName/,"The inspector must lead with the actual feature name");
assert.match(css,/\.map-inspection-card/,"The inspector must have a dedicated visible panel");
assert.match(css,/\.map-inspection-marker/,"The selected point must have a visible map marker");
assert.ok(!css.includes(".notice-toast")&&!css.includes(".map-bottom-note"),"Unused floating bottom message-bar styles must be removed");
assert.match(css,/\.map-inspection-place/,"The identified place name must be visually prominent ahead of its coordinates");
assert.match(css,/@media\(max-width:760px\)\{\.map-inspection-card/,"The inspector must adapt to phone screens");




assert.match(app,/className="desktop-panel-close" onClick=\{\(\)=>setPanel\(false\)\}/,"Desktop sidebar must have a close X control that collapses the panel");
assert.match(app,/className="desktop-panel-open" onClick=\{\(\)=>setPanel\(true\)\}/,"Desktop users must be able to reopen the sidebar after closing it");
assert.match(css,/\.desktop-panel-close/,"Desktop sidebar close control must be styled");
assert.match(css,/\.desktop-panel-open/,"Desktop sidebar reopen control must be styled");
assert.match(css,/@media\(max-width:760px\)\{\.desktop-panel-close,\.desktop-panel-open\{display:none\}\}/,"Desktop-only sidebar controls must not interfere with the mobile header controls");


assert.match(app,/const routeRequestIdRef=useRef\(0\)/,"Route requests must have a generation token so a deleted destination cannot reappear when an older request completes");
assert.match(app,/const clearSearchDestinationRoute=\(place\)=>\{[\s\S]*?destinationPlace\?\.id===place\.id/,"Clearing a selected search place must identify whether it is the active route destination");
const clearRouteHelperStart=app.indexOf("const clearSearchDestinationRoute=");
const clearRouteHelperEnd=app.indexOf("const clearLiveLocationWatches=",clearRouteHelperStart);
const clearRouteHelper=app.slice(clearRouteHelperStart,clearRouteHelperEnd);
assert.ok(clearRouteHelper.includes("routeRequestIdRef.current+=1"),"Clearing a destination must invalidate a route request already in progress");
assert.ok(clearRouteHelper.includes("setRouteResult(null)"),"Removing the searched destination must clear the active route geometry and instructions");
assert.ok(clearRouteHelper.includes("setDestinationQuery(\"\")")&&clearRouteHelper.includes("setDestinationPlace(null)"),"Removing the searched destination must empty the route destination field");
assert.ok(clearRouteHelper.includes("setMapDestination(null)"),"Removing the searched destination must clear any map destination associated with the search");
assert.match(app,/onChange=\{\(event\)=>\{const nextQuery=event\.target\.value;if\(selected&&normalizeMapPlaceName\(nextQuery\)!==normalizeMapPlaceName\(selected\.name\)\)clearSearchDestinationRoute\(selected\);/,"Manually deleting or changing the selected main-search text must clear its linked directions route");
assert.match(app,/className="clear-search" onClick=\{\(\)=>\{if\(selected\)clearSearchDestinationRoute\(selected\);setQuery\(""\);setSelected\(null\);\}\}/,"The main search X button must clear a route that belongs to its selected destination");
assert.match(app,/const requestId=\+\+routeRequestIdRef\.current/,"Every new route calculation must receive a fresh request generation");
assert.match(app,/if\(requestId!==routeRequestIdRef\.current\)return/,"A route response arriving after destination removal must be ignored");
assert.match(app,/finally\{if\(requestId===routeRequestIdRef\.current\)/,"A stale route request must not alter loading state for a newer route");

const cancel=app.slice(app.indexOf("const closeDirectionsPanel=()=>"),app.indexOf("const beginMapPick=",app.indexOf("const closeDirectionsPanel=()=>")));
for(const code of ['routeRequestIdRef.current+=1','locationRequestRef.current+=1','stopNavigation()','setRouteLoading(false)','setRouteResult(null)','setOriginMode("main-gate")','setMapOrigin(null)','setMapDestination(null)','setDestinationPlace(null)','setDirections(false)','setMapPickMode("")'])assert.ok(cancel.includes(code),"Cancel directions must run: "+code);
assert.match(app,/aria-label="END JOURNEY" title="End journey">END JOURNEY<\/button>/);
assert.match(css,/\.directions-close-button\{[^}]*background:#b32626/);
assert.match(map,/if\(!routeResult\?\.geometry\)\{[\s\S]*?map\.removeSource\("futo-active-route"\)/,"Cancellation must remove route source and line even while tiles are loading.");
console.log("Map inspection verification passed: long press identifies the pressed coordinates, finds the nearest canonical mapped place, and displays both coordinate sets.");
