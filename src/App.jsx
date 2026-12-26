import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {ArrowUpRight,Bookmark,BookmarkCheck,Bus,Building2,Check,ChevronRight,Clock3,Compass,Copy,Download,Footprints,GraduationCap,House,LocateFixed,MapPin,Menu,Minus,Navigation,Plus,RefreshCw,Route,Search,ShieldCheck,Sparkles,WifiOff,X} from "lucide-react";
import MapCanvas from "./components/MapCanvas.jsx";
import FullscreenPhoto from "./components/FullscreenPhoto.jsx";
import {AccountButton} from "./components/AccountAvatar.jsx";
import {campusPlaces,campusSummary,featuredDestinations,searchCampusPlaces,resolveMapDestination} from "./data/places.js";
import {getPlaceImage,getPlaceImageProgress} from "./data/placePhotos.js";
import {requestCampusRoute} from "./lib/routing.js";
import {isWithinFutoMapArea,isWithinMapPanBounds} from "./data/campusBoundary.js";
import {haversineDistanceKm} from "./lib/geo.js";
import {calculateRouteProgress} from "./lib/routeProgress.js";
import {HOME_PLACE_ID,homeCoordinates,privateHomePlace} from "./lib/homeLocation.js";
import {prioritizeSelectedPlace} from "./lib/placeSearchPriority.js";

