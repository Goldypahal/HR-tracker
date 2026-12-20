# MONTHLY_EXECUTION_TRACKER.md

**Last Updated:** 2026-11-28  
**Progress Methodology:** Progress is calculated strictly from predefined task weights (`Verified Weight / Total Weight`). Tasks marked `IN PROGRESS`, `IMPLEMENTED`, or `TESTED` contribute **0%** to verified completion until they pass `VERIFIED` acceptance checks.

---

## 1. Weight Allocation & Verified Progress Summary

| Month | Phase | Gate | Weight (pts) | Status | Verified Pts | Progress (%) |
| :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| **Month 1** | Phase 0 — Stabilize & Secure | G0 — Safe | 120 | `IN PROGRESS` (Audit complete; remediation pending) | 0 | 0.0% |
| **Month 2** | Phase 1A — Cloud IaC & DB Migrations | — | 80 | `NOT STARTED` | 0 | 0.0% |
| **Month 3** | Phase 1B — Observability, Testing & Frontend Perf | G1 — Factory | 100 | `IN PROGRESS` (Bundle split implemented; unverified) | 0 | 0.0% |
| **Month 4** | Phase 2A — AIS-140 Feed & Pipeline Bridge | — | 100 | `IN PROGRESS` (Parser implemented; worker/feed blocked) | 0 | 0.0% |
| **Month 5** | Phase 2B — OSRM Map-Matching & ETA v1 | — | 90 | `IN PROGRESS` (ETA v1 unit-tested; OSRM not started) | 0 | 0.0% |
| **Month 6** | Phase 2C — Realtime Sync, 1 Depot & 5k/60k Load | G2 — Live data | 100 | `NOT STARTED` | 0 | 0.0% |
| **Month 7** | Phase 3A — OSM Tiles, Passenger UX & Dial 112 | — | 90 | `NOT STARTED` | 0 | 0.0% |
| **Month 8** | Phase 3B — Admin Portal, DPDP & CERT-In Audit | — | 90 | `NOT STARTED` | 0 | 0.0% |
| **Month 9** | Phase 3C — 2–3 District Pilot (50k Users) | G3 — Pilot proven | 80 | `NOT STARTED` | 0 | 0.0% |
| **Month 10** | Phase 4A — Depot Waves & 3× Load Test | — | 50 | `NOT STARTED` | 0 | 0.0% |
| **Month 11** | Phase 4B — Full Statewide Launch & DR Drill | — | 50 | `NOT STARTED` | 0 | 0.0% |
| **Month 12** | Phase 4C — 30-Day 1M DAU Stabilization & Handover | G4 — Statewide | 50 | `NOT STARTED` | 0 | 0.0% |
| **TOTAL** | **All Phases (M1–M12)** | **G0–G4** | **1,000** | **Discovery Complete (`M0 Baseline`)** | **0** | **0.0%** |

> **Note on Pre-Existing Work (`07bad79`, `5ed60fe`, `fa8649a`):**  
> Prior commits introduced partial implementations (server Vitest unit tests, `ais140.service.ts`, `eta.service.ts`, route-room `socket.service.ts`, code-split Vite config, `.github/workflows/main.yml`). Because those commits left critical security, compilation, linting, and integration blockers open (and were never verified end-to-end), their task weights remain unverified (`0 pts` credited) until Month 1 remediation and verification gates pass.

---

## 2. Monthly Phase Protocol Checklist (Current Active: Month 1)

| Monthly Protocol Stage | Month 1 Status | Evidence |
| :--- | :--- | :--- |
| **PHASE A — Investigation** | `DONE` | `PROJECT_DISCOVERY.md`, `ARCHITECTURE_AUDIT.md`, `SECURITY_AUDIT.md`, `TECHNICAL_DEBT.md`, `IMPLEMENTATION_GAP_ANALYSIS.md`, `INITIAL_TEST_REPORT.md` |
| **PHASE B — Technical Design** | `IN PROGRESS` | Remediation scope defined; awaiting user approval for git history rewrite, secret rotation, and legacy deletion |
| **PHASE C — Implementation** | `NOT STARTED` | Deferred until Discovery/Design approval |
| **PHASE D — Testing** | `NOT STARTED` | Baseline checks recorded; remediation tests pending |
| **PHASE E — Integration** | `NOT STARTED` | Pending Docker Desktop & DB/Redis verification |
| **PHASE F — Documentation** | `IN PROGRESS` | Persistent `docs/` baseline established |
| **PHASE G — Audit** | `NOT STARTED` | Gate G0 audit pending |
| **PHASE H — Monthly Review** | `NOT STARTED` | Baseline Month 0 report written; Month 1 report due at G0 |
