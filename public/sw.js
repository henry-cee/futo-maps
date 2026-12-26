const CACHE="futo-maps-shell-v18";
const PHOTO_CACHE="futo-maps-photo-assets-v1";
const MAP_CACHE="futo-map-public-tiles-v1";
const MAP_CACHE_LIMIT=180;
const SHELL=["./","./index.html","./manifest.webmanifest","./favicon.svg"];

async function fetchWithTimeout(request,timeoutMs=5000,cacheMode="no-store"){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{return await fetch(request,{cache:cacheMode,signal:controller.signal});}
 finally{clearTimeout(timer);}
}

async function cacheResponse(request,response){
 if(response?.ok){
  const cache=await caches.open(CACHE);
  await cache.put(request,response.clone()).catch(()=>{});
 }
 return response;
}

self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(SHELL);
  // The first visit loads code before the worker controls the page. Prepare
  // just the versioned app bundles, not hundreds of photographs or map tiles.
  // Failed optional entries will be fetched on demand on the next visit.
  try{
   const manifest=await fetchWithTimeout("./app-assets.json",5000);
   if(manifest.ok){
    const assets=await manifest.json();
    if(Array.isArray(assets)){
     // Limit concurrency so an installation does not compete heavily with map/GPS startup.
     for(let i=0;i<assets.length;i+=2){
      await Promise.allSettled(assets.slice(i,i+2).map(async path=>{
       if(typeof path!=="string"||!/^\.\/assets\/[\w.-]+\.(?:js|mjs|css)$/.test(path))return;
       const request=new Request(new URL(path,self.registration.scope));
       if(await cache.match(request))return;
       // Copy bundles already in the browser HTTP cache without downloading
       // a second copy or prefetching the large map for signed-out users.
       const cachedResponse=await fetch(new Request(request,{mode:"same-origin",cache:"only-if-cached"}));
       if(cachedResponse.ok)await cacheResponse(request,cachedResponse);
      }));
     }
    }
   }
  }catch{}
 })());
});

self.addEventListener("activate",event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith("futo-maps-shell-")&&key!==CACHE).map(key=>caches.delete(key)));
 })());
});

self.addEventListener("fetch",event=>{
 const request=event.request;
 const url=new URL(request.url);
 if(request.method!=="GET")return;
 // Public, non-personal map assets only. Never intercept Firebase, routing,
 // private Home records, sign-in, or user-specific requests.
 if(url.origin==="https://tiles.openfreemap.org"&&/^\/(?:styles\/|planet(?:\/|$)|fonts\/|sprites\/|natural_earth\/)/.test(url.pathname)){
  event.respondWith((async()=>{
   const cache=await caches.open(MAP_CACHE);
   const cached=await cache.match(request);
   const metadata=/^\/(?:styles\/|planet\/?$)/.test(url.pathname);
   if(cached&&!metadata)return cached;
   try{
    const response=await fetchWithTimeout(request,cached?1800:8000);
    if(response.ok&&!/no-store/i.test(response.headers.get("cache-control")||"")){
     event.waitUntil((async()=>{
      await cache.put(request,response.clone());
      const keys=await cache.keys();
      await Promise.all(keys.slice(0,Math.max(0,keys.length-MAP_CACHE_LIMIT)).map(key=>cache.delete(key)));
     })().catch(()=>{}));
    }
    return response.ok?response:cached||response;
   }catch{return cached||Response.error();}
  })());
  return;
 }
 if(url.origin!==self.location.origin)return;
 // The photo galleries use small, versioned local assets. A poor connection
 // must not abort a valid image after the app-shell timeout. Cache on demand,
 // never prefetch the whole gallery or compete with GPS / map startup.
 if(request.destination==="image"&&(
   url.pathname.includes("/place-image-thumbnails/")||
   url.pathname.includes("/place-image-previews/")
 )){
  event.respondWith((async()=>{
   try{
    const cache=await caches.open(PHOTO_CACHE);
    const cached=await cache.match(request)||await caches.match(request);
    if(cached)return cached;
    const response=await fetch(request);
    if(response.ok)event.waitUntil(cache.put(request,response.clone()).catch(()=>{}));
    return response;
   }catch(error){
    return await caches.match(request)||Response.error();
   }
  })());
  return;
 }


 // Vite production JS/CSS filenames are content-hashed and immutable.
 // Serve cached app code immediately when Android resumes a backgrounded PWA.
 if(request.destination==="script"||request.destination==="style"||request.destination==="worker"){
  event.respondWith((async()=>{
   const cached=await caches.match(request);
   if(cached)return cached;
   try{return await cacheResponse(request,await fetchWithTimeout(request,30000,"default"));}
   catch(error){return await caches.match(request)||Response.error();}
  })());
  return;
 }

 const isNavigation=request.mode==="navigate";
 const isManifest=url.pathname.endsWith(".webmanifest");
 if(isNavigation||isManifest){
  event.respondWith((async()=>{
   try{
    const cached=isNavigation?await caches.match(request)||await caches.match("./index.html"):null;
    const response=await fetchWithTimeout(request,cached?1500:8000);
    if(response.ok)return await cacheResponse(isNavigation?"./index.html":request,response);
    if(isNavigation)return await caches.match(request)||await caches.match("./index.html")||response;
    return response;
   }catch(error){
    return await caches.match(request)||await caches.match("./index.html")||Response.error();
   }
  })());
  return;
 }

 event.respondWith((async()=>{
  const cached=await caches.match(request);
  if(cached)return cached;
  try{return await cacheResponse(request,await fetchWithTimeout(request));}
  catch(error){return Response.error();}
 })());
});
