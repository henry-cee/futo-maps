import{useEffect,useRef,useState}from"react";
import{LngLatBounds,Map as MapLibreMap,Marker,NavigationControl,ScaleControl,setWorkerUrl}from"maplibre-gl";
import workerUrl from"maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import"maplibre-gl/dist/maplibre-gl.css";
import{campusPlaces}from"../data/places.js";
import{MAP_PAN_BOUNDS,FUTO_MAP_BOUNDS,FUTO_MAP_WINDOW_FEATURE,isWithinFutoMapArea,isWithinMapPanBounds}from"../data/campusBoundary.js";
setWorkerUrl(workerUrl);

const START={center:[7.0195,5.3925],zoom:12.65};
const LIGHT_STYLE="https://tiles.openfreemap.org/styles/liberty";
// A local, geographically honest fallback: display the campus catalogue and
// coverage extent if the external basemap cannot load. No roads or buildings
// are fabricated, and normal map styling is unchanged when service is available.
function localCampusStyle(){
 const points=campusPlaces.filter(place=>!place.mapPinAliasOf&&isWithinFutoMapArea(place.coordinates));
 return {version:8,sources:{
  "futo-osm-campus":{type:"geojson",data:{type:"FeatureCollection",features:points.map(place=>({type:"Feature",id:place.id,geometry:{type:"Point",coordinates:place.coordinates},properties:{id:place.id,name:place.name,fullName:place.fullName||null,kind:place.kind,coordinateStatus:place.coordinateStatus,source:place.coordinateSource||"Campus catalogue"}}))}},
  "futo-map-area-outline":{type:"geojson",data:FUTO_MAP_WINDOW_FEATURE}
 },layers:[
  {id:"campus-fallback-background",type:"background",paint:{"background-color":"#e9f0e8"}},
  {id:"futo-map-area-outline",type:"line",source:"futo-map-area-outline",paint:{"line-color":"#236b45","line-width":2,"line-opacity":0.65,"line-dasharray":[2,1.5]}},
  // Keep invisible hit targets so long-press inspection still identifies mapped places.
  {id:"futo-fallback-circles",type:"circle",source:"futo-osm-campus",paint:{"circle-radius":6,"circle-opacity":0,"circle-stroke-opacity":0}},
  // A style without a glyph URL uses locally rasterized text; keep location
  // names readable even when the live basemap connection fails.
  {id:"futo-fallback-labels",type:"symbol",source:"futo-osm-campus",layout:{
   "symbol-placement":"point","text-field":["get","name"],"text-font":["sans-serif"],
   "text-size":["interpolate",["linear"],["zoom"],9.8,8,14,10,18,13],
   "text-max-width":12,"text-padding":3,"text-anchor":"bottom","text-allow-overlap":false,"text-ignore-placement":false,
   "symbol-sort-key":["match",["get","kind"],"School",0,"College",0,"Landmark",1,"Community",2,3]
  },paint:{"text-color":"#1f3b2a","text-halo-color":"#ffffff","text-halo-width":2}}
 ]};
}

