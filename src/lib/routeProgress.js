const EARTH_RADIUS_METERS = 6371008.8;
function haversineMeters(a,b){
  const rad=value=>value*Math.PI/180;
  const lat1=rad(a[1]),lat2=rad(b[1]),dLat=lat2-lat1,dLon=rad(b[0]-a[0]);
  const hav=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;
  return 2*EARTH_RADIUS_METERS*Math.atan2(Math.sqrt(hav),Math.sqrt(Math.max(0,1-hav)));
}
function projectOntoSegment(point,start,end){
  const referenceLatitude=((point[1]+start[1]+end[1])/3)*Math.PI/180;
  const metresPerDegreeX=111320*Math.cos(referenceLatitude),metresPerDegreeY=110540;
  const dx=(end[0]-start[0])*metresPerDegreeX,dy=(end[1]-start[1])*metresPerDegreeY;
  const px=(point[0]-start[0])*metresPerDegreeX,py=(point[1]-start[1])*metresPerDegreeY;
  const lengthSquared=dx*dx+dy*dy;
  const fraction=lengthSquared===0?0:Math.max(0,Math.min(1,(px*dx+py*dy)/lengthSquared));
  const projected=[start[0]+(end[0]-start[0])*fraction,start[1]+(end[1]-start[1])*fraction];
  return {fraction,distanceMeters:haversineMeters(point,projected)};
}
export function calculateRouteProgress(routeCoordinates,currentCoordinates){
  if(!Array.isArray(routeCoordinates)||routeCoordinates.length<2||routeCoordinates.some(point=>!Array.isArray(point)||point.length<2||!point.slice(0,2).every(Number.isFinite)))throw new Error("A valid route with at least two coordinate points is required.");
  if(!Array.isArray(currentCoordinates)||currentCoordinates.length<2||!currentCoordinates.slice(0,2).every(Number.isFinite))throw new Error("A valid current GPS coordinate is required.");
  let totalMeters=0,travelledAtNearest=0,nearestDistance=Number.POSITIVE_INFINITY,distanceBeforeSegment=0;
  for(let index=0;index<routeCoordinates.length-1;index+=1){
    const start=routeCoordinates[index].slice(0,2),end=routeCoordinates[index+1].slice(0,2);
    const segmentLength=haversineMeters(start,end),projection=projectOntoSegment(currentCoordinates,start,end);
    if(projection.distanceMeters<nearestDistance){nearestDistance=projection.distanceMeters;travelledAtNearest=distanceBeforeSegment+segmentLength*projection.fraction;}
    totalMeters+=segmentLength;distanceBeforeSegment+=segmentLength;
  }
  return {totalMeters,travelledMeters:travelledAtNearest,remainingMeters:Math.max(0,totalMeters-travelledAtNearest),distanceFromRouteMeters:nearestDistance,progressPercent:totalMeters>0?Math.max(0,Math.min(100,travelledAtNearest/totalMeters*100)):0};
}
