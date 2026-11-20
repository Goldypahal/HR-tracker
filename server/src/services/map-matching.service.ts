// src/services/map-matching.service.ts
import { calculateHaversineDistanceKm } from './ais140.service';

export interface RouteStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  order: number;
}

export interface MapMatchedPoint {
  matchedLat: number;
  matchedLng: number;
  distanceFromRoadMeters: number;
  isSnapped: boolean;
  nearestStop?: RouteStop;
}

/**
 * Snaps a raw coordinate to the closest point along a route segment
 */
export function snapToSegment(
  pLat: number,
  pLng: number,
  aLat: number,
  aLng: number,
  bLat: number,
  bLng: number
): { lat: number; lng: number; distKm: number } {
  const dX = bLng - aLng;
  const dY = bLat - aLat;

  if (dX === 0 && dY === 0) {
    return { lat: aLat, lng: aLng, distKm: calculateHaversineDistanceKm(pLat, pLng, aLat, aLng) };
  }

  // Projection scalar t on segment AB
  const t = Math.max(0, Math.min(1, ((pLng - aLng) * dX + (pLat - aLat) * dY) / (dX * dX + dY * dY)));

  const matchedLng = aLng + t * dX;
  const matchedLat = aLat + t * dY;
  const distKm = calculateHaversineDistanceKm(pLat, pLng, matchedLat, matchedLng);

  return { lat: matchedLat, lng: matchedLng, distKm };
}

/**
 * Match a raw GPS point to a route's polyline / waypoints
 */
export function matchPointToRoute(
  rawLat: number,
  rawLng: number,
  routeWaypoints: Array<{ lat: number; lng: number; name?: string }>
): MapMatchedPoint {
  if (!routeWaypoints || routeWaypoints.length < 2) {
    return {
      matchedLat: rawLat,
      matchedLng: rawLng,
      distanceFromRoadMeters: 0,
      isSnapped: false,
    };
  }

  let minDistanceKm = Infinity;
  let bestLat = rawLat;
  let bestLng = rawLng;

  for (let i = 0; i < routeWaypoints.length - 1; i++) {
    const a = routeWaypoints[i];
    const b = routeWaypoints[i + 1];
    const snapped = snapToSegment(rawLat, rawLng, a.lat, a.lng, b.lat, b.lng);

    if (snapped.distKm < minDistanceKm) {
      minDistanceKm = snapped.distKm;
      bestLat = snapped.lat;
      bestLng = snapped.lng;
    }
  }

  const distanceMeters = minDistanceKm * 1000;
  // Snap if within 500 meters of known route polyline; otherwise keep raw with warning
  const shouldSnap = distanceMeters <= 500;

  return {
    matchedLat: shouldSnap ? bestLat : rawLat,
    matchedLng: shouldSnap ? bestLng : rawLng,
    distanceFromRoadMeters: Math.round(distanceMeters),
    isSnapped: shouldSnap,
  };
}
