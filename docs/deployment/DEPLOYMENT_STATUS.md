# DEPLOYMENT_STATUS.md

**Last Updated:** 2026-11-28

---

## 1. Environments Overview

| Environment | Roadmap Target | Current Repository / Operational State | Status |
| :--- | :--- | :--- | :--- |
| **Local (`docker-compose.yml`)** | 1-command local stack (TimescaleDB, Redis, EMQX, Kafka, Worker, Backend, Frontend) | `docker-compose.yml` exists, **but** `ingestion_worker` (`npm run worker` → nonexistent `src/ingestion-worker.ts`) and hardcoded default JWT secrets fail G0 requirements. Docker daemon was stopped during baseline audit. | `NOT VERIFIED / BROKEN WORKER` |
| **Dev (Cloud)** | Terraform + Helm/Kustomize + Argo CD (Month 2) | No Terraform, Helm, or Argo CD files exist. | `NOT STARTED` |
| **Staging (Cloud)** | Terraform + Helm/Kustomize + Argo CD (Months 2–3, Gate G1) | `.github/workflows/main.yml` builds & pushes `backend` and `frontend` GHCR images on push to `main`/`master`; no staging cluster deployment exists. | `NOT STARTED` |
| **Production (Cloud)** | 3-AZ Indian region K8s, WAF, CDN, DR (Months 9–12) | `k8s/*.yaml` draft manifests contain hardcoded DB/EMQX passwords, broken Kafka `KAFKA_CFG_NODE_ID`, standalone non-clustered Redis pods, missing ConfigMap/Secret definitions, and missing Ingress TLS. | `NOT STARTED (Drafts Invalid)` |

## 2. Production Readiness Verdict
- **NOT PRODUCTION-READY.** No deployment to staging or production is authorized until Gate G0 (Safe) and Gate G1 (Factory) pass with verified evidence.
