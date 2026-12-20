# SECURITY_AUDIT.md

**Audit Date:** 2026-11-28  
**Compliance Benchmark:** CERT-In Guidelines (6-hr incident reporting, vulnerability remediation), DPDP Act (India), OWASP Top 10 / API Top 10  
**Overall Verdict:** **FAIL — NOT PRODUCTION-SAFE (Critical & High Findings Open)**

---

## 1. Critical & High Security Findings (Verified With Evidence)

### SEC-01 [CRITICAL]: Live Secrets & Credentials Exposed in Git History and Local Env
- **Evidence:**
  - `git log --all --stat -- "server/.env"` confirms commit `8edc83d7ff27f02f198e7db58f4a9e47c775d307` (and ancestors `8bbd716`, `a1f63c9`) are reachable in `origin/main`, `origin/master`, and `ui-redesign` and contain non-placeholder `MAPMYINDIA_REST_KEY` (len 32), `MAPMYINDIA_CLIENT_ID` (len 96), `MAPMYINDIA_CLIENT_SECRET` (len 108), `JWT_SECRET` (len 36), and `JWT_REFRESH_SECRET` (len 40).
  - Untracked `client/.env` on disk still contains `VITE_MAPMYINDIA_KEY`, `VITE_MAPMYINDIA_CLIENT_ID`, and `VITE_MAPMYINDIA_CLIENT_SECRET` (any `VITE_*` key is compiled verbatim into `client/dist/` JS bundles!).
- **Required Remediation:** Rotate all MapMyIndia keys and JWT secrets externally; remove `VITE_MAPMYINDIA_*` client secrets; obtain user authorization to scrub git history (`git filter-repo`) and force-push; enable GitHub Secret Scanning & Push Protection.

### SEC-02 [CRITICAL]: Unauthenticated GPS Telemetry Injection (`POST /api/buses/ingest/ais140`)
- **Evidence:** `server/src/routes/bus.routes.ts` L52–65 exposes `router.post('/ingest/ais140', ...)` with **no authentication, no API key / mTLS / HMAC signature verification, and no rate limiter beyond the global 1500/15m IP limiter**.
- **Impact:** Any unauthenticated actor can spoof fleet positions, inject false `emergencyStatus` packets, poison `bus_location_history`, and hijack `bus_live_state`.

### SEC-03 [HIGH]: Hardcoded JWT Fallback Secrets & Insecure Docker/K8s Credentials
- **Evidence:**
  - `server/src/routes/ticket.routes.ts` L24 signs QR HMACs using `process.env.JWT_SECRET || 'hr_tracker_ticket_secret'`, bypassing `getJwtSecret()` fail-fast validation.
  - `server/src/middleware/auth.middleware.ts` L26, L37 retain hardcoded fallback secrets when `NODE_ENV !== 'production'`.
  - `docker-compose.yml` L111–112 defaults `JWT_SECRET` and `JWT_REFRESH_SECRET` to known literals (`hr_tracker_production_scale_jwt_secret_32_chars_min!`) even when `NODE_ENV=production`.
  - `k8s/core_infra.yaml` L32–34 & `k8s/security_dr.yaml` L50–52 hardcode `POSTGRES_PASSWORD=password`; `k8s/streaming_infra.yaml` L70 & `docker-compose.yml` L53 hardcode `EMQX_DASHBOARD__ADMIN_PASSWORD=public`; `mosquitto/config/mosquitto.conf` L6 sets `allow_anonymous true`.

### SEC-04 [HIGH]: Refresh Token Non-Rotation & Stale Privilege Persistence
- **Evidence:** `server/src/routes/auth.routes.ts` L203–229 (`POST /api/auth/refresh`):
  - Does not store, rotate, or revoke refresh tokens in Redis/PostgreSQL (leaked 30-day refresh token cannot be invalidated).
  - Issues new access tokens using `decoded.role` from the old JWT **without re-querying `staff` or checking `is_active`**. A terminated or demoted staff member retains `state_admin` / `depot_admin` privileges for 30 days.

