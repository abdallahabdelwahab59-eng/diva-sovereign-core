<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core
SPDX-License-Identifier: MIT
-->

# NIST SP 800-218 (SSDF v1.1) Self-Assessment Mapping

> **Status:** Evidence-Backed (Self-Mapped, Repository-Verified)  
> **Framework:** NIST Special Publication 800-218 — Secure Software Development Framework (SSDF) v1.1  
> **Repository:** `diva-sovereign-core` (`diva-core.com`)  
> **Constitutional Alignment:** Strict adherence to `CONSTITUTION.md` **Article 4 (Evidence Before Claims)** and **Article 5 (Precise Representation)**. This document is a self-assessed control mapping backed by repository artifacts and is not a third-party certification.

---

## 1. Prepare the Organization (PO)

| SSDF Practice | Description | Status | Supporting Evidence (Verified in Repo) |
| :--- | :--- | :--- | :--- |
| **PO.1** | Define Security Requirements for Software Development | `Evidence-Backed` | `CONSTITUTION.md` (Articles 1–13), `SECURITY.md` (*Security Requirements*), `OSPS_BASELINE.md` |
| **PO.2** | Implement Roles and Responsibilities | `Evidence-Backed` | `CONSTITUTION.md` (*Article 6: Principle of Least Privilege*, *Article 7: Strict Tenant Isolation*), `INCIDENT-RUNBOOK.md` (*GDPR Processor / Controller Roles*) |
| **PO.3** | Implement Supporting Toolchains | `Evidence-Backed` | `.github/workflows/ci.yml`, `.github/workflows/ci-verification.yml`, `.github/workflows/scorecard.yml` |
| **PO.4** | Define and Use Criteria for Software Security Checks | `Evidence-Backed` | `EVIDENCE.md` (*Application Security KPIs & Acceptability Thresholds*), `OWASP-ASSESSMENT.md` |
| **PO.5** | Implement and Maintain Secure Environments | `Evidence-Backed` | `EVIDENCE.md` (`RD-2026-008` / `EV-013`, `RD-2026-009` / `EV-014` 2-of-3 Encrypted Key Vault) |

---

## 2. Protect the Software (PS)

| SSDF Practice | Description | Status | Supporting Evidence (Verified in Repo) |
| :--- | :--- | :--- | :--- |
| **PS.1** | Protect All Forms of Code from Unauthorized Access and Tampering | `Evidence-Backed` | `CONSTITUTION.md` (*Article 2: No Uncommitted Deployments*), `.github/workflows/secret-scanning.yml` |
| **PS.2** | Provide a Mechanism for Verifying Software Release Integrity | `Evidence-Backed` | `.github/workflows/slsa-provenance.yml`, `.github/workflows/sbom-attestation.yml`, `EVIDENCE.md` (`EV-010`, `RD-2026-010` / `EV-015`) |
| **PS.3** | Archive and Protect Each Software Release | `Evidence-Backed` | `CONSTITUTION.md` (*Article 3: Cryptographic Release Identity*, *Article 9: Immutable Audit Trail*), `RESTORE-DRILL.md` |

---

## 3. Produce Well-Secured Software (PW)

| SSDF Practice | Description | Status | Supporting Evidence (Verified in Repo) |
| :--- | :--- | :--- | :--- |
| **PW.1** | Design Software to Meet Security Requirements and Mitigate Risks | `Evidence-Backed` | `THREAT_MODEL.md` (*Core Trust Boundaries*, *Threat Register & Mitigations*), `OWASP-ASSESSMENT.md` |
| **PW.2** | Review Software Design to Verify Compliance | `Evidence-Backed` | `EVIDENCE.md` (`RD-2026-003` *Full `isPublicRoute` Audit*, `RD-2026-004` / `EV-004` *Two-Tenant Isolation*) |
| **PW.4** | Reuse Existing, Well-Secured Software Components | `Evidence-Backed` | `.github/workflows/dependency-security.yml`, `REUSE.toml`, `EVIDENCE.md` (`RD-2026-006` / `EV-011`) |
| **PW.5** | Create Source Code Adhering to Secure Coding Practices | `Evidence-Backed` | `EVIDENCE.md` (`RD-2026-002` *Sandbox Isolation*, `RD-2026-007` / `EV-012` *Treasury/ERP RBAC*) |
| **PW.7** | Review and/or Analyze Human-Readable Code | `Evidence-Backed` | `.github/workflows/codeql.yml` (SAST), `.github/workflows/secret-scanning.yml` |
| **PW.8** | Test Executable Code to Identify Vulnerabilities | `Evidence-Backed` | `.github/workflows/cifuzz.yml` (Fuzzing), `.github/workflows/zap-dast.yml` (DAST), `EVIDENCE.md` (`RD-2026-005` / `EV-008`, `EV-009`) |

---

## 4. Respond to Vulnerabilities (RV)

| SSDF Practice | Description | Status | Supporting Evidence (Verified in Repo) |
| :--- | :--- | :--- | :--- |
| **RV.1** | Identify and Confirm Vulnerabilities on an Ongoing Basis | `Evidence-Backed` | `SECURITY.md` (*Reporting a Vulnerability*, *Safe Harbor*), `https://diva-core.com/.well-known/security.txt` (RFC 9116) |
| **RV.2** | Assess, Prioritize, and Remediate Vulnerabilities | `Evidence-Backed` | `INCIDENT-RUNBOOK.md` (*Severity Classification*, *Detection, Triage & Evidence Preservation*, *Immediate Containment*) |
| **RV.3** | Analyze Vulnerabilities to Identify Root Causes | `Evidence-Backed` | `INCIDENT-RUNBOOK.md` (*Recovery & Post-Mortem*), `CONSTITUTION.md` (*Article 10: Tested Recovery*, *Article 11: Pre-Defined Incident Response*) |

---

### Cross-Framework & Latest Evidence Sync (2026-12-29)
- **Dependency Hardening & CI Gates:** `EV-016` (`RD-2026-011`, `axios` replaced with native `fetch`), `EV-017` (`RD-2026-012`, Snyk + Gitleaks CI).
- **Tenant Isolation & Sandbox Lifecycle:** `EV-018` (`RD-2026-013`, `POST /api/v1/tenants` `HTTP 403`), `EV-019` (`RD-2026-014`, automated 12h TTL cleanup).
- **Cross-Map:** Aligned with [`SOC2_READINESS.md`](./SOC2_READINESS.md) and [`EVIDENCE.md`](./EVIDENCE.md).
