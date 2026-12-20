# RISK_REGISTER.md

**Last Updated:** 2026-11-28

---

## 1. Combined Roadmap & Audit Risk Register

| ID | Risk Description | Likelihood | Impact | Source | Mitigation & Contingency |
| :--- | :--- | :---: | :---: | :--- | :--- |
| **RSK-01** | **AIS-140 official GPS feed access delayed or unavailable** | High | Critical | Roadmap §11 + Audit | Start Transport Dept talks in Month 1; prepare driver/conductor phone GPS fallback module in Month 4. |
| **RSK-02** | **Leaked credentials in public/shared git history exploited before rotation** | High | Critical | Audit (`SEC-01`) | Immediately rotate MapMyIndia & JWT keys, make repo private, purge history via `git filter-repo` upon authorization. |
| **RSK-03** | **Unauthenticated GPS injection (`POST /api/buses/ingest/ais140`) or client fare tampering (`POST /api/tickets`)** | High | Critical | Audit (`SEC-02`, `SEC-05`) | Lock ingest endpoint with device/gateway auth in M1 Week 1; enforce server-side fare computation in M1 Week 2. |
| **RSK-04** | **False sense of readiness due to `README.md` / commit `07bad79` claiming Phases 0–2 "Achieved"** | High | High | Audit (`DISCOVERY`) | Enforce strict Phase Gate evidence protocol (`G0`–`G4`); reset verified progress to 0% until tests/builds pass. |
| **RSK-05** | **Production deployment silently broken by worker path mismatch, DB column casing, and decoupled Socket/Redis state** | High | High | Audit (`TD-01`–`TD-03`) | Fix in Month 1 (`M1-T07`, `M1-T08`) and gate on real `docker compose` + Supertest integration verification. |
| **RSK-06** | **Broken frontend features & stale auth masking defects because CI omits `tsc -b` and `eslint`** | High | High | Audit (`TD-04`–`TD-07`) | Fix all TS/lint/API mismatches in Month 1 and enforce strict `tsc -b`, `eslint`, and Playwright E2E in CI. |
| **RSK-07** | **Poor real tracker quality (offline devices, wrong IMEI-to-bus mapping)** | High | High | Roadmap §11 | Build depot tracker-health dashboard; explicitly label `Scheduled Only` when live data is stale/absent; never fabricate ETA. |
| **RSK-08** | **Outdated or inconsistent timetable PDFs** | High | Medium | Roadmap §11 | Reconcile with official master data in M4; build depot staff schedule edit/audit tools. |
| **RSK-09** | **WebSocket fan-out overload at commute peaks (60k–180k sockets)** | Medium | High | Roadmap §11 + Audit | Fix client/server mismatch to route/stop subscriptions + 2s batch diffs + 15s HTTP polling fallback; run 3× k6 load tests before waves. |
| **RSK-10** | **OTP SMS toll fraud / bot pumping & MapMyIndia per-tile billing explosion** | Medium | High (Cost) | Roadmap §11 + Audit | Enforce Redis-backed per-phone/IP limits, CAPTCHA escalation, SMS spend alerts; migrate to self-hosted OSM vector tiles by Month 7. |
| **RSK-11** | **Scope creep (custom payment gateway, premature Flutter rewrite in `arch.md`)** | High | Medium | Roadmap §11 + Audit | Defer Flutter rewrite (`docker/Dockerfile.flutter` quarantined/deferred) and payments unless Roadways provides official booking API. |
| **RSK-12** | **Critical/High `npm audit` vulnerabilities (incl. Capacitor Android HTTP proxy CVE)** | Medium | High | Audit (`SEC-07`) | Upgrade vulnerable prod dependencies in Month 1 and fail CI on unresolved critical/high runtime CVEs. |
| **RSK-13** | **Hiring delays (DevOps/SRE, GPS/Data engineer) & single-person knowledge bottleneck** | Medium | High | Roadmap §10–11 | Write ADRs, runbooks, and modular docs from Month 1; begin SRE/backend hiring immediately. |
