const CACHE="futo-maps-shell-v15";
const PHOTO_CACHE="futo-maps-photo-assets-v1";
const SHELL=["./","./index.html","./manifest.webmanifest","./favicon.svg"];

async function fetchWithTimeout(request,timeoutMs=5000){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),timeoutMs);
 try{return await fetch(request,{cache:"no-store",signal:controller.signal});}
 finally{clearTimeout(timer);}
}

async function cacheResponse(request,response){
 if(response?.ok){
  const cache=await caches.open(CACHE);
  await cache.put(request,response.clone());
 }
 return response;
}

self.addEventListener("install",event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(SHELL);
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
 if(url.origin!==self.location.origin||request.method!=="GET")return;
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
   try{return await cacheResponse(request,await fetchWithTimeout(request,30000));}
   catch(error){return await caches.match(request)||Response.error();}
  })());
  return;
 }

 const isNavigation=request.mode==="navigate";
 const isManifest=url.pathname.endsWith(".webmanifest");
 if(isNavigation||isManifest){
  event.respondWith((async()=>{
   try{
    const response=await fetchWithTimeout(request,3000);
    if(response.ok)return await cacheResponse(request,response);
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
