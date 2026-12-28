# Incident Response Runbook - DIVA Sovereign Core

- **Document ID:** `IR-2026-001`
- **Constitution Ref:** Article 11 (Incident Response & Breach Notification)
- **Database / Runtime:** Cloudflare D1 (`diva-db-new`, `WEUR`) / Workers
- **Owner:** Solo Operator / Platform Security Lead
- **Reporting Channel:** `security@diva-core.com`
- **Last Updated (UTC):** `2026-12-24`

## 1. Severity Classification & Internal Response Targets (Best Effort)

> Note: Targets below are **internal best-effort operational objectives** for a solo operator model and do **not** constitute contractual SLA commitments until a dedicated on-call rotation is established.

| Level | Definition | Target Triage (Best Effort) | Containment Target (Best Effort) |
| --- | --- | --- | --- |
| **SEV-1 (Critical)** | Active cross-tenant data exposure, compromised production key, or total platform outage | <= 15 min | <= 1 hour |
| **SEV-2 (High)** | Degraded core API, authentication bypass on non-critical route, or isolated tenant outage | <= 30 min | <= 4 hours |
| **SEV-3 (Medium)** | Non-critical bug, elevated error rates, or sandbox anomaly | <= 4 hours | <= 24 hours |
| **SEV-4 (Low)** | Minor documentation, UI, or informational logging issue | Next business day | Scheduled |

## 2. Detection, Triage & Evidence Preservation

1. Identify anomaly via Sentinel logs (`/api/v2/sentinel/logs`), Cloudflare Workers telemetry, or external reports sent to `security@diva-core.com`.
2. **Preserve Evidence First:** Before revoking keys or closing routes, export and hash (`SHA-256`) the affected log entries, HTTP headers, `sovereignSeal` timestamps, and request payloads into an isolated snapshot so forensic context is never overwritten.
3. Confirm scope: affected endpoints, `tenant_id`(s), assign severity (`SEV-1` to `SEV-4`), and record exact UTC start time (`T0`).

## 3. Immediate Containment Procedures

1. **Compromised API Key:** Revoke or rotate the affected key immediately in `diva-db-new` (`api_keys` table, set `status = 'REVOKED'`) and issue a replacement.
2. **Exposed Endpoint / Route:** Remove route from `isPublicRoute` or apply `SANDBOX_FORBIDDEN` / scope guard in `server.ts`, redeploy immediately, and verify `401`/`403` via live `curl`.
3. **Database Corruption / Rollback:** Reference `RESTORE-DRILL.md` (`RD-2026-001`) to restore `diva-db-new` into an isolated target database and verify table counts + SHA-256 export integrity.

## 4. Notification Protocol (GDPR Processor / Controller Roles)

- **Internal Record:** Log all actions, Version IDs, Bundle SHA-256 hashes, preserved evidence hashes, and UTC timestamps.
- **Customer Notification (Processor Obligation):** As a Data Processor, DIVA Sovereign Core notifies affected Customers (Data Controllers) **without undue delay** (targeting within 24 hours of confirmed personal data breach) with scope, timeline, and mitigation steps.
- **Supervisory Authority (Controller Obligation):** Where applicable under GDPR Article 33, the Customer (Data Controller) remains responsible for notifying the relevant supervisory authority within **72 hours**. DIVA provides full technical details and cooperation to support that filing.

## 5. Recovery & Post-Mortem

1. Confirm full service restoration via live endpoint verification (`curl`) and integrity checks.
2. Document root cause, remediation diff, Production Version ID, and Bundle SHA-256.
3. Append remediation record (`RD-YYYY-NNN`) to `EVIDENCE.md`.

## 6. EU Cyber Resilience Act (CRA) — Article 14 Reporting Procedure (Preparedness)

> Note: This section documents the **internal readiness procedure** for actively exploited vulnerabilities or severe incidents. External submission via the **ENISA Single Reporting Platform** remains pending official portal onboarding.

- **24 Hours — Early Warning:** Initial assessment of whether the actively exploited vulnerability or severe incident has cross-border impact, prepared by `security@diva-core.com`.
- **72 Hours — Formal Notification:** Detailed technical summary, severity (`CVSS`), affected versions, and mitigation/patch status.
- **14 Days — Final Report:** Root-cause analysis, corrective actions, and final release identifier (`SLSA` / `SBOM` reference).