function setPaint(map,layerId,property,value){
 try{if(map.getLayer(layerId))map.setPaintProperty(layerId,property,value);}catch(error){console.warn("FUTO map style:",layerId,property,error);}
}
function setLayout(map,layerId,property,value){
 try{if(map.getLayer(layerId))map.setLayoutProperty(layerId,property,value);}catch(error){console.warn("FUTO map layout:",layerId,property,error);}
}
function applyFutoCartography(map){
 // style.load means the layer definitions are available; tile downloads may still be pending.
 const dark=false;
 const layers=map.getStyle()?.layers||[];
 const smatRoadNameValues=["smart complex road","smart complex rd","smart copmlex road","smart copmlex rd"];
 const smatRoadNameFields=["name:en","name_en","name:latin","name"];
 const smatRoadFeatureFilter=["any",...smatRoadNameFields.map(field=>[
  "in",["downcase",["to-string",["get",field]]],["literal",smatRoadNameValues]
 ])];
 // Keep all building geometry in the exact Light-theme palette, even in Dark mode.
 // Include layers that identify buildings by source-layer rather than the id "building".
 for(const layer of layers){
  const isBuilding=layer.id==="building"||layer["source-layer"]==="building";
  if(!isBuilding)continue;
  if(layer.type==="fill"){
   setPaint(map,layer.id,"fill-color","#d5e1d7");
   setPaint(map,layer.id,"fill-outline-color","#718e79");
   setPaint(map,layer.id,"fill-opacity",1);
  }else if(layer.type==="fill-extrusion"){
   setPaint(map,layer.id,"fill-extrusion-color","#d5e1d7");
   setPaint(map,layer.id,"fill-extrusion-opacity",1);
  }else if(layer.type==="line"){
   setPaint(map,layer.id,"line-color","#718e79");
  }
 }
 for(const layer of layers){
  if(layer.type==="symbol"&&layer.paint&&Object.prototype.hasOwnProperty.call(layer.paint,"text-color")){
   const sourceLayer=layer["source-layer"];
   let color=dark?"#e7eee9":"#35483b";
   let halo=dark?"#111b14":"#ffffff";
   if(sourceLayer==="water_name"||sourceLayer==="waterway"){color=dark?"#a9d5e1":"#3e7180";halo=dark?"#10282e":"#ffffff";}
   else if(sourceLayer==="transportation_name"){
    color=dark?"#f1f4ef":"#48594e";halo=dark?"#111812":"#ffffff";
    const originalRoadText=layer.layout?.["text-field"];
    if(originalRoadText!==undefined)setLayout(map,layer.id,"text-field",["case",smatRoadFeatureFilter,"SMAT Complex Road",originalRoadText]);
    // Remove the source misspelling from the standard road-name layer; a
    // dedicated label is added to this same road feature below.
    const existingFilter=layer.filter;
    map.setFilter(layer.id,["all",...(existingFilter?[existingFilter]:[]),["!",smatRoadFeatureFilter]]);
   }
   else if(sourceLayer==="place"){color=dark?"#edf2ed":"#34493b";halo=dark?"#111812":"#ffffff";}
   else if(sourceLayer==="poi"){color=dark?"#fff0cf":"#3b4d40";halo=dark?"#19170f":"#ffffff";}
   setPaint(map,layer.id,"text-color",color);
   setPaint(map,layer.id,"text-halo-color",halo);
   setPaint(map,layer.id,"text-halo-width",dark?1.7:1.25);
   setPaint(map,layer.id,"text-halo-blur",dark?0.35:0.2);
  }
  if(layer.type==="line"&&layer["source-layer"]==="transportation"&&dark){
   const id=layer.id||"";
   if(id.includes("path"))setPaint(map,id,"line-color","#7fa88a");
   else if(id.includes("major")&&id.includes("casing"))setPaint(map,id,"line-color","#718477");
   else if(id.includes("major")&&id.includes("inner"))setPaint(map,id,"line-color","#b7c4ba");
   else if(id.includes("minor")||id.includes("service"))setPaint(map,id,"line-color","#829388");
   else if(id.includes("motorway")&&id.includes("casing"))setPaint(map,id,"line-color","#8a9a8f");
  }
  if(layer.id==="water"&&dark)setPaint(map,"water","fill-color","#174452");
  if(layer.id==="waterway"&&dark)setPaint(map,"waterway","line-color","#397e8b");
  if(layer.id==="landuse_park"&&dark)setPaint(map,"landuse_park","fill-color","#1b3828");
  if(layer.id==="landcover_wood"&&dark)setPaint(map,"landcover_wood","fill-color","#1c3b2a");
 }
 // Draw clearer building edges in both themes.
 ["futo-building-outline","futo-building-labels","futo-poi-labels"].forEach(id=>{
  if(map.getLayer(id))map.removeLayer(id);
 });
 const buildingIndex=layers.findIndex(layer=>layer.id==="building");
 const beforeBuildingNext=buildingIndex>=0?layers[buildingIndex+1]?.id:undefined;
 if(map.getSource("openmaptiles")){
  map.addLayer({
   id:"futo-building-outline",
   type:"line",
   source:"openmaptiles",
   "source-layer":"building",
   minzoom:13,
   filter:["match",["geometry-type"],["Polygon","MultiPolygon"],true,false],
   paint:{
    "line-color":"#718e79",
    "line-width":["interpolate",["linear"],["zoom"],13,0.45,16,0.9,19,1.35],
    "line-opacity":0.9
   }
  },beforeBuildingNext);
  const firstSymbol=(map.getStyle()?.layers||[]).find(layer=>layer.type==="symbol")?.id;
  map.addLayer({
   id:"futo-building-labels",
   type:"symbol",
   source:"openmaptiles",
   "source-layer":"building",
   minzoom:13.1,
   filter:["any",["has","name"],["has","name:en"],["has","name_en"]],
   layout:{
    "symbol-placement":"point",
    "text-field":["coalesce",["get","name:en"],["get","name_en"],["get","name"]],
    "text-font":["Noto Sans Regular"],
    "text-size":["interpolate",["linear"],["zoom"],13.8,8.5,16,11,20,14],
    "text-max-width":10,
    "text-padding":3,
    "text-anchor":"bottom","text-offset":[0,0],
    "text-allow-overlap":false,
    "text-ignore-placement":false
   },
   paint:{
    "text-color":dark?"#f2f7f3":"#263b2e",
    "text-halo-color":dark?"#111a14":"#ffffff",
    "text-halo-width":dark?2.7:2.3,
    "text-halo-blur":0.3
   }
  },firstSymbol);

  // Dedicated FUTO overlay: display named FUTO campus places with attributable map coordinates.
  // OSM and Google Maps pins are mapped references, not field-survey verified entrances.
  ["futo-osm-labels","futo-osm-circles","futo-faculty-circles","futo-campus-overview-labels","futo-user-observed-labels","futo-seet-complex-label","futo-smat-complex-label","futo-smat-complex-halo","futo-smat-complex-marker","futo-smat-complex-road-label"].forEach(id=>{
   if(map.getLayer(id))map.removeLayer(id);
  });
  if(map.getSource("futo-osm-campus"))map.removeSource("futo-osm-campus");
  const mappedStatuses=new Set(["OSM_MAPPED_NOT_FIELD_VERIFIED","THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED","RESEARCH_REFERENCE_NOT_FIELD_VERIFIED","GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED","USER_OBSERVED_NOT_FIELD_VERIFIED","GIS_FIELD_SURVEY_NOT_FIELD_VERIFIED","PUBLIC_DIRECTORY_PLUS_CODE_NOT_FIELD_VERIFIED","PROVISIONAL_AREA_REFERENCE_NOT_FIELD_VERIFIED","USER_VERIFIED"]);
  // Each distinct mapped place keeps its own point; aliases are suppressed only when
  // mapPinAliasOf explicitly identifies a canonical parent record.
  const mappedPlaces=campusPlaces.filter(place=>
   !place.mapPinAliasOf&&Array.isArray(place.coordinates)&&mappedStatuses.has(place.coordinateStatus)&&isWithinFutoMapArea(place.coordinates)
  );
  const mappedFeatures={
   type:"FeatureCollection",
   features:mappedPlaces.map(place=>({
    type:"Feature",
    id:place.id,
    geometry:{type:"Point",coordinates:place.coordinates},
    properties:{id:place.id,name:place.name,fullName:place.fullName||null,kind:place.kind,source:place.coordinateSource||"OpenStreetMap",coordinateStatus:place.coordinateStatus||"OSM_MAPPED_NOT_FIELD_VERIFIED",overviewPlace:true,overviewLabel:place.id.startsWith("school-")?place.id.slice(7).toUpperCase():place.name}
   }))
  };
  map.addSource("futo-osm-campus",{type:"geojson",data:mappedFeatures});
  const futoSymbolBefore=(map.getStyle()?.layers||[]).find(layer=>layer.type==="symbol")?.id;
  // At the opening campus-wide zoom, show names for mapped campus places.
  // Text-only labels use normal collision placement: no separate overview dots
  // or numbered clusters, and crowded names appear as the user zooms in.
  map.addLayer({
   id:"futo-campus-overview-labels",
   type:"symbol",
   source:"futo-osm-campus",
   minzoom:12.3,
   maxzoom:13.6,
   filter:["==",["get","overviewPlace"],true],
   layout:{
    "symbol-placement":"point",
    "text-field":["get","overviewLabel"],
    "text-font":["Noto Sans Regular"],
    "text-size":["interpolate",["linear"],["zoom"],12.3,8,13.6,9.2],
    "text-max-width":9,
    "text-padding":1.5,
    "text-offset":[0,-0.45],
    "text-anchor":"bottom",
    "text-allow-overlap":false,
    "text-ignore-placement":false,
    "symbol-sort-key":["match",["get","kind"],"School",0,"College",0,"Landmark",1,"Academic building",2,"Academic complex",2,"Auditorium complex",2,"Building",2,"Centre",3,"Institute",3,"Research centre",3,"Research facility",3,"Lecture hall",4,"Auditorium",4,"Library",4,"Facility",5,"Health facility",5,"Transport",5,"Service",6,"Student service",6,"Hostel",7,"Residential",7,"Community",8,9]
   },
   paint:{
    "text-color":dark?"#f5f8f5":"#1f3b2a",
    "text-halo-color":dark?"#17241b":"#ffffff",
    "text-halo-width":2.2,
    "text-halo-blur":0.2
   }
  },futoSymbolBefore);
  // Ordinary locations are text-only. Preserve the invisible hit targets
  // at their original coordinates for long press, selection and inspection.
  map.addLayer({
   id:"futo-osm-circles",
   type:"circle",
   source:"futo-osm-campus",
   minzoom:13.2,
   filter:["!=",["get","id"],"smat-complex"],
   paint:{
    "circle-radius":["interpolate",["linear"],["zoom"],13.2,2.8,14.5,3.7,16,5,19,6.2],
    "circle-opacity":0,
    "circle-stroke-opacity":0
   }
  },futoSymbolBefore);
  map.addLayer({
   id:"futo-osm-labels",
   type:"symbol",
   source:"futo-osm-campus",
   minzoom:13.6,
   // Old SEET Roundabout has a larger dedicated orange label below.
   // Exclude it here to prevent the smaller green duplicate label.
   filter:["all",
     ["!=",["get","id"],"landmark-seet-head-roundabout"],
     ["!=",["get","id"],"seet-complex"],
     ["!=",["get","id"],"smat-complex"]
    ],
   layout:{
    "symbol-placement":"point",
    "text-field":["get","name"],
    "text-font":["Noto Sans Regular"],
    "text-size":["interpolate",["linear"],["zoom"],13.6,8.5,15,10.5,18,13.5],
    "text-max-width":12,
    "text-padding":3,
    "text-offset":[0,0],
    "text-anchor":"bottom",
    "text-allow-overlap":false,
    "text-ignore-placement":false,
    "symbol-sort-key":["match",["get","kind"],"Community",0,"Building",1,"Lecture hall",2,"Academic building",3,4]
   },
   paint:{
    "text-color":dark?"#f5f8f5":"#1f3b2a",
    "text-halo-color":dark?"#17241b":"#ffffff",
    "text-halo-width":dark?2.8:2.4,
    "text-halo-blur":0.25
   }
  },futoSymbolBefore);
  // Ensure named points of interest are visible in both Light and Dark themes.
  map.addLayer({
   id:"futo-poi-labels",
   type:"symbol",
   source:"openmaptiles",
   "source-layer":"poi",
   minzoom:13,
   filter:["any",["has","name"],["has","name:en"],["has","name_en"]],
   layout:{
    "symbol-placement":"point",
    "text-field":["coalesce",["get","name:en"],["get","name_en"],["get","name"]],
    "text-font":["Noto Sans Regular"],
    "text-size":["interpolate",["linear"],["zoom"],13,8,15,10,19,13],
    "text-max-width":10,
    "text-padding":4,
    "text-offset":[0,0],
    "text-anchor":"bottom",
    "text-allow-overlap":false,
    "text-ignore-placement":false
   },
   paint:{
    "text-color":dark?"#ffffff":"#172d20",
    "text-halo-color":dark?"#19170f":"#ffffff",
    "text-halo-width":dark?2.7:2.3,
    "text-halo-blur":0.3
   }
  },firstSymbol);
 }

 // Render the corrected name on the existing road feature (same line geometry).
 // This is the road tagged "SMART Complex Road" leading toward SMAT Auditorium.
 if(map.getSource("openmaptiles")){
  map.addLayer({
   id:"futo-smat-complex-road-label",
   type:"symbol",
   source:"openmaptiles",
   "source-layer":"transportation_name",
   minzoom:13.5,
   filter:smatRoadFeatureFilter,
   layout:{
    "symbol-placement":"line",
    "text-field":"SMAT Complex Road",
    "text-font":["Noto Sans Regular"],
    "text-size":["interpolate",["linear"],["zoom"],13.5,9,15,10.5,18,14],
    "text-max-width":12,
    "text-padding":2,
    "symbol-spacing":520,
    "text-max-angle":30,
    "text-allow-overlap":false,
    "text-ignore-placement":false,
    "symbol-sort-key":-90
   },
   paint:{
    "text-color":dark?"#f3f7f2":"#36493b",
    "text-halo-color":dark?"#111812":"#ffffff",
    "text-halo-width":2.5,
    "text-halo-blur":0.2
   }
  });
 }
 
 // Keep a subtle guide to the FUTO-and-nearby-communities working window.
 // This is a display/search extent, not a legal land boundary. No blur, tint,
 // or masking is applied outside it; the basemap remains normally visible.
 ["futo-map-area-mask","futo-map-area-outline"].forEach(id=>{
  if(map.getLayer(id))map.removeLayer(id);
 });
 ["futo-map-area-mask","futo-map-area-outline"].forEach(id=>{
  if(map.getSource(id))map.removeSource(id);
 });
 map.addSource("futo-map-area-outline",{type:"geojson",data:FUTO_MAP_WINDOW_FEATURE});
 map.addLayer({
  id:"futo-map-area-outline",
  type:"line",
  source:"futo-map-area-outline",
  paint:{
   "line-color":dark?"#d7bd83":"#236b45",
   "line-width":2,
   "line-opacity":0.72,
   "line-dasharray":[2,1.5]
  }
 });

 // Keep the app's named places and building labels above building fills and basemap labels.
 // Anchoring names at the bottom positions text above each mapped building/point.
 ["futo-osm-circles","futo-building-labels","futo-osm-labels","futo-campus-overview-labels","futo-poi-labels","futo-smat-complex-road-label"].forEach(id=>{
  if(map.getLayer(id))map.moveLayer(id);
 });

 // Old SEET Roundabout is the primary campus orientation landmark.
 // Give it dedicated layers outside the normal POI zoom thresholds so its
 // marker and name stay visible at every zoom level allowed by this map.
 ["futo-seet-roundabout-halo","futo-seet-roundabout-marker","futo-seet-roundabout-label"].forEach(id=>{
  if(map.getLayer(id))map.removeLayer(id);
 });
 const oldSeetRoundaboutFilter=["==",["get","id"],"landmark-seet-head-roundabout"];
 map.addLayer({
  id:"futo-seet-roundabout-halo",
  type:"circle",
  source:"futo-osm-campus",
  minzoom:12.5,
  filter:oldSeetRoundaboutFilter,
  paint:{
   "circle-radius":["interpolate",["linear"],["zoom"],9.8,13,12,15,16,19,20,22],
   "circle-color":dark?"#ffc85a":"#e39a19",
   "circle-opacity":0.24,
   "circle-stroke-width":0
  }
 });
 map.addLayer({
  id:"futo-seet-roundabout-marker",
  type:"circle",
  source:"futo-osm-campus",
  minzoom:12.5,
  filter:oldSeetRoundaboutFilter,
  paint:{
   "circle-radius":["interpolate",["linear"],["zoom"],9.8,6.5,12,7.5,16,9,20,10],
   "circle-color":dark?"#ffd16c":"#d88908",
   "circle-stroke-color":dark?"#fff8e5":"#ffffff",
   "circle-stroke-width":2.2,
   "circle-opacity":1
  }
 });
 map.addLayer({
  id:"futo-seet-roundabout-label",
  type:"symbol",
  source:"futo-osm-campus",
  minzoom:12.6,
  filter:oldSeetRoundaboutFilter,
  layout:{
   "symbol-placement":"point",
   "text-field":"OLD SEET ROUNDABOUT",
   "text-font":["Noto Sans Regular"],
   "text-size":["interpolate",["linear"],["zoom"],9.8,9.5,12,11,16,14,20,17],
   "text-max-width":16,
   "text-padding":2,
   "text-offset":[0,-1.15],
   "text-anchor":"bottom",
   "text-allow-overlap":false,
   "text-ignore-placement":false,
   "symbol-sort-key":-100
  },
  paint:{
   "text-color":dark?"#fff0c4":"#694000",
   "text-halo-color":dark?"#20190c":"#ffffff",
   "text-halo-width":3,
   "text-halo-blur":0.35
  }
 });

// Dedicated permanent label for the existing SEET Complex point.
map.addLayer({
 id:"futo-seet-complex-label",
 type:"symbol",
 source:"futo-osm-campus",
 minzoom:13.4,
 filter:["==",["get","id"],"seet-complex"],
 layout:{
  "symbol-placement":"point",
  "text-field":"SEET COMPLEX",
  "text-font":["Noto Sans Regular"],
  "text-size":["interpolate",["linear"],["zoom"],10.7,9,12,10,13.5,11,16,12.5,19,14],
  "text-max-width":12,
  "text-padding":2,
  "text-offset":[0,-1.15],
  "text-anchor":"bottom",
  "text-allow-overlap":false,
  "text-ignore-placement":false,
  "symbol-sort-key":-99
 },
 paint:{
  "text-color":dark?"#f5f8f5":"#1f3b2a",
  "text-halo-color":dark?"#17241b":"#ffffff",
  "text-halo-width":dark?2.8:2.4,
  "text-halo-blur":0.25
 }
});

// Keep SMAT Complex named on the map without the green marker or halo.
const smatComplexFilter=["==",["get","id"],"smat-complex"];
map.addLayer({
 id:"futo-smat-complex-label",
 type:"symbol",
 source:"futo-osm-campus",
 minzoom:13.6,
 filter:smatComplexFilter,
 layout:{
  "symbol-placement":"point",
  "text-field":"SMAT COMPLEX",
  "text-font":["Noto Sans Regular"],
  "text-size":["interpolate",["linear"],["zoom"],9.8,10,12,11,16,13,19,15],
  "text-max-width":12,
  "text-padding":2,
  "text-offset":[0,-1.3],
  "text-anchor":"bottom",
  "text-allow-overlap":false,
  "text-ignore-placement":false,
  "symbol-sort-key":-98
 },
 paint:{
  "text-color":dark?"#f5f8f5":"#164c31",
  "text-halo-color":dark?"#17241b":"#ffffff",
  "text-halo-width":3,
  "text-halo-blur":0.25
 }
});
}

