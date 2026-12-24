# Evidence Register - DIVA Sovereign Core

This file maps every operational, security, and compliance claim to verifiable repository or runtime evidence.

| ID | Control / Claim | Constitution Ref | Status | Evidence | Last Verified (UTC) |
| --- | --- | --- | --- | --- | --- |
| EV-001 | Operational Governance Constitution adopted | Articles 1-13 | VERIFIED | `CONSTITUTION.md` | 2026-12-24 |
| EV-002 | Baseline D1 database restore drill (`diva-db-new` -> `diva-restore-test`) completed (~66s RTO, 164 tables restored, export SHA-256 verified) | Article 10 | VERIFIED | `RESTORE-DRILL.md` (`RD-2026-001`) | 2026-12-24 |
| EV-003 | Isolated test environment cleanup (`diva-restore-test` deleted, local SQL dump removed, `wrangler.toml` restored) | Article 10 | VERIFIED | `RESTORE-DRILL.md` (`RD-2026-001`) | 2026-12-24 |
| EV-004 | Tenant isolation verification | Article 7 | PARTIAL | Sandbox isolation enforced on `/api/v2/sentinel/logs` (`403 Forbidden` via `SANDBOX_FORBIDDEN` guard in `server.ts:855`, `1527`); full two-tenant `ak_live_` check pending | 2026-12-24 |
| EV-005 | Audit log integrity check (`/api/v2/sentinel/logs` access control) | Article 9 | VERIFIED | Removed from `isPublicRoute` (`server.ts:561`); anonymous returns `401 Unauthorized`, sandbox returns `403 Forbidden`. Version `68aee817-1ddc-4f88-8837-391b69b2642b` | 2026-12-24 |
| EV-006 | UUID & Authentication hardening | Articles 6-7 | DOCUMENTED | Linked to hardening documentation (`docs/AUDIT_READINESS_SUMMARY.md`; attach exact commit SHA if separate) | 2026-12-24 |
| EV-007 | Full `isPublicRoute` allowlist audit & critical route lockdown | Article 7 / 9 | VERIFIED | `RD-2026-003`: Removed 12 critical routes from `isPublicRoute` (`server.ts:558-600`); verified `401`/`403` via live `curl`. Version `93305f13-e92e-405e-bd91-68fffa9833a8` | 2026-12-24 |

## RD-2026-002: `/api/v2/sentinel/logs` Authentication & Sandbox Isolation Remediation

- **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-24T06:59:30.151Z`
- **Production Version ID:** `68aee817-1ddc-4f88-8837-391b69b2642b`
- **Bundle SHA-256:** `8f0300a36fbad87b5ce8480966213037eccb586ede93cff6b212a701e9be606e`
- **Findings & Fixes:**
  1. **Unauthenticated Exposure:** Removed `/api/v2/sentinel/logs` from `isPublicRoute` (`server.ts:561`). Anonymous requests now return `401 Unauthorized` (previously `200 OK`).
  2. **Sandbox Token Access:** Added `SANDBOX_FORBIDDEN` guard blocking `ak_live_sbx_` tokens in both handlers (`server.ts:855`, `server.ts:1527`). Sandbox requests now return `403 Forbidden` (previously `200 OK`).

## RD-2026-003: Full `isPublicRoute` Audit & Critical Route Lockdown

- **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-24T07:14:18.256Z`
- **Production Version ID:** `93305f13-e92e-405e-bd91-68fffa9833a8`
- **Bundle SHA-256:** `73f6ddbe96b958f418afa07cf2e91ac6b73c38c7fdfbabffb6490a7bc056ec2`
- **Summary:** Audited the entire `isPublicRoute` allowlist (`server.ts:558-600`) and removed 12 critical/sensitive routes from public access: `/api/v1/terminal/exec`, `/api/analytics/live`, `/api/system/audit`, `/api/v1/contracts`, `/api/v1/compliance`, `/api/ai/manufacturer`, `/api/runtime/run`, `/api/ai/self-evolve`, `/api/factory/build`, `/api/factory/generate`, `/api/factory/components`, and `/api/v1/security/tenant-policy`.
- **Live Verification (`curl`):**
  - `/api/v1/terminal/exec` -> `HTTP 401`
  - `/api/system/audit` -> `HTTP 401`
  - `/api/analytics/live` -> `HTTP 401`
  - `/api/v1/security/tenant-policy` -> `HTTP 401`
  - `/api/ai/self-evolve` -> `HTTP 403`

