# RESEARCH_NOTES.md

**Last Updated:** 2026-11-28

---

## 1. Timetable & Static Dataset Observations

- **PDF Source Corpus:** 23 PDF files present on disk in `Data-Pdfs/` (untracked in `HEAD`, purged from HEAD in `fa8649a`), processed by `ingest_pdfs.py` into staging/production tables and `server/migrations/001_pdf_schedule_data.sql` (documented as 8,703 new bus routes in commit `e6c044c`).
- **Legacy CSV / Static Constants:** `timetable.csv` (827 lines) at repo root and `client/src/constants/data.js` (2,147 lines) at client side contain overlapping static Haryana town/route tables.
- **Data Integrity Gap:** Live database row counts and duplicate/missing-value distributions inside `bus_schedule` are `[UNKNOWN — REQUIRES INVESTIGATION]` because PostgreSQL/Docker is not running locally.

## 2. Map-Matching & ETA Model Research Status (Section 7 Compliance)

- **Current ETA Implementation (`server/src/services/eta.service.ts`):** Heuristic `ETA v1` rule using blended current speed (60%) + peak/off-peak baseline (`35` or `48 km/h`) over Haversine distances between 19 hardcoded city waypoints. Not yet validated against ground-truth bus arrival timestamps.
- **Current Map-Matching (`server/src/services/map-matching.service.ts`):** Euclidean projection onto straight-line segments between waypoints (`snapToSegment`), not road-network snapping (OSRM/Valhalla planned for Month 5).
- **Planned ML ETA v2 (Phase 3–4):** `NOT STARTED`. Will follow Section 7 accuracy protocol (original data provenance, temporal train/test split, zero leakage, reproducible hyperparameters/seeds, controlled baseline comparison vs ETA v1) once >=2–3 months of live pilot AIS-140 history is accumulated.
