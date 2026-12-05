// FUTO MAPS clear regional coverage window.
// Includes FUTO and the nearby student communities Umuchima, Eziobodo and Ihiagwa.
// This is a navigation/display extent, NOT a legal cadastral boundary.
export const FUTO_MAP_WINDOW = Object.freeze({
  west:6.9740,south:5.3650,east:7.0650,north:5.4200
});
// Small, deliberately non-searchable navigation margin beyond the clear regional area.
// The margin stays fully visible and unblurred while allowing comfortable map panning.
export const MAP_PAN_BUFFER = Object.freeze({longitude:0.015,latitude:0.01});
export const MAP_PAN_BOUNDS = [
  [FUTO_MAP_WINDOW.west-MAP_PAN_BUFFER.longitude,FUTO_MAP_WINDOW.south-MAP_PAN_BUFFER.latitude],
  [FUTO_MAP_WINDOW.east+MAP_PAN_BUFFER.longitude,FUTO_MAP_WINDOW.north+MAP_PAN_BUFFER.latitude]
];
export const FUTO_MAP_BOUNDS = [
  [FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.south],
  [FUTO_MAP_WINDOW.east,FUTO_MAP_WINDOW.north]
];
export const FUTO_MAP_WINDOW_RING = [
  [FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.south],
  [FUTO_MAP_WINDOW.east,FUTO_MAP_WINDOW.south],
  [FUTO_MAP_WINDOW.east,FUTO_MAP_WINDOW.north],
  [FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.north],
  [FUTO_MAP_WINDOW.west,FUTO_MAP_WINDOW.south]
];
export const FUTO_MAP_WINDOW_FEATURE = {
  type:"Feature",
  properties:{name:"FUTO and nearby communities clear map area",includes:["FUTO","Umuchima","Eziobodo","Ihiagwa"],accuracy:"approximate regional coverage; not a land boundary"},
  geometry:{type:"Polygon",coordinates:[FUTO_MAP_WINDOW_RING]}
};
export function isWithinFutoMapArea(coordinates){
  if(!Array.isArray(coordinates)||coordinates.length<2)return false;
  const [longitude,latitude]=coordinates;
  if(!Number.isFinite(longitude)||!Number.isFinite(latitude))return false;
  return longitude>=FUTO_MAP_WINDOW.west&&longitude<=FUTO_MAP_WINDOW.east&&latitude>=FUTO_MAP_WINDOW.south&&latitude<=FUTO_MAP_WINDOW.north;
}
export function isWithinMapPanBounds(coordinates){
  if(!Array.isArray(coordinates)||coordinates.length<2)return false;
  const [longitude,latitude]=coordinates;
  return Number.isFinite(longitude)&&Number.isFinite(latitude)&&longitude>=MAP_PAN_BOUNDS[0][0]&&longitude<=MAP_PAN_BOUNDS[1][0]&&latitude>=MAP_PAN_BOUNDS[0][1]&&latitude<=MAP_PAN_BOUNDS[1][1];
}
