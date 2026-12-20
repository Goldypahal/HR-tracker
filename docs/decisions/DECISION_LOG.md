# DECISION_LOG.md

**Last Updated:** 2026-11-28

---

## ADR-001: Preserve Approved Stack (React + Capacitor + Node/TS + PG/Timescale + Redis + Kafka); Defer Flutter Rewrite
- **Date:** 2026-11-28
- **Status:** Accepted (Aligned with Roadmap §4 & §11)
- **Context:** `arch.md` and `docker/Dockerfile.flutter` describe a Flutter conversion, whereas the active codebase (`client/`, `server/`) uses React 19 + TypeScript + Vite + Capacitor 8 Android and Express 5 + TypeScript.
- **Decision:** Keep the existing React + Capacitor Android architecture for Year 1 and defer any Flutter rewrite (`docker/Dockerfile.flutter` should not be built or expanded).
- **Consequences:** Avoids 3–4 months of non-scale rewrite overhead and focuses engineering effort on security, ingestion reliability, and 1M DAU fan-out.

## ADR-002: Reject `README.md` Premature Phase Claims; Enforce Evidence-Based Gate Reset
- **Date:** 2026-11-28
- **Status:** Accepted
- **Context:** `README.md` (L126–128) and commit `07bad79` state Phases 0, 1, and 2 are "Achieved", while the initial audit revealed secrets in git history, broken client `tsc -b` / ESLint, unauthenticated GPS ingestion, missing worker-to-socket Redis Pub/Sub bridge, and zero Terraform/Helm/OTel/OSRM/Playwright implementation.
- **Decision:** Reset verified milestone completion to `0.0%` (`Month 0 Baseline`) and require verified test/audit evidence before marking any gate (`G0`–`G4`) complete.
- **Consequences:** Prevents deploying broken or insecure code under false completion status.

## ADR-003: Defer Payment Gateway; Gate Ticket Booking Behind Official Roadways API
- **Date:** 2026-11-28
- **Status:** Accepted (Aligned with Roadmap §8)
- **Context:** `BookingPage.tsx` and `ticket.routes.ts` implement an unverified mock payment flow where the client currently controls `fare_amount`.
- **Decision:** Immediately lock down `POST /api/tickets` against client fare manipulation (`M1-T06`) and defer real payment integration unless Haryana Roadways provides an official booking/payment API in Phase 3.
- **Consequences:** Prevents financial tampering and scope creep.

## ADR-004: Pending Decision — Authoritative Database Schema Consolidation (`db-schema.ts` vs `init.sql`)
- **Date:** 2026-11-28
- **Status:** Proposed (`[CONFLICT — REQUIRES RESOLUTION]` in Month 1 `M1-T07`)
- **Context:** `db-schema.ts` (active at runtime via `syncSchema()`) defines `bus_schedule` + `TEXT` bus IDs + `staff` + `admin_audit_logs` + `bus_live_state`, whereas `server/src/utils/init.sql` defines `bus_schedules` + `UUID` IDs + TimescaleDB compression/retention policies. Additionally, `db-schema.ts` unquoted identifiers (`busNo`, `gpsId`) mismatch `ingestion.worker.ts` quoted queries (`"busNo"`, `"gpsId"`).
- **Options:**
  1. Standardize on `db-schema.ts` table names (`bus_schedule`, `buses`, `staff`, `admin_audit_logs`, `bus_live_state`) ported into versioned SQL migrations (`node-pg-migrate`), add TimescaleDB compression/retention policies from `init.sql`, and normalize column casing to `snake_case` (retiring `init.sql`).
  2. Rewrite all active routes/workers to `init.sql` UUID schema.
- **Recommendation:** Option 1 — minimal blast radius on working routes while resolving the column-casing bug and eliminating duplicate schemas.
