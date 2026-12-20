# IMPLEMENTATION_GAP_ANALYSIS.md

**Audit Date:** 2026-11-28  
**Baseline:** `HR Bus Tracker — 12-Month Plan to Industrial Scale (1M Daily Users).md`

---

## 1. Phase-by-Phase Roadmap vs. Repository Evidence

### Phase 0 — Stabilize & Secure (Month 1) · *Roadmap Exit Gate: G0 — Safe*
| Roadmap Requirement | Actual Repo State | Status | Evidence / Discrepancy |
| :--- | :--- | :--- | :--- |
| Rotate MapMyIndia keys & JWT secrets; scrub history (`git filter-repo`) & force-push | `server/.env` untracked in HEAD, **still present in git history** (`8edc83d`, `8bbd716`, `a1f63c9`); `client/.env` still holds live keys locally | `BLOCKED / INCOMPLETE` | Requires external key rotation + explicit user approval for history rewrite & force-push. |
| Turn on GitHub secret scanning & push protection | Remote GitHub repo settings cannot be inspected locally | `[UNKNOWN — REQUIRES INVESTIGATION]` | Must be verified on GitHub repository settings. |
| Delete hard-coded JWT fallback secrets so server fails to start without real ones | Hardcoded fallbacks remain in `auth.middleware.ts` (dev), `ticket.routes.ts` (all envs!), and `docker-compose.yml` | `IN PROGRESS` | `ticket.routes.ts` L24 uses `'hr_tracker_ticket_secret'`. |
| Server-side RBAC from `staff` table; no client `isAdmin` self-grant | Implemented in `auth.routes.ts`, **but** `/refresh` does not re-check `staff.is_active` and `AdminLoginScreen.tsx` doesn't validate `employeeId` | `IN PROGRESS` | Needs refresh rotation + `staff` revalidation + `employeeId` check. |
| Remove `123456` dev OTP bypass except local-only flag | Gated behind `NODE_ENV !== 'production' && ALLOW_DEV_OTP === 'true'` | `IMPLEMENTED` | Needs API integration test coverage to verify runtime rejection in `production`. |
| Auth + role checks on every write route | Applied to `admin`, `buses`, `complaints`, `faq`, `notifications`, `schedule`, `tickets`, `sos/active`, `users`, **missing on `POST /api/buses/ingest/ais140`** | `IN PROGRESS` | `bus.routes.ts` L52 is wide open. |
| Mount or delete `user.routes` & `notification.routes` | Mounted in `server/src/index.ts` L141–142 | `IMPLEMENTED` | Frontend has no Notification screen and `SettingsScreen.tsx` doesn't call `user.routes`. |
| Tighten CORS + per-phone & per-IP OTP limits | Implemented in `index.ts` & `auth.routes.ts` | `IMPLEMENTED` | Needs `trust proxy` config and Redis-backed rate limit store verification. |
| Delete legacy frontend (`HR/`) & merge duplicate ingestion workers | `HR/` removed from HEAD; unified `ingestion.worker.ts` exists, **but** `client/src/` still has dead legacy components (`MapView.tsx`, `AuthContext.jsx`, etc.) and `server/package.json` `worker` script is broken | `IN PROGRESS` | Legacy files cause TS & ESLint failures. |
| Root CI: install, type-check, ESLint, tests, `npm audit`, build both apps | `.github/workflows/main.yml` exists, **but** omits `tsc -b` & `eslint` on client, swallows `npm audit` with `\|\| true`, and has failing client lint/TS locally | `IN PROGRESS` | Must fix client TS/lint errors and remove `\|\| true` on critical audit/checks. |
| Branch protection on `master` + 1-command `docker compose up` README | `README.md` + `docker-compose.yml` exist; branch protection unverified; `docker compose` fails on `ingestion_worker` (`npm run worker` path wrong) and Docker daemon was not tested | `IN PROGRESS` | Must fix `package.json` scripts and verify `docker compose up` end-to-end. |

---

### Phase 1 — Platform Foundations (Months 2–3) · *Roadmap Exit Gate: G1 — Factory*
| Roadmap Requirement | Actual Repo State | Status |
| :--- | :--- | :--- |
| Terraform (VPC, K8s, PG, Redis, Kafka, object storage, CDN, WAF) for `dev`/`staging`/`prod` | **0 Terraform files exist** | `NOT STARTED` |
| Cloud secrets manager runtime injection; Helm/Kustomize + ArgoCD GitOps | Raw broken `k8s/*.yaml` only; no Helm/Kustomize overlays, no ArgoCD, no secrets manager | `NOT STARTED` |
| Versioned DB migrations (retire ad-hoc `setup_db`, `init_schema`, `generate_sql`) | `syncSchema()` runs monolithic `IF NOT EXISTS` SQL on startup; 1 manual SQL file `001_pdf_schedule_data.sql`; incompatible `init.sql` & legacy scripts remain | `NOT STARTED` |
| Zod validation on every request + generated OpenAPI spec | `zod` only used in `gps-schema.ts`; routes use manual checks or `joi`; no OpenAPI spec | `NOT STARTED` |
| Structured JSON logs (Winston) with request ID across services | `winston` unused; `console.log` only; no `x-request-id` correlation middleware | `NOT STARTED` |
| Graceful shutdown, probes, PgBouncer | Shutdown & `/health/live`, `/health/ready` exist in `index.ts`; **no PgBouncer** | `IN PROGRESS` |
| Move `client/src/constants/data.js` (2,147 lines) into DB + cached API/CDN | Backend `/api/routes/master-data` added, **but `CityAutocomplete.tsx` and `BusStopPage.jsx` still import `data.js`** | `IN PROGRESS` |
| Observability: Prometheus + Grafana, OpenTelemetry, Sentry, PagerDuty/Opsgenie + runbooks | `docs/RUNBOOKS.md` & stub `/metrics` exist; **no OTel, no Sentry, no Prometheus metrics, no Grafana dashboards, no alerting** | `NOT STARTED` |
| Testing: 70% unit/integration coverage, OpenAPI contract tests, Playwright E2E | 19 unit tests in 4 files only; 0 integration/contract/Playwright tests | `IN PROGRESS` |
| Frontend: code-split <250 KB gzip, EN+HI i18n, WCAG 2.1 AA pass | Code-split achieved (`104.10 kB` gzip); partial i18n; **no WCAG/GIGW audit or fixes** | `IN PROGRESS` |

