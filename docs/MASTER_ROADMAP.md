# MASTER_ROADMAP.md

**Project:** Haryana Roadways (HR) Bus Tracker — Industrial Scale (1M Daily Users)  
**Source Roadmap:** `HR Bus Tracker — 12-Month Plan to Industrial Scale (1M Daily Users).md` (Nov 19, 2026)  
**Audit Baseline:** 2026-11-28 (`HEAD`: `fa8649a`)  
**Rule:** Phases do not overlap to "catch up." Exit gate advancement requires verified completion evidence across all mandatory criteria.

---

## 1. Strategic Phase Overview & Verified Baseline Status

| Phase | Months | Theme | Exit Gate | Baseline Audit Status |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 0** | Month 1 | Stabilize & Secure | **G0 — Safe** | `IN PROGRESS` (Partial RBAC/CI exists; git history secrets, open GPS ingest, frontend TS/lint/API bugs, broken worker scripts, and `npm audit` vulns block G0) |
| **Phase 1** | Months 2–3 | Platform Foundations | **G1 — Factory** | `IN PROGRESS` (Code-split build exists; Terraform, Helm/ArgoCD, DB migrations, Zod/OpenAPI, Winston, OTel/Prometheus/Sentry, PgBouncer, Playwright, 70% tests, WCAG missing) |
| **Phase 2** | Months 4–6 | Real GPS Ingestion at Scale | **G2 — Live data** | `IN PROGRESS` (AIS-140 parser & ETA v1 unit code exist; official Haryana GPS feed agreement, MQTT/TCP→Kafka bridge, OSRM/Valhalla, worker→Redis→Socket bridge, 5k/60k load tests missing/broken) |
| **Phase 3** | Months 7–9 | Product Hardening & Pilot | **G3 — Pilot proven** | `NOT STARTED` (Partial UI shells exist; OSM vector tiles, FCM push, offline schedules, real Dial 112/complaints media, CERT-In audit, DPDP consent, 50k pilot pending) |
| **Phase 4** | Months 10–12 | Statewide Rollout | **G4 — Statewide** | `NOT STARTED` (Draft K8s manifests & `RUNBOOKS.md` only; depot waves, canary rollout, 3× load test, DR failover drill, 24×7 ops, 1M DAU pending) |

---

## 2. Monthly Milestones (M1 – M12)

### Month 1 (Phase 0): Stabilize, Remediate Security & Establish Clean Baseline
1. **Objectives:** Eliminate leaked credentials from git history and client envs; enforce strict fail-fast secrets and RBAC across every backend and frontend flow; fix broken TS/lint/worker/API contracts; achieve green root CI and working 1-command local Docker setup.
2. **Technical Requirements:**
   - External rotation of exposed MapMyIndia (`MAPMYINDIA_*` / `VITE_MAPMYINDIA_*`) and JWT secrets; remove `VITE_MAPMYINDIA_*` from `client/.env` and client bundle.
   - Authorized git history scrub (`git filter-repo`) + force-push + GitHub Secret Scanning & Push Protection.
   - Delete all hardcoded JWT fallback strings (`auth.middleware.ts`, `ticket.routes.ts`, `docker-compose.yml`).
   - Authenticate `POST /api/buses/ingest/ais140`; enforce server-computed ticket fares; validate `employeeId` on staff/admin login; implement refresh token rotation & `staff.is_active` re-check.
   - Fix `server/package.json` (`worker` → `src/workers/ingestion.worker.ts`, `simulate` → `src/services/sim.service.ts`), reconcile DB schema conflict (`db-schema.ts` vs `init.sql`), fix client TS errors (`tsc -b`), ESLint errors (85 errors incl. `BusMarker.tsx`, `ErrorBoundary.tsx`, `EmergencyModal.tsx`), and frontend-backend API contract mismatches (`services.ts`, `AdminDashboard.tsx`, `BookingPage.tsx`, `ComplaintsPage.tsx`, `FAQScreen.tsx`, `SettingsScreen.tsx`).
   - Remediate critical/high `npm audit` vulnerabilities (`@capacitor/android`, `proxy-addr`, `joi`, `multer`, `axios`, `react-router-dom`, etc.).