function getFeatureName(properties={}){
 return properties["name:en"]||properties.name_en||properties.name||properties["name:latin"]||null;
}
function getMapFeatureAtPoint(map,point){
 const styleLayers=map.getStyle()?.layers||[];
 const layerIds=styleLayers.filter(layer=>{
  const sourceLayer=layer["source-layer"];
  return layer.id?.startsWith("futo-")||sourceLayer==="building"||sourceLayer==="poi";
 }).map(layer=>layer.id).filter(Boolean);
 if(!layerIds.length)return null;
 let features=[];
 try{
  features=map.queryRenderedFeatures(
   [[point.x-16,point.y-16],[point.x+16,point.y+16]],
   {layers:layerIds}
  );
 }catch(error){
  console.warn("FUTO map feature inspection:",error);
  return null;
 }
 const campusFeature=features.find(feature=>feature.source==="futo-osm-campus"&&feature.properties?.id);
 if(campusFeature){
  const properties=campusFeature.properties||{};
  const geometryCoordinates=campusFeature.geometry?.type==="Point"?campusFeature.geometry.coordinates:null;
  return{
   placeId:String(properties.id),
   name:getFeatureName(properties),
   fullName:properties.fullName||null,
   kind:properties.kind||"Mapped FUTO place",
   source:properties.source||"FUTO MAPS catalogue",
   coordinates:Array.isArray(geometryCoordinates)?geometryCoordinates:null,
   featureType:"catalogue-place"
  };
 }
 const namedFeature=features.find(feature=>{
  const sourceLayer=feature.layer?.["source-layer"]||feature.sourceLayer||"";
  const isBuildingOrPoi=sourceLayer==="building"||sourceLayer==="poi"||
   feature.layer?.id==="futo-building-labels"||feature.layer?.id==="futo-poi-labels";
  return isBuildingOrPoi&&getFeatureName(feature.properties||{});
 });
 if(namedFeature){
  const properties=namedFeature.properties||{};
  const sourceLayer=namedFeature.layer?.["source-layer"]||namedFeature.sourceLayer||"map";
  const geometryCoordinates=namedFeature.geometry?.type==="Point"?namedFeature.geometry.coordinates:null;
  return{
   name:getFeatureName(properties),
   kind:sourceLayer==="poi"?"Point of interest":"Building",
   source:"Open map building/POI feature",
   coordinates:Array.isArray(geometryCoordinates)?geometryCoordinates:null,
   featureType:"basemap-feature"
  };
 }
 const buildingFeature=features.find(feature=>
  (feature.layer?.["source-layer"]||feature.sourceLayer)==="building"
 );
 if(buildingFeature){
  return{
   name:null,
   kind:"Building footprint",
   source:"Open map building geometry",
   coordinates:null,
   featureType:"building-footprint"
  };
 }
 return null;
}

