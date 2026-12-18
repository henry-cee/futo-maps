import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {ArrowUpRight,Bookmark,BookmarkCheck,Bus,Building2,Check,ChevronRight,Clock3,Compass,Copy,Download,Footprints,GraduationCap,Images,Layers3,LocateFixed,MapPin,Menu,Minus,Navigation,Plus,RefreshCw,Route,Search,ShieldCheck,Sparkles,WifiOff,X} from "lucide-react";
import MapCanvas from "./components/MapCanvas.jsx";
import {campusPlaces,campusSummary,featuredDestinations,searchCampusPlaces,resolveMapDestination} from "./data/places.js";
import {requestCampusRoute} from "./lib/routing.js";
import {isWithinFutoMapArea} from "./data/campusBoundary.js";
import {haversineDistanceKm} from "./lib/geo.js";
import {calculateRouteProgress} from "./lib/routeProgress.js";

const normalizeMapPlaceName=value=>String(value||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();

export default function App() {
  const [splashVisible,setSplashVisible]=useState(true);
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState("All");
  const [selected,setSelected]=useState(null);
  const [mapInspection,setMapInspection]=useState(null);
  const [mapStyleMenuOpen,setMapStyleMenuOpen]=useState(false);
  const [gps,setGps]=useState(null);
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
  const routeRequestIdRef=useRef(0);
  const locationRequestRef=useRef(0);
  const gpsFixRef=useRef(null);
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
  const [liveLocationActive,setLiveLocationActive]=useState(false);
  const [liveLocationFollowing,setLiveLocationFollowing]=useState(false);
  const liveLocationWatchRef=useRef(null);

  useEffect(()=>{try{localStorage.setItem("futo-maps-saved-places",JSON.stringify([...savedPlaceIds]));}catch{}},[savedPlaceIds]);
  useEffect(()=>{
    const updateOnline=()=>setIsOnline(navigator.onLine);
    const beforeInstall=event=>{event.preventDefault();setInstallPrompt(event);};
    const installed=()=>setInstallPrompt(null);
    window.addEventListener("online",updateOnline);window.addEventListener("offline",updateOnline);
    window.addEventListener("beforeinstallprompt",beforeInstall);window.addEventListener("appinstalled",installed);
    return()=>{window.removeEventListener("online",updateOnline);window.removeEventListener("offline",updateOnline);window.removeEventListener("beforeinstallprompt",beforeInstall);window.removeEventListener("appinstalled",installed);};
  },[]);

  useEffect(()=>{
    const splashTimer=window.setTimeout(()=>setSplashVisible(false),1750);
    return()=>window.clearTimeout(splashTimer);
  },[]);

  // Warm the browser's location provider after permission has already been granted.
  // This primes both network/coarse and GPS/high-accuracy caches before the user taps Locate.
  useEffect(()=>{
    let warming=false;
    let warmedAt=0;
    let cancelled=false;
    const warmLocationProvider=async()=>{
      if(cancelled||document.visibilityState==="hidden"||!navigator.geolocation||!navigator.permissions?.query)return;
      if(warming||Date.now()-warmedAt<120000)return;
      try{
        const permission=await navigator.permissions.query({name:"geolocation"});
        if(cancelled||permission.state!=="granted")return;
        warming=true;
        warmedAt=Date.now();
        let pending=2;
        const finish=()=>{pending-=1;if(pending<=0)warming=false;};
        navigator.geolocation.getCurrentPosition(finish,finish,{enableHighAccuracy:false,timeout:5000,maximumAge:120000});
        navigator.geolocation.getCurrentPosition(finish,finish,{enableHighAccuracy:true,timeout:9000,maximumAge:120000});
      }catch{
        warming=false;
      }
    };
    const onVisible=()=>{if(document.visibilityState==="visible")warmLocationProvider();};
    warmLocationProvider();
    document.addEventListener("visibilitychange",onVisible);
    window.addEventListener("pageshow",onVisible);
    return()=>{
      cancelled=true;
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

  const results=useMemo(()=>searchCampusPlaces(query,filter),[query,filter]);
  const savedPlaces=useMemo(()=>campusPlaces.filter(place=>savedPlaceIds.has(place.id)),[savedPlaceIds]);
  const nearbyPlaces=useMemo(()=>{
    if(!gps)return [];
    return campusPlaces.filter(place=>Array.isArray(place.coordinates)).map(place=>({...place,distanceKm:haversineDistanceKm(gps,{longitude:place.coordinates[0],latitude:place.coordinates[1]})})).sort((x,y)=>x.distanceKm-y.distanceKm).slice(0,5);
  },[gps]);
  const originResults=useMemo(()=>searchCampusPlaces(originQuery),[originQuery]);
  const destinationResults=useMemo(()=>searchCampusPlaces(destinationQuery),[destinationQuery]);
  const mainGate=campusPlaces.find((place)=>place.id==="futo-main-gate");
  const roundabout=campusPlaces.find((place)=>place.id==="landmark-seet-head-roundabout");

  const onMapReady=useCallback((actions)=>{mapActions.current=actions;},[]);
  const toggleSaved=place=>setSavedPlaceIds(current=>{const next=new Set(current);if(next.has(place.id))next.delete(place.id);else next.add(place.id);return next;});
  const persistGpsFix=(position)=>{
    const latitude=position.coords.latitude;
    const longitude=position.coords.longitude;
    const accuracy=Number.isFinite(position.coords.accuracy)?position.coords.accuracy:999;
    const fix={latitude,longitude,accuracy,updatedAt:position.timestamp||Date.now()};
    const previous=gpsFixRef.current;
    const olderThanCurrent=previous&&Number.isFinite(previous.updatedAt)&&fix.updatedAt<previous.updatedAt-2000;
    const previousIsFresh=previous&&Date.now()-previous.updatedAt<=45000;
    const majorAccuracyRegression=previousIsFresh&&fix.accuracy>Math.max(previous.accuracy*2,previous.accuracy+45);
    const lessAccurateAtSameTime=previous&&fix.updatedAt===previous.updatedAt&&fix.accuracy>previous.accuracy;
    if(olderThanCurrent||majorAccuracyRegression||lessAccurateAtSameTime){
      return {fix:previous,inside:isWithinFutoMapArea([previous.longitude,previous.latitude]),ignored:true};
    }
    gpsFixRef.current=fix;
    setGps(fix);
    try{localStorage.setItem("futo-maps-last-location",JSON.stringify(fix));}catch{}
    return {fix,inside:isWithinFutoMapArea([longitude,latitude]),ignored:false};
  };
  const installApplication=async()=>{if(!installPrompt)return;try{await installPrompt.prompt();await installPrompt.userChoice;}catch(error){console.warn("FUTO MAPS install prompt:",error);}setInstallPrompt(null);};
  const stopNavigation=()=>{if(navigationWatchRef.current!==null&&navigator.geolocation)navigator.geolocation.clearWatch(navigationWatchRef.current);navigationWatchRef.current=null;setNavigation(null);};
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
  const clearLiveLocationWatches=()=>{
    const active=liveLocationWatchRef.current;
    if(navigator.geolocation&&active!==null){
      if(typeof active==="number")navigator.geolocation.clearWatch(active);
      else if(active&&typeof active==="object")Object.values(active).forEach(id=>{if(Number.isInteger(id))navigator.geolocation.clearWatch(id);});
    }
    liveLocationWatchRef.current=null;
  };
  const stopLiveLocation=()=>{
    clearLiveLocationWatches();
    setLiveLocationActive(false);
    setLiveLocationFollowing(false);
  };
  const toggleLiveLocation=()=>{
    const routeTracking=navigation?.status==="active"||navigation?.status==="acquiring";
    if(routeTracking){stopNavigation();setNotice("Route GPS following stopped. Your last position remains on the map.");return;}
    if(liveLocationActive){
      if(liveLocationFollowing){setLiveLocationFollowing(false);setNotice("Map follow paused. Your GPS marker will keep moving live.");}
      else{setLiveLocationFollowing(true);setNotice("Map is now following your live position.");}
      return;
    }
    if(!navigator.geolocation?.watchPosition){setLocationState("error");setNotice("This browser does not support continuous GPS updates.");return;}
    setLiveLocationActive(true);setLiveLocationFollowing(true);setLocationState("loading");
    let hasRecentCachedFix=false;
    try{
      const cached=JSON.parse(localStorage.getItem("futo-maps-last-location")||"null");
      const age=Date.now()-Number(cached?.updatedAt);
      const valid=Number.isFinite(cached?.latitude)&&Number.isFinite(cached?.longitude)&&Number.isFinite(cached?.updatedAt)&&age>=0&&age<=5*60*1000;
      if(valid){
        const fix={latitude:cached.latitude,longitude:cached.longitude,accuracy:Number.isFinite(cached.accuracy)?cached.accuracy:999,updatedAt:cached.updatedAt};
        gpsFixRef.current=fix;
        setGps(fix);
        const inside=isWithinFutoMapArea([fix.longitude,fix.latitude]);
        setLocationState(inside?"ready":"outside");
        setNotice(inside?"Showing your recent position immediately while GPS refreshes…":"Your last known position is outside this map area. Refreshing GPS…");
        hasRecentCachedFix=true;
      }
    }catch{}
    if(!hasRecentCachedFix)setNotice("Starting fast network location and GPS together…");
    try{
      navigator.geolocation.getCurrentPosition(position=>{
        const {fix,inside,ignored}=persistGpsFix(position);
        if(ignored)return;
        setLocationState(inside?"ready":"outside");
        setNotice(inside
          ?fix.accuracy>100?"Quick location found; GPS precision is still improving…":fix.accuracy>50?"Location found; refining GPS accuracy…":"Your current location is shown."
          :"Your GPS position is outside the FUTO, Umuchima, Eziobodo and Ihiagwa map coverage.");
      },()=>{}, {enableHighAccuracy:false,timeout:4500,maximumAge:120000});

      const watches={quick:null,precise:null};
      liveLocationWatchRef.current=watches;
      const onFix=(position,source)=>{
        const {fix,inside,ignored}=persistGpsFix(position);
        if(ignored)return;
        if(source==="precise"&&fix.accuracy<=35&&watches.quick!==null){
          navigator.geolocation.clearWatch(watches.quick);
          watches.quick=null;
        }
        if(inside){
          setLocationState("tracking");
          setNotice(fix.accuracy>100
            ?"Quick location found; the phone is still improving GPS precision. Move outdoors for a stronger satellite fix."
            :fix.accuracy>50
              ?"Location found; refining accuracy while GPS settles…"
              :fix.accuracy>25
                ?"GPS location is accurate to about "+Math.round(fix.accuracy)+" metres."
                :"");
        }else{
          setLocationState("outside");
          setNotice("Your device location is outside the FUTO, Umuchima, Eziobodo and Ihiagwa map coverage.");
        }
      };
      const onError=(error,source)=>{
        if(error.code===1){
          stopLiveLocation();setLocationState("error");setNotice("Location permission was denied. Allow precise location access to use GPS tracking.");
        }else if(source==="precise"&&!hasRecentCachedFix){
          setNotice("The phone is still searching for GPS. Keep Location enabled; a clear outdoor view usually improves the fix.");
        }
      };
      // Coarse/network positioning returns a useful first fix without waiting for satellites.
      watches.quick=navigator.geolocation.watchPosition(
        position=>onFix(position,"quick"),
        error=>onError(error,"quick"),
        {enableHighAccuracy:false,timeout:12000,maximumAge:120000}
      );
      // High accuracy starts at the same time and replaces the quick estimate as soon as it improves.
      watches.precise=navigator.geolocation.watchPosition(
        position=>onFix(position,"precise"),
        error=>onError(error,"precise"),
        {enableHighAccuracy:true,timeout:20000,maximumAge:30000}
      );
    }catch(error){stopLiveLocation();setLocationState("error");setNotice("GPS tracking could not start in this browser. Check location permission and try again.");}
  };
  const startNavigation=()=>{
    if(!routeResult?.geometry?.coordinates?.length){setNavigation({status:"error",message:"Find a route before starting GPS progress."});return;}
    if(!navigator.geolocation?.watchPosition){setNavigation({status:"error",message:"This browser does not support continuous GPS updates."});return;}
    stopLiveLocation();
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
          :"Live GPS tracking is active. The map follows your current position and route progress updates with each fresh GPS reading."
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
    const active=liveLocationWatchRef.current;
    if(navigator.geolocation&&active!==null){
      if(typeof active==="number")navigator.geolocation.clearWatch(active);
      else if(active&&typeof active==="object")Object.values(active).forEach(id=>{if(Number.isInteger(id))navigator.geolocation.clearWatch(id);});
    }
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
    const requestId=++locationRequestRef.current;
    let hasLocation=false;
    setLocationState("loading");
    setNotice("Finding your location…");
    try{
      const cached=JSON.parse(localStorage.getItem("futo-maps-last-location")||"null");
      const age=Date.now()-Number(cached?.updatedAt);
      const valid=Number.isFinite(cached?.latitude)&&Number.isFinite(cached?.longitude)&&Number.isFinite(cached?.updatedAt)&&age>=0&&age<=5*60*1000;
      if(valid){
        const fix={latitude:cached.latitude,longitude:cached.longitude,accuracy:Number.isFinite(cached.accuracy)?cached.accuracy:999,updatedAt:cached.updatedAt};
        if(!gpsFixRef.current||fix.updatedAt>=gpsFixRef.current.updatedAt)gpsFixRef.current=fix;
        const current=gpsFixRef.current;
        setGps(current);
        hasLocation=true;
        const inside=isWithinFutoMapArea([current.longitude,current.latitude]);
        setLocationState(inside?"ready":"outside");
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
      const {fix,inside}=persistGpsFix(position);
      const {latitude,longitude,accuracy}=fix;
      const coordinates=[longitude,latitude];
      if(!inside){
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
      setLocationState("ready");
      if(forDirections){
        setOriginMode("current");
        setOriginPlace(null);
        setMapOrigin(null);
        setRouteResult(null);
        setRouteMessage("Your current GPS position is selected as the starting point.");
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
    const quickOptions={enableHighAccuracy:false,timeout:3500,maximumAge:120000};
    // The page-load warm-up primes this high-accuracy cache when permission is already granted.
    // A recent same-mode fix may be returned immediately while the watch/provider refreshes it.
    const accurateOptions={enableHighAccuracy:true,timeout:15000,maximumAge:30000};
    navigator.geolocation.getCurrentPosition(applyPosition,()=>{},quickOptions);
    navigator.geolocation.getCurrentPosition(applyPosition,handleAccurateError,accurateOptions);
  };

  const openDirections=()=>{
    setDirections(true);
    setPanel(true);
    if(selected){
      setDestinationQuery(selected.name);
      setDestinationPlace(selected);
    }
    setRouteResult(null);
    setNotice("Start from FUTO Main Entrance, then search FUTO, Umuchima, Eziobodo or Ihiagwa—or pick a point on the regional map.");
  };
  const closeDirectionsPanel=()=>{
    setDirections(false);
    setPanel(false);
    setActiveRouteField("");
    setMapPickMode("");
    // Keep the selected places and route on the map; only dismiss the sidebar.
  };

  const beginMapPick=(field)=>{
    setActiveRouteField("");
    setMapPickMode(field);
    setPanel(false);
    setRouteMessage(field==="origin"
      ?"Tap the map to choose your starting point."
      :"Tap the map to choose your destination. A route will be calculated automatically.");
  };

  const selectRoutePlace=(field,place)=>{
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
    if(originMode==="map"&&!mapOrigin){setRouteMessage("Choose a starting point on the map.");if(reopenPanel)setPanel(true);return;}
    if(!destinationPoint&&!destinationPlace&&!mapDestination){setRouteMessage("Search for a destination or use Pick on map to choose its exact position.");if(reopenPanel)setPanel(true);return;}
    const originCoordinates=originMode==="current"&&gps?[gps.longitude,gps.latitude]:originMode==="map"&&mapOrigin?[mapOrigin.longitude,mapOrigin.latitude]:originMode==="main-gate"?mainGate?.coordinates:originMode==="roundabout"?roundabout?.coordinates:originPlace?.mapDestinationCoordinates||originPlace?.coordinates;
    const destinationCoordinates=destinationPoint?[destinationPoint.longitude,destinationPoint.latitude]:mapDestination?[mapDestination.longitude,mapDestination.latitude]:destinationPlace?.mapDestinationCoordinates||destinationPlace?.coordinates;
    if(!originCoordinates){setRouteMessage("This starting place has no mapped pin. Choose FUTO Main Entrance, use GPS, or pick a point on the map.");if(reopenPanel)setPanel(true);return;}
    if(!destinationCoordinates){setRouteMessage("This place has no mapped pin yet. Use Pick on map and tap the campus building or facility location.");if(reopenPanel)setPanel(true);return;}
    if(!isWithinFutoMapArea(originCoordinates)||!isWithinFutoMapArea(destinationCoordinates)){setRouteMessage("Both route endpoints must be inside the FUTO and nearby-community regional map area.");if(reopenPanel)setPanel(true);return;}
    stopNavigation();
    const requestId=++routeRequestIdRef.current;
    setRouteLoading(true);setRouteResult(null);setRouteMessage("Calculating a mapped "+(mode==="walk"?"walking":"road")+" route…");
    try{
      const result=await requestCampusRoute(originCoordinates,destinationCoordinates,mode);
      if(requestId!==routeRequestIdRef.current)return;
      const distance=result.distanceMeters>=1000?(result.distanceMeters/1000).toFixed(2)+" km":Math.round(result.distanceMeters)+" m";
      const minutes=Math.max(1,Math.round(result.durationSeconds/60));
      setRouteResult({...result,originCoordinates,destinationCoordinates,fromLabel:originMode==="main-gate"?"FUTO Main Entrance":originMode==="current"?"Current location":originMode==="map"?"Map starting point":originPlace?.name||"Old SEET Roundabout",toLabel:destinationPoint||mapDestination?"Selected map point":destinationPlace?.name||"Selected destination",approximateDestination:false});
      setRouteMessage("Route found: "+distance+" · estimated "+minutes+" min. The line follows the available OpenStreetMap "+(mode==="walk"?"footpath":"road")+" network.");
    }catch(error){if(requestId===routeRequestIdRef.current){setRouteResult(null);setRouteMessage(error instanceof Error?error.message:"A route could not be calculated. Please try again.");}}
    finally{if(requestId===routeRequestIdRef.current){setRouteLoading(false);if(reopenPanel)setPanel(true);}}
  };
  
  const handleMapPick=(point)=>{
    if(!isWithinFutoMapArea([point.longitude,point.latitude])){
      setRouteMessage("Choose a point inside the FUTO and nearby-community regional map area.");
      setPanel(true);
      return;
    }
    if(mapPickMode==="origin"){
      setOriginMode("map");
      setOriginPlace(null);
      setOriginQuery("");
      setMapOrigin(point);
      setRouteResult(null);
      setRouteMessage("Starting point selected on the regional map. Select a destination next.");
      setMapPickMode("");
      setPanel(true);
    }else if(mapPickMode==="destination"){
      setDestinationPlace(null);
      setDestinationQuery("");
      setMapDestination(point);
      setRouteResult(null);
      setMapPickMode("");
      setRouteMessage("Destination selected. Calculating your route…");
      void checkRoute({destinationPoint:point,reopenPanel:true});
    }
  };

  const followingCurrentLocation=liveLocationFollowing||navigation?.status==="active"||navigation?.status==="acquiring";

  return (
    <main className="app-shell" data-theme="light">
      {splashVisible&&<div className="splash-screen" role="status" aria-label="FUTO MAPS loading">
        <div className="splash-brand">
          <div className="splash-mark"><Compass size={31} strokeWidth={1.7}/></div>
          <p className="splash-eyebrow">FEDERAL UNIVERSITY OF TECHNOLOGY, OWERRI</p>
          <h1>FUTO MAPS</h1>
          <p className="splash-subtitle">Explore your campus</p>
        </div>
        <span className="splash-credit">made by Gozie</span>
      </div>}
      <MapCanvas onReady={onMapReady} onStatus={onMapStatus} userLocation={gps} liveLocationActive={liveLocationActive} followUserLocation={followingCurrentLocation} selectedPlace={selected} pickMode={mapPickMode} onMapPick={handleMapPick} onMapLongPress={inspectMapPoint} originPoint={routeResult?.originCoordinates?{longitude:routeResult.originCoordinates[0],latitude:routeResult.originCoordinates[1]}:mapOrigin} destinationPoint={routeResult?.destinationCoordinates?{longitude:routeResult.destinationCoordinates[0],latitude:routeResult.destinationCoordinates[1]}:mapDestination} routeResult={routeResult}/>
      <header className="mobile-topbar">
        <button className="icon-button" onClick={()=>setPanel((value)=>!value)} aria-label="Toggle search panel">{panel?<X size={19}/>:<Menu size={19}/>}</button>
        <div className="brand-lockup compact"><div className="brand-mark"><Compass size={19}/></div><div><strong>FUTO MAPS</strong><span>Explore Every Corner</span></div></div>
        <div className="mobile-actions"><button className={followingCurrentLocation?"icon-button live-location-active":"icon-button"} onClick={toggleLiveLocation} aria-label={followingCurrentLocation?"Pause map following":"Follow my location"} title={followingCurrentLocation?"Pause map following":"Follow my location"}><LocateFixed size={19}/></button></div>
      </header>
      <aside className={"explore-panel " + (panel?"panel-open":"panel-collapsed")}>
        <div className="panel-brand"><div className="brand-lockup"><div className="brand-mark"><Compass size={23}/></div><div><strong>FUTO MAPS</strong><span>Explore Every Corner</span></div></div><div className="panel-brand-actions"><span className="campus-pill"><i className="status-dot"/> FUTO CAMPUS</span><button className="desktop-panel-close" onClick={()=>setPanel(false)} aria-label="Close sidebar" title="Close sidebar"><X size={18}/></button></div></div>
        <div className="panel-scroll" ref={panelScrollRef}>
          <div className="pull-refresh-indicator" style={{height:pullDistance,opacity:pullDistance>4?1:0}}><RefreshCw size={15} className={isRefreshing?"refresh-spinning":""}/><span>{isRefreshing?"Refreshing FUTO MAPS…":pullDistance>=68?"Release to refresh":"Pull down to refresh"}</span></div>
          <section className="welcome-block"><p className="eyebrow">YOUR CAMPUS, MAPPED</p><h1>Find your way<br/><span>around FUTO and nearby villages.</span></h1><p className="welcome-copy">Search FUTO schools, buildings, facilities, hostels and nearby villages in one place.</p></section>
          {!isOnline&&<div className="offline-banner" role="status"><WifiOff size={15}/><span>You are offline. Cached app content and saved places may remain available; the live basemap and route service need internet.</span></div>}
          <section>
            <label className="search-box"><Search size={19}/><input value={query} onChange={(event)=>{const nextQuery=event.target.value;if(selected&&normalizeMapPlaceName(nextQuery)!==normalizeMapPlaceName(selected.name))clearSearchDestinationRoute(selected);setQuery(nextQuery);setSelected(null);}} placeholder="Search FUTO, a department, building, village or hostel" aria-label="Search FUTO and nearby communities"/>{query&&<button className="clear-search" onClick={()=>{if(selected)clearSearchDestinationRoute(selected);setQuery("");setSelected(null);}} aria-label="Clear search"><X size={16}/></button>}<kbd>/</kbd></label>
            <div className="filter-row">{["All","School","College","Department","Programme","Centre","Hostel","Residential","Community","Accommodation area","Place","Unpinned"].map((item)=><button key={item} className={filter===item?"filter-chip active":"filter-chip"} onClick={()=>setFilter(item)}>{item}</button>)}</div>
            {query.trim()&&<div className="search-results"><div className="results-heading"><span>SEARCH RESULTS</span><span>{results.length} found</span></div>{results.length?results.map((place)=><button className="result-row" key={place.id} onClick={()=>choose(place)}><span className="result-icon">{place.kind==="Department"?<GraduationCap size={17}/>:place.kind==="Landmark"?<MapPin size={17}/>:<Building2 size={17}/>}</span><span className="result-text"><strong>{place.name}</strong>{place.fullName&&place.fullName!==place.name&&<small className="result-full-name">{place.fullName}</small>}<small>{place.school?place.school+" · ":""}{place.kind}</small></span><ChevronRight size={16}/></button>):<p className="empty-results">No match. Try the full department name or school abbreviation.</p>}</div>}
          </section>
          {selected&&<section className="place-detail-card"><div className="place-detail-top"><div className="place-photo-placeholder"><Building2 size={27}/></div><div className="place-heading"><span className="eyebrow">{selected.kind.toUpperCase()}</span><h2>{selected.name}</h2>{selected.fullName&&selected.fullName!==selected.name&&<small className="place-full-name">{selected.fullName}</small>}{selected.fullNameNote&&<small className="place-full-name-note">{selected.fullNameNote}</small>}{selected.school&&<span className="school-tag">{selected.school}</span>}{selected.community&&<span className="school-tag">{selected.community}</span>}</div><button className="subtle-icon" onClick={()=>setSelected(null)} aria-label="Close details"><X size={16}/></button></div><p>{selected.description}</p>{selected.mapDestinationNote&&<p className="place-public-address">{selected.mapDestinationNote}</p>}<div className="verification-line"><i className="verification-dot"/>{selected.coordinateStatus==="FIELD_VERIFIED"?"Field-verified location":selected.coordinateStatus==="USER_VERIFIED"?"User-verified location":selected.coordinateStatus==="GOOGLE_MAPS_LISTED_NOT_FIELD_VERIFIED"?"Google Maps listing · not field verified":Array.isArray(selected.coordinates)?"Mapped reference · not field verified":selected.coordinateStatus==="NAME_ONLY_RESEARCH_LEAD"?"Research name only · no mapped pin":"Catalogue entry · position not verified"}</div>{selected.communityReferenceName&&<p className="place-public-address">Area reference: {selected.communityReferenceName}. The map points to the general community only, not this hostel/building entrance.</p>}{selected.publicAddress&&<p className="place-public-address">Public reference: {selected.publicAddress}. This text is not a verified map pin.</p>}{selected.researchSource&&<div className="place-source-line">Source: {selected.researchSource}{selected.researchSourceUrl&&<> · <a href={selected.researchSourceUrl} target="_blank" rel="noreferrer">View source</a></>}</div>}{selected.coordinateSource&&selected.coordinateSourceUrl&&<div className="place-source-line">Map source: {selected.coordinateSource} · <a href={selected.coordinateSourceUrl} target="_blank" rel="noreferrer">Open source map</a></div>}<div className="detail-actions"><button className="primary-button small" onClick={openDirections}><Route size={15}/> Directions</button><button className="save-place-button" onClick={()=>toggleSaved(selected)}>{savedPlaceIds.has(selected.id)?<BookmarkCheck size={15}/>:<Bookmark size={15}/>} {savedPlaceIds.has(selected.id)?"Saved":"Save place"}</button><span className="detail-muted"><Images size={14}/> Imagery not yet available</span></div></section>}
          {directions&&<section className="directions-card">
            <div className="section-title-row directions-header"><div><p className="eyebrow">REGIONAL ROUTING</p><h2>Plan a journey</h2></div><button className="directions-close-button" onClick={closeDirectionsPanel} aria-label="Close directions sidebar" title="Close directions sidebar"><X size={19}/></button></div>
            <label className="field-label">START FROM</label>
            <div className="origin-shortcuts">
              <button className={originMode==="main-gate"?"origin-chip selected":"origin-chip"} onClick={()=>{setOriginMode("main-gate");setOriginPlace(null);setOriginQuery("");setMapOrigin(null);setRouteResult(null);setRouteMessage("FUTO Main Entrance selected as the starting point.");}}><MapPin size={15}/> FUTO Main Entrance</button>
              <button className={originMode==="current"?"origin-chip selected":"origin-chip"} onClick={()=>locate(true)}><LocateFixed size={15}/> Current location</button>
              <button className={originMode==="roundabout"?"origin-chip selected":"origin-chip"} onClick={()=>{setOriginMode("roundabout");setOriginPlace(roundabout);setOriginQuery("");setMapOrigin(null);setRouteResult(null);setRouteMessage("Old SEET Roundabout selected. Its mapped reference has not been field-survey verified.");}}><Compass size={15}/> Old SEET Roundabout</button>
              <button className={originMode==="place"?"origin-chip selected":"origin-chip"} onClick={()=>{setOriginMode("place");setOriginPlace(null);setRouteResult(null);setActiveRouteField("origin");setRouteMessage("Search for any school, department, building, landmark or facility in FUTO.");}}><Search size={15}/> Search any place</button>
              <button className={originMode==="map"?"origin-chip selected":"origin-chip"} onClick={()=>beginMapPick("origin")}><MapPin size={15}/> Pick on map</button>
            </div>
            {originMode==="current"&&<div className="route-origin-summary"><LocateFixed size={15}/><span>{gps?"Current GPS location selected":locationState==="loading"?"Getting your location…":"GPS location not set"}</span><button onClick={()=>locate(true)}>Update</button></div>}
            {originMode==="main-gate"&&<div className="route-origin-summary"><MapPin size={15}/><span>FUTO Main Entrance</span><small>Default starting point</small></div>}
            {originMode==="roundabout"&&<div className="route-origin-summary"><Compass size={15}/><span>Old SEET Roundabout</span><small>Mapped landmark · not field verified</small></div>}
            {originMode==="map"&&<div className="route-origin-summary"><MapPin size={15}/><span>{mapOrigin?"Map point selected":"Tap the map to choose your starting point"}</span></div>}
            {originMode==="place"&&<div className="route-search-wrap">
              <label className="route-field destination-field"><Search size={16}/><input value={originQuery} onFocus={()=>setActiveRouteField("origin")} onChange={(event)=>{setOriginQuery(event.target.value);setOriginPlace(null);setRouteResult(null);setActiveRouteField("origin");}} placeholder="Smart search starting place in FUTO or nearby villages" aria-label="Smart search starting place"/></label>
              {activeRouteField==="origin"&&originQuery.trim()&&<div className="route-suggestions" role="listbox">{originResults.length?originResults.map((place)=><button key={place.id} role="option" aria-selected={originPlace?.id===place.id} onClick={()=>selectRoutePlace("origin",place)}><span><strong>{place.name}</strong><small>{place.kind}{place.school?" · "+place.school:""}</small></span><ChevronRight size={15}/></button>):<p>No matching FUTO or nearby-community place. Try a school, building, hostel, village or facility.</p>}</div>}
            </div>}
            <label className="field-label destination-label">DESTINATION</label>
            <div className="route-shortcuts-row"><button className="map-pick-inline" onClick={()=>beginMapPick("destination")}><MapPin size={14}/> Pick on map</button></div>
            <div className="route-search-wrap">
              <label className="route-field destination-field"><Search size={16}/><input value={destinationQuery} onFocus={()=>setActiveRouteField("destination")} onChange={(event)=>{setDestinationQuery(event.target.value);setDestinationPlace(null);setMapDestination(null);setRouteResult(null);setActiveRouteField("destination");}} placeholder="Smart search any FUTO or nearby-community destination" aria-label="Smart search destination"/></label>
              {activeRouteField==="destination"&&destinationQuery.trim()&&<div className="route-suggestions" role="listbox">{destinationResults.length?destinationResults.map((place)=><button key={place.id} role="option" aria-selected={destinationPlace?.id===place.id} onClick={()=>selectRoutePlace("destination",place)}><span><strong>{place.name}</strong><small>{place.kind}{place.school?" · "+place.school:""}</small></span><ChevronRight size={15}/></button>):<p>No matching FUTO or nearby-community destination. Try a school, building, hostel, village or facility.</p>}</div>}
            </div>
            {(destinationPlace||mapDestination)&&<p className="route-selection"><Check size={13}/> Destination selected: {destinationPlace?.name||"Map point"}</p>}
            <div className="travel-mode-row"><button className={mode==="walk"?"mode-choice selected":"mode-choice"} onClick={()=>{setMode("walk");setRouteResult(null);}}><Footprints size={16}/> Walk</button><button className={mode==="transport"?"mode-choice selected":"mode-choice"} onClick={()=>{setMode("transport");setRouteResult(null);}}><Bus size={16}/> Road / vehicle</button></div>
            <button className="primary-button route-button" onClick={checkRoute} disabled={routeLoading}>{routeLoading?<RefreshCw size={16} className="refresh-spinning"/>:<Navigation size={16}/>} {routeLoading?"Finding route…":"Find route"}</button>
            {routeMessage&&<p className="route-status-message" role="status">{routeMessage}</p>}
            {routeResult&&<div className="route-result-card" aria-live="polite">
              <div className="route-result-summary"><div><strong>{routeResult.distanceMeters>=1000?(routeResult.distanceMeters/1000).toFixed(2)+" km":Math.round(routeResult.distanceMeters)+" m"}</strong><small>Route distance</small></div><div><strong>{Math.max(1,Math.round(routeResult.durationSeconds/60))} min</strong><small>Estimated {mode==="walk"?"walking":"road"} time</small></div></div>
              <div className="route-result-head"><strong>{routeResult.fromLabel} → {routeResult.toLabel}</strong><button onClick={()=>{stopNavigation();setRouteResult(null);}}>Clear route</button></div><div className="route-follow-actions"><button className="primary-button route-button route-follow-button" aria-pressed={navigation?.status==="active"} onClick={navigation?.status==="active"||navigation?.status==="acquiring"?stopNavigation:startNavigation}>{navigation?.status==="active"?<LocateFixed size={17}/>:navigation?.status==="acquiring"?<RefreshCw size={17} className="refresh-spinning"/>:<Navigation size={17}/>} {navigation?.status==="active"?"Stop GPS progress":navigation?.status==="acquiring"?"Waiting for GPS…":"Follow route with GPS"}</button></div>{navigation&&<div className="route-progress-card" aria-live="polite"><div className="route-progress-heading"><strong>{navigation.status==="active"?Math.round(navigation.progressPercent)+"% route progress":navigation.status==="acquiring"?"Acquiring GPS…":"GPS progress unavailable"}</strong>{navigation.status==="active"&&<span className="gps-live-indicator"><i/> LIVE GPS</span>}</div>{navigation.status==="active"&&<><div className="route-progress-track"><span style={{width:navigation.progressPercent+"%"}}/></div><div className="route-progress-metrics"><span>{navigation.remainingMeters>=1000?(navigation.remainingMeters/1000).toFixed(2)+" km":Math.round(navigation.remainingMeters)+" m"} remaining</span><span>{Math.round(navigation.distanceFromRouteMeters)} m from route</span></div><small>GPS accuracy ±{Math.round(navigation.accuracy)} m · Updated {new Date(navigation.updatedAt||Date.now()).toLocaleTimeString()}</small>{navigation.speedMetersPerSecond!==null&&navigation.speedMetersPerSecond!==undefined&&<small>Estimated current speed: {(navigation.speedMetersPerSecond*3.6).toFixed(1)} km/h</small>}</>}<p>{navigation.message}</p></div>}
              
              {routeResult.steps.length>0&&<ol className="route-step-list">{routeResult.steps.slice(0,10).map((step,index)=><li key={index}><span>{step.instruction}</span><small>{step.distanceMeters>=1000?(step.distanceMeters/1000).toFixed(1)+" km":Math.round(step.distanceMeters)+" m"}</small></li>)}</ol>}
              <p className="route-approx-note">Route source: {routeResult.source}. Check local access and road signs; mapped paths can be incomplete.</p>
            </div>}
            <p className="route-disclaimer"><Clock3 size={14}/> Routes use OpenStreetMap footpaths or roads. Tapping Find route sends the selected start and destination coordinates to the public FOSSGIS router, which logs route requests.</p>
          </section>}
          {!query&&!selected&&!directions&&<section className="quick-section"><div className="section-title-row"><div><p className="eyebrow">START EXPLORING</p><h2>Popular places</h2></div><Sparkles size={18} className="sparkle-icon"/></div><div className="featured-list">{featuredDestinations.map((place)=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon">{place.kind==="Landmark"?<Compass size={17}/>:<Building2 size={17}/>}</span><span><strong>{place.name}</strong><small>{place.kind==="Landmark"?"Primary orientation landmark":place.shortName}</small></span><ArrowUpRight size={16}/></button>)}</div></section>}
          {!query&&!directions&&savedPlaces.length>0&&<section className="saved-places-section"><div className="section-title-row"><div><p className="eyebrow">ON THIS DEVICE</p><h2>Saved places</h2></div><BookmarkCheck size={17}/></div><div className="featured-list">{savedPlaces.map(place=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon"><Bookmark size={16}/></span><span><strong>{place.name}</strong><small>{place.kind}{place.coordinates?" · mapped reference":" · research lead"}</small></span><ArrowUpRight size={15}/></button>)}</div></section>}
          {!query&&!directions&&nearbyPlaces.length>0&&<section className="saved-places-section"><div className="section-title-row"><div><p className="eyebrow">BASED ON YOUR GPS</p><h2>Nearby mapped references</h2></div><LocateFixed size={17}/></div><div className="featured-list">{nearbyPlaces.map(place=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon"><MapPin size={16}/></span><span><strong>{place.name}</strong><small>{place.distanceKm<1?Math.round(place.distanceKm*1000)+" m":place.distanceKm.toFixed(1)+" km"} away · position unverified</small></span><ArrowUpRight size={15}/></button>)}</div></section>}
          <section className="hub-card"><div className="hub-icon"><Compass size={19}/></div><div><span className="eyebrow">MAIN ORIENTATION POINT</span><strong>FUTO Main Entrance</strong><p>Default route origin. Start here, use GPS, or pick any point in the clear regional area covering FUTO, Umuchima, Eziobodo and Ihiagwa.</p></div></section>

        </div>
        <footer className="panel-footer"><span><ShieldCheck size={14}/> GPS is used only when requested</span><span>© OpenStreetMap contributors</span></footer>
      </aside>
      {!panel&&<button className="desktop-panel-open" onClick={()=>setPanel(true)} aria-label="Open sidebar" title="Open sidebar"><Menu size={19}/></button>}
      {mapPickMode&&<div className="map-pick-banner"><MapPin size={15}/> Tap the map to set the {mapPickMode==="origin"?"starting point":"destination"} <button onClick={()=>setMapPickMode("")}>Cancel</button></div>}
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
      <div className="map-top-left"><span className="map-kicker"><i className="status-dot"/> FUTO + VILLAGES</span><strong>Federal University of Technology, Owerri</strong><small>FUTO, Umuchima, Eziobodo and Ihiagwa stay visible normally. Turn on Live Location to follow your movement.</small></div>
      <div className="map-tools"><div className="map-control-group"><button onClick={()=>mapActions.current?.zoomIn()} aria-label="Zoom in"><Plus size={19}/></button><button onClick={()=>mapActions.current?.zoomOut()} aria-label="Zoom out"><Minus size={19}/></button></div><button className={followingCurrentLocation?"map-tool-button located live-location-active":"map-tool-button"} onClick={toggleLiveLocation} aria-label={followingCurrentLocation?"Pause map following":"Follow my location"} title={followingCurrentLocation?"Pause map following":"Follow my location"}><LocateFixed size={19}/></button><button className="map-tool-button" onClick={()=>{mapActions.current?.reset();setNotice("Returned to the FUTO overview.");}} aria-label="Reset map"><Compass size={19}/></button><div className="map-style-control">
        <button className={mapStyleMenuOpen?"map-tool-button map-style-trigger is-open":"map-tool-button map-style-trigger"} onClick={()=>setMapStyleMenuOpen(value=>!value)} aria-label="Map layers" aria-expanded={mapStyleMenuOpen} aria-controls="map-style-menu" title="Map layers"><Layers3 size={19}/></button>
        {mapStyleMenuOpen&&<div className="map-style-menu" id="map-style-menu" role="group" aria-label="Map style">
          <button className="map-style-option selected" onClick={()=>setMapStyleMenuOpen(false)} aria-pressed="true">
            <span className="map-style-preview map-preview-map"><Layers3 size={18}/></span>
            <span className="map-style-label">Map</span>
            <span className="map-style-check"><Check size={11}/></span>
          </button>
          <button className="map-style-option unavailable" disabled aria-disabled="true" title="Satellite imagery is not available yet">
            <span className="map-style-preview map-preview-satellite"><Images size={18}/></span>
            <span className="map-style-label">Satellite</span>
          </button>
        </div>}
      </div></div>
      <button className="floating-directions" onClick={openDirections}><Route size={17}/> Directions</button>
    </main>
  );
}