3. **Expected Deliverables:** Clean git history, hardened auth/API routes, unified `client/` + `server/` without dead legacy files, working `docker-compose.yml`, strict root CI (`.github/workflows/main.yml`), updated `README.md`.
4. **Dependencies:** User approval for key rotation, git history rewrite/force-push, and legacy file cleanup; outreach started with Haryana Roadways for AIS-140 feed; Docker Desktop running for local compose verification.
5. **Implementation Tasks:** M1-T01 through M1-T14 (see `TASK_BACKLOG.md`).
6. **Testing Strategy:** Backend Vitest unit + new Supertest API/RBAC integration suite; `tsc --noEmit` (server) and `tsc -b --noEmit` (client); `eslint .`; `npm audit`; `docker compose up` smoke test.
7. **Acceptance Criteria (Gate G0):** Zero secrets in repo/history; 0 unauthenticated write/ingest endpoints; 0 TS errors; 0 ESLint errors; 0 unresolved critical/high production CVEs (or documented mitigations); root CI green; fresh clone boots via `docker compose up`.
8. **Risks:** History rewrite disrupts collaborators; breaking legacy client flows while removing duplicate contexts; npm major version upgrades causing breaking API changes.
9. **Required Documentation:** Updated `README.md`, `SECURITY_AUDIT.md` (remediation verified), `DECISION_LOG.md` (schema consolidation & auth decisions), `TEST_RESULTS.md`.
10. **Completion Evidence:** Git log/secret-scanner report, CI run logs, Vitest + Supertest logs, `tsc`/`eslint`/`npm audit` exit-0 outputs, `docker compose` health check output.

---

### Month 2 (Phase 1A): Cloud IaC, Versioned Migrations & Core Backend Hardening
1. **Objectives:** Build reproducible cloud infrastructure via Terraform (`dev`, `staging`, `prod` dark) and replace manual SQL setup with versioned database migrations and connection pooling.
2. **Technical Requirements:**
   - Terraform modules for Indian cloud region (3-AZ VPC, managed K8s, managed PostgreSQL/TimescaleDB, Redis, Kafka, object storage, CDN, WAF, cloud secrets manager).
   - Replace `k8s/*.yaml` hardcoded secrets and broken Kafka KRaft `KAFKA_CFG_NODE_ID` with Helm charts / Kustomize overlays + Argo CD GitOps.
   - Adopt versioned DB migration tool (e.g., `node-pg-migrate`), consolidate `db-schema.ts`/`init.sql`, add PgBouncer pooling, retire legacy `server/src/utils/*.ts` setup scripts.
   - Strict TypeScript (`"strict": true`) on backend; Zod request validation schemas on all routes + auto-generated OpenAPI 3.1 spec.
3. **Expected Deliverables:** `infra/terraform/`, `infra/k8s/` (Helm/Kustomize + Argo CD apps), `server/migrations/`, Zod schemas + `openapi.json`, PgBouncer config.
4. **Dependencies:** Cloud provider account & budget approval (M1); Month 1 Gate G0 passed.
5. **Implementation Tasks:** Terraform VPC/cluster/data modules, Helm/Kustomize charts, migration baseline + rollback scripts, Zod validation middleware + OpenAPI generator.
6. **Testing Strategy:** `terraform validate`/`plan`, `helm lint`/`kubeconform`, forward + rollback migration tests against containerized Postgres/TimescaleDB, OpenAPI schema validation.
7. **Acceptance Criteria:** Reproducible `dev`/`staging` Terraform apply; GitOps sync working; all routes validated by Zod and documented in OpenAPI; zero runtime secrets in manifests.
8. **Risks:** Cloud account provisioning delays; TimescaleDB managed availability in chosen Indian region.
9. **Required Documentation:** Infrastructure architecture diagram, ADR for DB migration tool & cloud region (DPDP compliance), migration runbook.
10. **Completion Evidence:** `terraform plan/apply` outputs, migration up/down logs, generated OpenAPI spec, CI validation logs.

---

