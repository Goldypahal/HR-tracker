# ARCHITECTURE_AUDIT.md

**Audit Date:** 2026-11-28  
**Reference Target:** `HR Bus Tracker — 12-Month Plan to Industrial Scale (1M Daily Users).md` (Section 4)

---

## 1. Intended vs. Implemented Architecture

The roadmap targets a decoupled, horizontally scalable architecture handling 1M DAU (3× headroom: 5,500 API req/s, 180k concurrent WebSockets, 3,000 GPS msgs/s). Direct code inspection shows the repository currently implements a **partially refactored Express monolith + broken worker split** with critical architectural disconnects.

| Component | Target Architecture | Current Repository Evidence | Status |
| :--- | :--- | :--- | :--- |
| **API Service** | Stateless Node/TS pods (4–20), Zod validation, OpenAPI spec, JSON logs, PgBouncer | `server/src/index.ts` mounts 11 Express v5 routers. Uses `console.log`/`morgan` (Winston installed but unused). No Zod middleware on routes (only `gps-schema.ts` exists). No OpenAPI spec. No PgBouncer. | `IN PROGRESS` |
| **Auth Service** | DLT SMS gateway + fallback, secrets manager JWTs, refresh rotation, RBAC (`passenger`, `depot_staff`, `depot_admin`, `state_admin`) | `server/src/routes/auth.routes.ts` implements OTP + `staff` table RBAC, but `POST /refresh` has no token rotation/revocation and reuses stale roles from decoded token. Fallback JWT secrets remain for non-prod and in `docker-compose.yml` & `ticket.routes.ts`. | `IN PROGRESS` |
| **Ingestion Service** | AIS-140 TCP/MQTT/HTTP adapters → validation → OSRM/Valhalla map-matching → Kafka `gps.raw` | `server/src/services/ais140.service.ts` parses NMEA/JSON and validates bounds/speed/jumps; `server/src/routes/bus.routes.ts` exposes unauthenticated `POST /api/buses/ingest/ais140` which bypasses Kafka and calls `processRawGpsMessage` directly! No MQTT-to-Kafka bridge exists (`mosquitto` / `emqx` has no subscriber feeding Kafka). No OSRM/Valhalla integration; `map-matching.service.ts` uses straight-line segment projection over a 19-city waypoint table. | `IN PROGRESS` (Partial) |
| **Stream Processor** | Consumes Kafka (`gps.raw`), computes state & ETA, writes latest state to Redis and history to TimescaleDB | `server/src/workers/ingestion.worker.ts` consumes `gps.raw`/`gps_updates` and batch-flushes `bus_location_history` + `bus_live_state`, **but never writes to Redis (`bus_locations`)** and calls `queueBusLocationUpdate()` into a process-local `Map` (`socket.service.ts`) that has **no Socket.io server or Redis Pub/Sub publisher** in the worker process! Furthermore, `server/package.json` `worker` script points to nonexistent `src/ingestion-worker.ts`. | `BROKEN` |
| **Realtime Gateway** | Socket.io + Redis adapter, route/stop subscriptions, 2–5 s batch diffs, 15 s HTTP fallback | `server/src/services/socket.service.ts` implements route/stop/bus rooms and 2 s batching (`bus_update`), and `server/src/index.ts` attaches `@socket.io/redis-adapter`. **However:** (1) `local-sim.service.ts` emits global `io.emit('bus_location')` bypassing rooms, (2) frontend `MapStateContext.tsx` emits `subscribe_viewport` (unhandled by server) and listens only for `bus_location` (ignoring `bus_update`), (3) `GET /api/buses/live` reads Redis hash `bus_locations` which nothing populates, and ignores `stopId` param. | `BROKEN` (Contract mismatch) |
| **Maps & Tiles** | Self-hosted OSM vector tiles on CDN; Mappls only for optional geocoding | `client/src/components/MapView.tsx` (L44–48) and `client/src/features/tracking/LiveTrackingScreen.tsx` (L147–151) still load `apis.mappls.com/.../${VITE_MAPMYINDIA_KEY}` at `zIndex={10}` above OSM (`zIndex={1}`). | `NOT STARTED` (OSM-primary not switched) |
| **Notifications** | FCM push for arrival alerts & service disruptions | `server/src/routes/notification.routes.ts` provides basic DB CRUD only. No FCM integration, no `google-services.json`, no client notification screen in `App.tsx`. | `NOT STARTED` |
| **Admin Portal** | Separate app on own domain behind SSO/VPN, all actions audit-logged | `AdminDashboard.tsx` lives inside the main passenger SPA bundle (`/admin`). All its `fetch()` calls omit `Authorization` headers and call nonexistent endpoints (`/api/admin/schedule/:id`, `/api/admin/upload-buses-pdf`). | `IN PROGRESS` (Broken auth/API wiring) |
| **Frontend & Mobile** | Single React + Capacitor Android app, code-split <250 KB, offline schedules, EN+HI i18n, WCAG 2.1 AA | `vite build` produces `104.10 kB` gzip entry chunk (`index-*.js`). EN/HI/PA translations exist in Redux `store/index.ts`, but `HomeScreen.tsx` and several pages ignore `t()`. Legacy duplicate UI files remain in `client/src/`. 2,147-line `client/src/constants/data.js` is still bundled and used by `CityAutocomplete.tsx` & `BusStopPage.jsx` despite `/api/routes/master-data` existing. | `IN PROGRESS` |

