# PROJECT_STATE.md

**Last Updated:** 2026-11-28  
**Current Branch:** `ui-redesign` (`HEAD`: `fa8649aebd0903c6da5e92c9eaa86291b65ece45`, matching `origin/main` and `origin/master`)  
**Current Phase / Month:** Initial Discovery & Baseline Audit Complete (`Month 0 Baseline` → Ready to enter **Month 1: Phase 0 — Stabilize & Secure**)  
**Verified Overall Progress:** `0 / 1,000 pts (0.0%)` — Discovery complete; no Month 1 implementation tasks verified yet.

---

## 1. Authoritative Component Health Summary

| Subsystem | Verification State | Evidence Summary |
| :--- | :--- | :--- |
| **Backend Core (`server/`)** | `TESTED (Unit Only) / PARTIAL` | `npm test`: 19/19 Vitest unit tests pass; `tsc --noEmit`: 0 errors (`strict: false`). Worker/simulate npm scripts broken (`src/ingestion-worker.ts` / `src/sim-service.ts` missing); DB schema conflict; `POST /api/buses/ingest/ais140` unauthenticated; refresh tokens unrotated; `npm audit`: 27 vulns (3 critical, 17 high). |
| **Frontend (`client/`)** | `FAILING CHECKS` | `vite build` builds (`104.10 kB` gzip entry), **but** `npx tsc -b --noEmit` fails with 5 errors and `npm run lint` fails with 85 errors / 6 warnings. API client omits `/api` and Bearer headers on several screens; Mappls tile key still bundled via `client/.env`; `npm audit`: 29 vulns (2 critical, 19 high). |
| **Database & Migrations** | `BLOCKED / CONFLICT` | Live PostgreSQL/TimescaleDB not checked locally (Docker daemon stopped). Three conflicting schema definitions exist (`db-schema.ts`, `init.sql`, `001_pdf_schedule_data.sql`). |
| **Streaming & Realtime** | `BROKEN` | Ingestion worker buffers updates locally without Redis Pub/Sub or Socket.io server; `bus_locations` Redis hash is never written; frontend emits `subscribe_viewport` and listens to `bus_location` instead of `subscribe_route`/`subscribe_stop` + `bus_update`. |
| **Infrastructure & CI/CD** | `INCOMPLETE` | Root `.github/workflows/main.yml` lacks client `tsc -b`/`eslint` and swallows `npm audit` errors; `k8s/*.yaml` contain hardcoded passwords and invalid Kafka node ID; Terraform/Helm/ArgoCD/OTel/Prometheus/Grafana/Sentry absent. |
| **External Institutional Feeds** | `BLOCKED (External)` | No Haryana Roadways AIS-140 agreement/credentials, no official fleet/IMEI dataset, no DLT SMS production keys, no Dial 112 API spec, no CERT-In auditor. |

---

## 2. Active Blockers Requiring User Input / Approval

1. **Secret Rotation & Git History Purge (`M1-T01`, `M1-T02`):** Committed non-placeholder MapMyIndia and JWT keys remain in git commit `8edc83d` (and ancestors) and local `client/.env`. Requires credential rotation and explicit authorization before running `git filter-repo` and force-pushing.
2. **Docker Desktop Engine (`M1-T14`):** Local Docker daemon is stopped (`dockerDesktopLinuxEngine` unavailable), blocking local `docker compose up` and live Postgres/Redis integration execution.
3. **Legacy File Deletion Scope (`M1-T11`):** Requires approval before deleting legacy unused components (`AuthContext.jsx`, `MapView.tsx`, `RoutePlanner.tsx`, `HomePage.jsx`, `LoginModal.tsx`, `server/src/utils/` legacy scripts, etc.).
4. **Institutional Outreach (`EXT-01`, `EXT-03`):** User/project lead must initiate Haryana Roadways AIS-140 data-sharing discussions and DLT SMS registration in Month 1.
