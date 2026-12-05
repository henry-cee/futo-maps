// Build one non-overlapping blur mask around the projected clear-area quadrilateral.
// The inner ring is traced in reverse order and cut out using even-odd fill,
// so map rotation cannot make rectangular blur panels overlap the clear map.
function percent(value, size) {
  const normalized = Number(((value / size) * 100).toFixed(3));
  return normalized + "%";
}

export function createRegionalBlurClipPath(width, height, corners) {
  if (!Number.isFinite(width) || width <= 0 || !Number.isFinite(height) || height <= 0) {
    return "polygon(0% 0%, 0% 0%, 0% 0%)";
  }

  const points = [corners?.nw, corners?.ne, corners?.se, corners?.sw];
  if (points.some(point => !point || !Number.isFinite(point.x) || !Number.isFinite(point.y))) {
    return "polygon(0% 0%, 0% 0%, 0% 0%)";
  }

  const toPoint = point => percent(point.x, width) + " " + percent(point.y, height);
  const outerRing = ["0% 0%", "100% 0%", "100% 100%", "0% 100%", "0% 0%"];
  const innerRing = [corners.nw, corners.sw, corners.se, corners.ne, corners.nw].map(toPoint);

  return "polygon(evenodd, " + [...outerRing, ...innerRing, "0% 0%"].join(", ") + ")";
}
