import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {ArrowUpRight,Bookmark,BookmarkCheck,Bus,Building2,Check,ChevronRight,Clock3,Compass,Download,Footprints,GraduationCap,Images,Layers3,LocateFixed,MapPin,Menu,Minus,Moon,Navigation,Plus,RefreshCw,Route,Search,Settings,ShieldCheck,Sparkles,Sun,WifiOff,X} from "lucide-react";
import MapCanvas from "./components/MapCanvas.jsx";
import {campusPlaces,campusSummary,featuredDestinations,searchCampusPlaces} from "./data/places.js";
import {requestCampusRoute} from "./lib/routing.js";
import {isWithinFutoMapArea} from "./data/campusBoundary.js";
import {haversineDistanceKm} from "./lib/geo.js";
import {calculateRouteProgress} from "./lib/routeProgress.js";

export default function App() {
  const [splashVisible,setSplashVisible]=useState(true);
  const [query,setQuery]=useState("");
  const [filter,setFilter]=useState("All");
  const [selected,setSelected]=useState(null);
  const [gps,setGps]=useState(null);
  const [locationState,setLocationState]=useState("idle");
  const [mapStatus,setMapStatus]=useState("loading");
  const [notice,setNotice]=useState("");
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
  const [settingsOpen,setSettingsOpen]=useState(false);
  const [theme,setTheme]=useState(()=>{
    try{return localStorage.getItem("futo-maps-theme")==="dark"?"dark":"light";}catch{return "light";}
  });
  const mapActions=useRef(null);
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

  useEffect(()=>{
    try{localStorage.setItem("futo-maps-theme",theme);}catch{}
  },[theme]);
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
  const installApplication=async()=>{if(!installPrompt)return;try{await installPrompt.prompt();await installPrompt.userChoice;}catch(error){console.warn("FUTO MAPS install prompt:",error);}setInstallPrompt(null);};
  const stopNavigation=()=>{if(navigationWatchRef.current!==null&&navigator.geolocation)navigator.geolocation.clearWatch(navigationWatchRef.current);navigationWatchRef.current=null;setNavigation(null);};
  const startNavigation=()=>{
    if(!routeResult?.geometry?.coordinates?.length){setNavigation({status:"error",message:"Find a route before starting GPS progress."});return;}
    if(!navigator.geolocation?.watchPosition){setNavigation({status:"error",message:"This browser does not support continuous GPS updates."});return;}
    stopNavigation();setNavigation({status:"acquiring",message:"Waiting for a GPS fix. Keep location permission enabled."});
    navigationWatchRef.current=navigator.geolocation.watchPosition(position=>{
      const current=[position.coords.longitude,position.coords.latitude];
      const progress=calculateRouteProgress(routeResult.geometry.coordinates,current);
      const accuracy=Number.isFinite(position.coords.accuracy)?position.coords.accuracy:999;
      const offRoute=progress.distanceFromRouteMeters>Math.max(70,accuracy*2);
      setGps({latitude:position.coords.latitude,longitude:position.coords.longitude,accuracy});
      setNavigation({status:"active",...progress,accuracy,offRoute,message:offRoute?"You appear to be away from the suggested route. Check your position and local access. No automatic rerouting is active.":"GPS progress is estimated against the mapped route."});
    },error=>{if(navigationWatchRef.current!==null)navigator.geolocation.clearWatch(navigationWatchRef.current);navigationWatchRef.current=null;setNavigation({status:"error",message:error.code===1?"GPS permission was denied. Allow location access to follow the route.":"GPS update failed. Check reception and try again."});},{enableHighAccuracy:true,timeout:20000,maximumAge:3000});
  };
  useEffect(()=>()=>{if(navigationWatchRef.current!==null&&navigator.geolocation)navigator.geolocation.clearWatch(navigationWatchRef.current);},[]);
  const onMapStatus=useCallback((value)=>setMapStatus(value),[]);

  const choose=(place)=>{
    setSelected(place);
    setQuery(place.name);
    setDirections(false);
    setNotice(place.name + (Array.isArray(place.coordinates) ? ": a source-mapped position is shown, but it has not been field-verified." : ": this place is searchable, but no mapped position is available yet."));
    if(window.innerWidth<760)setPanel(false);
  };

  const locate=(forDirections=false)=>{
    if(!("geolocation" in navigator)){setNotice("This browser does not provide GPS.");return;}
    setLocationState("loading");
    navigator.geolocation.getCurrentPosition(
      (position)=>{
        const coordinates=[position.coords.longitude,position.coords.latitude];
        if(!isWithinFutoMapArea(coordinates)){
          setGps(null);
          setLocationState("outside");
          if(forDirections){
            setOriginMode("current");
            setOriginPlace(null);
            setMapOrigin(null);
            setRouteResult(null);
            setRouteMessage("Your GPS position is outside the expanded FUTO and nearby-community map area. Move into this region and update your location.");
          }
          setNotice("Your GPS position is outside the regional coverage area and is not displayed on this map.");
          return;
        }
        setGps({latitude:position.coords.latitude,longitude:position.coords.longitude,accuracy:position.coords.accuracy});
        setLocationState("ready");
        if(forDirections){
          setOriginMode("current");
          setOriginPlace(null);
          setMapOrigin(null);
          setRouteResult(null);
          setRouteMessage("Your current GPS position is selected as the starting point.");
        }
        setNotice("Your GPS marker stays on this device. When you calculate a route, the selected coordinates are sent to the public routing service.");
      },
      (error)=>{
        setLocationState("error");
        setNotice(error.code===1?"Location permission was not granted.":"Could not get a GPS fix. Try again outdoors.");
      },
      {enableHighAccuracy:true,timeout:15000,maximumAge:10000}
    );
  };

  const openDirections=()=>{
    setDirections(true);
    setPanel(true);
    if(selected){
      setDestinationQuery(selected.name);
      setDestinationPlace(selected);
    }
    setRouteResult(null);
    setNotice("Start from FUTO Main Entrance by default, then search for a destination or pick any point on the expanded regional map.");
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
    if(field==="origin"){
      setOriginMode("place");
      setOriginPlace(place);
      setOriginQuery(place.name);
      setMapOrigin(null);
    }else{
      setDestinationPlace(place);
      setDestinationQuery(place.name);
      setMapDestination(null);
    }
    setActiveRouteField("");
    setMapPickMode("");
    setRouteResult(null);
    setRouteMessage(place.coordinateStatus==="RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"
      ? place.name+" selected. This is an approximate community reference, not a specific lodge address."
      : place.name+" selected. Its exact position may still need field verification.");
  };

  const checkRoute=async()=>{
    if(originMode==="place"&&!originPlace){setRouteMessage("Search for and select a starting place from the suggestions.");return;}
    if(originMode==="current"&&!gps){setRouteMessage(locationState==="outside"?"Your GPS position is outside the expanded FUTO and nearby-community map area. Move into this region and update your location.":"Your GPS position is not ready. Tap Current location and allow location access.");return;}
    if(originMode==="map"&&!mapOrigin){setRouteMessage("Choose a starting point on the map.");return;}
    if(!destinationPlace&&!mapDestination){setRouteMessage("Search for a destination or use Pick on map to choose its exact position.");return;}
    const originCoordinates=originMode==="current"&&gps?[gps.longitude,gps.latitude]:originMode==="map"&&mapOrigin?[mapOrigin.longitude,mapOrigin.latitude]:originMode==="main-gate"?mainGate?.coordinates:originMode==="roundabout"?roundabout?.coordinates:originPlace?.coordinates;
    const destinationCoordinates=mapDestination?[mapDestination.longitude,mapDestination.latitude]:destinationPlace?.coordinates;
    if(!originCoordinates){setRouteMessage("This starting place has no mapped pin. Choose FUTO Main Entrance, use GPS, or pick a point on the map.");return;}
    if(!destinationCoordinates){setRouteMessage("This place has no mapped pin yet. Use Pick on map and tap the exact building or lodge location.");return;}
    if(!isWithinFutoMapArea(originCoordinates)||!isWithinFutoMapArea(destinationCoordinates)){setRouteMessage("Both endpoints must be inside the expanded FUTO, Umuchima, Eziobodo and Ihiagwa coverage area.");return;}
    stopNavigation();
    setRouteLoading(true);setRouteResult(null);setRouteMessage("Calculating a mapped "+(mode==="walk"?"walking":"road")+" route…");
    try{
      const result=await requestCampusRoute(originCoordinates,destinationCoordinates,mode);
      const distance=result.distanceMeters>=1000?(result.distanceMeters/1000).toFixed(2)+" km":Math.round(result.distanceMeters)+" m";
      const minutes=Math.max(1,Math.round(result.durationSeconds/60));
      setRouteResult({...result,originCoordinates,destinationCoordinates,fromLabel:originMode==="main-gate"?"FUTO Main Entrance":originMode==="current"?"Current location":originMode==="map"?"Map starting point":originPlace?.name||"SEET Head Roundabout",toLabel:mapDestination?"Selected map point":destinationPlace?.name||"Selected destination",approximateDestination:destinationPlace?.coordinateStatus==="RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"});
      setRouteMessage("Route found: "+distance+" · estimated "+minutes+" min. The line follows the available OpenStreetMap "+(mode==="walk"?"footpath":"road")+" network.");
    }catch(error){setRouteResult(null);setRouteMessage(error instanceof Error?error.message:"A route could not be calculated. Please try again.");}
    finally{setRouteLoading(false);}
  };  const checkRoute=async({destinationPoint=null,reopenPanel=false}={})=>{
    if(originMode==="place"&&!originPlace){setRouteMessage("Search for and select a starting place from the suggestions.");if(reopenPanel)setPanel(true);return;}
    if(originMode==="current"&&!gps){setRouteMessage(locationState==="outside"?"Your GPS position is outside the expanded FUTO and nearby-community map area. Move into this region and update your location.":"Your GPS position is not ready. Tap Current location and allow location access.");if(reopenPanel)setPanel(true);return;}
    if(originMode==="map"&&!mapOrigin){setRouteMessage("Choose a starting point on the map.");if(reopenPanel)setPanel(true);return;}
    if(!destinationPoint&&!destinationPlace&&!mapDestination){setRouteMessage("Search for a destination or use Pick on map to choose its exact position.");if(reopenPanel)setPanel(true);return;}
    const originCoordinates=originMode==="current"&&gps?[gps.longitude,gps.latitude]:originMode==="map"&&mapOrigin?[mapOrigin.longitude,mapOrigin.latitude]:originMode==="main-gate"?mainGate?.coordinates:originMode==="roundabout"?roundabout?.coordinates:originPlace?.coordinates;
    const destinationCoordinates=destinationPoint?[destinationPoint.longitude,destinationPoint.latitude]:mapDestination?[mapDestination.longitude,mapDestination.latitude]:destinationPlace?.coordinates;
    if(!originCoordinates){setRouteMessage("This starting place has no mapped pin. Choose FUTO Main Entrance, use GPS, or pick a point on the map.");if(reopenPanel)setPanel(true);return;}
    if(!destinationCoordinates){setRouteMessage("This place has no mapped pin yet. Use Pick on map and tap the exact building or lodge location.");if(reopenPanel)setPanel(true);return;}
    if(!isWithinFutoMapArea(originCoordinates)||!isWithinFutoMapArea(destinationCoordinates)){setRouteMessage("Both endpoints must be inside the expanded FUTO, Umuchima, Eziobodo and Ihiagwa coverage area.");if(reopenPanel)setPanel(true);return;}
    stopNavigation();
    setRouteLoading(true);setRouteResult(null);setRouteMessage("Calculating a mapped "+(mode==="walk"?"walking":"road")+" route…");
    try{
      const result=await requestCampusRoute(originCoordinates,destinationCoordinates,mode);
      const distance=result.distanceMeters>=1000?(result.distanceMeters/1000).toFixed(2)+" km":Math.round(result.distanceMeters)+" m";
      const minutes=Math.max(1,Math.round(result.durationSeconds/60));
      setRouteResult({...result,originCoordinates,destinationCoordinates,fromLabel:originMode==="main-gate"?"FUTO Main Entrance":originMode==="current"?"Current location":originMode==="map"?"Map starting point":originPlace?.name||"SEET Head Roundabout",toLabel:destinationPoint||mapDestination?"Selected map point":destinationPlace?.name||"Selected destination",approximateDestination:!destinationPoint&&destinationPlace?.coordinateStatus==="RESEARCH_REFERENCE_NOT_FIELD_VERIFIED"});
      setRouteMessage("Route found: "+distance+" · estimated "+minutes+" min. The line follows the available OpenStreetMap "+(mode==="walk"?"footpath":"road")+" network.");
    }catch(error){setRouteResult(null);setRouteMessage(error instanceof Error?error.message:"A route could not be calculated. Please try again.");}
    finally{setRouteLoading(false);if(reopenPanel)setPanel(true);}
  };
  
  const handleMapPick=(point)=>{
    if(!isWithinFutoMapArea([point.longitude,point.latitude])){
      setRouteMessage("Choose a point inside the expanded FUTO and nearby-community map area.");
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

  return (
    <main className="app-shell" data-theme={theme}>
      {splashVisible&&<div className="splash-screen" role="status" aria-label="FUTO MAPS loading">
        <div className="splash-brand">
          <div className="splash-mark"><Compass size={31} strokeWidth={1.7}/></div>
          <p className="splash-eyebrow">FEDERAL UNIVERSITY OF TECHNOLOGY, OWERRI</p>
          <h1>FUTO MAPS</h1>
          <p className="splash-subtitle">Explore your campus</p>
        </div>
        <span className="splash-credit">made by Gozie</span>
      </div>}
      <MapCanvas onReady={onMapReady} onStatus={onMapStatus} userLocation={gps} selectedPlace={selected} theme={theme} pickMode={mapPickMode} onMapPick={handleMapPick} originPoint={routeResult?.originCoordinates?{longitude:routeResult.originCoordinates[0],latitude:routeResult.originCoordinates[1]}:mapOrigin} destinationPoint={routeResult?.destinationCoordinates?{longitude:routeResult.destinationCoordinates[0],latitude:routeResult.destinationCoordinates[1]}:mapDestination} routeResult={routeResult}/>
      <header className="mobile-topbar">
        <button className="icon-button" onClick={()=>setPanel((value)=>!value)} aria-label="Toggle search panel">{panel?<X size={19}/>:<Menu size={19}/>}</button>
        <div className="brand-lockup compact"><div className="brand-mark"><Compass size={19}/></div><div><strong>FUTO MAPS</strong><span>Explore Every Corner</span></div></div>
        <div className="mobile-actions"><button className="icon-button" onClick={()=>setSettingsOpen(true)} aria-label="Appearance settings"><Settings size={18}/></button><button className="icon-button" onClick={locate} aria-label="Find my location"><LocateFixed size={19}/></button></div>
      </header>
      <aside className={"explore-panel " + (panel?"panel-open":"panel-collapsed")}>
        <div className="panel-brand"><div className="brand-lockup"><div className="brand-mark"><Compass size={23}/></div><div><strong>FUTO MAPS</strong><span>Explore Every Corner</span></div></div><div className="panel-brand-actions"><span className="campus-pill"><i className="status-dot"/> FUTO + NEARBY</span><button className="settings-trigger" onClick={()=>setSettingsOpen(true)} aria-label="Appearance settings" title="Appearance settings"><Settings size={17}/></button></div></div>
        <div className="panel-scroll" ref={panelScrollRef}>
          <div className="pull-refresh-indicator" style={{height:pullDistance,opacity:pullDistance>4?1:0}}><RefreshCw size={15} className={isRefreshing?"refresh-spinning":""}/><span>{isRefreshing?"Refreshing FUTO MAPS…":pullDistance>=68?"Release to refresh":"Pull down to refresh"}</span></div>
          <section className="welcome-block"><p className="eyebrow">YOUR CAMPUS, MAPPED</p><h1>Find your way<br/><span>around FUTO.</span></h1><p className="welcome-copy">Search FUTO, nearby student communities, schools and campus destinations from one place.</p></section>
          {!isOnline&&<div className="offline-banner" role="status"><WifiOff size={15}/><span>You are offline. Cached app content and saved places may remain available; the live basemap and route service need internet.</span></div>}
          <section>
            <label className="search-box"><Search size={19}/><input value={query} onChange={(event)=>{setQuery(event.target.value);setSelected(null);}} placeholder="Search a school, department or place" aria-label="Search FUTO places"/>{query&&<button className="clear-search" onClick={()=>{setQuery("");setSelected(null);}} aria-label="Clear search"><X size={16}/></button>}<kbd>/</kbd></label>
            <div className="filter-row">{["All","School","Department","Hostel","Place"].map((item)=><button key={item} className={filter===item?"filter-chip active":"filter-chip"} onClick={()=>setFilter(item)}>{item}</button>)}</div>
            {query.trim()&&<div className="search-results"><div className="results-heading"><span>SEARCH RESULTS</span><span>{results.length} found</span></div>{results.length?results.map((place)=><button className="result-row" key={place.id} onClick={()=>choose(place)}><span className="result-icon">{place.kind==="Department"?<GraduationCap size={17}/>:place.kind==="Landmark"?<MapPin size={17}/>:<Building2 size={17}/>}</span><span className="result-text"><strong>{place.name}</strong><small>{place.school?place.school+" · ":""}{place.kind}</small></span><ChevronRight size={16}/></button>):<p className="empty-results">No match. Try the full department name or school abbreviation.</p>}</div>}
          </section>
          {selected&&<section className="place-detail-card"><div className="place-detail-top"><div className="place-photo-placeholder"><Building2 size={27}/></div><div className="place-heading"><span className="eyebrow">{selected.kind.toUpperCase()}</span><h2>{selected.name}</h2>{selected.school&&<span className="school-tag">{selected.school}</span>}{selected.community&&<span className="school-tag">{selected.community}</span>}</div><button className="subtle-icon" onClick={()=>setSelected(null)} aria-label="Close details"><X size={16}/></button></div><p>{selected.description}</p><div className="verification-line"><i className="verification-dot"/>{selected.coordinateStatus==="FIELD_VERIFIED"?"Field-verified location":Array.isArray(selected.coordinates)?"Mapped reference · not field verified":selected.coordinateStatus==="NAME_ONLY_RESEARCH_LEAD"?"Research name only · no mapped pin":"Catalogue entry · position not verified"}</div>{selected.publicAddress&&<p className="place-public-address">Public reference: {selected.publicAddress}. This text is not a verified map pin.</p>}{selected.researchSource&&<div className="place-source-line">Source: {selected.researchSource}{selected.researchSourceUrl&&<> · <a href={selected.researchSourceUrl} target="_blank" rel="noreferrer">View source</a></>}</div>}<div className="detail-actions"><button className="primary-button small" onClick={openDirections}><Route size={15}/> Directions</button><button className="save-place-button" onClick={()=>toggleSaved(selected)}>{savedPlaceIds.has(selected.id)?<BookmarkCheck size={15}/>:<Bookmark size={15}/>} {savedPlaceIds.has(selected.id)?"Saved":"Save place"}</button><span className="detail-muted"><Images size={14}/> Imagery not yet available</span></div></section>}
          {directions&&<section className="directions-card">
            <div className="section-title-row"><div><p className="eyebrow">CAMPUS ROUTING</p><h2>Plan a journey</h2></div><button className="subtle-icon" onClick={()=>setDirections(false)} aria-label="Close directions"><X size={16}/></button></div>
            <label className="field-label">START FROM</label>
            <div className="origin-shortcuts">
              <button className={originMode==="main-gate"?"origin-chip selected":"origin-chip"} onClick={()=>{setOriginMode("main-gate");setOriginPlace(null);setOriginQuery("");setMapOrigin(null);setRouteResult(null);setRouteMessage("FUTO Main Entrance selected as the starting point.");}}><MapPin size={15}/> FUTO Main Entrance</button>
              <button className={originMode==="current"?"origin-chip selected":"origin-chip"} onClick={()=>locate(true)}><LocateFixed size={15}/> Current location</button>
              <button className={originMode==="roundabout"?"origin-chip selected":"origin-chip"} onClick={()=>{setOriginMode("roundabout");setOriginPlace(roundabout);setOriginQuery("");setMapOrigin(null);setRouteResult(null);setRouteMessage("SEET Head Roundabout selected. Its exact pin still needs verification.");}}><Compass size={15}/> SEET Head Roundabout</button>
              <button className={originMode==="place"?"origin-chip selected":"origin-chip"} onClick={()=>{setOriginMode("place");setOriginPlace(null);setRouteResult(null);setActiveRouteField("origin");setRouteMessage("Search for any school, department, building, landmark or facility in FUTO.");}}><Search size={15}/> Search any place</button>
              <button className={originMode==="map"?"origin-chip selected":"origin-chip"} onClick={()=>beginMapPick("origin")}><MapPin size={15}/> Pick on map</button>
            </div>
            {originMode==="current"&&<div className="route-origin-summary"><LocateFixed size={15}/><span>{gps?"Current GPS location selected":locationState==="loading"?"Getting your location…":"GPS location not set"}</span><button onClick={()=>locate(true)}>Update</button></div>}
            {originMode==="main-gate"&&<div className="route-origin-summary"><MapPin size={15}/><span>FUTO Main Entrance</span><small>Default starting point</small></div>}
            {originMode==="roundabout"&&<div className="route-origin-summary"><Compass size={15}/><span>SEET Head Roundabout</span><small>Main hub · pin pending</small></div>}
            {originMode==="map"&&<div className="route-origin-summary"><MapPin size={15}/><span>{mapOrigin?"Map point selected":"Tap the map to choose your starting point"}</span></div>}
            {originMode==="place"&&<div className="route-search-wrap">
              <label className="route-field destination-field"><Search size={16}/><input value={originQuery} onFocus={()=>setActiveRouteField("origin")} onChange={(event)=>{setOriginQuery(event.target.value);setOriginPlace(null);setRouteResult(null);setActiveRouteField("origin");}} placeholder="Smart search starting place in FUTO" aria-label="Smart search starting place"/></label>
              {activeRouteField==="origin"&&originQuery.trim()&&<div className="route-suggestions" role="listbox">{originResults.length?originResults.map((place)=><button key={place.id} role="option" aria-selected={originPlace?.id===place.id} onClick={()=>selectRoutePlace("origin",place)}><span><strong>{place.name}</strong><small>{place.kind}{place.school?" · "+place.school:""}</small></span><ChevronRight size={15}/></button>):<p>No matching FUTO place. Try another school, building, landmark or facility.</p>}</div>}
            </div>}
            <label className="field-label destination-label">DESTINATION</label>
            <div className="route-shortcuts-row"><button className="map-pick-inline" onClick={()=>beginMapPick("destination")}><MapPin size={14}/> Pick on map</button></div>
            <div className="route-search-wrap">
              <label className="route-field destination-field"><Search size={16}/><input value={destinationQuery} onFocus={()=>setActiveRouteField("destination")} onChange={(event)=>{setDestinationQuery(event.target.value);setDestinationPlace(null);setMapDestination(null);setRouteResult(null);setActiveRouteField("destination");}} placeholder="Smart search any FUTO destination" aria-label="Smart search destination"/></label>
              {activeRouteField==="destination"&&destinationQuery.trim()&&<div className="route-suggestions" role="listbox">{destinationResults.length?destinationResults.map((place)=><button key={place.id} role="option" aria-selected={destinationPlace?.id===place.id} onClick={()=>selectRoutePlace("destination",place)}><span><strong>{place.name}</strong><small>{place.kind}{place.school?" · "+place.school:""}</small></span><ChevronRight size={15}/></button>):<p>No matching FUTO destination. Try a school, building, landmark or facility.</p>}</div>}
            </div>
            {(destinationPlace||mapDestination)&&<p className="route-selection"><Check size={13}/> Destination selected: {destinationPlace?.name||"Map point"}</p>}
            <div className="travel-mode-row"><button className={mode==="walk"?"mode-choice selected":"mode-choice"} onClick={()=>{setMode("walk");setRouteResult(null);}}><Footprints size={16}/> Walk</button><button className={mode==="transport"?"mode-choice selected":"mode-choice"} onClick={()=>{setMode("transport");setRouteResult(null);}}><Bus size={16}/> Road / vehicle</button></div>
            <button className="primary-button route-button" onClick={checkRoute} disabled={routeLoading}>{routeLoading?<RefreshCw size={16} className="refresh-spinning"/>:<Navigation size={16}/>} {routeLoading?"Finding route…":"Find route"}</button>
            {routeMessage&&<p className="route-status-message" role="status">{routeMessage}</p>}
            {routeResult&&<div className="route-result-card" aria-live="polite">
              <div className="route-result-summary"><div><strong>{routeResult.distanceMeters>=1000?(routeResult.distanceMeters/1000).toFixed(2)+" km":Math.round(routeResult.distanceMeters)+" m"}</strong><small>Route distance</small></div><div><strong>{Math.max(1,Math.round(routeResult.durationSeconds/60))} min</strong><small>Estimated {mode==="walk"?"walking":"road"} time</small></div></div>
              <div className="route-result-head"><strong>{routeResult.fromLabel} → {routeResult.toLabel}</strong><button onClick={()=>{stopNavigation();setRouteResult(null);}}>Clear route</button></div><div className="route-follow-actions"><button className="save-place-button" onClick={navigation?.status==="active"?stopNavigation:startNavigation}>{navigation?.status==="active"?"Stop GPS progress":"Follow route with GPS"}</button></div>{navigation&&<div className="route-progress-card" aria-live="polite"><strong>{navigation.status==="active"?Math.round(navigation.progressPercent)+"% route progress":navigation.status==="acquiring"?"Acquiring GPS…":"GPS progress unavailable"}</strong>{navigation.status==="active"&&<><div className="route-progress-track"><span style={{width:navigation.progressPercent+"%"}}/></div><div className="route-progress-metrics"><span>{navigation.remainingMeters>=1000?(navigation.remainingMeters/1000).toFixed(2)+" km":Math.round(navigation.remainingMeters)+" m"} remaining</span><span>{Math.round(navigation.distanceFromRouteMeters)} m from route</span></div><small>GPS accuracy ±{Math.round(navigation.accuracy)} m</small></>}<p>{navigation.message}</p></div>}
              {routeResult.approximateDestination&&<p className="route-approx-note">This is an approximate community reference, not a specific hostel or lodge entrance. Pick the exact lodge location on the map for a precise route.</p>}
              {routeResult.steps.length>0&&<ol className="route-step-list">{routeResult.steps.slice(0,10).map((step,index)=><li key={index}><span>{step.instruction}</span><small>{step.distanceMeters>=1000?(step.distanceMeters/1000).toFixed(1)+" km":Math.round(step.distanceMeters)+" m"}</small></li>)}</ol>}
              <p className="route-approx-note">Route source: {routeResult.source}. Check local access and road signs; mapped paths can be incomplete.</p>
            </div>}
            <p className="route-disclaimer"><Clock3 size={14}/> Routes use OpenStreetMap footpaths or roads. Tapping Find route sends the selected start and destination coordinates to the public FOSSGIS router, which logs route requests.</p>
          </section>}
          {!query&&!selected&&!directions&&<section className="quick-section"><div className="section-title-row"><div><p className="eyebrow">START EXPLORING</p><h2>Popular places</h2></div><Sparkles size={18} className="sparkle-icon"/></div><div className="featured-list">{featuredDestinations.map((place)=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon">{place.kind==="Landmark"?<Compass size={17}/>:<Building2 size={17}/>}</span><span><strong>{place.name}</strong><small>{place.kind==="Landmark"?"Primary orientation landmark":place.shortName}</small></span><ArrowUpRight size={16}/></button>)}</div></section>}
          {!query&&!directions&&savedPlaces.length>0&&<section className="saved-places-section"><div className="section-title-row"><div><p className="eyebrow">ON THIS DEVICE</p><h2>Saved places</h2></div><BookmarkCheck size={17}/></div><div className="featured-list">{savedPlaces.map(place=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon"><Bookmark size={16}/></span><span><strong>{place.name}</strong><small>{place.kind}{place.coordinates?" · mapped reference":" · research lead"}</small></span><ArrowUpRight size={15}/></button>)}</div></section>}
          {!query&&!directions&&nearbyPlaces.length>0&&<section className="saved-places-section"><div className="section-title-row"><div><p className="eyebrow">BASED ON YOUR GPS</p><h2>Nearby mapped references</h2></div><LocateFixed size={17}/></div><div className="featured-list">{nearbyPlaces.map(place=><button className="featured-row" key={place.id} onClick={()=>choose(place)}><span className="featured-icon"><MapPin size={16}/></span><span><strong>{place.name}</strong><small>{place.distanceKm<1?Math.round(place.distanceKm*1000)+" m":place.distanceKm.toFixed(1)+" km"} away · position unverified</small></span><ArrowUpRight size={15}/></button>)}</div></section>}
          <section className="hub-card"><div className="hub-icon"><Compass size={19}/></div><div><span className="eyebrow">MAIN ORIENTATION POINT</span><strong>FUTO Main Entrance</strong><p>Default route origin. Start here, use GPS, or pick any mapped point across FUTO and its nearby student communities.</p></div></section>
          <section className="map-status-card"><div className="map-status-head"><i className={mapStatus==="ready"?"status-dot":"status-dot muted"}/>{mapStatus==="ready"?"Base map connected":mapStatus==="degraded"?"Map connection interrupted":"Connecting to map…"}</div><p>Building footprints, road names and named points of interest are labelled wherever the underlying map data provides them. The catalogue includes {campusSummary.mappedCoordinateCount} mapped or research-reference points, including {campusSummary.researchReferenceCoordinateCount} approximate regional references. None has been field-verified; other catalogue entries remain searchable but unpinned.</p><div className="data-counts"><span><strong>{campusSummary.schoolCount}</strong> schools</span><span><strong>{campusSummary.departmentCount}</strong> departments</span><span><strong>{campusSummary.hostelLeadCount}</strong> hostel records</span><span><strong>{campusSummary.researchLeadCount}</strong> name-only leads</span><span><strong>{campusSummary.verifiedCoordinateCount}</strong> verified</span></div>{installPrompt&&<button className="install-app-button" onClick={installApplication}><Download size={15}/> Install FUTO MAPS</button>}</section>
        </div>
        <footer className="panel-footer"><span><ShieldCheck size={14}/> GPS is used only when requested</span><span>© OpenStreetMap contributors</span></footer>
      </aside>
      {mapPickMode&&<div className="map-pick-banner"><MapPin size={15}/> Tap the map to set the {mapPickMode==="origin"?"starting point":"destination"} <button onClick={()=>setMapPickMode("")}>Cancel</button></div>}
      <div className="map-top-left"><span className="map-kicker"><i className="status-dot"/> FUTO REGIONAL VIEW</span><strong>Federal University of Technology, Owerri</strong><small>Regional coverage includes FUTO, Umuchima, Eziobodo and Ihiagwa; the display extent is approximate.</small></div>
      <div className="map-tools"><div className="map-control-group"><button onClick={()=>mapActions.current?.zoomIn()} aria-label="Zoom in"><Plus size={19}/></button><button onClick={()=>mapActions.current?.zoomOut()} aria-label="Zoom out"><Minus size={19}/></button></div><button className={locationState==="ready"?"map-tool-button located":"map-tool-button"} onClick={locate} aria-label="Locate me"><LocateFixed size={19}/></button><button className="map-tool-button" onClick={()=>{mapActions.current?.reset();setNotice("Returned to the FUTO overview.");}} aria-label="Reset map"><Compass size={19}/></button><div className="map-view-switch"><button className="view-active"><Layers3 size={15}/> Map</button><button disabled title="Satellite imagery requires a separately licensed source"><Images size={15}/> Satellite</button></div></div>
      <div className="map-bottom-note"><span><ShieldCheck size={14}/> Buildings, roads & POIs labelled</span><span>FUTO features awaiting survey</span></div>
      <button className="floating-directions" onClick={openDirections}><Route size={17}/> Directions</button>
      {settingsOpen&&<div className="settings-backdrop" onClick={()=>setSettingsOpen(false)}>
        <section className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={(event)=>event.stopPropagation()}>
          <div className="settings-header">
            <div className="settings-heading-icon"><Settings size={19}/></div>
            <div><p className="eyebrow">PERSONALISE YOUR MAP</p><h2 id="settings-title">Appearance</h2></div>
            <button className="subtle-icon settings-close" onClick={()=>setSettingsOpen(false)} aria-label="Close appearance settings"><X size={19}/></button>
          </div>
          <p className="settings-description">Choose how FUTO MAPS looks on this device. Your choice is saved automatically.</p>
          <div className="settings-section">
            <div className="settings-label-row"><strong>Theme</strong><span>Original FUTO green styling is maintained</span></div>
            <div className="settings-theme-options">
              <button className={theme==="light"?"settings-theme-choice chosen":"settings-theme-choice"} onClick={()=>setTheme("light")}><Sun size={18}/><span>Light</span>{theme==="light"&&<Check size={15}/>}</button>
              <button className={theme==="dark"?"settings-theme-choice chosen":"settings-theme-choice"} onClick={()=>setTheme("dark")}><Moon size={18}/><span>Dark</span>{theme==="dark"&&<Check size={15}/>}</button>
            </div>
          </div>
          <p className="settings-footnote"><ShieldCheck size={14}/> Saved only in this browser on this device.</p>
        </section>
      </div>}
      {notice&&<div className="notice-toast" role="status"><span>{notice}</span><button onClick={()=>setNotice("")} aria-label="Dismiss"><X size={15}/></button></div>}
    </main>
  );
}