### SEC-05 [HIGH]: Client-Controlled Ticket Fare & Input Validation Gaps
- **Evidence:**
  - `server/src/routes/ticket.routes.ts` L11–32 accepts `fare_amount` directly from `req.body` without validating sign/bounds or calculating against server tariffs. A user can buy tickets for `0.01` or negative amounts.
  - `server/src/routes/admin.routes.ts` L92 (`POST /api/admin/staff`) does not validate `role` against allowed `UserRole` enum values (`depot_staff`, `depot_admin`, `state_admin`) and leaks raw `err.message` on 500.
  - `server/src/routes/complaint.routes.ts` L46 (`PATCH /:id/status`) does not validate `status` enum values or `parseInt(id, 10)` (`NaN` safety).
  - `server/src/routes/sos.routes.ts` L13 trusts `user_id` from `req.body` and does not validate `lat`/`lng` numeric bounds.
  - `server/src/routes/user.routes.ts` L40 (`PUT /me`) accepts unvalidated `name`/`email`.
  - `server/src/routes/faq.routes.ts` L39 (`POST /:id/reply`) spreads `...req.body` directly into stored JSONB without schema filtering.

### SEC-06 [HIGH]: Incomplete DPDP Act "Right to Be Forgotten" & Admin Login Mismatch
- **Evidence:**
  - `server/src/routes/user.routes.ts` L52–57 (`DELETE /api/users/me`) deletes rows from `recent_routes` and `users`, leaving user PII (phone numbers, user IDs, complaints, tickets, emergency contacts) in `complaints`, `tickets`, `sos_alerts`, and `admin_audit_logs`.
  - `client/src/features/auth/AdminLoginScreen.tsx` L55 collects `employeeId` in the UI, never sends or verifies it with the backend, and displays a "Dev Mode Credentials" warning banner with incorrect DB instructions (`is_admin = true` / auto-create) on the login screen.

### SEC-07 [HIGH]: Known Vulnerable Dependencies (`npm audit`)
- **Backend (`27` total: `3 critical`, `17 high`, `5 moderate`, `2 low`):**
  - Critical: `proxy-addr <=2.0.7` (prod via Express), `tinypool <=2.1.1`, `vitest <=4.1.10`.
  - High (prod): `body-parser`, `compression`, `engine.io`, `joi <=17.13.8` (prototype pollution/ReDoS), `multer <=2.4.0`, `path-to-regexp`, `socket.io-parser`, `ws`, `zod <4.6.6`.
- **Client (`29` total: `2 critical`, `19 high`, `7 moderate`, `1 low`):**
  - Critical: `@capacitor/android 8.0.0 - 8.3.4` (`GHSA-rvm3-566m-v7fv` — remote content loaded at app origin via internal HTTP proxy), `tar <=7.5.20`.
  - High: `axios 1.0.0 - 1.19.0`, `react-router` / `react-router-dom`, `socket.io-parser`, `ws`, `zod`, `@xmldom/xmldom`.

### SEC-08 [MEDIUM]: Android & HTTP Hardening Gaps
- **Evidence:**
  - `client/android/app/src/main/AndroidManifest.xml` sets `android:usesCleartextTraffic="true"` and `android:allowBackup="true"`.
  - `client/capacitor.config.ts` sets `androidScheme: 'http'`.
  - `server/src/index.ts` L64 sets `helmet({ contentSecurityPolicy: false })` (CSP disabled) and lacks `app.set('trust proxy', 1)` behind NGINX/Ingress (which breaks IP-based `express-rate-limit` accuracy when `X-Forwarded-For` is used!).
  - `client/nginx.conf` lacks `Content-Security-Policy`, `Referrer-Policy`, and `Strict-Transport-Security` (when behind TLS), and uses deprecated `X-XSS-Protection`.
  - `server/src/routes/auth.routes.ts` OTP rate limiting relies on Redis (`fallbackStore` in-memory when Redis is down — ineffective across multiple pods) and has a comment/code mismatch (`5` vs comment `3`).

---

## 2. Passing / Mitigated Controls Verified

- Server-side `staff` table lookup in `auth.routes.ts` L129–150 prevents client `isAdmin` self-granting on `/verify-otp`.
- `isDevOtpAllowed()` in `auth.routes.ts` L15–17 disables `123456` bypass when `NODE_ENV === 'production'` or `ALLOW_DEV_OTP !== 'true'`.
- Write routes in `admin.routes.ts`, `bus.routes.ts`, `complaint.routes.ts`, `faq.routes.ts`, `notification.routes.ts`, `schedule.routes.ts`, and `ticket.routes.ts` enforce `authMiddleware` + RBAC (`staffMiddleware`/`adminMiddleware`/`stateAdminMiddleware`) and log to `admin_audit_logs`.
- Ticket listing (`GET /api/tickets/:user_id`) checks `isOwner || isStaff`.
- All checked SQL queries in active `server/src/routes/*.ts` and `server/src/services/db.service.ts` use parameterized queries (`$1, $2...`) — **no SQL injection found in active API routes** (legacy `server/src/utils/generate_sql.ts` builds raw SQL string literals and must be retired).