### Month 3 (Phase 1B): Observability, 70% Core Test Coverage, Master Data API & Frontend Perf/i18n/A11y
1. **Objectives:** Complete the automated delivery factory (PR → staging <15 min) with full observability, 70% core backend test coverage, E2E Playwright coverage, DB-backed master data, and WCAG 2.1 AA / EN+HI UI.
2. **Technical Requirements:**
   - Structured JSON logging (`winston`) with `x-request-id` correlation across API and workers.
   - Prometheus metrics (`/metrics` via `prom-client`), Grafana dashboards, OpenTelemetry tracing (API → Kafka → worker), Sentry error tracking (API, web, Android), PagerDuty/Opsgenie alert rules.
   - Migrate `client/src/constants/data.js` (2,147 lines) into DB + CDN-cached `/api/routes/master-data` and retire `data.js`.
   - Frontend: complete EN + HI translations across all screens, verify <250 KB gzip initial JS, GIGW / WCAG 2.1 AA accessibility pass (keyboard nav, contrast, ARIA labels).
   - Unit + integration tests (>=70% coverage on auth, routes, fares, schedules), OpenAPI contract tests, Playwright E2E suite (login, route search, track bus, complaint, SOS).
3. **Expected Deliverables:** OTel/Prometheus/Grafana/Sentry configs, DB-backed stops/cities seed, WCAG audit report, Playwright E2E suite, Vitest coverage >=70%.
4. **Dependencies:** Staging cluster live (Month 2); Sentry/alerting accounts approved.
5. **Implementation Tasks:** Structured logger + correlation ID, Prometheus/OTel instrumentation, master-data migration & client refactor, i18n completion, Playwright + Vitest coverage expansion, Lighthouse/axe audit fixes.
6. **Testing Strategy:** `vitest --coverage` (>=70% core), OpenAPI contract tests, Playwright E2E against staging/compose, Lighthouse mobile 3G & axe-core accessibility scans.
7. **Acceptance Criteria (Gate G1):** Merged PR deploys to staging in <15 min; Grafana dashboards & test alerts firing; >=70% core coverage; all 5 E2E journeys pass; Lighthouse perf >=80 on mid-range Android profile.
8. **Risks:** Flaky E2E tests in CI; incomplete Hindi translations for timetable/status terms.
9. **Required Documentation:** Staging deployment guide, alerting runbooks, G1 Gate Audit Report.
10. **Completion Evidence:** Argo CD deploy timings, coverage report, Playwright HTML report, Lighthouse/axe report screenshots/JSON.

---

### Month 4 (Phase 2A): AIS-140 Feed Integration, Protocol Adapters & Master Fleet Data
1. **Objectives:** Integrate official Haryana Roadways AIS-140 feed (or activate driver/conductor GPS fallback app if delayed), establish official fleet/IMEI/stop master data, and implement reliable Kafka ingestion.
2. **Technical Requirements:**
   - Protocol adapters (TCP / MQTT / HTTP pull/push) per tracker vendor feeding Kafka `gps.raw` partitioned by `busId`.
   - Fix `ingestion.worker.ts` DB column casing, bulk `UNNEST` TimescaleDB writes, Redis state caching (`bus_locations` / `bus:{id}`), and Redis Pub/Sub dispatch to Socket.io gateways.
   - Validation & deduplication by `(imei, timestamp)`, duty-roster route assignment, and fallback driver-phone GPS endpoint/UI if official feed is delayed.
   - Secure EMQX/Mosquitto with TLS + device authentication (remove `allow_anonymous true` and default `public` password).
3. **Expected Deliverables:** Multi-protocol ingestion adapters, EMQX→Kafka bridge, official fleet/IMEI/stop seed pipeline, fixed worker→Redis→Socket.io Pub/Sub pipeline, optional driver GPS fallback mode.
4. **Dependencies:** **Critical External Dependency:** Signed Haryana Roadways / State Transport AIS-140 data-sharing agreement & master fleet/IMEI/stop data (or formal fallback approval).
5. **Implementation Tasks:** Adapter interfaces, MQTT/TCP bridge, deduplication & duty roster mapper, bulk TimescaleDB + Redis pipeline, driver fallback module (conditional).
6. **Testing Strategy:** Vendor packet fixture tests, Kafka producer/consumer integration tests, deduplication/out-of-order replay tests.
7. **Acceptance Criteria:** Clean `gps.raw` → `gps.clean` → `bus.state` Kafka flow with zero data loss and verified Redis + TimescaleDB updates.
8. **Risks:** State transport MoU/feed access delayed (High/Critical); dirty IMEI-to-bus mappings.
9. **Required Documentation:** AIS-140 ICD (Interface Control Document), master data reconciliation SOP, fallback decision ADR.
10. **Completion Evidence:** Live/replayed packet pipeline trace logs, Kafka consumer lag metrics, DB & Redis verification outputs.

