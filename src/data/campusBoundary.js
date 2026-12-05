// FUTO MAPS operational display window.
// This is a restricted mapping viewport around the project's currently mapped campus core,
// NOT a cadastral or legally surveyed FUTO land boundary.
export const FUTO_MAP_WINDOW = Object.freeze({
  west: 6.9875,
  south: 5.3795,
  east: 7.0045,
  north: 5.3980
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
  properties: { name: "FUTO MAPS operational campus display window", accuracy: "approximate" },
  geometry: { type: "Polygon", coordinates: [FUTO_MAP_WINDOW_RING] }
};

export function isWithinFutoMapArea(coordinates) {
  if (!Array.isArray(coordinates) || coordinates.length < 2) return false;
  const [longitude, latitude] = coordinates;
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude)) return false;
  return longitude >= FUTO_MAP_WINDOW.west &&
    longitude <= FUTO_MAP_WINDOW.east &&
    latitude >= FUTO_MAP_WINDOW.south &&
    latitude <= FUTO_MAP_WINDOW.north;
}
