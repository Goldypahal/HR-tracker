# KNOWN_ISSUES.md

**Last Updated:** 2026-11-28  
All items below were directly observed in source files or command outputs during the initial audit.

---

## Critical & High Functional / Security Bugs

1. **Secrets in Git History & Client Env (`SEC-01`):** Commit `8edc83d` (and parents) contain real MapMyIndia and JWT keys; `client/.env` still holds `VITE_MAPMYINDIA_*` keys, which Vite compiles into public client bundles (`MapView.tsx`, `LiveTrackingScreen.tsx`).
2. **Unauthenticated GPS Ingestion (`SEC-02`):** `POST /api/buses/ingest/ais140` (`server/src/routes/bus.routes.ts` L52) accepts unauthenticated telemetry from any caller.
3. **Broken Worker & Simulator Scripts (`TD-01`):** `server/package.json` `"worker"` (`src/ingestion-worker.ts`) and `"simulate"` (`src/sim-service.ts`) point to nonexistent file paths. Both `docker-compose.yml` and `k8s/app_services.yaml` fail on worker launch.
4. **Disconnected Worker-to-Client Realtime Pipeline (`TD-02`):**
   - `ingestion.worker.ts` calls `queueBusLocationUpdate()` into a separate process's local `Map` that never broadcasts over Socket.io.
   - `ingestion.worker.ts` never populates Redis hash `'bus_locations'`, causing `GET /api/buses/live` to always miss Redis cache.
   - `GET /api/buses/live` ignores its `stopId` query parameter.
   - `MapStateContext.tsx` emits `'subscribe_viewport'` (ignored by backend) and listens only to `'bus_location'` (missing batched `'bus_update'` events).
5. **PostgreSQL Column Casing Failure (`TD-03`):** `db-schema.ts` defines `buses` columns without double quotes (`busNo`, `gpsId`, `departureTime`), which PostgreSQL stores as lowercase (`busno`, `gpsid`, `departuretime`). `ingestion.worker.ts` L101 queries `"gpsId"` and `"busNo"` with double quotes, which fails at runtime.
6. **Frontend TypeScript Compilation Failure (`TD-04`):** `cd client && npx tsc -b --noEmit` fails with 5 errors (`AdminProtectedRoute.tsx`, `ErrorBoundary.tsx`, `layouts/Sidebar.tsx`). `ErrorBoundary.tsx` L47 renders `this.children` (undefined) instead of `this.props.children`.
7. **Frontend ESLint Failure (`TD-07`):** `cd client && npm run lint` fails with 85 errors and 6 warnings, including conditional React hooks in `BusMarker.tsx` (L44–145) and `react-hooks/immutability` in `EmergencyModal.tsx` (L18).
8. **Broken Frontend Auth Headers & Endpoint Mismatches (`TD-05`, `TD-06`):**
   - `AdminDashboard.tsx`, `BookingPage.tsx`, `ComplaintsPage.tsx`, `FAQScreen.tsx`, `AppLayout.tsx` send `fetch()` requests without `Authorization: Bearer` headers.
   - `BookingPage.tsx` calls `/api/fare` (should be `/api/routes/fare`).
   - `FAQScreen.tsx` calls `/api/faqs` (should be `/api/faq`) and checks `user.role === 'admin'` (backend issues `'depot_admin'`/`'state_admin'`).
   - `AdminDashboard.tsx` calls nonexistent `/api/admin/schedule/:id` and `/api/admin/upload-buses-pdf`.
   - `client/src/api/services.ts` uses `API_BASE_URL` without `/api` prefix and hits mismatched resource paths (`/schedules`, `/routes?from=...`, `PUT /complaints/:id`, `PUT /faq/:id`).
   - `client/src/store/index.ts` fails to hydrate `user` from `/api/users/me` when `accessToken` exists in `localStorage` on page refresh.
9. **Client-Tamperable Ticket Fare & Hardcoded Secret (`SEC-03`, `SEC-05`):** `POST /api/tickets` trusts `req.body.fare_amount` and uses fallback `'hr_tracker_ticket_secret'`.
10. **Refresh Token Stale Role & Missing Revocation (`SEC-04`):** `POST /api/auth/refresh` does not check `staff.is_active` or rotate refresh tokens.
11. **Broken k6 Load Script (`TD-12`):** `tests/load/k6-gps-simulation.js` L88 sends `POST /api/buses/sim-health` (a GET-only route).
12. **Broken Kubernetes Manifests:** `k8s/streaming_infra.yaml` sets `KAFKA_CFG_NODE_ID` to string `metadata.name`; `k8s/core_infra.yaml` deploys 3 unclustered Redis pods and hardcoded DB passwords; `k8s/app_services.yaml` references undefined ConfigMap/Secret names; `k8s/security_dr.yaml` references undefined `backup-pvc`.
13. **Dependency Vulnerabilities (`SEC-07`):** 27 vulns on server (3 critical, 17 high) and 29 vulns on client (2 critical, 19 high, incl. `@capacitor/android`).
14. **Hardcoded UI Mock Data & Ephemeral Uploads (`TD-13`):** `ComplaintsPage.tsx` saves local `blob:` URLs; `AppLayout.tsx` sends hardcoded Gurgaon coordinates on SOS; `FarePage.tsx`, `SettingsScreen.tsx`, `HomeScreen.tsx`, and `RouteDetailsScreen.tsx` display mock/hardcoded data.
15. **PDF Parser `this` Context Issue (`TD-09`):** `server/src/services/pdf.service.ts` L19 invokes `new PDFParser(this, 1)` inside a standalone exported function where `this` is `undefined`.