---

### Month 5 (Phase 2B): Self-Hosted OSRM/Valhalla Map-Matching & Stream ETA v1
1. **Objectives:** Eliminate off-road bus snapping defects using self-hosted road-network map-matching (OSRM or Valhalla) and deploy accurate segment-speed ETA v1 + TimescaleDB compression/retention policies.
2. **Technical Requirements:**
   - Deploy OSRM or Valhalla with Haryana/NCR/North India OSM extract in staging/K8s.
   - Replace linear waypoint stub in `map-matching.service.ts` with OSRM/Valhalla map-matching client + circuit breaker fallback.
   - Upgrade `eta.service.ts` (ETA v1): route-distance along matched geometry ÷ hourly segment speed profiles, publishing to Kafka `eta` topic and updating `bus_live_state` + Redis.
   - Configure TimescaleDB hypertable chunk compression (7 days) and retention (90 days hot + S3/object storage cold archive export job).
3. **Expected Deliverables:** OSRM/Valhalla deployment manifests & OSM build pipeline, upgraded `map-matching.service.ts`, ETA v1 stream processor, TimescaleDB compression/archive policy migrations.
4. **Dependencies:** Official route/stop coordinates (M4); OSM India extract.
5. **Implementation Tasks:** OSRM/Valhalla containerization & routing graph build, map-matching adapter + caching, hourly segment speed table & ETA engine, TimescaleDB policy migration + cold archive worker.
6. **Testing Strategy:** Recorded GPS trace map-matching accuracy tests, ETA backtesting against ground-truth trip logs, TimescaleDB compression & archival verification.
7. **Acceptance Criteria:** Map-matched buses snap onto road geometry within tolerance; ETA v1 runs inside stream budget; TimescaleDB compression ratio & cold export verified.
8. **Risks:** Missing/inaccurate rural stop coordinates; OSRM memory footprint on K8s nodes.
9. **Required Documentation:** Map-matching architecture & tuning notes, TimescaleDB retention/archival runbook.
10. **Completion Evidence:** Map-matching trace verification, ETA error distribution stats, TimescaleDB compression job output.

---

### Month 6 (Phase 2C): Realtime Route/Stop Fan-Out, 1 Depot Live & 5k/60k Load/Chaos Gate
1. **Objectives:** Align client & server WebSocket subscriptions to routes/stops with 15s HTTP polling fallback, run one full depot live for 2 weeks, and pass 5,000-device / 60,000-socket load and chaos tests.
2. **Technical Requirements:**
   - Align `MapStateContext.tsx` and `LiveTrackingScreen.tsx` to subscribe via `subscribe_route` / `subscribe_stop`, consume batched `bus_update` diffs, and fall back automatically to `GET /api/buses/live?routeId=...&stopId=...` every 15s on socket loss.
   - Fix `tests/load/k6-gps-simulation.js` (target `/api/buses/ingest/ais140` with device auth + add WebSocket 60k-connection scenario).
   - Build real automated chaos tests (kill Kafka broker, PG replica, Redis node, realtime pod) verifying zero-manual-intervention recovery.
   - Onboard 1 pilot depot's live AIS-140 devices and monitor for 14 days.
3. **Expected Deliverables:** Unified realtime client/server protocol, fixed k6 + WS load suite, automated chaos test scripts, 2-week 1-depot live telemetry report.
4. **Dependencies:** M4 AIS-140 feed + M5 OSRM/ETA pipeline.
5. **Implementation Tasks:** Client WS/polling sync, k6/Locust 5k+60k scripts, chaos suite execution, 1-depot onboarding & monitoring.
6. **Testing Strategy:** k6 5,000-device + 60k-socket + 2,000 req/s soak test (<70% cluster CPU/mem); live chaos fault injection; 14-day depot freshness telemetry check.
7. **Acceptance Criteria (Gate G2):** Official data agreement signed (or approved fallback); 1 depot live >=14 days with >=95% positions <10 s old; 5k/60k load test passes under 70% resource utilization; chaos recovery verified.
8. **Risks:** WebSocket connection churn on flaky mobile networks; Redis adapter bottleneck at 60k sockets.
9. **Required Documentation:** Load & chaos test report, Gate G2 Audit Report.
10. **Completion Evidence:** k6 summary JSON/Grafana screenshots, chaos test logs, 14-day freshness SQL/Prometheus export.