export default function MapCanvas({onReady,userLocation,selectedPlace,onStatus,pickMode="",onMapPick,onMapLongPress,originPoint,destinationPoint,routeResult,homePreviewPoint}){
 const node=useRef(null),mapRef=useRef(null),gpsMarker=useRef(null),placeMarker=useRef(null),originMarker=useRef(null),destinationMarker=useRef(null),inspectionMarker=useRef(null),homePreviewMarker=useRef(null);
 const [mapReady,setMapReady]=useState(false);
 useEffect(()=>{
  if(!node.current||mapRef.current)return;
  let map=null;
  let mapLoaded=false;
  let mapStyleReady=false;
  let contextLost=false;
  let loadTimeout=null;
  let fallbackActive=false;
  let mapContentRendered=false;
  let resizeObserver=null;
  // These callbacks need effect scope: both construction and cleanup use them.
  let handleStyleLoad,refreshAfterResume,handleVisibilityChange,handleContextLost,handleContextRestored;
  const resumeTimers=[];
  const reportStartupError=(error)=>{
   console.error("FUTO MAPS map startup:",error);
   if(loadTimeout!==null){window.clearTimeout(loadTimeout);loadTimeout=null;}
   onStatus?.("error");
  };
  const useLocalFallback=()=>{
   if(!map||fallbackActive||mapContentRendered)return;
   fallbackActive=true;
   if(loadTimeout!==null){window.clearTimeout(loadTimeout);loadTimeout=null;}
   try{map.setStyle(localCampusStyle(),{diff:false});onStatus?.("limited");}
   catch(error){reportStartupError(error);}
  };
  try{
   map=new MapLibreMap({
    container:node.current,
    style:LIGHT_STYLE,
    center:START.center,
    zoom:START.zoom,
    minZoom:9.8,
    maxZoom:20,
    maxBounds:MAP_PAN_BOUNDS,
    maxPitch:0,
    dragRotate:false,
    renderWorldCopies:false,
    dragPan:true,
    cooperativeGestures:false,
    touchPitch:false
   });
   mapRef.current=map;
   // The map is lazy-loaded after authentication. Its container must stay
   // viewport-sized even when MapLibre's own stylesheet arrives later.
   if(typeof ResizeObserver!=="undefined"){
    resizeObserver=new ResizeObserver(()=>{if(mapRef.current===map){map.resize();map.triggerRepaint();}});
    resizeObserver.observe(node.current);
   }
   map.addControl(new NavigationControl({showCompass:true,showZoom:false}),"top-right");
   map.addControl(new ScaleControl({unit:"metric",maxWidth:110}),"bottom-left");
   const initializeMapControls=()=>{
    if(mapLoaded)return;
    mapLoaded=true;
    try{
     map.resize();
     const overviewPadding=window.innerWidth<=760
      ?{top:78,right:26,bottom:78,left:26}
      :{top:58,right:58,bottom:58,left:440};
     const showCampusOverview=(duration=500)=>map.fitBounds(FUTO_MAP_BOUNDS,{
      padding:overviewPadding,maxZoom:13.1,duration,essential:true
     });
     // Every full page load starts by fitting the entire FUTO + nearby-community map once.
     showCampusOverview(0);
     onReady?.({
      zoomIn:()=>map.zoomIn({duration:250}),
      zoomOut:()=>map.zoomOut({duration:250}),
      showLocation:(coordinates)=>{
       if(!Array.isArray(coordinates)||coordinates.length!==2||!coordinates.every(Number.isFinite))return;
       if(!isWithinMapPanBounds(coordinates))return;
       map.easeTo({center:coordinates,zoom:Math.max(map.getZoom(),16.8),duration:650,essential:true});
      },
      reset:()=>showCampusOverview(500),
      clearInspectionMarker:()=>{inspectionMarker.current?.remove();inspectionMarker.current=null;}
     });
    }catch(error){reportStartupError(error);}
   };
   handleStyleLoad=()=>{
    try{
     if(!fallbackActive)applyFutoCartography(map);
     initializeMapControls();
     // The map style and overlay are ready before all visible tiles finish loading.
     // Show the live GPS marker at this point; never make it wait for the full load event.
     if(!mapStyleReady){
      mapStyleReady=true;
      setMapReady(true);
      onStatus?.(fallbackActive?"limited":mapContentRendered?"ready":"loading");
     }
     if(contextLost||fallbackActive){contextLost=false;onStatus?.(fallbackActive?"limited":mapContentRendered?"ready":"loading");}
    }catch(error){reportStartupError(error);}
   };
   map.on("style.load",handleStyleLoad);
   // A downloaded style alone is not evidence that streets and buildings
   // actually rendered. Only stop the loading watchdog when real map data is visible.
   map.on("render",()=>{
    if(mapContentRendered||fallbackActive||!mapStyleReady)return;
    try{
     if(map.queryRenderedFeatures().some(feature=>feature.source==="openmaptiles")){
      mapContentRendered=true;
      onStatus?.("ready");
      if(loadTimeout!==null){window.clearTimeout(loadTimeout);loadTimeout=null;}
     }
    }catch{}
   });

   // Android may suspend the GPU while this PWA sits in Recent Apps.
   // MapLibre rebuilds the style after WebGL restoration; this code requests
   // fresh layout/render frames when the page becomes visible again.
   refreshAfterResume=()=>{
    if(document.visibilityState==="hidden")return;
    [0,120,420,900].forEach(delay=>{
     const timer=window.setTimeout(()=>{
      if(mapRef.current!==map||document.visibilityState==="hidden")return;
      try{
       map.resize();
       if(map.isStyleLoaded())map.triggerRepaint();
      }catch(error){console.warn("FUTO MAPS resume repaint:",error);}
     },delay);
     resumeTimers.push(timer);
    });
   };
   handleVisibilityChange=()=>{if(document.visibilityState==="visible")refreshAfterResume();};
   handleContextLost=()=>{contextLost=true;onStatus?.("loading");};
   handleContextRestored=()=>refreshAfterResume();
   document.addEventListener("visibilitychange",handleVisibilityChange);
   window.addEventListener("pageshow",refreshAfterResume);
   window.addEventListener("focus",refreshAfterResume);
   window.addEventListener("orientationchange",refreshAfterResume);
   map.on("webglcontextlost",handleContextLost);
   map.on("webglcontextrestored",handleContextRestored);

   loadTimeout=window.setTimeout(()=>{
    if(!mapContentRendered)useLocalFallback();
   },8500);
   map.on("error",event=>{
    if(event?.error){
     console.warn("Map service:",event.error.message);
     if(!mapLoaded&&!mapStyleReady&&!fallbackActive)useLocalFallback();
     else if(!fallbackActive&&mapContentRendered&&!/abort|cancel/i.test(event.error.message||"")&&(event.sourceId==="openmaptiles"||/failed to fetch|networkerror|network request|connection|timeout|load failed/i.test(event.error.message||"")))onStatus?.("network");
    }
   });
  }catch(error){
   reportStartupError(error);
   try{map?.remove();}catch{}
   mapRef.current=null;
   return;
  }
  return()=>{
   if(loadTimeout!==null)window.clearTimeout(loadTimeout);
   resizeObserver?.disconnect();
   resumeTimers.forEach(timer=>window.clearTimeout(timer));
   if(handleVisibilityChange)document.removeEventListener("visibilitychange",handleVisibilityChange);
   if(refreshAfterResume){
    window.removeEventListener("pageshow",refreshAfterResume);
    window.removeEventListener("focus",refreshAfterResume);
    window.removeEventListener("orientationchange",refreshAfterResume);
   }
   if(handleStyleLoad)map?.off("style.load",handleStyleLoad);
   if(handleContextLost)map?.off("webglcontextlost",handleContextLost);
   if(handleContextRestored)map?.off("webglcontextrestored",handleContextRestored);
   gpsMarker.current?.remove();gpsMarker.current=null;
   inspectionMarker.current?.remove();inspectionMarker.current=null;
   placeMarker.current?.remove();placeMarker.current=null;
   originMarker.current?.remove();originMarker.current=null;
   destinationMarker.current?.remove();destinationMarker.current=null;
   homePreviewMarker.current?.remove();homePreviewMarker.current=null;
   try{map?.remove();}catch(error){console.warn("FUTO MAPS map cleanup:",error);}
   mapRef.current=null;
  };
 },[onReady,onStatus]);
 useEffect(()=>{
  const map=mapRef.current;
  if(!map||pickMode||!onMapLongPress)return;
  const canvas=map.getCanvas();
  let timer=null;
  let start=null;
  let pointerId=null;
  const clearPress=()=>{
   if(timer!==null)window.clearTimeout(timer);
   timer=null;
   start=null;
   pointerId=null;
  };
  const handlePointerDown=event=>{
   if(event.pointerType==="mouse"&&event.button!==0)return;
   clearPress();
   start={x:event.clientX,y:event.clientY};
   pointerId=event.pointerId;
   const pressStart=start;
   timer=window.setTimeout(()=>{
    if(start!==pressStart)return;
    const rect=canvas.getBoundingClientRect();
    const lngLat=map.unproject([pressStart.x-rect.left,pressStart.y-rect.top]);
    const coordinates=[lngLat.lng,lngLat.lat];
    const mapFeature=getMapFeatureAtPoint(map,{x:pressStart.x-rect.left,y:pressStart.y-rect.top});
    inspectionMarker.current?.remove();
    const markerElement=document.createElement("div");
    markerElement.className="map-inspection-marker";
    markerElement.setAttribute("aria-label","Inspected map point");
    inspectionMarker.current=new Marker({element:markerElement,anchor:"center"}).setLngLat(coordinates).addTo(map);
    timer=null;
    onMapLongPress({longitude:lngLat.lng,latitude:lngLat.lat,mapFeature});
   },650);
  };
  const handlePointerMove=event=>{
   if(!start||(pointerId!==null&&event.pointerId!==pointerId))return;
   if(Math.hypot(event.clientX-start.x,event.clientY-start.y)>12)clearPress();
  };
  const handlePointerEnd=event=>{
   if(pointerId!==null&&event.pointerId!==pointerId)return;
   clearPress();
  };
  canvas.addEventListener("pointerdown",handlePointerDown);
  canvas.addEventListener("pointermove",handlePointerMove);
  canvas.addEventListener("pointerup",handlePointerEnd);
  canvas.addEventListener("pointercancel",handlePointerEnd);
  canvas.addEventListener("lostpointercapture",handlePointerEnd);
  return()=>{
   clearPress();
   canvas.removeEventListener("pointerdown",handlePointerDown);
   canvas.removeEventListener("pointermove",handlePointerMove);
   canvas.removeEventListener("pointerup",handlePointerEnd);
   canvas.removeEventListener("pointercancel",handlePointerEnd);
   canvas.removeEventListener("lostpointercapture",handlePointerEnd);
  };
 },[pickMode,onMapLongPress]);
 useEffect(()=>{
  if(!mapRef.current||!pickMode||!onMapPick)return;
  const handleMapClick=event=>{
   const coordinates=[event.lngLat.lng,event.lngLat.lat];
   if(pickMode==="home"||isWithinFutoMapArea(coordinates))onMapPick({longitude:coordinates[0],latitude:coordinates[1]});
  };
  mapRef.current.on("click",handleMapClick);
  return()=>{mapRef.current?.off("click",handleMapClick);};
 },[pickMode,onMapPick]);
 useEffect(()=>{
  const canvas=mapRef.current?.getCanvas();
  if(canvas)canvas.classList.toggle("map-picking",Boolean(pickMode));
 },[pickMode]);
 useEffect(()=>{
  const map=mapRef.current;
  if(!map)return;
  const renderRoute=()=>{
   // Cancellation must clear the existing source immediately, even while
   // unrelated basemap tiles are still downloading.
   if(!routeResult?.geometry){
    for(const id of ["futo-active-route-line","futo-active-route-casing"]){
     if(map.getLayer(id))map.removeLayer(id);
    }
    if(map.getSource("futo-active-route"))map.removeSource("futo-active-route");
    return;
   }
   if(!map.isStyleLoaded())return;
   const data={type:"FeatureCollection",features:[{type:"Feature",properties:{name:"Selected route"},geometry:routeResult.geometry}]};
   if(map.getSource("futo-active-route"))map.getSource("futo-active-route").setData(data);
   else map.addSource("futo-active-route",{type:"geojson",data});
   const firstSymbol=(map.getStyle()?.layers||[]).find(layer=>layer.type==="symbol")?.id;
   if(!map.getLayer("futo-active-route-casing"))map.addLayer({id:"futo-active-route-casing",type:"line",source:"futo-active-route",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffffff","line-width":["interpolate",["linear"],["zoom"],11,6,17,10,20,12],"line-opacity":0.97}},firstSymbol);
   if(!map.getLayer("futo-active-route-line"))map.addLayer({id:"futo-active-route-line",type:"line",source:"futo-active-route",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#e18a24","line-width":["interpolate",["linear"],["zoom"],11,3.5,17,5.8,20,7],"line-opacity":1}},firstSymbol);
   if(routeResult?.geometry?.coordinates?.length>1){
    const coordinates=routeResult.geometry.coordinates;
    const bounds=coordinates.reduce((acc,point)=>acc.extend(point),new LngLatBounds(coordinates[0],coordinates[0]));
    map.fitBounds(bounds,{padding:{top:78,bottom:78,left:window.innerWidth<=760?55:435,right:65},maxZoom:17,duration:650});
   }
  };
  map.on("style.load",renderRoute);
  if(!routeResult?.geometry||map.isStyleLoaded())renderRoute();
  return()=>map.off("style.load",renderRoute);
 },[routeResult]);
 useEffect(()=>{
  const map=mapRef.current;
  if(!map)return;
  originMarker.current?.remove();
  originMarker.current=null;
  if(!originPoint||!isWithinFutoMapArea([originPoint.longitude,originPoint.latitude]))return;
  const el=document.createElement("div");
  el.className="route-origin-marker";
  el.setAttribute("aria-label","Selected route starting point");
  originMarker.current=new Marker({element:el}).setLngLat([originPoint.longitude,originPoint.latitude]).addTo(map);
 },[originPoint]);
 useEffect(()=>{
  const map=mapRef.current;
  homePreviewMarker.current?.remove();homePreviewMarker.current=null;
  if(!map||!homePreviewPoint||!isWithinFutoMapArea([homePreviewPoint.longitude,homePreviewPoint.latitude]))return;
  const el=document.createElement("div");el.className="home-preview-marker";
  el.setAttribute("aria-label","Selected Home location");
  el.innerHTML='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>';
  homePreviewMarker.current=new Marker({element:el,anchor:"bottom"}).setLngLat([homePreviewPoint.longitude,homePreviewPoint.latitude]).addTo(map);
  return()=>{homePreviewMarker.current?.remove();homePreviewMarker.current=null;};
 },[homePreviewPoint]);
 useEffect(()=>{
  const map=mapRef.current;
  if(!map)return;
  destinationMarker.current?.remove();
  destinationMarker.current=null;
  if(!destinationPoint||!isWithinFutoMapArea([destinationPoint.longitude,destinationPoint.latitude]))return;
  const el=document.createElement("div");
  el.className="route-destination-marker";
  el.setAttribute("aria-label","Selected route destination");
  destinationMarker.current=new Marker({element:el}).setLngLat([destinationPoint.longitude,destinationPoint.latitude]).addTo(map);
 },[destinationPoint]);
 useEffect(()=>{
  const map=mapRef.current;
  if(!map||!mapReady)return;
  if(!userLocation||!isWithinMapPanBounds([userLocation.longitude,userLocation.latitude])){
   gpsMarker.current?.remove();
   gpsMarker.current=null;
   return;
  }
  const coordinates=[userLocation.longitude,userLocation.latitude];
  // Keep a simple blue location dot. Each GPS fix moves the dot, never the map camera.
  if(!gpsMarker.current){
   const el=document.createElement("div");
   el.className="gps-marker";
   el.setAttribute("aria-label","Your current location");
   gpsMarker.current=new Marker({element:el}).setLngLat(coordinates).addTo(map);
  }else{
   gpsMarker.current.setLngLat(coordinates);
   gpsMarker.current.getElement().className="gps-marker";
   gpsMarker.current.getElement().setAttribute("aria-label","Your current location");
  }
 },[userLocation,mapReady]);

 useEffect(()=>{
  const map=mapRef.current;
  if(!map)return;
  placeMarker.current?.remove();
  placeMarker.current=null;
  // Clearing search selection removes only its highlight; preserve the current camera.
  if(!selectedPlace)return;
  const mapDestination=selectedPlace.mapDestinationCoordinates;
   const hasMapDestination=Array.isArray(mapDestination)&&isWithinFutoMapArea(mapDestination);
   const hasPlacePin=!hasMapDestination&&Array.isArray(selectedPlace?.coordinates)&&isWithinFutoMapArea(selectedPlace.coordinates);
   const areaCoordinates=selectedPlace?.communityReferenceCoordinates;
   const hasAreaReference=!hasPlacePin&&!hasMapDestination&&Array.isArray(areaCoordinates)&&isWithinFutoMapArea(areaCoordinates);
   if(!hasPlacePin&&!hasMapDestination&&!hasAreaReference){
    return;
   }
   const markerCoordinates=hasMapDestination?mapDestination:hasPlacePin?selectedPlace.coordinates:areaCoordinates;
   const el=document.createElement("div");
   el.className=hasAreaReference||hasMapDestination?"place-marker-label area-reference-marker":"place-marker-label";
   const dot=document.createElement("span");
   dot.className="place-marker-dot";
   const label=document.createElement("span");
   label.className="place-marker-text";
   label.textContent=hasMapDestination?(selectedPlace.mapDestinationName||"Mapped school")+" area — not an exact department entrance":hasAreaReference?(selectedPlace.community||"Nearby")+" area reference — not exact place":selectedPlace.name;
   el.append(dot,label);
   placeMarker.current=new Marker({element:el,anchor:"bottom"}).setLngLat(markerCoordinates).addTo(map);
   map.flyTo({center:markerCoordinates,zoom:hasMapDestination?17:hasAreaReference?13.4:18,duration:800});},[selectedPlace]);
 return <div className="map-canvas" ref={node} aria-label="Interactive regional map of FUTO, Umuchima, Eziobodo and Ihiagwa"/>
}
