# PROJECT_DISCOVERY.md

**Audit Date:** 2026-11-28  
**Branch Audited:** `ui-redesign` (`HEAD`: `fa8649aebd0903c6da5e92c9eaa86291b65ece45`, synced with `origin/main` and `origin/master` at `fa8649a`)  
**Auditor Role:** Principal Software Architect / Engineering Auditor  
**Scope:** Full read-only repository, git history, toolchain, build, lint, test, and roadmap alignment audit prior to code modification.

---

## 1. Repository Overview & Context

The repository (`https://github.com/Goldypahal/HR-tracker.git`) contains **HR Bus Tracker**, a public transit tracking, timetable search, ticketing, complaint, FAQ, and emergency SOS system for Haryana Roadways.

**Key Timeline Discrepancy Identified:**
- The supplied 12-month roadmap (`HR Bus Tracker — 12-Month Plan to Industrial Scale (1M Daily Users).md`, dated **Nov 19, 2026**) describes the repository *before* commits `07bad79` ("feat: implement 12-month industrial scale architecture (Phase 0-4)"), `5ed60fe`, and `fa8649a` (all dated **Nov 20, 2026**).
- `README.md` (lines 126–128) marks **Phase 0**, **Phase 1**, and **Phase 2** as `*(Achieved)*`.
- **Audit Finding:** Direct source inspection and execution checks prove that while substantial scaffolding and partial Phase 0/2 features were added on Nov 20, 2026, **none of Phases 0, 1, or 2 meet their exit gates**, and critical runtime/security/integration defects prevent end-to-end production operation.

---

## 2. Repository Structure Inventory

| Area | Path(s) | Observed State | Notes |
| :--- | :--- | :--- | :--- |
| **Frontend (React + TS + Capacitor)** | `client/` | Active web app + Android wrapper (`client/android/`) | Contains unused/broken legacy components (`MapView.tsx`, `RoutePlanner.tsx`, `SearchBar.tsx`, `Sidebar.tsx`, `AuthContext.jsx`, `LanguageContext.jsx`, `MapContext.tsx`, `HomePage.jsx`, `LoginModal.tsx`) alongside active `App.tsx` features. |
| **Backend (Node.js + Express + TS)** | `server/` | Modular Express v5 API + Socket.io + Kafka worker + simulator | Broken `package.json` script paths for `worker` and `simulate`. Legacy scripts in `server/src/utils/` and root `server/*.js`. |
| **Database Schemas & Migrations** | `server/src/services/db-schema.ts`, `server/migrations/001_pdf_schedule_data.sql`, `server/src/utils/init.sql` | `[CONFLICT — REQUIRES RESOLUTION]` | Two conflicting schema definitions (`db-schema.ts` uses `TEXT` bus IDs & `bus_schedule`; `init.sql` uses `UUID` & `bus_schedules` & TimescaleDB policies). No migration runner tool installed. |
| **Infrastructure & Containers** | `docker-compose.yml`, `server/Dockerfile`, `client/Dockerfile`, `k8s/*.yaml`, `mosquitto/`, `docker/Dockerfile.flutter` | Partial local compose + incomplete K8s manifests | No Terraform, no Helm/Kustomize, no ArgoCD, no PgBouncer, no OSRM/Valhalla, no Prometheus/Grafana/OpenTelemetry/Sentry stack. `docker/Dockerfile.flutter` is an unreferenced artifact from `arch.md`. |
| **CI/CD** | `.github/workflows/main.yml` | Root workflow present | Missing `eslint`, missing `tsc -b` on client, `npm audit` failures swallowed with `\|\| true`, no Playwright E2E, no deployment/GitOps stage. |
| **Tests** | `server/src/__tests__/*.ts`, `tests/load/k6-gps-simulation.js`, `server/src/utils/chaos-test-*.ts` | 4 Vitest unit suites (19 tests); 1 broken k6 script; 2 mock chaos scripts | Zero API/integration tests, zero DB tests, zero E2E Playwright tests, zero frontend tests. |
| **Data Ingestion / Root Scratch** | `ingest_pdfs.py`, `convert_to_csv.py`, `timetable.csv`, `Data-Pdfs/`, `HR.mov` (56.4 MB), `ilovepdf_merged.pdf`, `Pasted text.txt`, `tmp_*`, `HR_Bus_Tracker_*.docx/.pptx` | Present on disk (ignored in `.gitignore`, untracked in HEAD) | Hardcoded `g:\Desktop\HR\...` paths in `ingest_pdfs.py`, `server/src/extract.py`, `server/src/inspect_pdf.js`. |
| **Documentation** | `README.md`, `arch.md`, `android.md`, `docs/RUNBOOKS.md`, `client/errors.txt`, `client/README.md` | Present | `README.md` overclaims completion; `arch.md` specifies a deferred Flutter rewrite; `client/errors.txt` records stale TS errors. |

