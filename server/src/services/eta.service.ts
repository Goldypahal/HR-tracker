// src/services/eta.service.ts
import { calculateHaversineDistanceKm } from './ais140.service';

export type BusOperationalState = 'ON_ROUTE' | 'DELAYED' | 'STOPPED' | 'OFF_ROUTE' | 'OFFLINE';

export interface RouteStopEta {
  stopName: string;
  distanceKm: number;
  etaMinutes: number;
  estimatedArrival: string; // ISO string
}

export interface BusEtaResult {
  busId: string;
  state: BusOperationalState;
  delayMinutes: number;
  nextStop: string;
  nextStopEtaMinutes: number;
  allStopEtas: RouteStopEta[];
  lastCalculated: Date;
}

/**
 * Returns average travel speed (km/h) for a segment based on the hour of the day in Haryana
 */
export function getEstimatedSegmentSpeedKmh(hourOfDay: number, currentSpeedKmh: number): number {
  if (currentSpeedKmh > 15) {
    // Weighted blend: 60% current vehicle speed + 40% time-of-day baseline
    const baseline = (hourOfDay >= 8 && hourOfDay <= 11) || (hourOfDay >= 17 && hourOfDay <= 20) ? 35.0 : 48.0;
    return Math.min(80, Math.max(20, currentSpeedKmh * 0.6 + baseline * 0.4));
  }

  // Peak commute hours: 8am-11am and 5pm-8pm
  const isPeak = (hourOfDay >= 8 && hourOfDay <= 11) || (hourOfDay >= 17 && hourOfDay <= 20);
  return isPeak ? 32.0 : 45.0;
}

/**
 * Calculates ETA and state for a bus along its planned route stops
 */
export function calculateBusEta(
  busId: string,
  currentLat: number,
  currentLng: number,
  currentSpeed: number,
  plannedStops: Array<{ name: string; lat: number; lng: number }>,
  scheduledDepartureTime?: string
): BusEtaResult {
  const now = new Date();
  const currentHour = now.getHours();
  const effectiveSpeedKmh = getEstimatedSegmentSpeedKmh(currentHour, currentSpeed);

  if (!plannedStops || plannedStops.length === 0) {
    return {
      busId,
      state: currentSpeed < 5 ? 'STOPPED' : 'ON_ROUTE',
      delayMinutes: 0,
      nextStop: 'Unknown',
      nextStopEtaMinutes: 0,
      allStopEtas: [],
      lastCalculated: now,
    };
  }

  // Find the closest upcoming stop
  let minDistanceToStop = Infinity;
  let closestStopIndex = 0;

  for (let i = 0; i < plannedStops.length; i++) {
    const d = calculateHaversineDistanceKm(
      currentLat,
      currentLng,
      plannedStops[i].lat,
      plannedStops[i].lng
    );
    if (d < minDistanceToStop) {
      minDistanceToStop = d;
      closestStopIndex = i;
    }
  }

  // If closest stop is more than 15 km away from all stops, mark as OFF_ROUTE
  let state: BusOperationalState = 'ON_ROUTE';
  if (minDistanceToStop > 15.0) {
    state = 'OFF_ROUTE';
  } else if (currentSpeed < 4.0) {
    state = 'STOPPED';
  }

  // Calculate ETAs for upcoming stops
  const upcomingStopEtas: RouteStopEta[] = [];
  let cumulativeDistanceKm = 0;
  let previousLat = currentLat;
  let previousLng = currentLng;

  for (let i = closestStopIndex; i < plannedStops.length; i++) {
    const stop = plannedStops[i];
    const segmentDistance = calculateHaversineDistanceKm(
      previousLat,
      previousLng,
      stop.lat,
      stop.lng
    );
    cumulativeDistanceKm += segmentDistance;

    // ETA in minutes = (distance / speed) * 60
    const minutesToStop = Math.max(1, Math.round((cumulativeDistanceKm / effectiveSpeedKmh) * 60));
    const arrivalTime = new Date(now.getTime() + minutesToStop * 60000);

    upcomingStopEtas.push({
      stopName: stop.name,
      distanceKm: parseFloat(cumulativeDistanceKm.toFixed(2)),
      etaMinutes: minutesToStop,
      estimatedArrival: arrivalTime.toISOString(),
    });

    previousLat = stop.lat;
    previousLng = stop.lng;
  }

  const nextStop = upcomingStopEtas[0]?.stopName || plannedStops[plannedStops.length - 1].name;
  const nextStopEtaMinutes = upcomingStopEtas[0]?.etaMinutes || 0;

  // Determine delay relative to schedule if scheduled departure is available
  let delayMinutes = 0;
  if (scheduledDepartureTime) {
    const [depHours, depMins] = scheduledDepartureTime.split(':').map((s) => parseInt(s, 10));
    if (!isNaN(depHours) && !isNaN(depMins)) {
      const scheduledDep = new Date(now);
      scheduledDep.setHours(depHours, depMins, 0, 0);
      const diffMinutes = Math.round((now.getTime() - scheduledDep.getTime()) / 60000);
      if (diffMinutes > 15) {
        delayMinutes = diffMinutes;
        state = 'DELAYED';
      }
    }
  }

  return {
    busId,
    state,
    delayMinutes,
    nextStop,
    nextStopEtaMinutes,
    allStopEtas: upcomingStopEtas,
    lastCalculated: now,
  };
}
