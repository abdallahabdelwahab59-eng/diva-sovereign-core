# Incident Response Runbook - DIVA Sovereign Core

- **Document ID:** `IR-2026-001`
- **Constitution Ref:** Article 11 (Incident Response & Breach Notification)
- **Database / Runtime:** Cloudflare D1 (`diva-db-new`, `WEUR`) / Workers
- **Owner:** Solo Operator / Platform Security Lead
- **Last Updated (UTC):** `2026-12-24`

## 1. Severity Classification & Response SLAs

| Level | Definition | Target Triage | Containment Target |
| --- | --- | --- | --- |
| **SEV-1 (Critical)** | Active cross-tenant data exposure, compromised production key, or total platform outage | <= 15 min | <= 1 hour |
| **SEV-2 (High)** | Degraded core API, authentication bypass on non-critical route, or isolated tenant outage | <= 30 min | <= 4 hours |
| **SEV-3 (Medium)** | Non-critical bug, elevated error rates, or sandbox anomaly | <= 4 hours | <= 24 hours |
| **SEV-4 (Low)** | Minor documentation, UI, or informational logging issue | Next business day | Scheduled |

## 2. Detection & Triage

1. Identify anomaly via Sentinel logs (`/api/v2/sentinel/logs`), Cloudflare Workers telemetry, or external report.
2. Confirm scope: affected endpoints, `tenant_id`(s), HTTP status patterns, and `sovereignSeal` timestamps.
3. Assign severity (`SEV-1` to `SEV-4`) and record exact UTC start time (`T0`).

## 3. Immediate Containment Procedures

1. **Compromised API Key:** Revoke or rotate the affected key immediately in `diva-db-new` (`api_keys` table, set `status = 'REVOKED'`) and issue a replacement.
2. **Exposed Endpoint / Route:** Remove route from `isPublicRoute` or apply `SANDBOX_FORBIDDEN` / scope guard in `server.ts`, redeploy immediately, and verify `401`/`403` via live `curl`.
3. **Database Corruption / Rollback:** Reference `RESTORE-DRILL.md` (`RD-2026-001`) to restore `diva-db-new` into an isolated target database and verify table counts + SHA-256 export integrity.

## 4. Notification Protocol (GDPR Article 33 / 34)

- **Internal Record:** Log all actions, Version IDs, Bundle SHA-256 hashes, and UTC timestamps.
- **Affected Tenants:** Notify impacted tenants within **24 hours** of confirmed personal data breach with scope and mitigation steps.
- **Supervisory Authority (EU GDPR):** Submit initial breach notification within **72 hours** of awareness when required by GDPR Article 33.

## 5. Recovery & Post-Mortem

1. Confirm full service restoration via live endpoint verification (`curl`) and integrity checks.
2. Document root cause, remediation diff, Production Version ID, and Bundle SHA-256.
3. Append remediation record (`RD-YYYY-NNN`) to `EVIDENCE.md`.
