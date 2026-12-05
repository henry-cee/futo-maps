// FUTO MAPS regional coverage window.
// Includes FUTO and nearby student communities Umuchima, Eziobodo and Ihiagwa.
// This is a navigation/display extent, NOT a cadastral or legally surveyed property boundary.
export const FUTO_MAP_WINDOW = Object.freeze({
  west: 6.9740,
  south: 5.3650,
  east: 7.0650,
  north: 5.4200
});
export const FUTO_MAP_BOUNDS = [
  [FUTO_MAP_WINDOW.west, FUTO_MAP_WINDOW.south],
  [FUTO_MAP_WINDOW.east, FUTO_MAP_WINDOW.north]
];
export const FUTO_MAP_WINDOW_RING = [
  [FUTO_MAP_WINDOW.west, FUTO_MAP_WINDOW.south],
  [FUTO_MAP_WINDOW.east, FUTO_MAP_WINDOW.south],
  [FUTO_MAP_WINDOW.east, FUTO_MAP_WINDOW.north],
  [FUTO_MAP_WINDOW.west, FUTO_MAP_WINDOW.north],
  [FUTO_MAP_WINDOW.west, FUTO_MAP_WINDOW.south]
];
export const FUTO_MAP_WINDOW_FEATURE = {
  type: "Feature",
  properties: {name:"FUTO and nearby communities regional map coverage",includes:["FUTO","Umuchima","Eziobodo","Ihiagwa"],accuracy:"approximate regional display extent"},
  geometry: {type:"Polygon",coordinates:[FUTO_MAP_WINDOW_RING]}
};
export function isWithinFutoMapArea(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length < 2) return false;
  const [longitude, latitude] = coordinates;
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return false;
  return longitude >= FUTO_MAP_WINDOW.west && longitude <= FUTO_MAP_WINDOW.east &&
    latitude >= FUTO_MAP_WINDOW.south && latitude <= FUTO_MAP_WINDOW.north;
}
