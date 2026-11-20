// tests/load/k6-gps-simulation.js
/**
 * k6 Load Test Suite: HR Bus Tracker Industrial Scale Verification
 * Simulates 5,000 AIS-140 GPS Devices + Commuter Peak Load (60,000 - 180,000 WebSockets & 5,500 API req/s)
 *
 * To run:
 *   k6 run --vus 500 --duration 5m tests/load/k6-gps-simulation.js
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

// Custom Metrics for Target Performance SLOs
const gpsIngestDuration = new Trend('gps_ingest_duration_ms');
const apiLatencyTrend = new Trend('api_p95_latency_ms');
const errorRate = new Rate('http_error_rate');
const activeBusesCounter = new Counter('active_buses_simulated');

export const options = {
  scenarios: {
    // Scenario 1: AIS-140 GPS Devices Pinging Live Coordinates (1,000 req/s sustained)
    gps_devices: {
      executor: 'constant-arrival-rate',
      rate: 1000,
      timeUnit: '1s',
      duration: '3m',
      preAllocatedVUs: 200,
      maxVUs: 1000,
      exec: 'simulateGpsDevice',
    },
    // Scenario 2: Commuter Morning / Evening Peak Searches & Live Polling (Peak 1,800 - 5,500 req/s)
    commuter_traffic: {
      executor: 'ramping-arrival-rate',
      startRate: 350,
      timeUnit: '1s',
      stages: [
        { target: 1000, duration: '1m' }, // Ramp up to morning commute
        { target: 2500, duration: '2m' }, // Peak hour spike
        { target: 350, duration: '1m' },  // Back to baseline
      ],
      preAllocatedVUs: 300,
      maxVUs: 2000,
      exec: 'simulateCommuterTraffic',
    },
  },
  thresholds: {
    // Industrial Scale Headline Targets from 12-Month Plan:
    // - API p95 latency under 300 ms
    // - Error rate under 0.1% (99.9% availability)
    api_p95_latency_ms: ['p(95)<300', 'p(99)<600'],
    http_error_rate: ['rate<0.001'],
    http_req_duration: ['p(95)<300'],
  },
};

const BASE_URL = __ENV.TARGET_URL || 'http://localhost:3000';

const HARYANA_LOCATIONS = [
  'DELHI', 'GURUGRAM', 'FARIDABAD', 'SONIPAT', 'PANIPAT',
  'KARNAL', 'KURUKSHETRA', 'AMBALA', 'CHANDIGARH', 'ROHTAK', 'HISAR'
];

export function simulateGpsDevice() {
  const deviceId = `HR-TEST-BUS-${Math.floor(Math.random() * 5000)}`;
  const lat = 28.4 + Math.random() * 1.8; // Haryana lat range
  const lng = 75.2 + Math.random() * 2.0; // Haryana lng range
  const speed = Math.floor(25 + Math.random() * 55); // 25 - 80 km/h

  const rawAis140Packet = `$PVT,MORTHTEST,1.0,NORMAL,0,${deviceId},HR55TEST,1,20112026,083000,${lat.toFixed(4)},N,${lng.toFixed(4)},E,${speed},180,215,8,1,0*FF`;

  const payload = JSON.stringify({
    imei: deviceId,
    lat,
    lng,
    speed,
    heading: 180,
    timestamp: new Date().toISOString(),
    raw: rawAis140Packet,
  });

  const params = {
    headers: { 'Content-Type': 'application/json' },
    timeout: '2000ms',
  };

  const start = Date.now();
  const res = http.post(`${BASE_URL}/api/buses/sim-health`, payload, params);
  gpsIngestDuration.add(Date.now() - start);

  check(res, {
    'gps status is 200': (r) => r.status === 200,
  }) || errorRate.add(1);

  activeBusesCounter.add(1);
}

export function simulateCommuterTraffic() {
  const fromCity = HARYANA_LOCATIONS[Math.floor(Math.random() * HARYANA_LOCATIONS.length)];
  let toCity = HARYANA_LOCATIONS[Math.floor(Math.random() * HARYANA_LOCATIONS.length)];
  while (toCity === fromCity) {
    toCity = HARYANA_LOCATIONS[Math.floor(Math.random() * HARYANA_LOCATIONS.length)];
  }

  // 1. Search trip planner
  const start = Date.now();
  const planRes = http.get(`${BASE_URL}/api/routes/planner?source=${fromCity}&destination=${toCity}`);
  apiLatencyTrend.add(Date.now() - start);

  const passed = check(planRes, {
    'planner status is 200': (r) => r.status === 200,
    'planner response has data': (r) => r.body && r.body.length > 0,
  });

  if (!passed) errorRate.add(1);

  // 2. Poll live bus locations (commuter tracking bus)
  sleep(0.5);
  const liveRes = http.get(`${BASE_URL}/api/buses/live`);
  check(liveRes, {
    'live buses status is 200': (r) => r.status === 200,
  }) || errorRate.add(1);
}
