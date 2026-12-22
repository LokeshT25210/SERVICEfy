export const CITY_COORDS = {
  Vijayawada: { lat: 16.5062, lng: 80.648 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Visakhapatnam: { lat: 17.6868, lng: 83.2185 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Chennai: { lat: 13.0827, lng: 80.2707 },
  Pune: { lat: 18.5204, lng: 73.8567 },
};

export function getProviderCoords(provider) {
  if (
    provider &&
    typeof provider.latitude === 'number' &&
    typeof provider.longitude === 'number'
  ) {
    return { lat: provider.latitude, lng: provider.longitude };
  }
  const fallback = CITY_COORDS[provider?.city] || CITY_COORDS.Vijayawada;
  return fallback;
}

export function calculateDistanceKm(lat1, lng1, lat2, lng2) {
  const toRad = (d) => (d * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getGoogleMapsLink(lat, lng) {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function getGoogleMapsEmbedUrl(lat, lng) {
  return `https://maps.google.com/maps?q=${lat},${lng}&z=14&output=embed`;
}
