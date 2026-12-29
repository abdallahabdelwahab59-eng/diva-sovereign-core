<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core
SPDX-License-Identifier: MIT
-->

# EU Cyber Resilience Act (CRA) — Readiness Mapping

> **Status:** Self-Assessed Readiness (Evidence-Mapped)  
> **Regulation:** Regulation (EU) 2024/2847 — Cyber Resilience Act (CRA)  
> **Repository:** `diva-sovereign-core` (`diva-core.com`)  
> **Constitutional Alignment:** Strict adherence to `CONSTITUTION.md` **Article 4 (Evidence Before Claims)** and **Article 5 (Precise Representation)**. This document is a self-assessed readiness mapping based on verified repository artifacts and does not constitute a formal CE marking or third-party conformity assessment.

---

## 1. Annex I — Essential Cybersecurity Requirements (Product Properties)

| CRA Requirement | Status | Supporting Evidence (Verified in Repo) |
| :--- | :--- | :--- |
| **Secure by Design & Default** | Self-Assessed | `PRIVACY.md` (*`0 Bytes` PII storage by design*, `TLS 1.3`), `THREAT_MODEL.md` (*STRIDE-lite*, `TM-02`–`TM-06`), `SECURITY.md` (`CTRL-SEC-01`–`CTRL-SEC-14`) |
| **Supply-Chain & Update Integrity** | Self-Assessed | `.github/workflows/slsa-provenance.yml` (`SLSA Level 3`, `Sigstore` & GitHub OIDC), `DPA.md` (*Supply Chain Integrity*), `SUPPLIERS.md` (*GitHub Actions least privilege*) |
| **Vulnerability Reduction & Testing** | Self-Assessed | `.github/workflows/codeql.yml` (SAST), `.github/workflows/cifuzz.yml` (Fuzzing), `.github/workflows/zap-dast.yml` (DAST), `.github/workflows/secret-scanning.yml` |
| **Licensing & Transparency** | Self-Assessed | `REUSE.toml` (`MIT`, `SPDX-License-Identifier`), `EVIDENCE.md` (`RD-2026-006` / `EV-011`) |

---

## 2. Annex I (Part II) — Vulnerability Handling Requirements

| CRA Requirement | Status | Supporting Evidence (Verified in Repo) |
| :--- | :--- | :--- |
| **Software Bill of Materials (SBOM)** | Self-Assessed | `.github/workflows/sbom-attestation.yml` (`SPDX` & `CycloneDX`), `EVIDENCE.md` (`EV-015`: `dist/sbom.cdx.json` & `dist/release-manifest.json`) |
| **Coordinated Vulnerability Disclosure (CVD)** | Self-Assessed | `SECURITY.md` (*GitHub Private Vulnerability Reporting*, `security@diva-core.com`, *Safe Harbor*), `https://diva-core.com/.well-known/security.txt` (RFC 9116, `200 OK`, expires `2027-12-31`) |
| **Prompt Remediation & Security Updates** | Self-Assessed | `SECURITY.md` (*Critical Remediation `CVSS 9.0–10.0`: 24–72 hours*), `.github/workflows/dependency-security.yml` (Dependabot & `npm audit`) |
| **Public Advisories & Changelog** | Self-Assessed | `SECURITY.md` (*GitHub Security Advisory* upon patch deployment), `CHANGELOG.md` |

---

## 3. Article 14 — Reporting Obligations (Gap & Transparency Notice)

| Reporting Requirement | Status | Notes / Evidence |
| :--- | :--- | :--- |
| **24h Customer Notification (Data Incidents)** | Self-Assessed | `INCIDENT-RUNBOOK.md` (*Customer Notification: targeting within **24 hours** of confirmed personal data breach*) |
| **72h Supervisory Authority Support (GDPR Art. 33)** | Self-Assessed | `INCIDENT-RUNBOOK.md` (*Controller Obligation: within **72 hours**; DIVA provides full technical details*) |
| **ENISA Single Reporting Platform (CRA Art. 14)** | Roadmap / Pending | No direct ENISA submission integration exists yet; formal EU Single Reporting Platform filings remain tracked as a future regulatory milestone. |

---

## 4. Related Governance Documents

* [`NIST_SSDF.md`](NIST_SSDF.md) — NIST SP 800-218 (SSDF v1.1) Self-Assessment Mapping
* [`OSPS_BASELINE.md`](OSPS_BASELINE.md) — OpenSSF OSPS Security Baseline (8/8 Domains)
* [`EVIDENCE.md`](EVIDENCE.md) — Control Evidence Register (`EV-004` to `EV-015`)
