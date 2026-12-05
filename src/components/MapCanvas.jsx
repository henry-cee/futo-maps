import{useEffect,useRef}from"react";
import{LngLatBounds,Map as MapLibreMap,Marker,NavigationControl,ScaleControl,setWorkerUrl}from"maplibre-gl";
import workerUrl from"maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import"maplibre-gl/dist/maplibre-gl.css";
import{campusPlaces}from"../data/places.js";
import{MAP_PAN_BOUNDS,FUTO_MAP_WINDOW,FUTO_MAP_WINDOW_FEATURE,isWithinFutoMapArea}from"../data/campusBoundary.js";
setWorkerUrl(workerUrl);

const START={center:[7.0195,5.3925],zoom:11.35};
const LIGHT_STYLE="https://tiles.openfreemap.org/styles/liberty";
const DARK_STYLE="https://tiles.openfreemap.org/styles/dark";

function setPaint(map,layerId,property,value){
 try{if(map.getLayer(layerId))map.setPaintProperty(layerId,property,value);}catch(error){console.warn("FUTO map style:",layerId,property,error);}
}
function setLayout(map,layerId,property,value){
 try{if(map.getLayer(layerId))map.setLayoutProperty(layerId,property,value);}catch(error){console.warn("FUTO map layout:",layerId,property,error);}
}
function applyFutoCartography(map,theme){
 if(!map.isStyleLoaded())return;
 const dark=theme==="dark";
 const layers=map.getStyle()?.layers||[];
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
   else if(sourceLayer==="transportation_name"){color=dark?"#f1f4ef":"#48594e";halo=dark?"#111812":"#ffffff";}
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
   minzoom:12.6,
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
  ["futo-osm-labels","futo-osm-circles"].forEach(id=>{
   if(map.getLayer(id))map.removeLayer(id);
  });
  if(map.getSource("futo-osm-campus"))map.removeSource("futo-osm-campus");
  const mappedStatuses=new Set(["OSM_MAPPED_NOT_FIELD_VERIFIED","THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED","RESEARCH_REFERENCE_NOT_FIELD_VERIFIED","GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"]);
  const mappedPlaces=campusPlaces.filter(place=>
   Array.isArray(place.coordinates)&&mappedStatuses.has(place.coordinateStatus)&&isWithinFutoMapArea(place.coordinates)
  );
  const mappedFeatures={
   type:"FeatureCollection",
   features:mappedPlaces.map(place=>({
    type:"Feature",
    id:place.id,
    geometry:{type:"Point",coordinates:place.coordinates},
    properties:{id:place.id,name:place.name,kind:place.kind,source:place.coordinateSource||"OpenStreetMap",coordinateStatus:place.coordinateStatus||"OSM_MAPPED_NOT_FIELD_VERIFIED"}
   }))
  };
  map.addSource("futo-osm-campus",{type:"geojson",data:mappedFeatures});
  const futoSymbolBefore=(map.getStyle()?.layers||[]).find(layer=>layer.type==="symbol")?.id;
  map.addLayer({
   id:"futo-osm-circles",
   type:"circle",
   source:"futo-osm-campus",
   minzoom:10.9,
   paint:{
    "circle-radius":["interpolate",["linear"],["zoom"],10.9,3.5,13,4.2,16,5.2,19,6.2],
    "circle-color":["match",["get","kind"],"Community",dark?"#9bc8df":"#286a83",["get","coordinateStatus"],"THIRD_PARTY_MAPPED_NOT_FIELD_VERIFIED",dark?"#9bc8df":"#286a83","RESEARCH_REFERENCE_NOT_FIELD_VERIFIED",dark?"#f3d28d":"#98630e",dark?"#edbd79":"#176a48"],
    "circle-stroke-color":dark?"#f8faf7":"#ffffff",
    "circle-stroke-width":1.6,
    "circle-opacity":0.98
   }
  },futoSymbolBefore);
  map.addLayer({
   id:"futo-osm-labels",
   type:"symbol",
   source:"futo-osm-campus",
   minzoom:10.7,
   layout:{
    "symbol-placement":"point",
    "text-field":["get","name"],
    "text-font":["Noto Sans Regular"],
    "text-size":["interpolate",["linear"],["zoom"],10.7,8.6,12,9.5,13.5,10.3,16,11.8,19,14],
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
   minzoom:11.2,
   filter:["any",["has","name"],["has","name:en"],["has","name_en"]],
   layout:{
    "symbol-placement":"point",
    "text-field":["coalesce",["get","name:en"],["get","name_en"],["get","name"]],
    "text-font":["Noto Sans Regular"],
    "text-size":["interpolate",["linear"],["zoom"],13.5,8.5,16,11,19,13],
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

 // Hide basemap features outside the provisional FUTO campus working extent.
 // The rectangular window is intentionally not presented as a legal land boundary.
 ["futo-map-area-mask","futo-map-area-outline"].forEach(id=>{
  if(map.getLayer(id))map.removeLayer(id);
 });
 ["futo-map-area-mask","futo-map-area-outline"].forEach(id=>{
  if(map.getSource(id))map.removeSource(id);
 });
 const maskOuter=[
  [MAP_PAN_BOUNDS[0][0],MAP_PAN_BOUNDS[0][1]],
  [MAP_PAN_BOUNDS[1][0],MAP_PAN_BOUNDS[0][1]],
  [MAP_PAN_BOUNDS[1][0],MAP_PAN_BOUNDS[1][1]],
  [MAP_PAN_BOUNDS[0][0],MAP_PAN_BOUNDS[1][1]],
  [MAP_PAN_BOUNDS[0][0],MAP_PAN_BOUNDS[0][1]]
];
 const maskInner=[
  [FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.south],
  [FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.north],
  [FUTO_MAP_WINDOW.east,FUTO_MAP_WINDOW.north],
  [FUTO_MAP_WINDOW.east,FUTO_MAP_WINDOW.south],
  [FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.south]
 ];
 map.addSource("futo-map-area-mask",{type:"geojson",data:{
  type:"Feature",
  properties:{name:"Mask outside FUTO operational map window"},
  geometry:{type:"Polygon",coordinates:[maskOuter,maskInner]}
 }});
 map.addLayer({
  id:"futo-map-area-mask",
  type:"fill",
  source:"futo-map-area-mask",
  paint:{"fill-color":dark?"#17241b":"#dfe8e2","fill-opacity":0.12,"fill-blur":2.5}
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
 ["futo-osm-circles","futo-building-labels","futo-osm-labels","futo-poi-labels"].forEach(id=>{
  if(map.getLayer(id))map.moveLayer(id);
 });

}

export default function MapCanvas({onReady,userLocation,followUserLocation=false,selectedPlace,onStatus,theme="light",pickMode="",onMapPick,originPoint,destinationPoint,routeResult}){
 const node=useRef(null),mapRef=useRef(null),gpsMarker=useRef(null),placeMarker=useRef(null),originMarker=useRef(null),destinationMarker=useRef(null),lastTheme=useRef(theme),themeRef=useRef(theme),blurOverlayRef=useRef(null);
 useEffect(()=>{themeRef.current=theme;},[theme]);
 useEffect(()=>{
  if(!node.current||mapRef.current)return;
  const map=new MapLibreMap({
   container:node.current,
   style:theme==="dark"?DARK_STYLE:LIGHT_STYLE,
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
   const blurOverlay=document.createElement("div");
   blurOverlay.className="regional-buffer-blur";
   const blurPanels=Array.from({length:4},()=>{
    const panel=document.createElement("div");
    panel.className="regional-buffer-blur-panel";
    blurOverlay.appendChild(panel);
    return panel;
   });
   node.current.appendChild(blurOverlay);
   blurOverlayRef.current=blurOverlay;
   const updateRegionalBlur=()=>{
    if(!node.current||!mapRef.current||!blurOverlayRef.current)return;
    const width=node.current.clientWidth,height=node.current.clientHeight;
    const nw=map.project([FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.north]);
    const ne=map.project([FUTO_MAP_WINDOW.east,FUTO_MAP_WINDOW.north]);
    const se=map.project([FUTO_MAP_WINDOW.east,FUTO_MAP_WINDOW.south]);
    const sw=map.project([FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.south]);
    const clamp=(value,maximum)=>Math.max(0,Math.min(maximum,value));
    const left=clamp((nw.x+sw.x)/2,width),right=clamp((ne.x+se.x)/2,width);
    const top=clamp((nw.y+ne.y)/2,height),bottom=clamp((sw.y+se.y)/2,height);
    const rectangles=[
     {left:0,top:0,width,height:top},
     {left:0,top:bottom,width,height:Math.max(0,height-bottom)},
     {left:0,top,width:left,height:Math.max(0,bottom-top)},
     {left:right,top,width:Math.max(0,width-right),height:Math.max(0,bottom-top)}
    ];
    rectangles.forEach((rect,index)=>{
     const panel=blurPanels[index];
     panel.style.left=rect.left+"px";panel.style.top=rect.top+"px";
     panel.style.width=rect.width+"px";panel.style.height=rect.height+"px";
     panel.style.display=rect.width>0&&rect.height>0?"block":"none";
    });
   };
   map.on("render",updateRegionalBlur);
   map.on("resize",updateRegionalBlur);
   map.once("load",updateRegionalBlur);

  map.addControl(new NavigationControl({showCompass:true,showZoom:false}),"top-right");
  map.addControl(new ScaleControl({unit:"metric",maxWidth:110}),"bottom-left");
  map.on("style.load",()=>applyFutoCartography(map,themeRef.current));
  map.once("load",()=>{
   applyFutoCartography(map,themeRef.current);
   onStatus?.("ready");
   onReady?.({
    zoomIn:()=>map.zoomIn({duration:250}),
    zoomOut:()=>map.zoomOut({duration:250}),
    reset:()=>map.flyTo({...START,duration:700})
   });
  });
  map.on("error",event=>{
   if(event?.error){console.warn("Map service:",event.error.message);onStatus?.("degraded");}
  });
  return()=>{
   gpsMarker.current?.remove();
   placeMarker.current?.remove();
   originMarker.current?.remove();
   destinationMarker.current?.remove();
   blurOverlayRef.current?.remove();
   blurOverlayRef.current=null;
   map.remove();
   mapRef.current=null;
  };
 },[onReady,onStatus]);
 useEffect(()=>{
  if(!mapRef.current||!pickMode||!onMapPick)return;
  const handleMapClick=event=>{
   const coordinates=[event.lngLat.lng,event.lngLat.lat];
   if(isWithinFutoMapArea(coordinates))onMapPick({longitude:coordinates[0],latitude:coordinates[1]});
  };
  mapRef.current.on("click",handleMapClick);
  return()=>{mapRef.current?.off("click",handleMapClick);};
 },[pickMode,onMapPick]);
 useEffect(()=>{
  const map=mapRef.current;
  if(!map||lastTheme.current===theme)return;
  lastTheme.current=theme;
  map.setStyle(theme==="dark"?DARK_STYLE:LIGHT_STYLE,{diff:false});
 },[theme]);
 useEffect(()=>{
  const canvas=mapRef.current?.getCanvas();
  if(canvas)canvas.classList.toggle("map-picking",Boolean(pickMode));
 },[pickMode]);
 useEffect(()=>{
  const map=mapRef.current;
  if(!map)return;
  const renderRoute=()=>{
   if(!map.isStyleLoaded())return;
   const data=routeResult?.geometry
    ?{type:"FeatureCollection",features:[{type:"Feature",properties:{name:"Selected route"},geometry:routeResult.geometry}]}
    :{type:"FeatureCollection",features:[]};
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
  if(map.isStyleLoaded())renderRoute();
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
  if(!map)return;
  if(!userLocation||!isWithinFutoMapArea([userLocation.longitude,userLocation.latitude])){gpsMarker.current?.remove();gpsMarker.current=null;return;}
  const coordinates=[userLocation.longitude,userLocation.latitude];
  if(!gpsMarker.current){
   const el=document.createElement("div");
   el.className=followUserLocation?"gps-marker gps-marker-live":"gps-marker";
   el.setAttribute("aria-label",followUserLocation?"Live GPS position":"Your current location");
   gpsMarker.current=new Marker({element:el}).setLngLat(coordinates).addTo(map);
   if(followUserLocation)map.easeTo({center:coordinates,zoom:Math.max(map.getZoom(),17),duration:450,essential:true});
   else map.flyTo({center:coordinates,zoom:17,duration:800});
  }else{
   gpsMarker.current.setLngLat(coordinates);
   gpsMarker.current.getElement().className=followUserLocation?"gps-marker gps-marker-live":"gps-marker";
   gpsMarker.current.getElement().setAttribute("aria-label",followUserLocation?"Live GPS position":"Your current location");
   if(followUserLocation)map.easeTo({center:coordinates,zoom:Math.max(map.getZoom(),16.5),duration:450,essential:true});
  }
 },[userLocation,followUserLocation]);
 useEffect(()=>{
  const map=mapRef.current;
  if(!map)return;
  placeMarker.current?.remove();
  placeMarker.current=null;
  const hasPlacePin=Array.isArray(selectedPlace?.coordinates)&&isWithinFutoMapArea(selectedPlace.coordinates);
   const areaCoordinates=selectedPlace?.communityReferenceCoordinates;
   const hasAreaReference=!hasPlacePin&&Array.isArray(areaCoordinates)&&isWithinFutoMapArea(areaCoordinates);
   if(!hasPlacePin&&!hasAreaReference)return;
   const markerCoordinates=hasPlacePin?selectedPlace.coordinates:areaCoordinates;
   const el=document.createElement("div");
   el.className=hasAreaReference?"place-marker-label area-reference-marker":"place-marker-label";
   const dot=document.createElement("span");
   dot.className="place-marker-dot";
   const label=document.createElement("span");
   label.className="place-marker-text";
   label.textContent=hasAreaReference?(selectedPlace.community||"Nearby")+" area reference — not exact place":selectedPlace.name;
   el.append(dot,label);
   placeMarker.current=new Marker({element:el,anchor:"bottom"}).setLngLat(markerCoordinates).addTo(map);
   map.flyTo({center:markerCoordinates,zoom:hasAreaReference?13.4:18,duration:800});},[selectedPlace]);
 return <div className="map-canvas" ref={node} aria-label="Interactive regional map of FUTO, Umuchima, Eziobodo and Ihiagwa"/>
}
