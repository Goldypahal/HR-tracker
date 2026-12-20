# NEXT_ACTIONS.md

**Last Updated:** 2026-11-28  
**Current Priority Milestone:** **Month 1 — Phase 0: Stabilize & Secure (Gate G0 — Safe)**

---

## 1. Immediate Decisions & Approvals Needed From User (Before Execution)

1. **[APPROVAL REQUIRED — `M1-T01` / `M1-T02`]:**
   - Confirm whether MapMyIndia keys (`MAPMYINDIA_*` / `VITE_MAPMYINDIA_*`) and JWT secrets from commit `8edc83d` and `client/.env` have been rotated externally (or authorize removing `client/.env` MapMyIndia secrets while keeping OSM fallback).
   - Authorize rewriting git history (`git filter-repo` to purge `.env`, `node_modules`, `Data-Pdfs`, `.idea`) and force-pushing (`ui-redesign`, `main`, `master`), plus enabling GitHub Secret Scanning & Push Protection.
2. **[APPROVAL REQUIRED — `M1-T11`]:**
   - Confirm deletion/cleanup of unused legacy frontend files (`AuthContext.jsx`, `LanguageContext.jsx`, `MapContext.tsx`, `MapView.tsx`, `RoutePlanner.tsx`, `SearchBar.tsx`, `Sidebar.tsx`, `LoginModal.tsx`, `GoogleAccountSelectModal.tsx`, `TrackingModeSelector.tsx`, `TrackingToggle.tsx`, `DevLocationSpoofer.tsx`, `HomePage.jsx`, `components/common`, `components/mobile_ui/RouteDetailsScreen.tsx`, `client/errors.txt`) and obsolete `server/src/utils/` scripts (`init.sql`, `bulk_import.ts` references, etc.).
3. **[ENVIRONMENT ACTION — `M1-T14`]:**
   - Start Docker Desktop if local `docker compose up` verification is desired on this workstation.
4. **[EXTERNAL ACTION — `EXT-01`]:**
   - Initiate official meeting/agreement request with Haryana Roadways / State Transport Department for the AIS-140 GPS feed & master fleet/IMEI/stop data (Month 1 critical path for Phase 2).

---

## 2. Prioritized Engineering Queue (Month 1 — Weeks 1–4)

| Priority | Task ID | Action | Dependencies | Acceptance Criteria |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `M1-T01`, `M1-T02` | Rotate secrets, scrub `client/.env`, run `git filter-repo` & force-push | User approval | Zero secrets in git tree or history |
| 2 | `M1-T03` | Remove hardcoded JWT fallbacks (`auth.middleware.ts`, `ticket.routes.ts`, `docker-compose.yml`) | None | Server fails fast when `JWT_SECRET` / `JWT_REFRESH_SECRET` unset |
| 3 | `M1-T04` | Secure `POST /api/buses/ingest/ais140` with auth/API key + fix critical/high prod CVEs | None | Unauthenticated ingest returns `401/403`; clean runtime audit |
| 4 | `M1-T05`, `M1-T06` | Refresh token rotation + `staff.is_active` check + `employeeId` verification + server-side fare calc + route Zod/Joi validation | None | Deactivated staff locked out; fare tampering impossible |
| 5 | `M1-T07`, `M1-T08` | Unify DB schema (`buses` column casing) + fix `worker`/`simulate` scripts + Redis Pub/Sub bridge (`worker` → `socket.service.ts` + `bus_locations`) | None | Worker processes AIS-140 packets into DB, Redis, and Socket.io rooms |
| 6 | `M1-T09`, `M1-T10` | Fix all 5 client `tsc -b` errors, 85 ESLint errors, `services.ts` `/api` paths, Bearer headers, and user reload hydration | `M1-T05`, `M1-T06` | `tsc -b` exit 0; `eslint` exit 0; authenticated flows functional |
| 7 | `M1-T11`–`M1-T14` | Clean dead legacy files, add Supertest API integration suite, enforce strict CI in `.github/workflows/main.yml`, verify `docker compose up` | User approval + Docker running | Root CI green; Gate G0 checklist 100% verified |
