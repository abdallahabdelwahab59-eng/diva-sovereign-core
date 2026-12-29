<!-- SPDX-License-Identifier: MIT -->
# SOC 2 Type I / II Readiness Mapping (Self-Mapped)

> **Status:** `SELF-MAPPED / EVIDENCE-BACKED` (not an independent CPA audit report).
> **Scope:** `diva-core.com` (Edge Runtime & D1) and `diva-sovereign-core` (Public Trust Center).
> **Infrastructure Sub-processor:** Cloudflare Workers & D1 (covered by Cloudflare's independent SOC 2 Type II & ISO 27001 attestations).

This document maps **AICPA Trust Services Criteria (TSC)** to live, verifiable operational controls and evidence records maintained in [`EVIDENCE.md`](./EVIDENCE.md).

---

## 1. Security (Common Criteria)

| TSC Ref | Control Objective | Implementation & Evidence | Status |
| :--- | :--- | :--- | :--- |
| **CC6.1** | Logical access security & least privilege | Strict operator vs. tenant-scoped RBAC (`EXECUTIVE` / `CLIENT`), Sovereign Founder override isolated via `env.FOUNDER_KEY`, and sandbox key blocking (`HTTP 403`) on sensitive routes (`EV-007`, `EV-011`, `EV-012`, `EV-013`, `EV-018`). | `EVIDENCE-BACKED` |
| **CC6.2** | Access lifecycle & credential expiration | Automated zero-touch lifecycle for `ak_live_sbx_*` keys (12h TTL + quota cap) via hourly Cron Trigger and hybrid ISO 8601 / Unix epoch parsing (`EV-019` / `RD-2026-014`). | `EVIDENCE-BACKED` |
| **CC6.6** | Boundary protection & tenant isolation | Multi-tenant logical isolation enforced in SQL queries (`WHERE tenant_id = ?`) across `diva_telemetry_logs` and APIs; live cross-tenant probes confirmed `0` leaked records (`EV-004`, `EV-009`, `EV-018`). | `EVIDENCE-BACKED` |
| **CC6.7** | Transmission security & encryption | End-to-end TLS 1.3 (`SSL Labs A+`, `HSTS` preload-ready), `Ed25519` + `SHA-256` response signing (`sovereignSeal`), and `AES-256-GCM` recovery vault (`EV-014`). | `VERIFIED` |
| **CC7.1** | Vulnerability & dependency management | Automated Snyk (`dependency-audit.yml`), GitHub CodeQL SAST, Gitleaks (`secret-scanning.yml`), and `ClusterFuzzLite`; `axios` (`CWE-178`) remediated with `0` open issues (`EV-016`, `EV-017`). | `VERIFIED` |
| **CC7.2** | Anomaly monitoring & audit logging | Immutable audit logging (`sovereignAuditLedger.ts`, `BLOCKED_SBX_TENANTS`), retention cleanup via Cron (`EV-010`), and RFC 9116 disclosure at `/.well-known/security.txt` (`EV-011`). | `EVIDENCE-BACKED` |
| **CC8.1** | Change management & release integrity | Dual-repository architecture, SHA-pinned CI workflows, `CycloneDX SBOM`, `release-manifest.json`, and `SLSA Level 3` provenance via Sigstore (`EV-015`). | `VERIFIED` |

---

## 2. Availability (A1)

| TSC Ref | Control Objective | Implementation & Evidence | Status |
| :--- | :--- | :--- | :--- |
| **A1.2** | Backup, recovery & business continuity | Full D1 restore drill completed (~66s RTO, 164 tables verified via SHA-256) and 2-of-3 encrypted `FOUNDER_KEY` vault drill verified across `A+B`, `A+C`, and `B+C` (`EV-002`, `EV-003`, `EV-014`, [`RESTORE-DRILL.md`](./RESTORE-DRILL.md), [`CONTINUITY.md`](./CONTINUITY.md)). | `EVIDENCE-BACKED` |

---

## 3. Privacy & Governance (P1)

| TSC Ref | Control Objective | Implementation & Evidence | Status |
| :--- | :--- | :--- | :--- |
| **P1.1** | Privacy notice, DPA & incident response | Public GDPR-aligned [`PRIVACY.md`](./PRIVACY.md), [`DPA.md`](./DPA.md), [`INCIDENT-RUNBOOK.md`](./INCIDENT-RUNBOOK.md), and coordinated disclosure SLAs in [`SECURITY.md`](./SECURITY.md). | `DOCUMENTED` |

---

## 4. Next Steps Toward Formal External Audit
- Attach automated CI evidence snapshots directly to [`OSPS_BASELINE.md`](./OSPS_BASELINE.md) and [`NIST_SSDF.md`](./NIST_SSDF.md).
- Raise **OpenSSF Scorecard** score from `6.7` to `8.0+`.
- Engage an accredited CPA firm for formal **SOC 2 Type I** attestation upon enterprise customer demand (or LOI).