---

## 2. Critical Architectural Contradictions & Failure Modes

### 2.1 Database Schema Split-Brain (`[CONFLICT — REQUIRES RESOLUTION]`)
Three mutually incompatible schema definitions exist in the repository:
1. `server/src/services/db-schema.ts` (executed automatically by `syncSchema()` on server boot):
   - `users` (`id UUID`, `role VARCHAR(30)`), `staff`, `admin_audit_logs`, `buses` (`id TEXT`, camelCase `"busNo"`, `"gpsId"` vs lowercase in PG unless quoted — **note `dbService.addBus` inserts unquoted `busNo`, `gpsId`, `departureTime` which PostgreSQL folds to lowercase `busno`, `gpsid`, `departuretime`, while `ingestion.worker.ts` line 101 queries quoted `"gpsId"` and `"busNo"`, which WILL FAIL on lowercase columns!**), `bus_schedule`, `bus_live_state`, `bus_location_history`, `tickets`, `sos_alerts`, `complaints`, `faqs`, `notifications`, `recent_routes`.
2. `server/src/utils/init.sql` (referenced in `arch.md` / `docker` setups):
   - Uses `users.is_admin`, `buses.bus_number` (UUID PK), `bus_schedules` (plural, UUID PK), `bus_location_history` (`bus_id UUID` vs `TEXT` in `db-schema.ts`), `complaints` (`id UUID`, `title` vs `SERIAL`, `subject` in `db-schema.ts`), `faqs` (`id UUID` vs `SERIAL` in `db-schema.ts`).
3. `server/migrations/001_pdf_schedule_data.sql`:
   - Reads from `bus_schedules` (`from_stop`, `to_stop`, `depot`, `route_name` — columns created by `ingest_pdfs.py`, **not** `init.sql`!) and inserts into `bus_schedule`.

### 2.2 Disconnected Ingestion-to-WebSocket Pipeline
- In `docker-compose.yml`, `ingestion_worker` runs in a separate container from `backend`.
- `ingestion.worker.ts` calls `queueBusLocationUpdate()` in `socket.service.ts`.
- Because `ingestion_worker` never starts `setupSocketHandlers(io)`, `updateBuffer` accumulates objects in the worker's RAM forever (memory leak) and **zero real-time updates ever reach connected Socket.io clients**.
- Additionally, `ingestion.worker.ts` creates an unbounded `busRouteCache` `Map` and loops sequential `INSERT ... ON CONFLICT` queries per GPS row inside `flushBuffer()` instead of a bulk `UNNEST` upsert.

### 2.3 Frontend-to-Backend API Contract Breakdown
Direct inspection across `client/src/` and `server/src/` confirms multiple broken API paths and missing auth headers:
- `client/src/api/services.ts` uses `api` (`baseURL = http://...:3000`, missing `/api`), calling `/auth/*`, `/buses`, `/routes`, `/schedules`, `/faq`, `/users/*` — all returning `404` if invoked.
- `client/src/pages/BookingPage.tsx` calls `GET /api/fare` (server route is `/api/routes/fare`) and `POST /api/tickets` without a Bearer token (`401`).
- `client/src/features/help/FAQScreen.tsx` calls `/api/faqs` (server mounts `/api/faq`), sends no Bearer token, and checks `user.role === 'admin'` (server issues `'depot_admin'` / `'state_admin'`).
- `client/src/pages/AdminDashboard.tsx` sends zero Bearer tokens and calls missing endpoints `/api/admin/schedule/:id` and `/api/admin/upload-buses-pdf`.
- `client/src/pages/ComplaintsPage.tsx` sends zero Bearer tokens and persists ephemeral `blob:` object URLs in `complaints.media`.
- `client/src/store/index.ts` initializes `isAuthenticated: !!localStorage.getItem('accessToken')` while `user: null`, leaving `user` null after every browser refresh.

### 2.4 Kubernetes Manifest Bugs
- `k8s/streaming_infra.yaml`: `KAFKA_CFG_NODE_ID` binds `metadata.name` (`"kafka-0"`), whereas Kafka KRaft requires an integer ID (`0`, `1`, `2`), preventing broker startup.
- `k8s/core_infra.yaml`: Deploys 3 standalone `redis:alpine` pods behind a single Service rather than Sentinel/Cluster, causing split-brain state across Socket.io adapters, OTPs, and rate limiters.
- `k8s/app_services.yaml`: `worker` runs `npm run worker`, invoking nonexistent `src/ingestion-worker.ts`; references `hr-backend-secrets` and `hr-backend-config` which are absent from `k8s/`.
- `k8s/security_dr.yaml`: References nonexistent `backup-pvc`; lacks TLS configuration on Ingress.