const normalizeMapPlaceName=value=>String(value||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();
const readRecentGpsFix=()=>{
  try{
    const cached=JSON.parse(localStorage.getItem("futo-maps-last-location")||"null");
    const age=Date.now()-Number(cached?.updatedAt);
    if(!Number.isFinite(cached?.latitude)||cached.latitude < -90||cached.latitude > 90||
       !Number.isFinite(cached?.longitude)||cached.longitude < -180||cached.longitude > 180||
       !Number.isFinite(cached?.updatedAt)||age<0||age>120000)return null;
    return {latitude:cached.latitude,longitude:cached.longitude,
      accuracy:Number.isFinite(cached.accuracy)?cached.accuracy:999,updatedAt:cached.updatedAt};
  }catch{return null;}
};
try{
  localStorage.removeItem("futo-maps-session-v1");
  localStorage.removeItem("futo-maps-camera-v1");
}catch{}
export default function App({account,onOpenAccount,homePicker=null}) {
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState("All");
  const [selected,setSelected]=useState(null);
  const [selectedPhotoIndex,setSelectedPhotoIndex]=useState(0);
  const [photoViewerOpen,setPhotoViewerOpen]=useState(false);
  const photoTriggerRef=useRef(null);
  const [mapInspection,setMapInspection]=useState(null);
  const [gps,setGps]=useState(()=>readRecentGpsFix());
  const [locationState,setLocationState]=useState("idle");
  const [mapStatus,setMapStatus]=useState("loading");
  // Transient bottom notification toasts are intentionally disabled for a cleaner map UI.
  const setNotice=()=>{};
  const [directions,setDirections]=useState(false);
  const [originMode,setOriginMode]=useState("main-gate");
  const [originQuery,setOriginQuery]=useState("");
  const [originPlace,setOriginPlace]=useState(null);
  const [destinationQuery,setDestinationQuery]=useState("");
  const [destinationPlace,setDestinationPlace]=useState(null);
  const [activeRouteField,setActiveRouteField]=useState("");
  const [routeMessage,setRouteMessage]=useState("");
  const [routeResult,setRouteResult]=useState(null);
  const [routeLoading,setRouteLoading]=useState(false);
  const [mapPickMode,setMapPickMode]=useState("");
  const [mapOrigin,setMapOrigin]=useState(null);
  const [mapDestination,setMapDestination]=useState(null);
  const [mode,setMode]=useState("walk");
  const [panel,setPanel]=useState(true);
  const mapActions=useRef(null);
  const pendingLocationCenterRef=useRef(null);
  const homePoint=account?.home||null;
  const savedHomeCoordinates=homeCoordinates(homePoint);
  const homeKey=savedHomeCoordinates?.join(",")||"";
  const isHomeDestination=destinationPlace?.id===HOME_PLACE_ID;
  const priorHomeKey=useRef(homeKey);
  const homePickerActive=Boolean(homePicker);
  // Editing an existing Home starts near it without changing the opening
  // camera or automatic GPS behavior in normal map mode.
  useEffect(()=>{
    if(homePickerActive&&savedHomeCoordinates){
      mapActions.current?.showLocation(savedHomeCoordinates);
    }
  },[homePickerActive]);

  const routeRequestIdRef=useRef(0);
  const locationRequestRef=useRef(0);
  const gpsFixRef=useRef(gps);
  const liveLocationWatchRef=useRef(null);
  const liveLocationRestartRef=useRef(null);
  const liveLocationPermissionDeniedRef=useRef(false);
  const latestGpsRef=useRef(gps);
  latestGpsRef.current=gps;
  const panelScrollRef=useRef(null);
  const pullStartRef=useRef(null);
  const pullDistanceRef=useRef(0);
  const [pullDistance,setPullDistance]=useState(0);
  const [isRefreshing,setIsRefreshing]=useState(false);
  const [isOnline,setIsOnline]=useState(()=>navigator.onLine);
  const [savedPlaceIds,setSavedPlaceIds]=useState(()=>{try{return new Set(JSON.parse(localStorage.getItem("futo-maps-saved-places")||"[]"));}catch{return new Set();}});
  const [installPrompt,setInstallPrompt]=useState(null);
  const [navigation,setNavigation]=useState(null);
  const navigationWatchRef=useRef(null);
  const [liveLocationRequested,setLiveLocationRequested]=useState(true);
  const [liveLocationActive,setLiveLocationActive]=useState(false);
  const [locationMarkerActive,setLocationMarkerActive]=useState(()=>Boolean(gps&&isWithinMapPanBounds([gps.longitude,gps.latitude])));

  useEffect(()=>{try{localStorage.setItem("futo-maps-saved-places",JSON.stringify([...savedPlaceIds]));}catch{}},[savedPlaceIds]);
  useEffect(()=>{setSelectedPhotoIndex(0);setPhotoViewerOpen(false);},[selected?.id]);
  useEffect(()=>{
    if(!selected&&!originPlace&&!destinationPlace)return;
    panelScrollRef.current?.scrollTo({top:0,behavior:"smooth"});
  },[selected?.id,originPlace?.id,destinationPlace?.id]);
  useEffect(()=>{
    const updateOnline=()=>setIsOnline(navigator.onLine);
    const beforeInstall=event=>{event.preventDefault();setInstallPrompt(event);};
    const installed=()=>setInstallPrompt(null);
    window.addEventListener("online",updateOnline);window.addEventListener("offline",updateOnline);
    window.addEventListener("beforeinstallprompt",beforeInstall);window.addEventListener("appinstalled",installed);
    return()=>{window.removeEventListener("online",updateOnline);window.removeEventListener("offline",updateOnline);window.removeEventListener("beforeinstallprompt",beforeInstall);window.removeEventListener("appinstalled",installed);};
  },[]);

  // Prime the position provider and immediately feed any cached/network fix
  // into the blue marker. This never moves the camera; only a Locate tap may do that.
  // When Android grants permission after the map opens, warm the provider at once.
  useEffect(()=>{
    let warming=false;
    let warmedAt=0;
    let cancelled=false;
    let permissionStatus=null;
    const acceptWarmFix=(position,finish)=>{
      if(!cancelled){
        const {inside,visible}=persistGpsFix(position);
        setLocationState(inside?"ready":"outside");
        setLocationMarkerActive(visible);
        setLiveLocationActive(true);
      }
      finish();
    };
    const warmLocationProvider=async()=>{
      if(cancelled||document.visibilityState==="hidden"||!navigator.geolocation)return;
      if(warming||Date.now()-warmedAt<120000)return;
      try{
        if(navigator.permissions?.query){
          permissionStatus=await navigator.permissions.query({name:"geolocation"});
          permissionStatus.addEventListener?.("change",onPermissionChange);
          if(cancelled||permissionStatus.state!=="granted")return;
        }
        warming=true;
        warmedAt=Date.now();
        let finished=false;
        const finish=()=>{if(finished)return;finished=true;warming=false;};
        const fail=()=>finish();
        // Request one fast cached/network-assisted fix. The continuous high-accuracy
        // watcher below supplies fresh fixes without starting a second GPS request.
        navigator.geolocation.getCurrentPosition(
          position=>acceptWarmFix(position,finish),fail,
          {enableHighAccuracy:false,timeout:2500,maximumAge:120000}
        );
      }catch{
        warming=false;
      }
    };
    const onPermissionChange=()=>{
      if(permissionStatus?.state==="granted"){
        // Android may report a denial before the user changes the app permission
        // in Settings. Clear that stale denial and restart the continuous watcher.
        liveLocationPermissionDeniedRef.current=false;
        liveLocationRestartRef.current?.();
        void warmLocationProvider();
      }
    };
    const onVisible=()=>{if(document.visibilityState==="visible")void warmLocationProvider();};
    void warmLocationProvider();
    document.addEventListener("visibilitychange",onVisible);
    window.addEventListener("pageshow",onVisible);
    return()=>{
      cancelled=true;
      permissionStatus?.removeEventListener?.("change",onPermissionChange);
      document.removeEventListener("visibilitychange",onVisible);
      window.removeEventListener("pageshow",onVisible);
    };
  },[]);

  useEffect(()=>{
    const node=panelScrollRef.current;
    if(!node)return;
    const onStart=(event)=>{
      if(window.innerWidth>760||isRefreshing||node.scrollTop>0||event.touches.length!==1)return;
      pullStartRef.current={x:event.touches[0].clientX,y:event.touches[0].clientY};
    };
    const onMove=(event)=>{
      const start=pullStartRef.current;
      if(!start||isRefreshing||event.touches.length!==1)return;
      const dx=event.touches[0].clientX-start.x;
      const dy=event.touches[0].clientY-start.y;
      if(dy<0||Math.abs(dx)>Math.abs(dy)*0.8){pullStartRef.current=null;pullDistanceRef.current=0;setPullDistance(0);return;}
      if(dy>0&&node.scrollTop<=0){
        event.preventDefault();
        const distance=Math.min(104,dy*0.58);
        pullDistanceRef.current=distance;
        setPullDistance(distance);
      }
    };
    const onEnd=()=>{
      if(!pullStartRef.current)return;
      pullStartRef.current=null;
      if(pullDistanceRef.current>=68){
        pullDistanceRef.current=0;
        setIsRefreshing(true);
        setPullDistance(76);
        window.setTimeout(()=>window.location.reload(),450);
      }else{
        pullDistanceRef.current=0;
        setPullDistance(0);
      }
    };
    node.addEventListener("touchstart",onStart,{passive:true});
    node.addEventListener("touchmove",onMove,{passive:false});
    node.addEventListener("touchend",onEnd,{passive:true});
    node.addEventListener("touchcancel",onEnd,{passive:true});
    return()=>{
      node.removeEventListener("touchstart",onStart);
      node.removeEventListener("touchmove",onMove);
      node.removeEventListener("touchend",onEnd);
      node.removeEventListener("touchcancel",onEnd);
    };
  },[isRefreshing]);

  const results=useMemo(()=>searchCampusPlaces(query,filter).filter(place=>place.id!==selected?.id),[query,filter,selected]);
  const savedPlaces=useMemo(()=>campusPlaces.filter(place=>savedPlaceIds.has(place.id)),[savedPlaceIds]);
  const nearbyPlaces=useMemo(()=>{
    if(!gps)return [];
    return campusPlaces.filter(place=>Array.isArray(place.coordinates)).map(place=>({...place,distanceKm:haversineDistanceKm(gps,{longitude:place.coordinates[0],latitude:place.coordinates[1]})})).sort((x,y)=>x.distanceKm-y.distanceKm).slice(0,5);
  },[gps]);
  const originResults=useMemo(()=>prioritizeSelectedPlace(searchCampusPlaces(originQuery),originPlace),[originQuery,originPlace]);
  const destinationResults=useMemo(()=>prioritizeSelectedPlace(searchCampusPlaces(destinationQuery),destinationPlace),[destinationQuery,destinationPlace]);
  const mainGate=campusPlaces.find((place)=>place.id==="futo-main-gate");
  const roundabout=campusPlaces.find((place)=>place.id==="landmark-seet-head-roundabout");

  const centerMapOnLocation=useCallback((coordinates)=>{
    if(!Array.isArray(coordinates)||coordinates.length!==2||!coordinates.every(Number.isFinite)||
       !isWithinMapPanBounds(coordinates))return false;
    const showLocation=mapActions.current?.showLocation;
    if(typeof showLocation==="function"){
      showLocation(coordinates);
      pendingLocationCenterRef.current=null;
    }else{
      pendingLocationCenterRef.current=coordinates;
    }
    return true;
  },[]);
  const onMapReady=useCallback((actions)=>{
    mapActions.current=actions;
    // Only an explicit locate tap may zoom the camera. GPS fixes on entry
    // update the marker but leave the full-area startup overview unchanged.
    const pending=pendingLocationCenterRef.current;
    if(pending){
      actions.showLocation?.(pending);
      pendingLocationCenterRef.current=null;
    }
  },[]);
  const toggleSaved=place=>setSavedPlaceIds(current=>{const next=new Set(current);if(next.has(place.id))next.delete(place.id);else next.add(place.id);return next;});
  const persistGpsFix=(position)=>{
    const latitude=position.coords.latitude;
    const longitude=position.coords.longitude;
    const accuracy=Number.isFinite(position.coords.accuracy)?position.coords.accuracy:999;
    const fix={latitude,longitude,accuracy,updatedAt:position.timestamp||Date.now()};
    const previous=gpsFixRef.current;
    const olderThanCurrent=previous&&Number.isFinite(previous.updatedAt)&&fix.updatedAt<previous.updatedAt-2000;
    const lessAccurateAtSameTime=previous&&fix.updatedAt===previous.updatedAt&&fix.accuracy>previous.accuracy;
    if(olderThanCurrent||lessAccurateAtSameTime){
      const coordinates=[previous.longitude,previous.latitude];
      return {fix:previous,inside:isWithinFutoMapArea(coordinates),visible:isWithinMapPanBounds(coordinates),ignored:true};
    }
    gpsFixRef.current=fix;
    setGps(fix);
    const coordinates=[longitude,latitude];
    const inside=isWithinFutoMapArea(coordinates);
    const visible=isWithinMapPanBounds(coordinates);
    setLocationMarkerActive(visible);
    try{localStorage.setItem("futo-maps-last-location",JSON.stringify(fix));}catch{}
    return {fix,inside,visible,ignored:false};
  };
  // Live GPS starts automatically when FUTO MAPS opens. The opening camera
  // remains at the regional overview; GPS updates only move the blue marker.
  // The watch pauses while hidden and resumes when the app returns to foreground.
  useEffect(()=>{
    let disposed=false;
    const stopLiveWatch=()=>{
      if(liveLocationWatchRef.current!==null&&navigator.geolocation){
        navigator.geolocation.clearWatch(liveLocationWatchRef.current);
        liveLocationWatchRef.current=null;
      }
      setLiveLocationActive(false);
    };
    const startLiveWatch=()=>{
      if(!liveLocationRequested||disposed||document.visibilityState==="hidden"||liveLocationWatchRef.current!==null||liveLocationPermissionDeniedRef.current)return;
      if(!navigator.geolocation?.watchPosition){setLocationState("error");return;}
      setLocationState(current=>current==="ready"||current==="outside"?current:"loading");
      try{
        liveLocationWatchRef.current=navigator.geolocation.watchPosition(position=>{
          if(disposed)return;
          const {inside,visible}=persistGpsFix(position);
          setLocationState(inside?"ready":"outside");
          setLocationMarkerActive(visible);
          setLiveLocationActive(true);
        },error=>{
          if(disposed)return;
          if(error?.code===1){
            liveLocationPermissionDeniedRef.current=true;
            stopLiveWatch();
            setLocationState("error");
          }else{
            // Temporary GPS timeouts do not cancel the continuous watch.
            setLocationState(current=>current==="ready"||current==="outside"?current:"loading");
          }
        },{enableHighAccuracy:true,timeout:10000,maximumAge:60000});
        setLiveLocationActive(true);
      }catch(error){
        console.warn("FUTO MAPS live location:",error);
        setLiveLocationActive(false);
        setLocationState("error");
      }
    };
    const restartLiveWatch=()=>{
      liveLocationPermissionDeniedRef.current=false;
      if(liveLocationWatchRef.current===null)startLiveWatch();
    };
    liveLocationRestartRef.current=restartLiveWatch;
    const handleVisibility=()=>{
      if(document.visibilityState==="hidden")stopLiveWatch();
      else startLiveWatch();
    };
    if(liveLocationRequested&&"geolocation" in navigator)startLiveWatch();
    else if(!("geolocation" in navigator))setLocationState("error");
    document.addEventListener("visibilitychange",handleVisibility);
    window.addEventListener("pageshow",handleVisibility);
    return()=>{
      disposed=true;
      if(liveLocationRestartRef.current===restartLiveWatch)liveLocationRestartRef.current=null;
      document.removeEventListener("visibilitychange",handleVisibility);
      window.removeEventListener("pageshow",handleVisibility);
      if(liveLocationWatchRef.current!==null&&navigator.geolocation){
        navigator.geolocation.clearWatch(liveLocationWatchRef.current);
        liveLocationWatchRef.current=null;
      }
    };
  },[liveLocationRequested]);

  const installApplication=async()=>{if(!installPrompt)return;try{await installPrompt.prompt();await installPrompt.userChoice;}catch(error){console.warn("FUTO MAPS install prompt:",error);}setInstallPrompt(null);};
  const stopNavigation=()=>{if(navigationWatchRef.current!==null&&navigator.geolocation)navigator.geolocation.clearWatch(navigationWatchRef.current);navigationWatchRef.current=null;setNavigation(null);}
  const invalidateHomeRoute=()=>{
    routeRequestIdRef.current+=1;
    stopNavigation();
    setRouteLoading(false);
    setRouteResult(null);
  };
  const clearRouteIfHome=()=>{
    if(originMode==="home"||isHomeDestination)invalidateHomeRoute();
  };
  useEffect(()=>{
    if(priorHomeKey.current===homeKey)return;
    priorHomeKey.current=homeKey;
    if(originMode!=="home"&&!isHomeDestination)return;
    invalidateHomeRoute();
    if(!savedHomeCoordinates){
      if(originMode==="home")setOriginMode("main-gate");
      if(isHomeDestination){setDestinationPlace(null);setDestinationQuery("");setMapDestination(null);}
      setRouteMessage("Home is no longer saved. Choose another route endpoint.");
    }else{
      if(isHomeDestination)setDestinationPlace(privateHomePlace(homePoint));
      setRouteMessage("Home updated. Find your route again.");
    }
  },[homeKey]);
  const selectHomeEndpoint=field=>{
    if(!savedHomeCoordinates){onOpenAccount?.();return;}
    invalidateHomeRoute();
    setActiveRouteField("");setMapPickMode("");
    if(field==="origin"){
      // Do not let an earlier one-shot GPS request overwrite an explicitly chosen Home.
      locationRequestRef.current+=1;
      pendingLocationCenterRef.current=null;
      setOriginMode("home");setOriginPlace(null);setOriginQuery("");setMapOrigin(null);
      setRouteMessage("Home selected as the starting point.");
    }else{
      setDestinationPlace(privateHomePlace(homePoint));setDestinationQuery("Home");setMapDestination(null);
      setRouteMessage("Home selected as the destination.");
    }
  };
  const clearSearchDestinationRoute=(place)=>{
    if(!place)return false;
    const destinationMatches=destinationPlace?.id===place.id||
      (destinationQuery.trim()&&normalizeMapPlaceName(destinationQuery)===normalizeMapPlaceName(place.name));
    if(!destinationMatches)return false;
    // Invalidate any router request still in flight so it cannot redraw the deleted route.
    routeRequestIdRef.current+=1;
    stopNavigation();
    setRouteLoading(false);
    setRouteResult(null);
    setDestinationQuery("");
    setDestinationPlace(null);
    setMapDestination(null);
    setActiveRouteField("");
    setMapPickMode("");
    setRouteMessage("The selected destination was removed from search. The route has been cleared.");
    return true;
  };
  const startNavigation=()=>{
    if(!routeResult?.geometry?.coordinates?.length){setNavigation({status:"error",message:"Find a route before starting GPS progress."});return;}
    if(!navigator.geolocation?.watchPosition){setNavigation({status:"error",message:"This browser does not support continuous GPS updates."});return;}
    stopNavigation();
    setNavigation({status:"acquiring",message:"Getting a fresh, high-accuracy GPS reading. Keep location enabled."});
    navigationWatchRef.current=navigator.geolocation.watchPosition(position=>{
      const current=[position.coords.longitude,position.coords.latitude];
      const progress=calculateRouteProgress(routeResult.geometry.coordinates,current);
      const accuracy=Number.isFinite(position.coords.accuracy)?position.coords.accuracy:999;
      const speedMetersPerSecond=Number.isFinite(position.coords.speed)?Math.max(0,position.coords.speed):null;
      const offRoute=progress.distanceFromRouteMeters>Math.max(70,accuracy*2);
      persistGpsFix(position);
      setNavigation({
        status:"active",
        ...progress,
        accuracy,
        speedMetersPerSecond,
        updatedAt:position.timestamp||Date.now(),
        offRoute,
        message:offRoute
          ?"Live GPS is updating, but you appear to be away from the suggested route. Check your position and local access. No automatic rerouting is active."
          :"Live GPS tracking is active. Route progress updates as your position changes; the map remains free to pan."
      });
    },error=>{
      if(error.code===1){
        if(navigationWatchRef.current!==null)navigator.geolocation.clearWatch(navigationWatchRef.current);
        navigationWatchRef.current=null;
        setNavigation({status:"error",message:"GPS permission was denied. Allow precise location access to follow the route."});
      }else{
        // Keep the watch alive for a later fix; temporary timeouts should not end navigation.
        setNavigation(current=>current
          ?{...current,message:"Waiting for the next fresh GPS reading. Keep location enabled and try an open outdoor area."}
          :{status:"acquiring",message:"Waiting for a fresh GPS reading. Keep location enabled and try an open outdoor area."});
      }
    },{enableHighAccuracy:true,timeout:18000,maximumAge:10000});
  };
  useEffect(()=>()=>{
    if(navigationWatchRef.current!==null&&navigator.geolocation)navigator.geolocation.clearWatch(navigationWatchRef.current);
    navigationWatchRef.current=null;
  },[]);
  const onMapStatus=useCallback((value)=>setMapStatus(value),[]);

  const choose=(place)=>{
    const resolvedPlace=resolveMapDestination(place);
    setSelected(resolvedPlace);
    setQuery(place.name);
    setDirections(false);
    setNotice(Array.isArray(resolvedPlace?.mapDestinationCoordinates)
       ? place.name + ": showing the corrected SESET school-area location. This is not a verified entrance for the individual department."
       : Array.isArray(place.coordinates)
         ? place.name + ": a source-mapped position is shown, but it has not been field-verified."
         : place.communityReferenceName
           ? ": exact hostel/building position is not mapped. The map will show the " + place.communityReferenceName + " area only."
           : place.name + ": this place is searchable, but its exact position has not been mapped yet. The map will return to the FUTO overview.");
    if(window.innerWidth<760)setPanel(false);
  };

  const inspectMapPoint=useCallback(({longitude,latitude,mapFeature=null})=>{
    const pressedPoint={latitude,longitude};
    const mappedCandidates=campusPlaces
      .filter(place=>!place.mapPinAliasOf&&Array.isArray(place.coordinates)&&place.coordinates.length>=2&&Number.isFinite(place.coordinates[0])&&Number.isFinite(place.coordinates[1]))
      .map(place=>({
        ...place,
        distanceKm:haversineDistanceKm(pressedPoint,{longitude:place.coordinates[0],latitude:place.coordinates[1]})
      }))
      .sort((a,b)=>a.distanceKm-b.distanceKm);
    const nearest=mappedCandidates[0]||null;
    const placeById=mapFeature?.placeId
      ?mappedCandidates.find(place=>place.id===mapFeature.placeId)||null
      :null;
    const featureName=mapFeature?.fullName||mapFeature?.name||null;
    const normalizedFeatureName=normalizeMapPlaceName(featureName);
    const placeByName=normalizedFeatureName
      ?mappedCandidates.find(place=>normalizeMapPlaceName(place.name)===normalizedFeatureName||normalizeMapPlaceName(place.fullName)===normalizedFeatureName||(place.aliases||[]).some(alias=>normalizeMapPlaceName(alias)===normalizedFeatureName))||null
      :null;
    const nearbyFallback=!mapFeature&&nearest&&nearest.distanceKm<=0.045?nearest:null;
    const place=placeById||placeByName||nearbyFallback;
    const featureCoordinates=Array.isArray(mapFeature?.coordinates)&&mapFeature.coordinates.length>=2
      ?mapFeature.coordinates
      :null;
    const selectedCoordinates=place?.coordinates||featureCoordinates||[longitude,latitude];
    const placeName=place?.fullName||featureName||place?.name||(mapFeature?.kind==="Building footprint"?"Unnamed building footprint":"Unmapped map point");
    setMapInspection({
      placeName,
      kind:mapFeature?.kind||place?.kind||"Map point",
      source:place?.coordinateSource||mapFeature?.source||"Coordinate read from the map",
      coordinateStatus:place?.coordinateStatus||null,
      latitude:selectedCoordinates[1],
      longitude:selectedCoordinates[0],
      pressedLatitude:latitude,
      pressedLongitude:longitude,
      place,
      shortPlaceName:place?.name||mapFeature?.name||null,
      fullNameNote:place?.fullNameNote||null,
      nearest,
      distanceFromPressKm:haversineDistanceKm(pressedPoint,{longitude:selectedCoordinates[0],latitude:selectedCoordinates[1]}),
      copied:false
    });
    if(window.innerWidth<760)setPanel(false);
  },[]);
  const closeMapInspection=()=>{
    setMapInspection(null);
    mapActions.current?.clearInspectionMarker?.();
  };
  const copyMapInspectionCoordinates=async()=>{
    if(!mapInspection)return;
    const coordinates="Latitude: "+mapInspection.latitude.toFixed(6)+"\nLongitude: "+mapInspection.longitude.toFixed(6);
    try{
      if(!navigator.clipboard?.writeText)throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(coordinates);
      setMapInspection(current=>current?{...current,copied:true}:current);
    }catch{
      setMapInspection(current=>current?{...current,copied:false}:current);
    }
  };

  const locate=(forDirections=false)=>{
    if(!("geolocation" in navigator)){setNotice("This browser does not provide GPS.");return;}
    setLiveLocationRequested(true);
    liveLocationPermissionDeniedRef.current=false;
    liveLocationRestartRef.current?.();
    // A Locate request starts the continuous foreground GPS tracker as well
    // as an immediate fresh fix so the map can centre without waiting for the watch.
    if(forDirections){clearRouteIfHome();stopNavigation();}
    const requestId=++locationRequestRef.current;
    let hasLocation=false;
    let hasCenteredOnLocation=false;
    let centeredFixTimestamp=0;
    setLocationState("loading");
    setNotice("Finding your location…");
    try{
      const inMemory=gpsFixRef.current;
      const inMemoryAge=Date.now()-Number(inMemory?.updatedAt);
      const inMemoryValid=Number.isFinite(inMemory?.latitude)&&Number.isFinite(inMemory?.longitude)&&
        Number.isFinite(inMemory?.updatedAt)&&inMemoryAge>=0&&inMemoryAge<=30000;
      const cached=inMemoryValid?inMemory:JSON.parse(localStorage.getItem("futo-maps-last-location")||"null");
      const age=Date.now()-Number(cached?.updatedAt);
      const valid=Number.isFinite(cached?.latitude)&&Number.isFinite(cached?.longitude)&&Number.isFinite(cached?.updatedAt)&&age>=0&&age<=30000;
      if(valid){
        const fix={latitude:cached.latitude,longitude:cached.longitude,accuracy:Number.isFinite(cached.accuracy)?cached.accuracy:999,updatedAt:cached.updatedAt};
        if(!gpsFixRef.current||fix.updatedAt>=gpsFixRef.current.updatedAt)gpsFixRef.current=fix;
        const current=gpsFixRef.current;
        setGps(current);
        hasLocation=true;
        const coordinates=[current.longitude,current.latitude];
        const inside=isWithinFutoMapArea(coordinates);
        const visible=isWithinMapPanBounds(coordinates);
        setLocationMarkerActive(visible);
        setLiveLocationActive(true);
        setLocationState(inside?"ready":"outside");
        if(visible){
          centerMapOnLocation(coordinates);
          hasCenteredOnLocation=true;
          centeredFixTimestamp=current.updatedAt;
        }
        if(forDirections&&inside){
          setOriginMode("current");setOriginPlace(null);setMapOrigin(null);setRouteResult(null);
          setRouteMessage("Recent GPS position selected as the starting point while location refreshes.");
        }
        setNotice(inside?"Showing your recent position immediately while GPS refreshes…":"Your last known position is outside this map area. Refreshing GPS…");
      }
    }catch{}

    const applyPosition=(position)=>{
      if(requestId!==locationRequestRef.current)return;
      hasLocation=true;
      const {fix,inside,visible}=persistGpsFix(position);
      const {latitude,longitude,accuracy}=fix;
      const coordinates=[longitude,latitude];
      if(!visible){
        setLocationMarkerActive(false);
        setLiveLocationActive(true);
        setLocationState("outside");
        if(forDirections){
          setOriginMode("current");
          setOriginPlace(null);
          setMapOrigin(null);
          setRouteResult(null);
          setRouteMessage("Your GPS position is outside the FUTO and nearby-community regional map area.");
        }
        setNotice("Your GPS position is outside the FUTO and nearby-community regional map area.");
        return;
      }
      setLocationState(inside?"ready":"outside");
      setLocationMarkerActive(true);
      setLiveLocationActive(true);
      if(!hasCenteredOnLocation||fix.updatedAt>centeredFixTimestamp){
        centerMapOnLocation(coordinates);
        hasCenteredOnLocation=true;
        centeredFixTimestamp=fix.updatedAt;
      }
      if(forDirections&&inside){
        setOriginMode("current");
        setOriginPlace(null);
        setMapOrigin(null);
        setRouteResult(null);
        setRouteMessage("Your current GPS position is selected as the starting point.");
      }else if(forDirections){
        setRouteMessage("Your current position is visible, but it is outside the supported FUTO route area.");
      }
      setNotice(accuracy>100
        ?"Approximate location shown immediately. A more accurate GPS reading may update it shortly."
        :"Your current location is shown. When you calculate a route, the selected coordinates are sent to the public routing service.");
    };

    const handleAccurateError=(error)=>{
      if(requestId!==locationRequestRef.current||hasLocation)return;
      setLocationState("error");
      setNotice(error.code===1
        ?"Location permission was not granted. Allow location access and try again."
        :"Could not get a GPS fix yet. Keep location enabled and try again outdoors.");
    };

    // First use a recent browser/device location cache or quick network-based position.
    // A 1-second timeout bounds this fast attempt; it does not cancel the precise request.
    const quickOptions={enableHighAccuracy:false,timeout:2500,maximumAge:60000};
    // The quick fix recentres immediately when available; the high-accuracy request
    // and always-running watch refine the blue marker without camera-follow.
    const accurateOptions={enableHighAccuracy:true,timeout:8000,maximumAge:15000};
    navigator.geolocation.getCurrentPosition(applyPosition,()=>{},quickOptions);
    navigator.geolocation.getCurrentPosition(applyPosition,handleAccurateError,accurateOptions);
  };

  const openDirections=()=>{
    clearRouteIfHome();
    setDirections(true);
    setPanel(true);
    if(selected){
      setDestinationQuery(selected.name);
      setDestinationPlace(selected);
      setMapDestination(null);
    }
    setRouteResult(null);
    setNotice("Finding your current position and setting it as the starting point…");
    locate(true);
  };
  const closeDirectionsPanel=()=>{
    // Cancel the journey, not just its panel. Old route responses and one-shot
    // route-origin GPS fixes must never put the cancelled journey back on the map.
    routeRequestIdRef.current+=1;
    locationRequestRef.current+=1;
    pendingLocationCenterRef.current=null;
    stopNavigation();
    setRouteLoading(false);
    setRouteResult(null);
    setRouteMessage("");
    setOriginMode("main-gate");
    setOriginPlace(null);
    setOriginQuery("");
    setMapOrigin(null);
    setDestinationPlace(null);
    setDestinationQuery("");
    setMapDestination(null);
    setDirections(false);
    setPanel(false);
    setActiveRouteField("");
    setMapPickMode("");
  };

  const beginMapPick=(field)=>{
    clearRouteIfHome();
    setActiveRouteField("");
    setMapPickMode(field);
    setPanel(false);
    setRouteMessage(field==="origin"
      ?"Tap the map to choose your starting point."
      :"Tap the map to choose your destination. A route will be calculated automatically.");
  };

  const selectRoutePlace=(field,place)=>{
    clearRouteIfHome();
    const resolvedPlace=resolveMapDestination(place);
    if(field==="origin"){
      setOriginMode("place");
      setOriginPlace(resolvedPlace);
      setOriginQuery(place.name);
      setMapOrigin(null);
    }else{
      setDestinationPlace(resolvedPlace);
      setDestinationQuery(place.name);
      setMapDestination(null);
    }
    setActiveRouteField("");
    setMapPickMode("");
    setRouteResult(null);
    setRouteMessage(Array.isArray(resolvedPlace?.mapDestinationCoordinates)
      ? place.name+" selected. Navigation uses the corrected SESET school-area reference, not an exact department entrance."
      : place.coordinateStatus==="RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"
        ? place.name+" selected. This is a reference point; confirm the exact entrance before relying on arrival guidance."
        : place.name+" selected. Its exact position may still need field verification.");
  };

  const checkRoute=async({destinationPoint=null,reopenPanel=false}={})=>{
    if(originMode==="place"&&!originPlace){setRouteMessage("Search for and select a starting place from the suggestions.");if(reopenPanel)setPanel(true);return;}
    if(originMode==="current"&&!gps){setRouteMessage(locationState==="outside"?"Your GPS position is outside the expanded FUTO and nearby-community map area. Move into this region and update your location.":"Your GPS position is not ready. Tap Current location and allow location access.");if(reopenPanel)setPanel(true);return;}
    if(originMode==="home"&&!savedHomeCoordinates){setRouteMessage("Set your Home location in Your account first.");if(reopenPanel)setPanel(true);return;}
    if(originMode==="map"&&!mapOrigin){setRouteMessage("Choose a starting point on the map.");if(reopenPanel)setPanel(true);return;}
    if(!destinationPoint&&!destinationPlace&&!mapDestination){setRouteMessage("Search for a destination or use Pick on map to choose its exact position.");if(reopenPanel)setPanel(true);return;}
    const originCoordinates=originMode==="current"&&gps?[gps.longitude,gps.latitude]:originMode==="map"&&mapOrigin?[mapOrigin.longitude,mapOrigin.latitude]:originMode==="main-gate"?mainGate?.coordinates:originMode==="roundabout"?roundabout?.coordinates:originMode==="home"?savedHomeCoordinates:originPlace?.mapDestinationCoordinates||originPlace?.coordinates;
    const destinationCoordinates=destinationPoint?[destinationPoint.longitude,destinationPoint.latitude]:mapDestination?[mapDestination.longitude,mapDestination.latitude]:isHomeDestination?savedHomeCoordinates:destinationPlace?.mapDestinationCoordinates||destinationPlace?.coordinates;
    if(!originCoordinates){setRouteMessage("This starting place has no mapped pin. Choose FUTO Main Entrance, use GPS, or pick a point on the map.");if(reopenPanel)setPanel(true);return;}
    if(!destinationCoordinates){setRouteMessage("This place has no mapped pin yet. Use Pick on map and tap the campus building or facility location.");if(reopenPanel)setPanel(true);return;}
    if(!isWithinFutoMapArea(originCoordinates)||!isWithinFutoMapArea(destinationCoordinates)){setRouteMessage("Both route endpoints must be inside the FUTO and nearby-community regional map area.");if(reopenPanel)setPanel(true);return;}
    if((originMode==="home"||isHomeDestination)&&originCoordinates[0]===destinationCoordinates[0]&&originCoordinates[1]===destinationCoordinates[1]){
      invalidateHomeRoute();setRouteMessage("You're already at the selected destination. Choose a different starting point or destination.");if(reopenPanel)setPanel(true);return;
    }
    stopNavigation();
    const requestId=++routeRequestIdRef.current;
    setRouteLoading(true);setRouteResult(null);setRouteMessage("Calculating a mapped "+(mode==="walk"?"walking":"road")+" route…");
    try{
      const result=await requestCampusRoute(originCoordinates,destinationCoordinates,mode);
      if(requestId!==routeRequestIdRef.current)return;
      const distance=result.distanceMeters>=1000?(result.distanceMeters/1000).toFixed(2)+" km":Math.round(result.distanceMeters)+" m";
      const minutes=Math.max(1,Math.round(result.durationSeconds/60));
      setRouteResult({...result,originCoordinates,destinationCoordinates,fromLabel:originMode==="main-gate"?"FUTO Main Entrance":originMode==="current"?"Current location":originMode==="map"?"Map starting point":originMode==="home"?"Home":originPlace?.name||"Old SEET Roundabout",toLabel:destinationPoint||mapDestination?"Selected map point":destinationPlace?.name||"Selected destination",approximateDestination:false});
      setRouteMessage("Route found: "+distance+" · estimated "+minutes+" min. The line follows the available OpenStreetMap "+(mode==="walk"?"footpath":"road")+" network.");
    }catch(error){if(requestId===routeRequestIdRef.current){setRouteResult(null);setRouteMessage(error instanceof Error?error.message:"A route could not be calculated. Please try again.");}}
    finally{if(requestId===routeRequestIdRef.current){setRouteLoading(false);if(reopenPanel)setPanel(true);}}
  };
  
  const handleMapPick=(point)=>{
    if(homePicker){homePicker.onPick(point);return;}
    if(!isWithinFutoMapArea([point.longitude,point.latitude])){
      setRouteMessage("Choose a point inside the FUTO and nearby-community regional map area.");
      setPanel(true);
      return;
    }
    if(mapPickMode==="origin"){
      clearRouteIfHome();
      setOriginMode("map");
      setOriginPlace(null);
      setOriginQuery("");
      setMapOrigin(point);
      setRouteResult(null);
      setRouteMessage("Starting point selected on the regional map. Select a destination next.");
      setMapPickMode("");
      setPanel(true);
    }else if(mapPickMode==="destination"){
      clearRouteIfHome();
      setDestinationPlace(null);
      setDestinationQuery("");
      setMapDestination(point);
      setRouteResult(null);
      setMapPickMode("");
      setRouteMessage("Destination selected. Calculating your route…");
      void checkRoute({destinationPoint:point,reopenPanel:true});
    }
  };

  // The location button is a manual recenter control only. GPS continues
  // updating the blue dot in the background without locking the map camera.
  // The locate control is momentary: it recentres the map, then remains visually off.
  // Background GPS tracking continues independently.
  const locationButtonActive=false;
  const locationButtonLabel="Show my current location";
  const selectedPhoto=getPlaceImage(selected);
  const selectedPhotoProgress=getPlaceImageProgress(selected);
  const selectedPhotos=selectedPhoto?.images?.length?selectedPhoto.images:(selectedPhoto?[selectedPhoto]:[]);
  const visiblePhoto=selectedPhotos.length?selectedPhotos[Math.min(selectedPhotoIndex,selectedPhotos.length-1)]:null;
  const previousPhoto=()=>setSelectedPhotoIndex(index=>Math.max(0,index-1));
  const nextPhoto=()=>setSelectedPhotoIndex(index=>Math.max(0,Math.min(selectedPhotos.length-1,index+1)));
  const closePhotoViewer=()=>{
    setPhotoViewerOpen(false);
    requestAnimationFrame(()=>photoTriggerRef.current?.focus({preventScroll:true}));
  };

  return (
    <main className={homePickerActive?"app-shell home-picking":"app-shell"} data-theme="light">
      <MapCanvas onReady={onMapReady} onStatus={onMapStatus} userLocation={gps} selectedPlace={selected} pickMode={homePickerActive?"home":mapPickMode} homePreviewPoint={homePicker?.draft} onMapPick={handleMapPick} onMapLongPress={inspectMapPoint} originPoint={!directions?null:routeResult?.originCoordinates?{longitude:routeResult.originCoordinates[0],latitude:routeResult.originCoordinates[1]}:originMode==="home"?homePoint:mapOrigin} destinationPoint={!directions?null:routeResult?.destinationCoordinates?{longitude:routeResult.destinationCoordinates[0],latitude:routeResult.destinationCoordinates[1]}:isHomeDestination?homePoint:mapDestination} routeResult={routeResult}/>
      {mapStatus==="loading"&&<div className="map-load-progress" role="status"><RefreshCw size={15} className="refresh-spinning"/> Loading map…</div>}
      {mapStatus==="error"&&<div className="map-load-error network-recovery" role="alert">
        <strong>Unable to load the map</strong>
        <span>Check your network connection and retry.</span>
        <button className="network-retry" onClick={event=>window.futoRetryNow(event.currentTarget)}>Retry</button>
      </div>}
      {(mapStatus==="limited"||mapStatus==="network")&&<div className="map-limited-banner network-recovery" role="alert"><span><strong>Poor network connection</strong><small>{mapStatus==="limited"?"Campus locations are available. Streets and buildings could not load.":"Some map details could not load."}</small></span><button className="network-retry" onClick={event=>window.futoRetryNow(event.currentTarget)}>Retry</button></div>}
      <header className="mobile-topbar">
        <button className="icon-button" onClick={()=>setPanel((value)=>!value)} aria-label="Toggle search panel">{panel?<X size={19}/>:<Menu size={19}/>}</button>
        <div className="brand-lockup compact"><div className="brand-mark"><Compass size={19}/></div><div><strong>FUTO MAPS</strong><span>Explore Every Corner</span></div></div>
        <div className="mobile-actions"><AccountButton account={account} onClick={onOpenAccount}/></div>
      </header>
      <aside className={"explore-panel " + (panel?"panel-open":"panel-collapsed")}>
        <div className="panel-brand"><div className="brand-lockup"><div className="brand-mark"><Compass size={23}/></div><div><strong>FUTO MAPS</strong><span>Explore Every Corner</span></div></div><div className="panel-brand-actions"><span className="campus-pill"><i className="status-dot"/> FUTO CAMPUS</span><button className="desktop-panel-close" onClick={()=>setPanel(false)} aria-label="Close sidebar" title="Close sidebar"><X size={18}/></button></div></div>
        <div className="panel-scroll" ref={panelScrollRef}>
          <div className="pull-refresh-indicator" style={{height:pullDistance,opacity:pullDistance>4?1:0}}><RefreshCw size={15} className={isRefreshing?"refresh-spinning":""}/><span>{isRefreshing?"Refreshing FUTO MAPS…":pullDistance>=68?"Release to refresh":"Pull down to refresh"}</span></div>
          <section className="welcome-block"><p className="eyebrow">YOUR CAMPUS, MAPPED</p><h1>Find your way<br/><span>around FUTO and nearby villages.</span></h1><p className="welcome-copy">Search FUTO schools, buildings, facilities, hostels and nearby villages in one place.</p></section>
          {!isOnline&&<div className="offline-banner" role="status"><WifiOff size={15}/><span>You are offline. Cached app content and saved places may remain available; the live basemap and route service need internet.</span></div>}
          <section>
            <label className="search-box"><Search size={19}/><input value={query} onChange={(event)=>{const nextQuery=event.target.value;if(selected&&normalizeMapPlaceName(nextQuery)!==normalizeMapPlaceName(selected.name))clearSearchDestinationRoute(selected);setQuery(nextQuery);setSelected(null);}} placeholder="Search FUTO, a department, building, village or hostel" aria-label="Search FUTO and nearby communities"/>{query&&<button className="clear-search" onClick={()=>{if(selected)clearSearchDestinationRoute(selected);setQuery("");setSelected(null);}} aria-label="Clear search"><X size={16}/></button>}<kbd>/</kbd></label>
            <div className="filter-row">{["All","School","College","Department","Programme","Centre","Hostel","Residential","Community","Accommodation area","Place"].map((item)=><button key={item} className={filter===item?"filter-chip active":"filter-chip"} onClick={()=>setFilter(item)}>{item}</button>)}</div>
          {selected&&<section className="place-detail-card"><div className="place-detail-photo" data-photo-status={selectedPhoto?.status||selectedPhotoProgress.status}>{visiblePhoto?<><button type="button" className="place-photo-open" ref={photoTriggerRef} onClick={()=>setPhotoViewerOpen(true)} aria-label="View photo full screen"><img key={visiblePhoto.src} src={visiblePhoto.thumbnailSrc||visiblePhoto.src} alt={visiblePhoto.alt} loading="eager" decoding="async" fetchPriority="high" onError={event=>{if(visiblePhoto.thumbnailSrc&&visiblePhoto.thumbnailSrc!==visiblePhoto.src&&!event.currentTarget.dataset.fallback){event.currentTarget.dataset.fallback="true";event.currentTarget.src=visiblePhoto.src;}}}/></button>{visiblePhoto.contextLabel&&<span className="place-photo-context" title={visiblePhoto.alt}>{visiblePhoto.contextLabel}</span>}{selectedPhoto?.status==="review"&&<span className="place-photo-review-flag">Photo candidate · needs your confirmation</span>}{selectedPhotos.length>1&&<div className="place-photo-gallery-controls" role="group" aria-label="Place photo gallery"><button type="button" onClick={previousPhoto} disabled={selectedPhotoIndex===0}>Previous</button><span>{selectedPhotoIndex+1} of {selectedPhotos.length}</span><button type="button" onClick={nextPhoto} disabled={selectedPhotoIndex>=selectedPhotos.length-1}>Next</button></div>}</>:<div className="place-photo-pending"><span className="place-photo-pending-icon"><Building2 size={25}/></span><span className="place-photo-pending-copy"><strong>{selectedPhotoProgress.status==="permission-pending"?"Photo found — clearance pending":selectedPhotoProgress.status==="location-pending"?"Photo pending location resolution":"Photograph pending verification"}</strong><small>{selectedPhotoProgress.message}</small></span></div>}</div><div className="place-detail-top"><div className="place-heading"><h2>{selected.name}</h2></div><button className="subtle-icon" onClick={()=>setSelected(null)} aria-label="Close details"><X size={16}/></button></div><div className="detail-actions"><button className="primary-button small" onClick={openDirections}><Route size={15}/> Directions</button><button className="save-place-button" onClick={()=>toggleSaved(selected)}>{savedPlaceIds.has(selected.id)?<BookmarkCheck size={15}/>:<Bookmark size={15}/>} {savedPlaceIds.has(selected.id)?"Saved":"Save place"}</button></div></section>}
            {query.trim()&&<div className="search-results"><div className="results-heading"><span>{selected?"OTHER SEARCH RESULTS":"SEARCH RESULTS"}</span><span>{results.length} found</span></div>{results.length?results.map((place)=><button className="result-row" key={place.id} onClick={()=>choose(place)}><span className="result-icon">{place.kind==="Department"?<GraduationCap size={17}/>:place.kind==="Landmark"?<MapPin size={17}/>:<Building2 size={17}/>}</span><span className="result-text"><strong>{place.name}</strong>{place.fullName&&place.fullName!==place.name&&<small className="result-full-name">{place.fullName}</small>}<small>{place.school?place.school+" · ":""}{place.kind}</small></span><ChevronRight size={16}/></button>):<p className="empty-results">No match. Try the full department name or school abbreviation.</p>}</div>}
          </section>

          {directions&&<section className="directions-card">
            <div className="section-title-row directions-header"><div><p className="eyebrow">REGIONAL ROUTING</p><h2>Plan a journey</h2></div><button className="directions-close-button" onClick={closeDirectionsPanel} aria-label="Cancel directions" title="Cancel directions"><X size={19}/></button></div>
            <label className="field-label">START FROM</label>
            <div className="origin-shortcuts">
              <button className={originMode==="main-gate"?"origin-chip selected":"origin-chip"} onClick={()=>{clearRouteIfHome();setOriginMode("main-gate");setOriginPlace(null);setOriginQuery("");setMapOrigin(null);setRouteResult(null);setRouteMessage("FUTO Main Entrance selected as the starting point.");}}><MapPin size={15}/> FUTO Main Entrance</button>
              <button className={originMode==="current"?"origin-chip selected":"origin-chip"} onClick={()=>locate(true)}><LocateFixed size={15}/> Current location</button>
              <button className={originMode==="roundabout"?"origin-chip selected":"origin-chip"} onClick={()=>{clearRouteIfHome();setOriginMode("roundabout");setOriginPlace(roundabout);setOriginQuery("");setMapOrigin(null);setRouteResult(null);setRouteMessage("Old SEET Roundabout selected. Its mapped reference has not been field-survey verified.");}}><Compass size={15}/> Old SEET Roundabout</button>
              <button type="button" aria-label="Start from Home" className={originMode==="home"?"origin-chip selected":"origin-chip"} onClick={()=>selectHomeEndpoint("origin")}><House size={15}/> {savedHomeCoordinates?"Home":"Set Home"}</button>
              <button className={originMode==="place"?"origin-chip selected":"origin-chip"} onClick={()=>{clearRouteIfHome();setOriginMode("place");setOriginPlace(null);setRouteResult(null);setActiveRouteField("origin");setRouteMessage("Search for any school, department, building, landmark or facility in FUTO.");}}><Search size={15}/> Search any place</button>
              <button className={originMode==="map"?"origin-chip selected":"origin-chip"} onClick={()=>beginMapPick("origin")}><MapPin size={15}/> Pick on map</button>
            </div>
            {originMode==="current"&&<div className="route-origin-summary"><LocateFixed size={15}/><span>{gps?"Current GPS location selected":locationState==="loading"?"Getting your location…":"GPS location not set"}</span><button onClick={()=>locate(true)}>Update</button></div>}
            {originMode==="main-gate"&&<div className="route-origin-summary"><MapPin size={15}/><span>FUTO Main Entrance</span><small>Default starting point</small></div>}
            {originMode==="roundabout"&&<div className="route-origin-summary"><Compass size={15}/><span>Old SEET Roundabout</span><small>Mapped landmark · not field verified</small></div>}
            {originMode==="home"&&<div className="route-origin-summary"><House size={15}/><span>Home</span><small>Saved location</small></div>}
            {originMode==="map"&&<div className="route-origin-summary"><MapPin size={15}/><span>{mapOrigin?"Map point selected":"Tap the map to choose your starting point"}</span></div>}
            {originMode==="place"&&<div className="route-search-wrap">
              <label className="route-field destination-field"><Search size={16}/><input value={originQuery} onFocus={()=>setActiveRouteField("origin")} onChange={(event)=>{clearRouteIfHome();setOriginQuery(event.target.value);setOriginPlace(null);setRouteResult(null);setActiveRouteField("origin");}} placeholder="Smart search starting place in FUTO or nearby villages" aria-label="Smart search starting place"/></label>
              {activeRouteField==="origin"&&originQuery.trim()&&<div className="route-suggestions" role="listbox">{originResults.length?originResults.map((place)=><button key={place.id} role="option" className={originPlace?.id===place.id?"selected-route-result":""} aria-selected={originPlace?.id===place.id} onClick={()=>selectRoutePlace("origin",place)}><span><strong>{place.name}</strong><small>{originPlace?.id===place.id?"Selected starting point · ":""}{place.kind}{place.school?" · "+place.school:""}</small></span><ChevronRight size={15}/></button>):<p>No matching FUTO or nearby-community place. Try a school, building, hostel, village or facility.</p>}</div>}
            </div>}
            <label className="field-label destination-label">DESTINATION</label>
            <div className="route-shortcuts-row"><button type="button" aria-label="Go to Home" aria-pressed={isHomeDestination} className={isHomeDestination?"map-pick-inline home-destination-active":"map-pick-inline"} onClick={()=>selectHomeEndpoint("destination")}><House size={14}/> {savedHomeCoordinates?"Home":"Set Home"}</button><button className="map-pick-inline" onClick={()=>beginMapPick("destination")}><MapPin size={14}/> Pick on map</button></div>
            <div className="route-search-wrap">
              <label className="route-field destination-field"><Search size={16}/><input value={destinationQuery} onFocus={()=>setActiveRouteField("destination")} onChange={(event)=>{clearRouteIfHome();setDestinationQuery(event.target.value);setDestinationPlace(null);setMapDestination(null);setRouteResult(null);setActiveRouteField("destination");}} placeholder="Smart search any FUTO or nearby-community destination" aria-label="Smart search destination"/></label>
              {!isHomeDestination&&activeRouteField==="destination"&&destinationQuery.trim()&&<div className="route-suggestions" role="listbox">{destinationResults.length?destinationResults.map((place)=><button key={place.id} role="option" className={destinationPlace?.id===place.id?"selected-route-result":""} aria-selected={destinationPlace?.id===place.id} onClick={()=>selectRoutePlace("destination",place)}><span><strong>{place.name}</strong><small>{destinationPlace?.id===place.id?"Selected destination · ":""}{place.kind}{place.school?" · "+place.school:""}</small></span><ChevronRight size={15}/></button>):<p>No matching FUTO or nearby-community destination. Try a school, building, hostel, village or facility.</p>}</div>}
            </div>
            {(destinationPlace||mapDestination)&&<p className="route-selection"><Check size={13}/> Destination selected: {destinationPlace?.name||"Map point"}</p>}
            <div className="travel-mode-row"><button className={mode==="walk"?"mode-choice selected":"mode-choice"} onClick={()=>{setMode("walk");setRouteResult(null);}}><Footprints size={16}/> Walk</button><button className={mode==="transport"?"mode-choice selected":"mode-choice"} onClick={()=>{setMode("transport");setRouteResult(null);}}><Bus size={16}/> Road / vehicle</button></div>
            <button className="primary-button route-button" onClick={checkRoute} disabled={routeLoading}>{routeLoading?<RefreshCw size={16} className="refresh-spinning"/>:<Navigation size={16}/>} {routeLoading?"Finding route…":"Find route"}</button>
            {routeMessage&&(/could not be reached|timed out|failed to fetch|networkerror/i.test(routeMessage)?<div className="route-network-error network-recovery" role="alert"><strong>Poor network connection</strong><span>The route could not be loaded. Check your connection and retry.</span><button className="network-retry" onClick={event=>window.futoRetryNow(event.currentTarget)}>Retry</button></div>:<p className="route-status-message" role="status">{routeMessage}</p>)}
            {routeResult&&<div className="route-result-card" aria-live="polite">
              <div className="route-result-summary"><div><strong>{routeResult.distanceMeters>=1000?(routeResult.distanceMeters/1000).toFixed(2)+" km":Math.round(routeResult.distanceMeters)+" m"}</strong><small>Route distance</small></div><div><strong>{Math.max(1,Math.round(routeResult.durationSeconds/60))} min</strong><small>Estimated {mode==="walk"?"walking":"road"} time</small></div></div>
              <div className="route-result-head"><strong>{routeResult.fromLabel} → {routeResult.toLabel}</strong><button onClick={()=>{stopNavigation();setRouteResult(null);}}>Clear route</button></div><div className="route-follow-actions"><button className="primary-button route-button route-follow-button" aria-pressed={navigation?.status==="active"} onClick={navigation?.status==="active"||navigation?.status==="acquiring"?stopNavigation:startNavigation}>{navigation?.status==="active"?<LocateFixed size={17}/>:navigation?.status==="acquiring"?<RefreshCw size={17} className="refresh-spinning"/>:<Navigation size={17}/>} {navigation?.status==="active"?"Stop GPS progress":navigation?.status==="acquiring"?"Waiting for GPS…":"Follow route with GPS"}</button></div>{navigation&&<div className="route-progress-card" aria-live="polite"><div className="route-progress-heading"><strong>{navigation.status==="active"?Math.round(navigation.progressPercent)+"% route progress":navigation.status==="acquiring"?"Acquiring GPS…":"GPS progress unavailable"}</strong>{navigation.status==="active"&&<span className="gps-live-indicator"><i/> LIVE GPS</span>}</div>{navigation.status==="active"&&<><div className="route-progress-track"><span style={{width:navigation.progressPercent+"%"}}/></div><div className="route-progress-metrics"><span>{navigation.remainingMeters>=1000?(navigation.remainingMeters/1000).toFixed(2)+" km":Math.round(navigation.remainingMeters)+" m"} remaining</span><span>{Math.round(navigation.distanceFromRouteMeters)} m from route</span></div><small>GPS accuracy ±{Math.round(navigation.accuracy)} m · Updated {new Date(navigation.updatedAt||Date.now()).toLocaleTimeString()}</small>{navigation.speedMetersPerSecond!==null&&navigation.speedMetersPerSecond!==undefined&&<small>Estimated current speed: {(navigation.speedMetersPerSecond*3.6).toFixed(1)} km/h</small>}</>}<p>{navigation.message}</p></div>}
              
              {routeResult.steps.length>0&&<ol className="route-step-list">{routeResult.steps.slice(0,10).map((step,index)=><li key={index}><span>{step.instruction}</span><small>{step.distanceMeters>=1000?(step.distanceMeters/1000).toFixed(1)+" km":Math.round(step.distanceMeters)+" m"}</small></li>)}</ol>}
              <p className="route-approx-note">Route source: {routeResult.source}. Check local access and road signs; mapped paths can be incomplete.</p>
            </div>}
            
          </section>}
          {!query&&!selected&&!directions&&<section className="quick-section"><div className="section-title-row"><div><p className="eyebrow">START EXPLORING</p><h2>Popular places</h2></div><Sparkles size={18} className="sparkle-icon"/></div><div className="featured-list">{featuredDestinations.map((place)=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon">{place.kind==="Landmark"?<Compass size={17}/>:<Building2 size={17}/>}</span><span><strong>{place.name}</strong><small>{place.kind==="Landmark"?"Primary orientation landmark":place.shortName}</small></span><ArrowUpRight size={16}/></button>)}</div></section>}
          {!query&&!directions&&savedPlaces.length>0&&<section className="saved-places-section"><div className="section-title-row"><div><p className="eyebrow">ON THIS DEVICE</p><h2>Saved places</h2></div><BookmarkCheck size={17}/></div><div className="featured-list">{savedPlaces.map(place=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon"><Bookmark size={16}/></span><span><strong>{place.name}</strong><small>{place.kind}{place.coordinates?" · mapped reference":" · research lead"}</small></span><ArrowUpRight size={15}/></button>)}</div></section>}
          {!query&&!directions&&nearbyPlaces.length>0&&<section className="saved-places-section"><div className="section-title-row"><div><p className="eyebrow">BASED ON YOUR GPS</p><h2>Nearby mapped references</h2></div><LocateFixed size={17}/></div><div className="featured-list">{nearbyPlaces.map(place=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon"><MapPin size={16}/></span><span><strong>{place.name}</strong><small>{place.distanceKm<1?Math.round(place.distanceKm*1000)+" m":place.distanceKm.toFixed(1)+" km"} away · position unverified</small></span><ArrowUpRight size={15}/></button>)}</div></section>}
          

        </div>
        
      </aside>
      {!panel&&<button className="desktop-panel-open" onClick={()=>setPanel(true)} aria-label="Open sidebar" title="Open sidebar"><Menu size={19}/></button>}
      {!homePickerActive&&mapPickMode&&<div className="map-pick-banner"><MapPin size={15}/> Tap the map to set the {mapPickMode==="origin"?"starting point":"destination"} <button onClick={()=>setMapPickMode("")}>Cancel</button></div>}
      {mapInspection&&<section className="map-inspection-card" aria-live="polite" aria-label="Selected map place details">
        <div className="map-inspection-head">
          <div><span className="eyebrow">FUTO MAP LOCATION</span><h2>Place details</h2></div>
          <button className="map-inspection-close" onClick={closeMapInspection} aria-label="Close location details"><X size={17}/></button>
        </div>
        <div className="map-inspection-place">
          <span className="map-inspection-label">{mapInspection.place?"MAPPED CATALOGUE PLACE":mapInspection.kind==="Building footprint"?"BUILDING FOOTPRINT":"MAP FEATURE"}</span>
          <strong>{mapInspection.placeName}</strong>
          <small>{mapInspection.kind}</small>
          {mapInspection.shortPlaceName&&mapInspection.shortPlaceName!==mapInspection.placeName&&<small className="map-inspection-short-name">Map label: {mapInspection.shortPlaceName}</small>}
          {mapInspection.fullNameNote&&<small className="place-full-name-note">{mapInspection.fullNameNote}</small>}
        </div>
        <div className="map-inspection-coordinate-title">LOCATION COORDINATES</div>
        <div className="map-inspection-coordinates">
          <div><span>Latitude</span><strong>{mapInspection.latitude.toFixed(6)}</strong></div>
          <div><span>Longitude</span><strong>{mapInspection.longitude.toFixed(6)}</strong></div>
        </div>
        <div className="map-inspection-source">{mapInspection.coordinateStatus==="FIELD_VERIFIED"?"Field-verified location":mapInspection.coordinateStatus==="USER_VERIFIED"?"User-verified location":mapInspection.place?"Mapped reference · not field verified":mapInspection.source}</div>
        {mapInspection.distanceFromPressKm>0.008&&<p className="map-inspection-offset">Pressed point is {mapInspection.distanceFromPressKm<1?Math.round(mapInspection.distanceFromPressKm*1000)+" m":mapInspection.distanceFromPressKm.toFixed(2)+" km"} from this place's mapped coordinate.</p>}
        {mapInspection.nearest&&mapInspection.nearest.id!==mapInspection.place?.id&&<div className="map-inspection-nearest">
          <span className="map-inspection-label">NEAREST CATALOGUE LOCATION</span>
          <strong>{mapInspection.nearest.name}</strong>
          <small>{mapInspection.nearest.distanceKm<1?Math.round(mapInspection.nearest.distanceKm*1000)+" m":mapInspection.nearest.distanceKm.toFixed(2)+" km"} from the pressed point</small>
          <small>Latitude {mapInspection.nearest.coordinates[1].toFixed(6)} · Longitude {mapInspection.nearest.coordinates[0].toFixed(6)}</small>
          <small>{mapInspection.nearest.coordinateStatus==="FIELD_VERIFIED"?"Field verified":mapInspection.nearest.coordinateStatus==="USER_VERIFIED"?"User verified":"Catalogue reference · not field verified"}</small>
        </div>}
        <div className="map-inspection-actions">
          <button className="map-inspection-copy" onClick={copyMapInspectionCoordinates}>{mapInspection.copied?<Check size={14}/>:<Copy size={14}/>} {mapInspection.copied?"Coordinates copied":"Copy coordinates"}</button>
          {mapInspection.place&&<button className="map-inspection-open" onClick={()=>{const place=mapInspection.place;closeMapInspection();choose(place);}}>Open place details</button>}
        </div>
        <p className="map-inspection-footnote">Coordinates are shown in latitude/longitude order. Catalogue pins and basemap footprints may still need on-site verification.</p>
      </section>}
      <div className="map-top-left"><span className="map-kicker"><i className="status-dot"/> FUTO + VILLAGES</span><strong>Federal University of Technology, Owerri</strong><small>Tap the location button to show your current position. You can pan and zoom freely afterwards.</small></div>
      <div className="map-tools"><AccountButton account={account} onClick={onOpenAccount} className="desktop-account-button"/><div className="map-control-group"><button onClick={()=>mapActions.current?.zoomIn()} aria-label="Zoom in"><Plus size={19}/></button><button onClick={()=>mapActions.current?.zoomOut()} aria-label="Zoom out"><Minus size={19}/></button></div><button className={locationButtonActive?"map-tool-button located live-location-active":"map-tool-button"} onClick={()=>locate(false)} aria-label={locationButtonLabel} title={locationButtonLabel}><LocateFixed size={19}/></button><button className="map-tool-button" onClick={()=>{mapActions.current?.reset();setNotice("Returned to the FUTO overview.");}} aria-label="Reset map"><Compass size={19}/></button></div>
      <button className="floating-directions" onClick={openDirections}><Route size={17}/> Directions</button>
      {homePicker&&<>
        <header className="home-pick-header"><div className="home-pick-icon"><House size={22}/></div><div><strong>Set your Home</strong><small>FUTO MAPS · PRIVATE LOCATION</small></div><button className="icon-button" aria-label="Cancel Home selection" disabled={homePicker.busy} onClick={homePicker.onCancel}><X size={21}/></button></header>
        <section className="home-pick-card" aria-label="Confirm Home location">
          <strong>{homePicker.draft?"Is this your Home?":"Choose your Home on the map"}</strong>
          <p>{homePicker.draft?"Tap elsewhere to move the pin, or save this exact point.":"Pan or zoom to your home, then tap its exact position."}</p>
          {homePicker.draft&&<div className="home-pick-coordinates"><MapPin size={16}/><span>{homePicker.draft.latitude.toFixed(6)}, {homePicker.draft.longitude.toFixed(6)}</span></div>}
          {homePicker.error&&<p className="home-pick-error" role="alert">{homePicker.error}</p>}
          <div className="home-pick-actions"><button type="button" disabled={homePicker.busy} onClick={homePicker.onCancel}>Cancel</button><button type="button" className="primary-button" disabled={!homePicker.draft||homePicker.busy} onClick={homePicker.onSave}><Check size={18}/> {homePicker.busy?"Saving…":"Save Home"}</button></div>
        </section>
      </>}
      {photoViewerOpen&&visiblePhoto&&<FullscreenPhoto photo={visiblePhoto} index={selectedPhotoIndex} count={selectedPhotos.length} onPrevious={previousPhoto} onNext={nextPhoto} onClose={closePhotoViewer}/>}
    </main>
  );
}