---

### Month 7 (Phase 3A): Self-Hosted OSM Vector Tiles, Passenger UX & Real Service Integrations
1. **Objectives:** Eliminate per-tile MapMyIndia dependency via self-hosted OSM vector tiles on CDN; build full passenger features ("Where's my bus", FCM push alerts, offline cached timetables, data-saver mode, persistent complaint media, real Dial 112/SOS).
2. **Technical Requirements:**
   - Self-host OpenStreetMap vector tiles (e.g., Martin/TileServer GL + PMTiles/MBTiles on CDN) and remove MapMyIndia tile layer (`MapView.tsx`, `LiveTrackingScreen.tsx`).
   - "Where's my bus" stop arrival board showing live ETA vs explicit `Scheduled Only` badge.
   - FCM push notifications (Android + web) for 5-min bus arrival alerts, cancellations, diversions.
   - Offline mode (IndexedDB/Service Worker cached timetables + recent routes) & data-saver toggle (disables map tiles).
   - Persistent object-storage upload endpoint for complaint photos/videos (replace `blob:` URLs) + reference numbers; real GPS coords on SOS + Dial 112 Haryana integration (or formally documented manual SMS/112 tel protocol if no API exists).
   - Ticket booking gated behind official Roadways API availability (defer payment gateway per roadmap).
3. **Expected Deliverables:** Vector tile CDN pipeline, updated passenger PWA/Android screens, FCM notification worker, object-storage complaint media flow, hardened SOS flow.
4. **Dependencies:** Gate G2 passed; Dial 112 Haryana integration specs; Firebase project for FCM.
5. **Implementation Tasks:** Tile pipeline & client MapLibre/Leaflet vector migration, stop-arrival API & UI, FCM worker & Android `google-services.json`, offline SW/cache + data-saver, S3 presigned media upload, SOS GPS + 112 integration.
6. **Testing Strategy:** Offline/3G throttling Playwright tests, FCM delivery tests, media upload security/MIME tests, SOS E2E test.
7. **Acceptance Criteria:** Zero MapMyIndia tile requests; offline & data-saver verified under 3G emulation; complaints persist real media; SOS attaches live GPS.
8. **Risks:** Vector tile rendering performance on ₹8,000 Android devices; Dial 112 API unavailability.
9. **Required Documentation:** Tile hosting architecture, offline/data-saver spec, Dial 112 integration record.
10. **Completion Evidence:** Network trace showing CDN tiles only, offline E2E results, FCM/media/SOS test logs.

---

### Month 8 (Phase 3B): Operator Depot Portal, CERT-In Pre-Audit Hardening & DPDP Compliance
1. **Objectives:** Separate and complete the Operator/Depot Admin portal, implement DPDP Act privacy workflows, harden WAF/DDoS/OTP anti-pumping, and engage CERT-In empanelled auditor.
2. **Technical Requirements:**
   - Extract Admin Portal into separate domain/app deployment behind SSO/VPN; implement Depot Dashboard (live fleet map, offline/off-route alerts, delay heat-map), Complaint Queue (assignment, SLA timers, escalation), and Reports (punctuality, tracker health, route demand).
   - Full DPDP compliance: Hindi/English privacy notice, explicit location consent, data minimization, retention automation, complete data deletion/anonymization across `complaints`, `tickets`, `sos_alerts`, `users`, `recent_routes`, named Grievance Officer page.
   - Harden Android release build (`applicationId`, `usesCleartextTraffic="false"`, `allowBackup="false"`, `minifyEnabled true`, ProGuard, Play signing).
   - WAF DDoS & bot rules, CAPTCHA escalation on OTP pumping, SMS spend alerts.
   - Execute third-party CERT-In empanelled security audit.
