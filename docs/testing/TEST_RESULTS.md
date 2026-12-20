# TEST_RESULTS.md

**Last Updated:** 2026-11-28  
**Policy:** Only actual, post-edit command executions are recorded here. Never fabricate or extrapolate results.

---

## Run #1 — Initial Baseline Audit (2026-11-28, Branch `ui-redesign` @ `fa8649a`)

| Check | Command | Exit Code | Actual Measured Outcome |
| :--- | :--- | :---: | :--- |
| Server Unit Tests | `cd server && npm test` | `0` | **PASS:** `Test Files 4 passed (4)`, `Tests 19 passed (19)` in `9.28s` (`ais140-parser.test.ts` 7, `eta-engine.test.ts` 4, `gps-schema.test.ts` 4, `auth-security.test.ts` 4). |
| Server Typecheck | `cd server && npx tsc --noEmit` | `0` | **PASS** (`strict: false` in `server/tsconfig.json`). |
| Client Typecheck | `cd client && npx tsc -b --noEmit` | `2` | **FAIL:** 5 TypeScript errors (`AdminProtectedRoute.tsx` L12, `ErrorBoundary.tsx` L1 & L47, `layouts/Sidebar.tsx` L36). |
| Client Lint | `cd client && npm run lint` | `1` | **FAIL:** `91 problems (85 errors, 6 warnings)` across `android/` intermediates and `client/src/`. |
| Client Production Build | `cd client && npm run build` | `0` | **PASS (`32.50s`):** `2282 modules transformed`; `dist/assets/index-DJPe7DNX.js` `317.46 kB` (`104.10 kB` gzip). |
| Server Security Audit | `cd server && npm audit` | `1` | **FAIL:** `27 vulnerabilities` (`3 critical`, `17 high`, `5 moderate`, `2 low`). |
| Client Security Audit | `cd client && npm audit` | `1` | **FAIL:** `29 vulnerabilities` (`2 critical`, `19 high`, `7 moderate`, `1 low`). |
| Docker / Live Stack | `docker ps` | `1` | **BLOCKED:** Docker Desktop daemon not running (`dockerDesktopLinuxEngine` pipe missing). |
| Load Test (k6) | `k6 version` | `1` | **BLOCKED:** `k6` CLI not installed; `k6-gps-simulation.js` targets wrong HTTP path. |
| IaC (`terraform` / `helm`) | `terraform -version; helm version` | `1` | **BLOCKED / N/A:** Neither `terraform` nor `helm` installed, and no Terraform/Helm files exist in repo. |
