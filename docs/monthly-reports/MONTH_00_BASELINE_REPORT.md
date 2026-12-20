# MONTH_00_BASELINE_REPORT.md — Initial Audit & Session Report

## Session Summary
- **Date:** 2026-11-28
- **Current Month:** Month 0 (Baseline Discovery prior to Month 1 Execution)
- **Current Milestone:** Initial Project Discovery & Roadmap Mapping
- **Execution Status:** Discovery Audit Complete (`0.0%` implementation verified against Gate G0–G4)

---

## Work Completed
- Completed read-only inspection of repository structure, git commit history (`19` total commits across `ui-redesign`, `main`, `master`), all backend routes/services/workers/tests (`server/`), frontend screens/stores/configs/Android wrapper (`client/`), CI workflow (`.github/workflows/main.yml`), containers (`docker-compose.yml`, `k8s/*.yaml`, `mosquitto/`), load test (`tests/load/k6-gps-simulation.js`), and the 12-month roadmap.
- Created persistent discovery, audit, roadmap, tracker, dependency, risk, and memory documentation under `docs/` without modifying any source code.

## Verification (Actual Observed Outputs)
- `cd server && npm test` → **PASS** (`4` files, `19/19` tests passed in `9.28s`; unit tests only).
- `cd server && npx tsc --noEmit` → **PASS** (exit `0`, `"strict": false`).
- `cd client && npx tsc -b --noEmit` → **FAIL** (exit `2`, `5` TypeScript errors in `AdminProtectedRoute.tsx`, `ErrorBoundary.tsx`, `layouts/Sidebar.tsx`).
- `cd client && npm run lint` → **FAIL** (exit `1`, `85` errors, `6` warnings including conditional hooks in `BusMarker.tsx`).
- `cd client && npm run build` → **PASS** (`32.50s`, `index-*.js` `104.10 kB` gzip).
- `cd server && npm audit` → **FAIL** (`27` vulnerabilities: `3` critical, `17` high, `5` moderate, `2` low).
- `cd client && npm audit` → **FAIL** (`29` vulnerabilities: `2` critical, `19` high, `7` moderate, `1` low).
- `docker ps` → **BLOCKED** (Docker daemon not running).

## Issues & Discrepancies
1. `README.md` prematurely marks Phases 0, 1, and 2 as `*(Achieved)*`; code audit contradicts this across security, compilation, linting, worker connectivity, DB schema consistency, observability, and load testing.
2. Live secrets remain in reachable git history (`8edc83d`) and `client/.env`.
3. `POST /api/buses/ingest/ais140` is unauthenticated; `POST /api/tickets` allows client fare manipulation.
4. `ingestion.worker.ts` breaks on `npm run worker` path, quoted `"gpsId"` column casing, and isolated in-memory WebSocket buffer.
5. Client pages omit Bearer auth headers and target mismatched backend routes (`/api/faqs`, `/api/fare`, `/api/admin/schedule/:id`).

## Next Actions
- **Highest Priority:** Obtain user sign-off on `M1-T01` / `M1-T02` (credential rotation & `git filter-repo` history rewrite) and `M1-T11` (legacy file cleanup), then begin **Month 1 Week 1–4** execution to close Gate G0 (`M1-T03`–`M1-T14`).
- **External Critical Path:** Initiate Haryana Roadways AIS-140 data-sharing agreement & master fleet dataset request immediately.

## Project Health
- **Verified Progress:** `0 / 1,000 pts (0.0%)`
- **Current Milestone Progress:** Month 1 (`0 / 120 pts`, Phase A Investigation complete)
- **Outstanding Risks:** `RSK-01` (AIS-140 agreement delay), `RSK-02` (exposed historical keys), `RSK-03` (open GPS ingest & fare tampering)
- **Regression Status:** Baseline established (`server` 19 unit tests passing; `client` `tsc -b` and `eslint` failing at baseline).
