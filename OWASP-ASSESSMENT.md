<!-- SPDX-FileCopyrightText: 2026 DIVA Sovereign Core -->
<!-- SPDX-License-Identifier: MIT -->

# OWASP SAMM & ASVS Self-Assessment — DIVA Sovereign Core

This document provides an internal operator self-assessment mapping `diva-core.com` controls to **OWASP SAMM** and **OWASP ASVS** domains, backed by verifiable evidence in [`EVIDENCE.md`](./EVIDENCE.md).

* **Assessment Type:** Internal Operator Self-Assessment (not an independent third-party audit)
* **Date:** 2026-12-25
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

## 2. OWASP SAMM (Software Assurance Maturity Model) Summary

| Business Function | Practice | Current State | Evidence Ref |
| :--- | :--- | :--- | :--- |
| **Governance** | Strategy, Metrics & Compliance | Operational constitution adopted, SPDX/REUSE automated via `REUSE.toml`, and RFC 9116 `security.txt` live. | `EV-001`, `EV-011` |
| **Design** | Threat Assessment & Architecture | Multi-tenant telemetry schema isolation, strict route allowlist lockdowns, and dead-code removal. | `EV-007`, `EV-009`, `EV-012` |
| **Verification** | Security Testing | Live behavioral probes (`curl`), D1 restore drills (`~66s RTO`), and 2-of-3 key vault recovery verification. | `EV-002`, `EV-003`, `EV-008`, `EV-014` |
| **Operations** | Incident & Environment Management | Documented `INCIDENT-RUNBOOK.md`, `CONTINUITY.md`, `RESTORE-DRILL.md`, and off-site encrypted backups. | `EV-002`, `EV-010`, `EV-014` |
