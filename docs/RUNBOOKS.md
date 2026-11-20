# Operational Runbooks & Disaster Recovery Protocols

This document outlines the standard operating procedures (SOPs) for the Haryana Roadways (HR) Bus Tracker platform to ensure **99.9% monthly uptime** (<= 43 minutes downtime/month) and strict CERT-In incident reporting compliance.

---

## Runbook 01: CERT-In Mandatory 6-Hour Security Incident Reporting

### Severity Levels
- **Sev-1 (Critical)**: Active credential exposure, unauthorized admin access, data breach of citizen PII, service disruption affecting > 25% of depots.
- **Sev-2 (High)**: Bypass of rate limits, failure of SMS gateway, single depot outage.

### Escalation Protocol
1. **Immediate Triage (0 - 30 minutes)**:
   - Identify affected subsystem (Auth, Ingestion, Database, WebSocket).
   - Revoke compromised credentials immediately in Cloud Secrets Manager.
   - Restrict offending IP ranges at Cloudflare WAF.
2. **Containment (30 - 120 minutes)**:
   - Roll back to last verified immutable container release if vulnerability originated in code.
   - For database breaches: Rotate all database passwords, terminate active pool connections via `pg_terminate_backend`.
3. **Regulatory Notification (Within 6 Hours)**:
   - As mandated by Indian CERT-In directions under Section 70B of the IT Act 2000, report incident details to `incident@cert-in.org.in`.
   - Provide: Incident type, affected IP/Domain, timeline, impact assessment, and remedial actions taken.

---

## Runbook 02: AIS-140 GPS Feed Ingestion Failure / Kafka Lag Spike

### Symptoms
- Ingestion worker lag on Kafka topic `gps.raw` exceeds 10,000 messages.
- Live positions on passenger app are older than 30 seconds.

### Diagnostic Steps
1. Check Kafka consumer group status:
   ```bash
   kafka-consumer-groups.sh --bootstrap-server localhost:9092 --describe --group hr-ingestion-group
   ```
2. Check TimescaleDB write latency:
   ```sql
   SELECT pid, now() - query_start AS duration, query FROM pg_stat_activity WHERE state != 'idle';
   ```

### Remediation
1. **Scale Ingestion Workers**:
   - In Kubernetes, immediately scale worker deployment:
     ```bash
     kubectl scale deployment worker -n hr-tracker --replicas=8
     ```
2. **Database Write Bottleneck**:
   - Verify TimescaleDB chunk compression policy is running during off-peak hours.
   - Temporarily increase `BATCH_SIZE` from 500 to 1,500 in worker environment.
3. **Fallback to Polling**:
   - If WebSockets degrade, client apps automatically fall back to HTTP polling (`GET /api/buses/live?routeId=...`) every 15s.

---

## Runbook 03: Redis Node Failure / Failover Drill

### Symptoms
- Health probe `/health/ready` returns 503 (`redis: down`).
- Live tracking rooms stop broadcasting diffs.

### Diagnostic Steps
1. Execute Redis ping:
   ```bash
   docker exec -it hr_redis redis-cli ping
   ```
2. Check Redis memory usage:
   ```bash
   docker exec -it hr_redis redis-cli info memory
   ```

### Remediation
1. The Express backend has an **in-memory fallback store (`fallbackStore`)** that automatically retains OTP states and bus caches if Redis becomes unreachable.
2. Restart Redis container / initiate managed Redis Sentinel failover.
3. Backend will reconnect automatically with exponential backoff.

---

## Runbook 04: Database Recovery & Failover (RPO 15 min, RTO 1 hour)

### Recovery Point Objective (RPO): 15 minutes
### Recovery Time Objective (RTO): 1 hour

### Failover Procedure:
1. Promote read replica to primary:
   ```bash
   # On PostgreSQL replica
   touch /tmp/pg_promote
   # Or using patroni / managed cloud console: Promote to Primary
   ```
2. Update Kubernetes ConfigMap `hr-backend-config` with the new primary connection string.
3. Perform rolling restart of backend pods:
   ```bash
   kubectl rollout restart deployment/backend -n hr-tracker
   ```
4. Verify `/health/ready` returns HTTP 200.

---

## Runbook 05: OTP SMS Fraud / Anti-Pumping Defense

### Symptoms
- Spike in `/api/auth/send-otp` calls from distributed bot IPs.
- Rapid consumption of SMS gateway credits.

### Automated Defenses Already Built-In:
1. **IP Rate Limiting**: Max 10 OTP requests per IP per 15 minutes.
2. **Phone Rate Limiting**: Max 5 requests per 15 minutes per phone number.
3. **Payload Inspection**: Rejects any non-standard body payloads.

### Emergency Manual Intervention:
1. Engage CAPTCHA mode at Cloudflare WAF for path `/api/auth/send-otp`.
2. Temporarily switch `SMS_PROVIDER=mock` if malicious toll fraud target detected.