---

## 3. Technology Stack Verified From Lockfiles & Configs

- **Runtime & Package Manager:** Node.js `v24.22.0`, npm `11.19.1` (CI pins Node `22`), Python `3.12.10`.
- **Frontend (`client/package.json`):** React `^19.2.0`, TypeScript `~5.9.3`, Vite `^7.2.4` (resolved `7.3.0`), Tailwind CSS `^4.1.18`, Redux Toolkit `^2.11.2`, React Router `^7.10.1`, Leaflet `^1.9.4` + `react-leaflet` `^5.0.0`, `socket.io-client` `^4.8.3`, Axios `^1.7.2`, Capacitor `^8.0.2` (`@capacitor/android` installed).
- **Backend (`server/package.json`):** Express `^5.2.1`, TypeScript `^5.9.3`, `pg` `^8.17.1`, `redis` `^5.10.0`, `socket.io` `^4.8.3`, `@socket.io/redis-adapter` `^8.3.0`, `kafkajs` `^2.2.4`, `mqtt` `^5.14.1`, `jsonwebtoken` `^9.0.2`, `joi` `^17.13.1`, `zod` `^3.24.1`, `helmet` `^8.0.0`, `express-rate-limit` `^7.3.1`, `multer` `^2.0.2`, `pdf2json` `^4.0.2`, `winston` `^3.13.0` (listed, unused in source), `bcryptjs` `^2.4.3` (listed, unused in source), Vitest `^3.0.5` (resolved `3.2.4`).
- **Local Toolchain Gaps:** Docker Desktop engine is **not running** (`npipe:////./pipe/dockerDesktopLinuxEngine` unavailable), and `k6`, `terraform`, `helm`, and `psql` are **not installed** in the local shell environment. `kubectl` (`v1.36.1`) and `kustomize` (`v5.8.1`) clients are installed.

---

## 4. Health & Build Snapshot (2026-11-28)

| Check | Command | Outcome | Evidence |
| :--- | :--- | :--- | :--- |
| Backend unit tests | `cd server && npm test` | **PASS** (19/19 across 4 files) | Pure unit tests only; no DB/Redis/HTTP integration tests. |
| Backend typecheck | `cd server && npx tsc --noEmit` | **PASS** (exit 0) | `server/tsconfig.json` has `"strict": false`. |
| Frontend typecheck (`tsconfig.json` project refs) | `cd client && npx tsc -b --noEmit` | **FAIL** (exit 2, 5 errors) | Errors in `AdminProtectedRoute.tsx`, `ErrorBoundary.tsx`, `layouts/Sidebar.tsx`. |
| Frontend lint | `cd client && npm run lint` | **FAIL** (85 errors, 6 warnings) | Includes conditional React hooks in `BusMarker.tsx`, `ErrorBoundary.tsx`, Android build output scanned. |
| Frontend build | `cd client && npm run build` | **PASS** (`vite build`) | Initial entry `index-*.js` is `317.46 kB` (`104.10 kB` gzip). `vite build` skips typechecking. |
| Backend security audit | `cd server && npm audit` | **FAIL** (27 vulns: 3 critical, 17 high) | Includes `proxy-addr`, `tinypool`, `vitest`, `body-parser`, `compression`, `engine.io`, `joi`, `multer`, `ws`. |
| Frontend security audit | `cd client && npm audit` | **FAIL** (29 vulns: 2 critical, 19 high) | Includes `@capacitor/android` (critical), `tar` (critical), `axios`, `react-router-dom`. |
| Docker / DB / Redis / Kafka runtime | `docker ps` | **BLOCKED** | Docker daemon not running; live DB/Redis/Kafka/API endpoints could not be exercised locally. |

---

## 5. Unverified / Unavailable Items

- **Live PostgreSQL/TimescaleDB contents & migration state:** `[UNKNOWN — REQUIRES INVESTIGATION]` (Docker daemon stopped; `psql` not installed locally).
- **Haryana Roadways / State Transport AIS-140 feed protocol, credentials, SLA, and master fleet IMEI mapping:** `[UNKNOWN — REQUIRES INVESTIGATION]` (external institutional dependency; no official feed credentials or API specification exists in the repository).
- **DLT SMS Gateway registration & Haryana Dial 112 incident API endpoint/credentials:** `[UNKNOWN — REQUIRES INVESTIGATION]` (no DLT registration ID or Dial 112 API endpoint verified in repo).
- **Cloud environment (AWS/Azure/MeitY), domain DNS, SSL certificates, and Google Play Developer account:** `[UNKNOWN — REQUIRES INVESTIGATION]`.
