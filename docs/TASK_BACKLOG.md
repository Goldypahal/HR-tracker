# TASK_BACKLOG.md

**Last Updated:** 2026-11-28  
**Statuses Used:** `NOT STARTED`, `UNDER INVESTIGATION`, `IN PROGRESS`, `BLOCKED`, `IMPLEMENTED`, `TESTED`, `VERIFIED`, `DEPLOYED`

---

## Phase 0 Backlog (Month 1 — Total Weight: 120 pts)

| ID | Priority | Task | Weight | Dependencies | Status | Acceptance Criteria |
| :--- | :---: | :--- | :---: | :--- | :--- | :--- |
| `M1-T01` | `P0` | Rotate MapMyIndia/JWT credentials; remove `VITE_MAPMYINDIA_*` from `client/.env` | 10 | User account access | `BLOCKED` | Old keys revoked; `client/.env` free of MapMyIndia secrets |
| `M1-T02` | `P0` | Run `git filter-repo` to purge `.env`, `node_modules`, `Data-Pdfs`, `.idea` across all refs; force-push; enable GitHub secret scanning | 10 | `M1-T01`, User approval | `BLOCKED` | `git log --all -- "*env*"` returns 0 leaked secrets |
| `M1-T03` | `P0` | Eliminate hardcoded JWT fallback secrets (`auth.middleware.ts`, `ticket.routes.ts`, `docker-compose.yml`, `k8s/*.yaml`) | 10 | None | `NOT STARTED` | Server refuses boot without valid env secrets; zero literal secrets in compose/K8s |
| `M1-T04` | `P0` | Authenticate `POST /api/buses/ingest/ais140` & upgrade critical/high `npm audit` dependencies | 10 | None | `NOT STARTED` | Unauthenticated POST returns `401`/`403`; 0 critical/high runtime CVEs |
| `M1-T05` | `P0` | Add Redis refresh token rotation/revocation, re-validate `staff.is_active` on refresh, verify `employeeId` on staff/admin login, remove misleading dev banner | 10 | None | `NOT STARTED` | Deactivated staff rejected on refresh; mismatched `employeeId` rejected |
| `M1-T06` | `P0` | Compute ticket fare server-side; add strict Zod/Joi input validation on `admin`, `complaints`, `faq`, `sos`, `users` | 10 | None | `NOT STARTED` | Client-supplied `fare_amount` ignored/rejected; invalid inputs return `400` |
| `M1-T07` | `P0` | Resolve DB schema conflict (`db-schema.ts` vs `init.sql`) and fix `buses` column casing (`"gpsId"`/`"busNo"`) | 10 | None | `NOT STARTED` | Single authoritative schema; worker queries succeed against schema |
| `M1-T08` | `P0` | Fix `package.json` `worker`/`simulate` scripts; publish worker updates via Redis Pub/Sub + `bus_locations` hash → `socket.service.ts` | 10 | `M1-T07` | `NOT STARTED` | Worker emits clean GPS updates to Redis & Socket.io rooms; `/api/buses/live` returns cached units |
| `M1-T09` | `P0` | Fix frontend API contracts (`services.ts` `/api` prefix, Bearer auth headers on all protected fetch calls, user profile hydration on page reload) | 10 | `M1-T05`, `M1-T06` | `NOT STARTED` | Admin, Booking, Complaints, FAQ, Settings, SOS work end-to-end with real tokens |
| `M1-T10` | `P0` | Fix all 5 client `tsc -b` errors and 85 ESLint errors (`BusMarker.tsx`, `ErrorBoundary.tsx`, `EmergencyModal.tsx`, `eslint.config.js`) | 10 | None | `NOT STARTED` | `npx tsc -b --noEmit` exits `0`; `npm run lint` exits `0` |
| `M1-T11` | `P1` | Remove confirmed dead/duplicate legacy components (`AuthContext.jsx`, `MapView.tsx`, `RoutePlanner.tsx`, etc.) & broken legacy backend utils | 5 | `M1-T10`, User approval | `NOT STARTED` | Single frontend stack; zero unused duplicate auth/map contexts |
| `M1-T12` | `P0` | Add backend Supertest API/RBAC/auth/ticket/ingest integration test suite | 5 | `M1-T04`–`M1-T09` | `NOT STARTED` | Integration tests pass against test harness / containerized Postgres & Redis |
| `M1-T13` | `P0` | Update `.github/workflows/main.yml` to enforce `tsc -b`, `eslint`, `tsc --noEmit`, tests, strict `npm audit`, and secret check | 5 | `M1-T10`, `M1-T12` | `NOT STARTED` | CI workflow fails on lint/TS/audit/test failure; passes cleanly on fixed branch |
| `M1-T14` | `P0` | Verify `docker compose up --build` full stack + update `README.md` + Gate G0 verification | 5 | `M1-T01`–`M1-T13`, Docker running | `BLOCKED` | Fresh clone starts all healthy services in 1 command; Gate G0 signed off |

