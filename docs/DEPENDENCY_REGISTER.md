# DEPENDENCY_REGISTER.md

**Last Updated:** 2026-11-28

---

## 1. Critical External & Institutional Dependencies

| ID | Dependency | Required By | Current State | Impact if Delayed | Owner / Mitigation |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **EXT-01** | **Haryana Roadways / State Transport AIS-140 GPS Data-Sharing Agreement** + Feed Protocol/Credentials | Month 4 (Gate G2) | `[UNKNOWN — REQUIRES INVESTIGATION]` (Not present in repo) | **CRITICAL:** Blocks real bus live tracking across Phase 2–4 | Initiate discussions in Month 1; build driver/conductor GPS fallback app in Phase 2 |
| **EXT-02** | **Official Master Data (Fleet List, IMEI-to-Bus Mapping, Depots, Stops with Coords, Official Timetables)** | Month 4 | `[UNKNOWN — REQUIRES INVESTIGATION]` (Currently relies on 23 scraped PDFs & 19-city map) | High: Wrong routes, unmapped IMEIs, inaccurate ETAs | Automated PDF import exists as interim; build depot staff route reconciliation UI |
| **EXT-03** | **DLT-Registered SMS Gateway (Fast2SMS / MSG91 / Gupshup) + Approved Templates** | Month 1–3 (Production auth) | Mock mode locally; `sms.service.ts` lacks Gupshup/Twilio & fallback provider wiring | Blocks real phone OTP delivery & SMS SOS alerts | Register Principal Entity + DLT templates; configure primary + fallback provider |
| **EXT-04** | **Haryana Dial 112 Emergency Integration API / Protocol** | Month 7 (Phase 3) | `[UNKNOWN — REQUIRES INVESTIGATION]` (Backend only generates random `HR112-*` string) | SOS alerts logged only internally unless Dial 112 API or official escalation channel exists | Coordinate with Dial 112 Haryana; retain `tel:112` + SMS fallback |
| **EXT-05** | **Cloud Infrastructure Account (AWS Mumbai/Hyderabad, Azure Pune, or MeitY-empanelled) + Budget Approval** | Month 2 (Phase 1) | Not provisioned | Blocks Terraform staging, K8s cluster, and managed data tiers | Approve cloud provider & Month 2–6 staging budget (₹1–1.5 L/mo) |
| **EXT-06** | **CERT-In Empanelled Security Auditor** | Month 8 (Gate G3) | Not engaged | Blocks official state government launch | Engage auditor early in Phase 3; pre-scan with OWASP ZAP & `npm audit` |
| **EXT-07** | **Official Google Play Developer Account & Firebase (FCM) Project** | Month 7–9 (Phase 3) | `google-services.json` absent; `applicationId` is `com.example.hrbus` | Blocks official Play Store app distribution & push notifications | Secure Haryana Roadways Play Store org account and Firebase project |
| **EXT-08** | **Official Roadways Booking / Payment API (Conditional)** | Month 7+ (Deferred by default) | Not available | Ticket payment stays deferred per roadmap Section 8 | Keep digital ticket QR/booking gated unless official Roadways API is provided |

---

## 2. Internal Technical & Environment Dependencies

| ID | Dependency | Required By | Current State | Resolution Path |
| :--- | :--- | :--- | :--- | :--- |
| **INT-01** | **MapMyIndia / JWT Key Rotation & User Approval for `git filter-repo` Force-Push** | Month 1 Week 1 (`M1-T01`, `M1-T02`) | `BLOCKED` (Secrets remain in git history `8edc83d` & `client/.env`) | Rotate keys externally; obtain explicit approval to rewrite history |
| **INT-02** | **Running Docker Engine (`dockerDesktopLinuxEngine`) + Local Tooling (`k6`, `terraform`, `helm`, `psql`)** | Month 1 (`M1-T14`) & Month 2+ | Docker installed (`29.6.1`) but daemon stopped; `k6`/`terraform`/`helm`/`psql` missing | Start Docker Desktop for compose tests; install `k6`/`terraform`/`helm` before Phase 1/2 gates |
| **INT-03** | **Authoritative PostgreSQL / TimescaleDB Schema Resolution (`db-schema.ts` vs `init.sql`)** | Month 1 (`M1-T07`) | `[CONFLICT — REQUIRES RESOLUTION]` | Consolidate into single versioned schema with consistent column names |
| **INT-04** | **Worker → Redis → Socket.io Pub/Sub Event Bridge** | Month 1 (`M1-T08`) | `BROKEN` (Worker buffers locally in-memory) | Wire Redis Pub/Sub & `bus_locations` hash sync between worker and backend pods |
| **INT-05** | **Client TypeScript/ESLint/API Contract Repair** | Month 1 (`M1-T09`, `M1-T10`) | `BROKEN` (5 `tsc -b` errors, 85 lint errors, missing `/api` prefixes & Bearer tokens) | Align `services.ts` & pages with backend routes and JWT interceptors |