3. **Expected Deliverables:** Standalone Admin Portal, Depot Analytics & SLA backend APIs, DPDP privacy/deletion flows, WAF rules, CERT-In audit report + remediation plan.
4. **Dependencies:** CERT-In auditor vendor engagement; VPN/SSO setup; Google Play official account.
5. **Implementation Tasks:** Admin portal split & analytics APIs, DPDP consent/anonymization migration, Android release hardening, WAF/CAPTCHA integration, CERT-In audit remediation.
6. **Testing Strategy:** OWASP ZAP / penetration re-test, DPDP deletion verification queries, Android release APK/AAB smoke tests.
7. **Acceptance Criteria:** Zero open Critical/High CERT-In findings; standalone admin portal behind auth/audit log; DPDP workflows verified; release AAB signed.
8. **Risks:** CERT-In scheduling & re-test turnaround time; scope creep on admin reports.
9. **Required Documentation:** CERT-In audit & closure certificate, DPDP Privacy Policy & Incident Response verification, Android release checklist.
10. **Completion Evidence:** Auditor sign-off report, ZAP scan clean output, signed AAB build artifact.

---

### Month 9 (Phase 3C): 2–3 District Live Pilot (50k Users) & ETA v2 Exploration
1. **Objectives:** Run a production pilot across 2–3 districts (e.g., Gurugram–Delhi + 1 rural district) scaling to 50k registered users, measure real crash-free rate, uptime, and ETA accuracy, and begin ETA v2 gradient-boosted model training on accumulated telemetry.
2. **Technical Requirements:**
   - Production environment go-live (`prod` Terraform workspace activated), Play Store production listing under official account, in-app feedback widget, weekly pilot releases.
   - Collect real telemetry, crash analytics (Sentry), and ETA ground-truth accuracy metrics; if >=2–3 months history exists, train & evaluate offline GBDT ETA v2 model following Section 7 ML rigor (dataset integrity, temporal train/test split, no leakage, reproducible hyperparameters).
3. **Expected Deliverables:** Live Play Store app & PWA, 4-week pilot telemetry report, ETA accuracy evaluation report, Pilot Gate G3 review.
4. **Dependencies:** CERT-In audit closure (M8); Roadways pilot depot approval.
5. **Implementation Tasks:** Prod launch for 2–3 districts, weekly hotfixes/UX refinements, ETA ground-truth pipeline, optional offline ETA v2 benchmark.
6. **Testing Strategy:** Real-user telemetry monitoring, weekly regression/E2E runs, offline ETA v1 vs v2 controlled experiment (if sufficient historical data).
7. **Acceptance Criteria (Gate G3):** Security audit passed; 50k pilot users; >=99.5% crash-free sessions; >=99.9% uptime over 4 consecutive weeks; ETA within ±3 min for >=75% of predictions; Play Store rating >=4.0.
8. **Risks:** Rural 2G/3G drops, tracker hardware offline spikes, Play Store review delays.
9. **Required Documentation:** Pilot evaluation report, ETA v1/v2 experimental log, Gate G3 Sign-Off.
10. **Completion Evidence:** 4-week uptime & Sentry crash-free metrics, Play Store console metrics, ETA evaluation dataset/notebook logs.

---

### Month 10 (Phase 4A): Statewide Depot Wave Onboarding & 3× Peak Capacity Verification
1. **Objectives:** Tune autoscaling from pilot telemetry, execute 3× peak load tests (180k concurrent sockets, 5,500 API req/s, 3,000 GPS msgs/s), and onboard Haryana depots in controlled waves of 4–5 depots/week.
2. **Technical Requirements:**
   - Scale read replicas for PostgreSQL schedule/search queries; evaluate/apply partitioning for `complaints` and `tickets`.
   - Tune Kubernetes HPA (API on CPU/RPS, Realtime gateway on active Socket.io connection count).
   - Gate every depot wave on >90% tracker health before public activation.
   - Implement canary deployments (5% → 25% → 100%) and 1-click rollback.
3. **Expected Deliverables:** 3× load test report, tuned HPA/KEDA manifests, canary Argo Rollouts config, depot onboarding tracker (Wave 1–4).
4. **Dependencies:** Gate G3 passed; Haryana Roadways depot coordination.
5. **Implementation Tasks:** Read-replica routing, HPA/KEDA tuning, 3× pre-wave k6/distributed socket load test, canary pipeline, depot wave activations.
6. **Testing Strategy:** Pre-wave 3× load tests (`180k sockets`, `5,500 req/s`), read-replica lag checks, canary rollback drill.
7. **Acceptance Criteria:** Each wave meets >90% tracker health; 3× load test passes with API p95 <300 ms and error rate <0.1%; canary rollback verified.
8. **Risks:** Tracker health below 90% in rural depots; database connection saturation during wave spikes.
9. **Required Documentation:** Wave readiness logs, 3× load test report, canary deployment SOP.
10. **Completion Evidence:** Load test outputs, Grafana peak dashboards, depot health SQL exports.

