// Provisional FUTO campus working extent around the currently mapped FUTO references.
// This is NOT the university's legal property boundary or a surveyed geofence.
// Replace it only after FUTO Physical Planning supplies approved GIS/CAD boundary data.
export const FUTO_MAP_WINDOW = Object.freeze({
  west: 6.9800,
  south: 5.3780,
  east: 7.0030,
  north: 5.4060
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
  properties: {name:"FUTO campus working extent",accuracy:"provisional rectangle; not approved cadastral boundary"},
  geometry: {type:"Polygon",coordinates:[FUTO_MAP_WINDOW_RING]}
};
export function isWithinFutoMapArea(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length < 2) return false;
  const [longitude,latitude] = coordinates;
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return false;
  return longitude >= FUTO_MAP_WINDOW.west && longitude <= FUTO_MAP_WINDOW.east &&
    latitude >= FUTO_MAP_WINDOW.south && latitude <= FUTO_MAP_WINDOW.north;
}