---

### Phase 2 — Real GPS Ingestion at Scale (Months 4–6) · *Roadmap Exit Gate: G2 — Live data*
| Roadmap Requirement | Actual Repo State | Status |
| :--- | :--- | :--- |
| Official Haryana Roadways AIS-140 agreement + master fleet/stop/timetable data | No official feed credentials or master dataset; relies on 23 parsed PDFs | `NOT STARTED / BLOCKED (External)` |
| Driver/conductor GPS fallback app | Not built | `NOT STARTED` |
| Multi-vendor AIS-140 TCP/MQTT/HTTP adapters + EMQX-to-Kafka bridge | `ais140.service.ts` parses NMEA/JSON; no TCP listener, no MQTT→Kafka consumer bridge, `POST /ingest/ais140` skips Kafka | `IN PROGRESS` |
| Validation, deduplication, ordering, duty-roster route assignment | Speed/bounds/jump checks exist; no deduplication by timestamp/seq, no duty roster mapping | `IN PROGRESS` |
| Self-hosted OSRM / Valhalla road-network map-matching | `map-matching.service.ts` only projects onto straight lines between 19 hardcoded city coords | `NOT STARTED` (Stub only) |
| Stream ETA v1 (segment speeds by hour) & bus state in Redis + TimescaleDB | `eta.service.ts` works for waypoint list; worker never writes to Redis, breaks on DB col casing, disconnects from Socket.io | `IN PROGRESS` (Broken integration) |
| Realtime route/stop subscriptions, 2–5s batching, 15s HTTP polling fallback | `socket.service.ts` implements rooms & batching, **but client listens to wrong events (`bus_location` vs `bus_update`) and doesn't poll `/api/buses/live`** | `IN PROGRESS` (Broken integration) |
| Load test (5,000 devices + 60k sockets via k6/Locust) + chaos tests | `k6-gps-simulation.js` hits wrong HTTP endpoint (`POST /sim-health`); chaos scripts in `utils/` are console-log simulations (`isDatabaseDown = true` mock) | `NOT STARTED` (Mock/broken only) |

---

### Phase 3 — Product Hardening & Pilot (Months 7–9) · *Roadmap Exit Gate: G3 — Pilot proven*
| Roadmap Requirement | Actual Repo State | Status |
| :--- | :--- | :--- |
| "Where's my bus" for a stop (`scheduled` vs `live` badge), FCM push alerts, offline cached schedules + data-saver mode | `LiveTrackingScreen.tsx` shows `Live`/`Scheduled` badge, **but** no stop-arrival board, no FCM push, no Service Worker / offline caching, no data-saver toggle | `IN PROGRESS` |
| Complaints with persistent photo upload & ref number; SOS with real Dial 112 integration & user GPS coords | `ComplaintsPage.tsx` saves ephemeral `blob:` URLs without file upload endpoint; `AppLayout.tsx` hardcodes Gurgaon coords on SOS and fakes `HR112-...` ID | `IN PROGRESS` |
| Self-hosted OSM vector tiles (retire MapMyIndia tile layer) | Client still prioritizes MapMyIndia tiles (`zIndex=10`); no vector tile server/CDN | `NOT STARTED` |
| Operator depot dashboard (delay heat-map, tracker health, SLA timers, reports) | Basic `AdminDashboard.tsx` with broken auth/API calls; no tracker health, SLA timers, delay heat-map, or reports | `IN PROGRESS` |
| CERT-In audit, DPDP privacy notice/consent/deletion, TLS/WAF/OTP abuse controls | Partial `DELETE /api/users/me`; no privacy policy/consent UI, no CAPTCHA, no WAF, no CERT-In audit | `NOT STARTED` |
| Pilot rollout (2–3 districts, 50k users, Play Store release) | Not started (`com.example.hrbus` placeholder appId, `minifyEnabled false`) | `NOT STARTED` |

---

### Phase 4 — Statewide Rollout (Months 10–12) · *Roadmap Exit Gate: G4 — Statewide*
| Roadmap Requirement | Actual Repo State | Status |
| :--- | :--- | :--- |
| Depot waves (90%+ tracker health), canary releases (5%→25%→100%), autoscaling tuned on pilot data, DR failover drill (RPO 15m/RTO 1h), 24×7 on-call + status page + helpdesk | Only conceptual K8s YAML (`app_services.yaml` HPA + `security_dr.yaml` CronJob) and written `docs/RUNBOOKS.md` exist | `NOT STARTED` |