---

### Month 11 (Phase 4B): Full Statewide Launch, Public Status Page, Marketing Push & Live DR Failover Drill
1. **Objectives:** Bring all remaining depots live, execute real cross-region Disaster Recovery failover drill (RPO <=15 min, RTO <=1 hr), launch public status page & Tier-1 Hindi/English support desk, and support statewide QR/press rollout.
2. **Technical Requirements:**
   - Complete onboarding of all Haryana Roadways depots.
   - Public status page for passengers & depot staff; Tier-1 Hindi/English helpdesk integration with in-app escalation.
   - Live DR failover drill in production/staging mirror proving RPO <=15 min and RTO <=1 hr; backup restore verification.
   - Deploy ETA v2 in shadow/canary mode if Month 9 controlled experiment proved statistically superior accuracy over ETA v1.
3. **Expected Deliverables:** 100% depot coverage, public status page, DR failover drill report, Tier-1 support workflow, cost optimization review (reserved cloud instances).
4. **Dependencies:** M10 wave stability; Roadways marketing & QR distribution; Tier-1 support staffing.
5. **Implementation Tasks:** Final depot wave onboarding, status page deployment, DR drill execution & timing audit, reserved capacity planning.
6. **Testing Strategy:** Real DR failover & restore drill with timed RTO/RPO logs; ongoing SLO error-budget tracking; synthetic probes from Indian mobile networks.
7. **Acceptance Criteria:** All depots live; DR failover achieves RPO <=15 min & RTO <=1 hr; status page & helpdesk operational.
8. **Risks:** Traffic surge from QR/press campaign outpacing autoscaling warmup; DR DNS propagation exceeding RTO.
9. **Required Documentation:** DR Drill Verification Report, Monthly Cloud/SMS Cost Optimization Report.
10. **Completion Evidence:** Timestamped DR failover logs, backup restore checksums, depot coverage report.

---

### Month 12 (Phase 4C): Stabilization, SLO Freeze, 30-Day 1M DAU Verification & O&M Handover
1. **Objectives:** Enforce feature freeze (fixes and performance tuning only), prove sustained 1M DAU (or organic peak) at 99.9% monthly uptime for 30 consecutive days, validate all headline SLOs, and complete O&M handover.
2. **Technical Requirements:**
   - Zero new major features; resolve all Sev-1/Sev-2 bottlenecks, memory leaks, slow queries, and ₹8,000 Android 3G cold-start (<3 s) optimizations.
   - Validate 24×7 on-call rotation (4+ engineers) & top-15 failure mode runbooks.
   - Verify all 6 headline targets over 30 consecutive days.
3. **Expected Deliverables:** 30-day SLO compliance report, final cost & O&M handover dossier, Gate G4 Final Audit Report.
4. **Dependencies:** M11 full launch & DR drill passed.
5. **Implementation Tasks:** Performance profiling, 3G cold-start optimization, 30-day SLO monitoring, O&M documentation & handover.
6. **Testing Strategy:** Full regression suite, 30-day continuous synthetic & RUM SLO telemetry, cold-start benchmark on target ₹8,000 Android hardware over 3G.
7. **Acceptance Criteria (Gate G4):** 99.9% uptime over 30 consecutive days; API p95 <300 ms at peak; >=95% live positions <10 s old; ETA ±3 min for >=80% predictions; Android cold start <3 s on 3G; zero Sev-1 open >1 hour; Play Store >=4.2.
8. **Risks:** Unplanned outage resetting 30-day clock; SMS OTP cost spikes during viral adoption.
9. **Required Documentation:** Final Month 12 & Gate G4 Closure Report, O&M Operations Manual, Final Architecture Reference.
10. **Completion Evidence:** 30-day Prometheus/SLO export, device cold-start timing video/trace, ETA accuracy report, zero-Sev-1 incident log.
