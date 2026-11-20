import { describe, it, expect } from 'vitest';
import { calculateBusEta, getEstimatedSegmentSpeedKmh } from '../services/eta.service';

describe('ETA Engine and Operational State Calculator', () => {
  it('should adjust estimated speed for peak commute hours', () => {
    // Peak hour: 9 AM
    const peakSpeed = getEstimatedSegmentSpeedKmh(9, 0);
    // Non-peak hour: 2 PM
    const nonPeakSpeed = getEstimatedSegmentSpeedKmh(14, 0);

    expect(peakSpeed).toBeLessThan(nonPeakSpeed);
  });

  it('should compute progressive ETAs for upcoming route stops', () => {
    const plannedStops = [
      { name: 'DELHI_ISBT', lat: 28.6675, lng: 77.2285 },
      { name: 'PANIPAT', lat: 29.3909, lng: 76.9635 },
      { name: 'KARNAL', lat: 29.6857, lng: 76.9907 },
      { name: 'CHANDIGARH', lat: 30.7333, lng: 76.7794 },
    ];

    // Bus is currently near Panipat moving towards Karnal
    const busLat = 29.4000;
    const busLng = 76.9650;
    const busSpeed = 50;

    const result = calculateBusEta('HR-BUS-101', busLat, busLng, busSpeed, plannedStops);

    expect(result.state).toBe('ON_ROUTE');
    expect(result.allStopEtas.length).toBeGreaterThan(0);
    // Panipat should be next or very close, then Karnal, then Chandigarh
    expect(result.nextStopEtaMinutes).toBeGreaterThan(0);
    expect(result.allStopEtas[result.allStopEtas.length - 1].etaMinutes).toBeGreaterThan(
      result.nextStopEtaMinutes
    );
  });

  it('should mark bus as STOPPED when vehicle speed is near zero', () => {
    const plannedStops = [
      { name: 'SONIPAT', lat: 28.995, lng: 77.0151 },
      { name: 'PANIPAT', lat: 29.3909, lng: 76.9635 },
    ];

    const result = calculateBusEta('HR-BUS-202', 28.995, 77.0151, 1.2, plannedStops);
    expect(result.state).toBe('STOPPED');
  });

  it('should mark bus as OFF_ROUTE if coordinates are far from any planned stop', () => {
    const plannedStops = [
      { name: 'GURGAON', lat: 28.4595, lng: 77.0266 },
      { name: 'DELHI', lat: 28.6139, lng: 77.209 },
    ];

    // Bus is in Sirsa (~250km away from Gurgaon-Delhi route)
    const result = calculateBusEta('HR-BUS-303', 29.5334, 75.0177, 45, plannedStops);
    expect(result.state).toBe('OFF_ROUTE');
  });
});
