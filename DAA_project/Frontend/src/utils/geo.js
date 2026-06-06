const EARTH_RADIUS_MILES = 3958.8;

export const ROCHESTER_CENTER = { lat: 43.1566, lng: -77.6088 };

export function toRadians(deg) {
  return (deg * Math.PI) / 180;
}

/** Haversine distance in miles between two lat/lng points. */
export function distanceMiles(lat1, lng1, lat2, lng2) {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_MILES * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(miles) {
  if (miles == null || Number.isNaN(miles)) return '—';
  if (miles < 0.1) return '< 0.1 mi';
  return `${miles.toFixed(1)} mi`;
}

/** OpenStreetMap directions URL (no API key). */
export function getDirectionsUrl(lat, lng) {
  return `https://www.openstreetmap.org/directions?from=&to=${lat}%2C${lng}#map=16/${lat}/${lng}`;
}

export function parseDistanceString(distance) {
  if (typeof distance === 'number') return distance;
  const match = String(distance || '').match(/([\d.]+)/);
  return match ? parseFloat(match[1]) : null;
}
