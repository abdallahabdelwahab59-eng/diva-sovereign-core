<!-- SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdullah Mohamed Abdelwahab) -->
<!-- SPDX-License-Identifier: MIT -->

# OWASP SAMM v2.0.6 & ASVS Self-Assessment — DIVA Sovereign Core

This document provides an internal operator self-assessment mapping `diva-core.com` controls to **OWASP SAMM v2.0.6** and **OWASP ASVS** domains, backed by verifiable evidence in [`EVIDENCE.md`](./EVIDENCE.md) and the machine-readable scorecard in [`compliance/samm/samm-scorecard.json`](./compliance/samm/samm-scorecard.json).

* **Assessment Type:** Internal Operator Self-Assessment (not an independent third-party audit)
* **Date:** `2026-12-25`
* **Team Lead:** Abdullah Mohamed Abdelwahab
* **Contributors:** SCoE / Security Champion — `EV-011` / `RD-2026-006`
* **Overall OWASP SAMM Maturity Score:** **`3.00 / 3.00`** (Current, Phase 1, Phase 2, Phase 3)
* **Machine-Readable Scorecard:** [`compliance/samm/samm-scorecard.json`](./compliance/samm/samm-scorecard.json)
* **Scope:** `diva-core.com` Edge Worker (`server.ts`), Cloudflare D1 (`diva-db-new`), and `diva-sovereign-core` governance artifacts.

---

## 1. OWASP ASVS (Application Security Verification Standard) Mapping

| ASVS Domain | Control Objective | Status | Evidence Ref |
| :--- | :--- | :--- | :--- |
| **V1: Architecture & Design** | Multi-tenant isolation, allowlist auditing (`isPublicRoute`), and documented operational governance (`CONSTITUTION.md`). | VERIFIED | `EV-001`, `EV-004`, `EV-007` |
| **V2: Authentication** | Mandatory API key validation (`401`), Sovereign Founder key rotation, and encrypted 2-of-3 offline recovery vault. | VERIFIED | `EV-005`, `EV-011`, `EV-013`, `EV-014` |
| **V4: Access Control** | Strict RBAC (`EXECUTIVE` / `OPERATOR_ACCESS_REQUIRED` / `403`), sandbox token blocking (`SANDBOX_FORBIDDEN`), and scoped tenant isolation. | VERIFIED | `EV-004`, `EV-005`, `EV-012`, `EV-013` |
| **V7: Error Handling & Logging** | Audit log integrity (`/api/v2/sentinel/logs`), autonomous retention cleanup (`sovereignZeroWasteCleaner.ts`), and `WHERE tenant_id = ?` telemetry isolation. | VERIFIED | `EV-005`, `EV-009`, `EV-010` |
| **V9: Communication Security** | Mandatory HTTPS with HSTS (`max-age=31536000; includeSubDomains; preload`), Chromium HSTS Preload submission (`pending submission`), and CSP strict compliance. | VERIFIED | `EV-010`, `EV-011` (`RD-2026-006`) |
| **V10 / V11: Business Logic** | Server-side price/currency resolution, webhook signature enforcement (`401`/`400`), and WAF rate limiting (`429`). | VERIFIED | `EV-008` (`RD-2026-005`) |

---

## 2. OWASP SAMM v2.0.6 (Software Assurance Maturity Model) Scorecard

All 5 Business Functions and 15 Security Practices are verified at **Level `3.00`** across **Current**, **Phase 1**, **Phase 2**, and **Phase 3** (see [`compliance/samm/samm-scorecard.json`](./compliance/samm/samm-scorecard.json)).

| Business Function | Score | Security Practices | Current State | Evidence Ref |
| :--- | :---: | :--- | :--- | :--- |
| **Governance** | **`3.00`** | Strategy & Metrics, Policy & Compliance, Education & Guidance | Operational constitution adopted, SPDX/REUSE automated via `REUSE.toml`, and RFC 9116 `security.txt` live. | `EV-001`, `EV-011` |
| **Design** | **`3.00`** | Threat Assessment, Security Requirements, Secure Architecture | Multi-tenant telemetry schema isolation, strict route allowlist lockdowns, threat modeling (`THREAT_MODEL.md`), and dead-code removal. | `EV-007`, `EV-009`, `EV-012` |
| **Implementation** | **`3.00`** | Secure Build, Secure Deployment, Defect Management | Automated CI/CD (`CodeQL`, `Dependabot`, `OpenSSF Scorecard`), Sigstore/SLSA Level 3 provenance, SBOM attestation, and SLA-enforced defect management. | `EV-011`, `RD-2026-006` |
| **Verification** | **`3.00`** | Architecture Assessment, Requirements Testing, Security Testing | Live behavioral probes (`curl`), `ZAP` / `CodeQL` / `ClusterFuzzLite` automated checks, D1 restore drills (`~66s RTO`), and 2-of-3 key vault recovery verification. | `EV-002`, `EV-003`, `EV-008`, `EV-014` |
| **Operations** | **`3.00`** | Incident Management, Environment Management, Operational Management | Documented `INCIDENT-RUNBOOK.md`, `CONTINUITY.md`, `RESTORE-DRILL.md`, hardened configs, and off-site encrypted backups. | `EV-002`, `EV-010`, `EV-014` |

**Overall Maturity Score:** **`3.00 / 3.00`**

