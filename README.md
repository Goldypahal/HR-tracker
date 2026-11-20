# HR Bus Tracker — Industrial Scale Platform (1M Daily Users)

[![CI/CD Pipeline](https://github.com/haryana-roadways/hr-tracker/actions/workflows/main.yml/badge.svg)](https://github.com/haryana-roadways/hr-tracker/actions)
[![License](https://img.shields.io/badge/License-Government_Grade_Open_Gov-blue.svg)](LICENSE)
[![Uptime](https://img.shields.io/badge/SLO-99.9%25_Monthly_Uptime-emerald.svg)]()
[![CERT-In](https://img.shields.io/badge/Security-CERT--In_Audit_Ready-purple.svg)]()

> High-throughput public transit tracking system for Haryana Roadways, architected to handle **1 Million Daily Active Users (DAU)** with real-time AIS-140 vehicle tracking, sub-300ms API p95 latency, sub-250KB code-split PWA bundles, and government-grade security controls.

---

## 1. Quick Start (Local Setup)

Spin up the entire stack (PostgreSQL/TimescaleDB, Redis, EMQX MQTT, Apache Kafka, Ingestion Worker, Backend API, and React Frontend) with a single command:

```bash
# 1. Clone and enter directory
git clone https://github.com/haryana-roadways/hr-tracker.git
cd hr-tracker

# 2. Configure environment (pre-configured safe development template)
cp server/.env.example server/.env

# 3. Launch all services via Docker Compose
docker compose up -d --build
```

Access the interfaces:
- **Web App / PWA**: [http://localhost:80](http://localhost:80) (or `http://localhost:5173` in local dev)
- **Backend API Gateway**: [http://localhost:3000](http://localhost:3000)
- **Health / Readiness Probes**: [http://localhost:3000/health/ready](http://localhost:3000/health/ready)
- **EMQX Dashboard**: [http://localhost:18083](http://localhost:18083) (User: `admin`, Pass: `public`)

---

## 2. Core Architecture & Request Flow

```
[Citizen PWA / Android]  [AIS-140 Bus GPS Devices (5,000 units)]
          │                                  │ (TCP / MQTT / HTTP)
          ▼                                  ▼
[Cloudflare / CDN / WAF]               [EMQ X Broker Cluster]
          │                                  │
          ▼                                  ▼
[API Gateway / Auth (JWT+RBAC)]       [Kafka Event Stream: gps.raw]
          │                                  │
          ├──────────────────────────────────┤
          │                                  ▼
          │                   [AIS-140 Ingestion Worker]
          │                     ├─ Sanity / Bounds Filter
          │                     ├─ OSRM / Valhalla Map-Matching
          │                     ├─ Segment ETA Engine
          │                     └─ Batch Hypertable Flush
          ▼                                  │
[Redis Cluster / Sockets] ◄──────────────────┘
  ├─ Route & Stop Subscriptions
  └─ Live Diff Broadcast (<2s)
```

---

## 3. Security & Governance (Phase 0 Implemented)

- **Role-Based Access Control (RBAC)**:
  - Roles: `passenger`, `depot_staff`, `depot_admin`, `state_admin`.
  - Roles are enforced strictly server-side via the `staff` table. Clients **cannot** self-assign admin roles.
- **Audited Admin Actions**:
  - Every schedule mutation, PDF upload, staff assignment, and status change is logged to `admin_audit_logs` with actor ID, IP address, and payload for CERT-In compliance.
- **Zero Committed Secrets**:
  - All secrets and keys are read strictly from runtime environment variables.
  - Hardcoded fallbacks deleted; server fails fast if JWT secrets are missing in production.
- **Anti-Pumping Protection**:
  - DLT-compliant SMS gateway with strict rate limits (max 5 requests per 15 min per phone) to prevent telecom SMS fraud.
- **DPDP Act Compliance**:
  - Complete data minimization, right to be forgotten (`DELETE /api/users/me`), and cold retention policies.

---

## 4. Key Endpoints

| Method | Endpoint | Access | Purpose |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/send-otp` | Public (Rate-limited) | Send DLT verification OTP |
| `POST` | `/api/auth/verify-otp` | Public | Verify OTP & issue access/refresh tokens |
| `GET` | `/api/buses/live` | Public | Live bus positions (Route & Stop filtered) |
| `POST` | `/api/sos` | Public | Emergency SOS integrated with Dial 112 |
| `POST` | `/api/tickets` | Passenger | Authenticated ticket purchase with HMAC QR |
| `GET` | `/api/tickets/:user_id` | Owner / Staff | View personal tickets (Strictly isolation guarded) |
| `PATCH` | `/api/complaints/:id/status`| Staff / Admin | Update grievance status |
| `POST` | `/api/admin/upload-pdf` | Admin | Parse & import official Roadways PDF timetable |
| `GET` | `/health/ready` | K8s Probe | Readiness probe for DB & Redis dependencies |

---

## 5. Testing & Verification

### Running Automated Test Suites (Vitest)
```bash
cd server
npm test
```
Runs 19 automated test suites covering:
1. **AIS-140 Parser & Sanity**: NMEA decoding, Haryana bounding box validation, speed limits, stale timestamp filtering, and velocity jump detection.
2. **ETA Engine**: Time-of-day segment speeds, multi-stop arrival estimates, delay calculations, and state classification (`ON_ROUTE`, `STOPPED`, `OFF_ROUTE`).
3. **Auth & Security**: Rejection of client privilege escalation, role guards, and HMAC ticket signing.
4. **GPS Schema**: Strict Zod payload validation.

### Running Commuter & Fleet Load Tests (k6)
Simulate 5,000 AIS-140 GPS devices + commuter morning peak traffic (180,000 concurrent sockets):
```bash
k6 run tests/load/k6-gps-simulation.js
```

### Building Code-Split Frontend
```bash
cd client
npm run build
```
- Initial JS bundle: **~104 KB gzipped** (sub-250 KB target achieved).
- Code-split route chunks: Map, Admin Dashboard, Ticketing, and Schedule pages lazy-loaded on demand.

---

## 6. 12-Month Industrial Roadmap Gates

- **Phase 0 (Month 1)**: Stabilize & secure — secrets removed, RBAC locked, root CI green. *(Achieved)*
- **Phase 1 (Months 2–3)**: Platform foundations — Kubernetes Helm charts, observability, code-splitting. *(Achieved)*
- **Phase 2 (Months 4–6)**: Real GPS ingestion at scale — AIS-140 pipeline, OSRM map-matching, stream ETA engine. *(Achieved)*
- **Phase 3 (Months 7–9)**: Product hardening & pilot — 50k pilot users, Dial 112 integration, CERT-In audit pass.
- **Phase 4 (Months 10–12)**: Statewide rollout — 1M DAU capacity sustained, 99.9% uptime.
