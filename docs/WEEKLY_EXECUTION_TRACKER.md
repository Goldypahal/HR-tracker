# WEEKLY_EXECUTION_TRACKER.md

**Last Updated:** 2026-11-28  
**Current Focus:** Discovery Complete → Preparing Month 1 Week 1 Security & Stabilization Execution

---

## Month 1 Weekly Execution Plan (Phase 0 — Stabilize & Secure · 120 pts)

### Week 1 — Security Emergency & Secret Hygiene (40 pts)
| Task ID | Task | Weight | Status | Blocker / Approval Required |
| :--- | :--- | :---: | :--- | :--- |
| `M1-T01` | Rotate MapMyIndia keys & JWT secrets; scrub `VITE_MAPMYINDIA_*` from `client/.env` | 10 | `BLOCKED` | Requires external credential rotation & user approval |
| `M1-T02` | Purge `.env`, `node_modules`, `Data-Pdfs`, `.idea` from git history (`git filter-repo`) & force-push; enable GitHub Secret Scanning | 10 | `BLOCKED` | Requires explicit user approval (history rewrite/force-push) |
| `M1-T03` | Remove hardcoded JWT fallback secrets (`auth.middleware.ts`, `ticket.routes.ts`, `docker-compose.yml`, `k8s/*.yaml`) | 10 | `NOT STARTED` | Requires approving strict env failure policy |
| `M1-T04` | Authenticate & rate-limit `POST /api/buses/ingest/ais140`; remediate critical/high `npm audit` prod CVEs | 10 | `NOT STARTED` | — |

### Week 2 — Auth, RBAC & Business Logic Correctness (30 pts)
| Task ID | Task | Weight | Status | Blocker / Approval Required |
| :--- | :--- | :---: | :--- | :--- |
| `M1-T05` | Implement refresh token rotation/revocation in Redis & re-query `staff.is_active` on `/api/auth/refresh`; verify `employeeId` on staff/admin login | 10 | `NOT STARTED` | — |
| `M1-T06` | Enforce server-side fare computation in `POST /api/tickets`; add strict Zod/Joi validation across `admin`, `complaints`, `faq`, `sos`, `users` | 10 | `NOT STARTED` | — |
| `M1-T07` | Consolidate DB schemas (`db-schema.ts` vs `init.sql`) and fix `buses` camelCase/lowercase SQL mismatch (`"gpsId"` / `"busNo"`) | 10 | `NOT STARTED` | `[CONFLICT — REQUIRES RESOLUTION]` |

### Week 3 — Worker, Frontend Contracts & TS/Lint Repair (30 pts)
| Task ID | Task | Weight | Status | Blocker / Approval Required |
| :--- | :--- | :---: | :--- | :--- |
| `M1-T08` | Fix `server/package.json` `worker`/`simulate` paths and bridge `ingestion.worker.ts` → Redis Pub/Sub + `bus_locations` → `socket.service.ts` | 10 | `NOT STARTED` | — |
| `M1-T09` | Fix frontend API client (`services.ts` `/api` prefix, Bearer auth headers on `AdminDashboard`, `BookingPage`, `ComplaintsPage`, `FAQScreen`) & user hydration on reload | 10 | `NOT STARTED` | — |
| `M1-T10` | Fix all 5 client `tsc -b` errors and 85 ESLint errors (incl. `BusMarker.tsx` conditional hooks, `ErrorBoundary.tsx` `this.props.children`, `EmergencyModal.tsx`) | 10 | `NOT STARTED` | — |

### Week 4 — Repo Hygiene, Integration Tests & Root CI Gate (20 pts)
| Task ID | Task | Weight | Status | Blocker / Approval Required |
| :--- | :--- | :---: | :--- | :--- |
| `M1-T11` | Clean legacy dead files (`client/src/context/AuthContext.jsx`, `MapView.tsx`, `RoutePlanner.tsx`, `server/src/utils/` legacy scripts, `errors.txt`) | 5 | `NOT STARTED` | Requires approval before deleting legacy files |
| `M1-T12` | Add Supertest auth/RBAC/ticketing/ingest integration tests and verify all suites pass | 5 | `NOT STARTED` | — |
| `M1-T13` | Harden `.github/workflows/main.yml` (add `tsc -b`, `eslint`, remove `\|\| true` on critical audit, secret history check) | 5 | `NOT STARTED` | — |
| `M1-T14` | Verify 1-command local `docker compose up --build` health + update `README.md` + run Gate G0 Audit | 5 | `BLOCKED` | Requires Docker Desktop running |

---

## Months 2–12 High-Level Weekly Cadence (Planned)

- **Months 2–3 (Weeks 5–12 · Phase 1):** W5–6 Terraform IaC & K8s Helm/Kustomize; W7–8 Versioned migrations + PgBouncer + Zod/OpenAPI; W9–10 Winston/Prometheus/OTel/Sentry + Master Data DB migration; W11–12 70% test coverage, Playwright E2E, i18n EN+HI, WCAG 2.1 AA, Gate G1.
- **Months 4–6 (Weeks 13–24 · Phase 2):** W13–15 AIS-140 data agreement + vendor adapters + EMQX→Kafka; W16–18 OSRM/Valhalla map-matching + ETA v1 + TimescaleDB policies; W19–21 Realtime route/stop WebSockets + 15s polling + 1 pilot depot live; W22–24 5k/60k k6 load + live chaos drills + Gate G2.
- **Months 7–9 (Weeks 25–36 · Phase 3):** W25–27 Self-hosted OSM vector tiles + offline/data-saver + FCM push + complaint media + Dial 112; W28–30 Standalone Admin Portal + DPDP + WAF + CERT-In audit; W31–34 Audit remediation + 50k pilot across 2–3 districts; W35–36 Pilot telemetry & ETA evaluation + Gate G3.
- **Months 10–12 (Weeks 37–48 · Phase 4):** W37–40 3× load test (180k sockets, 5.5k req/s) + depot waves (4–5/week); W41–44 Full statewide depots + status page + Tier-1 support + live DR drill; W45–48 Stabilization freeze + 30-day 1M DAU 99.9% SLO verification + Gate G4.
