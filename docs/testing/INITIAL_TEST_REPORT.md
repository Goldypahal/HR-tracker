# INITIAL_TEST_REPORT.md

**Execution Date:** 2026-11-28  
**Environment:** Windows host, Node.js `v24.22.0`, npm `11.19.1`, Python `3.12.10` (Docker daemon stopped; PostgreSQL/Redis/Kafka/k6/Terraform/Helm unavailable locally)

---

## 1. Executed Checks & Verbatim Results

### 1.1 Backend Unit Tests (`cd server && npm test` → `vitest run`)
- **Status:** **PASS** (exit code `0`)
- **Duration:** `9.28s` (`tests 95ms`)
- **Results:** `4 passed (4)` test files, `19 passed (19)` tests:
  - `src/__tests__/ais140-parser.test.ts`: 7/7 passed
  - `src/__tests__/eta-engine.test.ts`: 4/4 passed
  - `src/__tests__/gps-schema.test.ts`: 4/4 passed
  - `src/__tests__/auth-security.test.ts`: 4/4 passed (loads local `server/.env` via `dotenv`)
- **Coverage Gap:** These 4 suites test pure utility functions (`ais140.service.ts`, `eta.service.ts`, `gps-schema.ts`) and standalone `jsonwebtoken` + `getJwtSecret()` calls. **Zero** Express routes, middleware guards, DB queries, Redis cache/rate-limiters, Socket.io handlers, or Kafka ingestion worker paths are tested.

### 1.2 Backend TypeScript Check (`cd server && npx tsc --noEmit`)
- **Status:** **PASS** (exit code `0`)
- **Caveat:** `server/tsconfig.json` specifies `"strict": false` and excludes `src/utils/bulk_import.ts`, `src/utils/init_schema.ts`, `src/utils/test_all_pdfs.ts`.

### 1.3 Frontend TypeScript Project-Reference Check (`cd client && npx tsc -b --noEmit`)
- **Status:** **FAIL** (exit code `2`)
- **Actual Errors (5):**
  1. `src/components/AdminProtectedRoute.tsx(12,32): error TS2339: Property 'isStaff' does not exist on type 'User'.`
  2. `src/components/ErrorBoundary.tsx(1,28): error TS1484: 'ErrorInfo' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.`
  3. `src/components/ErrorBoundary.tsx(1,39): error TS1484: 'ReactNode' is a type and must be imported using a type-only import when 'verbatimModuleSyntax' is enabled.`
  4. `src/components/ErrorBoundary.tsx(47,17): error TS2339: Property 'children' does not exist on type 'ErrorBoundary'.`
  5. `src/layouts/Sidebar.tsx(36,31): error TS2345: Argument of type '"stops"' is not assignable to parameter of type ...`

### 1.4 Frontend Linting (`cd client && npm run lint` → `eslint .`)
- **Status:** **FAIL** (exit code `1`)
- **Actual Output:** `91 problems (85 errors, 6 warnings)`
- **Key Defect Findings:**
  - `client/android/app/build/.../native-bridge.js` is linted because `eslint.config.js` only ignores `dist` (1 error, 2 warnings).
  - `src/components/BusMarker.tsx`: 6 `react-hooks/rules-of-hooks` errors (hooks called after `if (!bus) return null`), 1 unused import, 1 `prefer-const`, 2 `no-explicit-any`, 2 `exhaustive-deps` warnings.
  - `src/components/EmergencyModal.tsx`: `react-hooks/immutability` (`resetState` accessed before declaration), unused `X`, `t`, `progress`.
  - `src/features/home/HomeScreen.tsx`: `react-hooks/set-state-in-effect` at L20, unused `recentSearches`, `t`, `Clock`, `HelpCircle`.
  - Remaining errors across 15+ files: `@typescript-eslint/no-explicit-any`, `@typescript-eslint/no-unused-vars`, `@typescript-eslint/ban-ts-comment`, `react-refresh/only-export-components`.

### 1.5 Frontend Production Build (`cd client && npm run build` → `vite build`)
- **Status:** **PASS** (exit code `0`, `32.50s`, `2282 modules transformed`)
- **Bundle Output:**
  - `dist/assets/index-DJPe7DNX.js`: `317.46 kB` (`104.10 kB` gzip) — meets <250 KB gzip initial entry target.
  - Lazy route chunks: `LiveTrackingScreen` (`62.10 kB` gzip), `vendor-leaflet` (`44.81 kB` gzip), `vendor-motion` (`44.33 kB` gzip), `vendor-react` (`25.07 kB` gzip), `TicketViewScreen` (`7.30 kB` gzip), `AdminDashboard` (`6.27 kB` gzip).
- **Caveat:** `vite build` does not execute `tsc -b` or `eslint`, masking all 5 TS errors and 85 ESLint errors.

### 1.6 Dependency Security Audits (`npm audit`)
- **Server (`cd server && npm audit`):** **FAIL** — `27 vulnerabilities` (`3 critical`, `17 high`, `5 moderate`, `2 low`). Production critical/high packages include `proxy-addr`, `body-parser`, `compression`, `engine.io`, `joi`, `multer`, `path-to-regexp`, `socket.io-parser`, `ws`.
- **Client (`cd client && npm audit`):** **FAIL** — `29 vulnerabilities` (`2 critical`, `19 high`, `7 moderate`, `1 low`). Critical packages: `@capacitor/android` (`8.0.0 - 8.3.4`), `tar` (`<=7.5.20`).

---

## 2. Blocked / Unexecuted Test Categories

| Test Category | Status | Blocker / Reason |
| :--- | :--- | :--- |
| Backend API / Auth / RBAC Integration Tests | `NOT STARTED` | No integration test suite exists (`supertest` not installed); Docker Postgres/Redis daemon stopped. |
| Database Schema & TimescaleDB Migration Tests | `BLOCKED` | Docker daemon (`dockerDesktopLinuxEngine`) not running; `psql` not installed locally. |
| Frontend Component / Unit Tests | `NOT STARTED` | No test runner (`vitest` / `@testing-library/react`) configured in `client/package.json`. |
| End-to-End Tests (Playwright) | `NOT STARTED` | Playwright not installed or configured. |
| Load & Stress Tests (k6) | `BLOCKED` | `k6` not installed locally; `tests/load/k6-gps-simulation.js` targets wrong HTTP path (`/api/buses/sim-health`). |
| Chaos Tests | `NOT STARTED` | Existing `server/src/utils/chaos-test-*.ts` are simulated console-log mocks, not live fault-injection tests. |
