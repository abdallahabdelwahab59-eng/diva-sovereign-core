<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# OpenSSF OSPS Security Baseline Assessment

**Project:** DIVA Sovereign Core (`diva-core.com`)
**Repository:** `https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core`
**Architecture:** Dual-Repository Open Core (Public Governance & Standards / Private Commercial Runtime)
**Last Reviewed:** 2026-12-28

---

## Baseline Control Domains

| Domain | Status | Evidence / Control Reference |
| :--- | :---: | :--- |
| **Access Control (AC)** | **Compliant** | Branch protection rules, least-privilege tokens, and dual-repo separation between public governance and private runtime environments. |
| **Build & Release (BR)** | **Compliant** | Automated integrity checks, SLSA Level 3 provenance attestations (Sigstore), and SBOM generation (SPDX / CycloneDX). |
| **Documentation (DO)** | **Compliant** | Comprehensive public specifications including `README.md`, `SECURITY.md`, `THREAT_MODEL.md`, `RESTORE-DRILL.md`, and `SUPPLIERS.md`. |
| **Governance (GV)** | **Compliant** | Defined code of conduct, contributing guidelines, public `ROADMAP.md`, and evidence register (`EVIDENCE.md`). |
| **Legal (LE)** | **Compliant** | **REUSE v1 / SPDX Verified** (`37/37` files compliant) with `LICENSES/MIT.txt` and automated checks via `api.reuse.software`. |
| **Quality (QA)** | **Compliant** | Automated CodeQL SAST analysis, secret scanning (zero-leak policy), and OpenSSF Scorecard monitoring (`6.7`). |
| **Security Assessment (SA)** | **Compliant** | Active `THREAT_MODEL.md`, OWASP SAMM v2.0.6 Level 3.00 alignment, CSA STAR Level 1 (CAIQ v4.1), and HSTS Preload tracking. |
| **Vulnerability Management (VM)** | **Compliant** | Live RFC 9116 `/.well-known/security.txt` (`security@diva-core.com`) and documented disclosure guidelines in `SECURITY.md`. |

---

## Continuous Compliance Monitoring
This baseline is maintained as a living document and verified alongside:
* **REUSE API:** `https://api.reuse.software/info/github.com/abdallahabdelwahab59-eng/diva-sovereign-core`
* **HSTS Preload:** `https://hstspreload.org/?domain=diva-core.com`