---

## Phase 1–4 Backlog Summary (Months 2–12 — 880 pts)

- **Month 2 (80 pts):** `M2-T01` Terraform Indian-region VPC/K8s/RDS/Redis/Kafka/S3/CDN/WAF (`30`); `M2-T02` Helm/Kustomize + Argo CD replacing broken `k8s/*.yaml` (`20`); `M2-T03` Versioned DB migrations + PgBouncer + retire `syncSchema` (`15`); `M2-T04` Backend `strict: true` + Zod validation + OpenAPI 3.1 spec (`15`).
- **Month 3 (100 pts):** `M3-T01` Winston JSON logging + `x-request-id` (`15`); `M3-T02` Prometheus + Grafana + OpenTelemetry + Sentry + PagerDuty (`25`); `M3-T03` Retire `data.js` into DB-backed cached `/api/routes/master-data` (`15`); `M3-T04` Complete EN+HI i18n + WCAG 2.1 AA audit fixes (`15`); `M3-T05` >=70% core coverage + OpenAPI contract tests + Playwright E2E (`30`).
- **Month 4 (100 pts):** `M4-T01` External Haryana Roadways AIS-140 MoU & master fleet/IMEI/stop data (`25`); `M4-T02` Multi-vendor TCP/MQTT/HTTP ingestion adapters + EMQX TLS/auth (`25`); `M4-T03` Deduplication, duty-roster mapper, bulk TimescaleDB + Redis pipeline (`25`); `M4-T04` Conditional driver-phone GPS fallback app/mode (`25`).
- **Month 5 (90 pts):** `M5-T01` Self-hosted OSRM/Valhalla deployment with Haryana OSM graph (`30`); `M5-T02` Replace linear stub in `map-matching.service.ts` (`20`); `M5-T03` ETA v1 hourly segment speed model + Kafka `eta` stream (`25`); `M5-T04` TimescaleDB 7d compression & 90d hot / 2y S3 archival (`15`).
- **Month 6 (100 pts):** `M6-T01` Align client WS (`subscribe_route`/`subscribe_stop`, `bus_update`) + 15s HTTP fallback (`25`); `M6-T02` Fix k6 GPS/API load suite + 60k WS load test (`25`); `M6-T03` Automated chaos fault-injection tests (`20`); `M6-T04` 1 pilot depot live for 14 days (>=95% <10s freshness) (`30`).
- **Month 7 (90 pts):** `M7-T01` Self-hosted OSM vector tiles on CDN + retire MapMyIndia tiles (`25`); `M7-T02` Stop-arrival "Where's my bus" + Live/Scheduled badges (`20`); `M7-T03` FCM push alerts (`15`); `M7-T04` Offline cached timetables + data-saver mode (`15`); `M7-T05` Object-storage complaint media + Dial 112/live GPS SOS (`15`).
- **Month 8 (90 pts):** `M8-T01` Standalone Admin Portal behind SSO/VPN (`25`); `M8-T02` Depot Dashboard, delay heat-map, SLA queue & reports (`20`); `M8-T03` Full DPDP consent, privacy notice & full-table anonymization/deletion (`15`); `M8-T04` Android release hardening + WAF + CAPTCHA (`15`); `M8-T05` CERT-In audit & remediation (`15`).
- **Month 9 (80 pts):** `M9-T01` Prod activation + Play Store release (`20`); `M9-T02` 2–3 district pilot to 50k users (`30`); `M9-T03` 4-week pilot SLO & ETA accuracy audit (>=75% ±3m) (`20`); `M9-T04` Offline ETA v2 GBDT experiment on pilot history (`10`).
- **Month 10 (50 pts):** `M10-T01` Read replicas + partitioning + HPA/KEDA tuning (`15`); `M10-T02` 3× load test (180k sockets, 5.5k req/s) (`15`); `M10-T03` Canary rollouts (`5%→25%→100%`) + depot waves 4–5/wk (`20`).
- **Month 11 (50 pts):** `M11-T01` 100% depot rollout + QR/marketing traffic readiness (`15`); `M11-T02` Live DR failover drill (RPO<=15m, RTO<=1h) (`20`); `M11-T03` Public status page + Tier-1 Hindi/English helpdesk + reserved cost optimization (`15`).
- **Month 12 (50 pts):** `M12-T01` Feature freeze & 3G ₹8k Android cold-start <3s optimization (`15`); `M12-T02` 24×7 on-call & top-15 runbook verification (`10`); `M12-T03` 30-day 1M DAU 99.9% uptime + Gate G4 & O&M handover (`25`).
