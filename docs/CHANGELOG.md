# CHANGELOG.md

All notable repository changes, verified milestones, and releases will be documented in this file.

---

## [Baseline Audit — 2026-11-28] (`HEAD`: `fa8649a`)
### Audited
- Established project governance, 12-month execution roadmap, dependency/risk registers, and baseline test/security/architecture audit reports under `docs/`.
- Identified critical baseline gaps blocking Gate G0 (Safe): secrets in git history (`8edc83d`), unauthenticated GPS ingest route, broken worker script paths, broken worker-to-socket Redis Pub/Sub bridge, DB schema/casing conflict, 5 client `tsc -b` errors, 85 client ESLint errors, broken frontend API/auth contracts, and 56 total `npm audit` findings across `server/` and `client/`.

## [Pre-Audit Repository History]
- `fa8649a` (2026-11-20): Untracked `node_modules`, `dist`, `Data-Pdfs`, `.idea`; wired route stop lookup to ingestion worker; added `@socket.io/redis-adapter` in `server/src/index.ts`.
- `5ed60fe` (2026-11-20): AuthScreen OTP cleanup, SOS `/active` staff guard, schedule POST RBAC, SMS gateway errors, room-targeted socket service.
- `07bad79` (2026-11-20): Initial Phase 0–4 architecture scaffolding, removed `HR/` and `server/.env` from HEAD index, added Vitest tests, k8s manifests, k6 script, and `docs/RUNBOOKS.md`.
