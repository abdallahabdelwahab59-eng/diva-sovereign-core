<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdullah Mohamed Abdelwahab)
SPDX-License-Identifier: MIT
-->

<div align="center">

# DIVA Sovereign Core

**Sovereign Infrastructure, Security Standards & Public Trust Specifications**

[![Platform](https://img.shields.io/badge/Platform-diva--core.com-0A0A0A?style=for-the-badge)](https://diva-core.com)
[![Security Headers](https://img.shields.io/badge/Security_Headers-A%2B-059669?style=for-the-badge)](https://securityheaders.com/?q=https://diva-core.com)
[![Mozilla Observatory](https://img.shields.io/badge/MDN_Observatory-A%2B_(150%2F100)-059669?style=for-the-badge)](https://developer.mozilla.org/en-US/observatory/analyze?host=diva-core.com)
[![SSL Labs](https://img.shields.io/badge/SSL_Labs-A%2B-059669?style=for-the-badge)](https://www.ssllabs.com/ssltest/analyze.html?d=diva-core.com)
[![Internet.nl](https://img.shields.io/badge/Internet.nl-100%25-059669?style=for-the-badge)](https://internet.nl/site/diva-core.com/)
[![License](https://img.shields.io/badge/License-MIT-0A0A0A?style=for-the-badge)](./LICENSE)
[![REUSE status](https://api.reuse.software/badge/github.com/abdallahabdelwahab59-eng/diva-sovereign-core)](https://api.reuse.software/info/github.com/abdallahabdelwahab59-eng/diva-sovereign-core) [![Green Web Foundation](https://img.shields.io/badge/Green%20Web-Hosted%20Green-00c853?style=flat-square)](https://www.thegreenwebfoundation.org/green-web-check/?url=https://diva-core.com)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/18444/badge)](https://www.bestpractices.dev/projects/18444)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/abdallahabdelwahab59-eng/diva-sovereign-core/badge)](https://scorecard.dev/viewer/?uri=github.com/abdallahabdelwahab59-eng/diva-sovereign-core)
[![CSA STAR Level 1](https://img.shields.io/badge/CSA%20STAR-Level%201%20(CAIQ%20v4.1)-059669?style=for-the-badge)](https://cloudsecurityalliance.org/star/registry/diva-sovereign-core/services/diva-sovereign-core-platform)

[![OWASP SAMM v2.0.6](https://img.shields.io/badge/OWASP%20SAMM-v2.0.6%20%7C%20Level%203.00-059669?style=for-the-badge)](./compliance/samm/samm-scorecard.json)
[![SLSA Provenance](https://img.shields.io/badge/SLSA%20Provenance-Level%203%20(Sigstore)-059669?style=for-the-badge)](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/attestations)
[![CodeQL SAST](https://img.shields.io/badge/CodeQL%20SAST-Verified%20Passing-059669?style=for-the-badge)](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/security/code-scanning)
[![Snyk Vulnerabilities](https://img.shields.io/badge/Snyk-0%20vulnerabilities-success?logo=snyk&style=flat-square)](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/blob/main-clean/EVIDENCE.md#rd-2026-011-dependency-hardening--hardcoded-token-removal-ev-016)
[![SBOM Attestation](https://img.shields.io/badge/SBOM-SPDX%20%26%20CycloneDX%20Attested-059669?style=for-the-badge)](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/attestations)
[![Zero-Leak Guard](https://img.shields.io/badge/Secret%20Scanning-Zero--Leak%20Verified-059669?style=for-the-badge)](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/actions/workflows/secret-scanning.yml)

[Official Website](https://diva-core.com) • [Live Trust Center](https://diva-core.com/trust) • [security.txt](https://diva-core.com/.well-known/security.txt) • [Architecture](./ARCHITECTURE.md) • [Constitution](./CONSTITUTION.md) • [OWASP SAMM (3.00)](./OWASP-ASSESSMENT.md) • [OSPS Baseline](OSPS_BASELINE.md) • [NIST SSDF](NIST_SSDF.md) • [SOC 2 Readiness](./SOC2_READINESS.md) • [CRA Readiness](CRA_READINESS.md) • [Evidence Register](./EVIDENCE.md) • [Threat Model](./THREAT_MODEL.md) • [Suppliers](./SUPPLIERS.md) • [Continuity](./CONTINUITY.md) • [Restore Drill](./RESTORE-DRILL.md) • [Incident Runbook](./INCIDENT-RUNBOOK.md) • [Security Policy](./SECURITY.md) • [Privacy Policy](./PRIVACY.md) • [GDPR DPA & SLA](./DPA.md) • [2027 Roadmap](./ROADMAP.md)

</div>

---

## Overview

**DIVA Sovereign Core** (`diva-core.com`) is an enterprise-grade, AI-native platform engineered for building, operating, and scaling sovereign digital infrastructure and multi-tenant applications.

Following industry-standard **Dual-Repository Sovereign Architecture**, this repository serves as the **official public standards, security posture, and governance portal** for `diva-core.com`—providing independently verifiable compliance benchmarks, cryptographic release attestations, operational resilience drills, software bill of materials (`SBOM`), and responsible vulnerability disclosure channels, while proprietary execution engines, multi-tenant runtimes, and customer data remain strictly isolated in private production environments.

---

## Quick Start

### 1. Live Edge Platform & Cryptographic Trust Center
- **Platform:** **[https://diva-core.com](https://diva-core.com)** (supports UTF-8, English `LTR` & Arabic `RTL` localization, and `100/100` Lighthouse accessibility).
- **Trust Center:** **[https://diva-core.com/trust](https://diva-core.com/trust)** (live `Ed25519`-signed attestation engine and edge verification probes).
- **Security Disclosure (RFC 9116):** **[https://diva-core.com/.well-known/security.txt](https://diva-core.com/.well-known/security.txt)** (live `200 OK`, expires `2027-12-31`).

### 2. Local Verification & Test Suite
Clone the repository and run the automated verification and coverage suite (`>80%` statement coverage) using Node.js 20+:

~~~bash
git clone https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core.git
cd diva-sovereign-core
npm test
~~~

### 3. Deployment & Clean Removal
- **Public Governance Portal (Cloudflare Pages):** `npx wrangler pages deploy . --project-name=diva-sovereign-core`
- **Production Edge Runtime (Private Repo):** Deployed via `node scripts/buildAndProvenance.mjs production` with automated `SHA-256` build provenance and security verification gates.
- **Clean Removal:** `npx wrangler pages project delete diva-sovereign-core` (or remove local clone via `rm -rf diva-sovereign-core`).

---

## Independently Verified Security & Infrastructure Benchmarks

Every layer of the `diva-core.com` edge, transport, routing, and software supply-chain architecture is hardened and publicly verifiable through independent global auditing authorities:

| Audit Authority / Domain | Standard / Scope | Verified Result |
| :--- | :--- | :--- |
| **OWASP SAMM v2.0.6** | Software Assurance Maturity Model ([`samm-scorecard.json`](./compliance/samm/samm-scorecard.json) / [`OWASP-ASSESSMENT.md`](./OWASP-ASSESSMENT.md)) | **Level 3.00 / 3.00** (Current, Phase 1–3) |
| **Cloud Security Alliance (CSA)** | STAR Level 1 (`CAIQ v4.1` Registry Entry) | **[Verified & Listed](https://cloudsecurityalliance.org/star/registry/diva-sovereign-core/services/diva-sovereign-core-platform)** |
| **Mozilla HTTP Observatory** | Strict CSP, HSTS, Frame & Content Protections | **Grade A+ (`150/100` — 12/12 Passed)** |
| **SecurityHeaders.com** | Full HTTP Response Security Header Suite | **Grade A+** |
| **Qualys SSL Labs** | TLS Configuration & Cipher Hardening (`IPv4` & `IPv6`) | **Grade A+** |
| **HSTS Preload List** | Strict Transport Security Preloading (`includeSubDomains; preload`) | [Pending Submission](https://hstspreload.org/?domain=diva-core.com) |
| **Internet.nl (Web & Routing)** | `IPv6`, `DNSSEC`, `HTTPS`, Security Options & `RPKI` | **100% (Hall of Fame Eligible)** |
| **Internet.nl (Email Security)** | `DNSSEC`, `DMARC`, `DKIM`, `SPF`, `IPv6` & `RPKI` | **97% Verified** |
| **Google PageSpeed Insights** | Performance, Accessibility, Best Practices & SEO | **100 / 100 Across All Metrics** |
| **OpenSSF Best Practices** | Open Source Security & Governance Baseline (Project #18444) | **Silver Level Passing (100% Met)** |
| **OpenSSF OSPS Baseline** | Open Source Project Security Baseline ([`OSPS_BASELINE.md`](OSPS_BASELINE.md)) | Self-Assessed Compliant (8/8 Domains) |
| **NIST SSDF (SP 800-218)** | Secure Software Development Framework ([NIST_SSDF.md](NIST_SSDF.md)) | Evidence-Backed (4/4 Groups) |
| **EU Cyber Resilience Act (CRA)** | Regulation (EU) 2024/2847 Readiness ([CRA_READINESS.md](CRA_READINESS.md)) | Self-Assessed Readiness |
| **Green Web Foundation** | Renewable Energy Hosting Verification ([Check Report](https://www.thegreenwebfoundation.org/green-web-check/?url=https://diva-core.com)) | Verified Hosted Green (2026-12-28) |
| **OpenSSF Scorecard** | Automated Supply-Chain & CI/CD Security Audit | **Verified Active (`main`)** |
| **SLSA Build Provenance** | Cryptographic Release Attestation (`Sigstore` & GitHub OIDC) | **Level 3 Verified (`V2.1.4` Attested)** |
| **GitHub CodeQL SAST** | Automated Static Application Security Testing (`SARIF`) | **Verified (0 Alerts)** |
| **ClusterFuzzLite Fuzzing** | Continuous Supply-Chain & Governance Fuzz Testing | **Verified Passing** |
| **Cryptographic SBOM** | `SPDX` & `CycloneDX` Software Bill of Materials (`Sigstore` Attested) | **Verified & Attested** |
| **SPDX / REUSE Compliance** | Machine-readable licensing via [`REUSE.toml`](./REUSE.toml) (`MIT`) | **Verified Compliant (38/38)** |
| **Zero-Leak Secret Guard** | Full-History Cryptographic Credential & Entropy Audit (`Gitleaks`) | **Verified (Zero Leaks)** |
| **Snyk Open Source** | Dependency & Transitive Package Vulnerability Audit (`diva-sovereign-private`) | [Verified (`0 C / 0 H / 0 M / 0 L` — EV-016)](EVIDENCE.md#rd-2026-011-dependency-hardening--hardcoded-token-removal-ev-016) |
| **Resilience & Restore Drill** | Backup integrity, RPO & recovery testing via [`RESTORE-DRILL.md`](./RESTORE-DRILL.md) | **Documented & Tested** |
| **Operational Continuity** | Key custody (`2-of-3` encrypted vault) & drill transparency via [`CONTINUITY.md`](./CONTINUITY.md) | **Documented & Verified (`EV-014`)** |
| **Vulnerability Disclosure** | Coordinated reporting via [`SECURITY.md`](./SECURITY.md) & [`/.well-known/security.txt`](https://diva-core.com/.well-known/security.txt) | **Active (RFC 9116)** |

---

## Core Architectural Principles

- **Sovereign Data Isolation:** Strict logical separation across tenants, environments, and execution boundaries (`Cloudflare D1`, `WEUR` region).
- **Zero-Trust Edge Security:** Hardened transport policies, strict origin validation, and continuous posture auditing.
- **Cryptographic Supply-Chain Integrity:** Immutable SHA-pinned CI/CD workflows, keyless `Sigstore Cosign` artifact signatures, `SLSA Level 3` provenance attestations, and signed `SPDX` & `CycloneDX` SBOMs.
- **Verifiable Regulatory Alignment & Resilience:** Operational governance ([`CONSTITUTION.md`](./CONSTITUTION.md)), **OWASP SAMM v2.0.6 Level 3.00** evidence-as-code ([`samm-scorecard.json`](./compliance/samm/samm-scorecard.json)), SHA-256-linked control evidence ([`EVIDENCE.md`](./EVIDENCE.md)), threat modeling ([`THREAT_MODEL.md`](./THREAT_MODEL.md)), third-party supplier governance ([`SUPPLIERS.md`](./SUPPLIERS.md)), operational continuity & `2-of-3` encrypted key custody ([`CONTINUITY.md`](./CONTINUITY.md)), recovery drill records ([`RESTORE-DRILL.md`](./RESTORE-DRILL.md)), incident response protocols ([`INCIDENT-RUNBOOK.md`](./INCIDENT-RUNBOOK.md)), EU GDPR-aligned privacy governance ([`PRIVACY.md`](./PRIVACY.md)), and Data Processing Addendum ([`DPA.md`](./DPA.md)) anchored in the [DIVA Trust Center](https://diva-core.com/trust).

---

## Cryptographic Release Verification

All official releases published in this repository include unified keyless `Sigstore` attestation bundles (`.bundle` containing the cryptographic signature, certificate, and Rekor transparency log proof), `SHA256SUMS.txt` manifests, and GitHub OIDC `SLSA` provenance attestations:

~~~bash
# Verify artifact signature using Sigstore Cosign (new bundle format)
cosign verify-blob \
  --bundle diva-sovereign-core-V2.1.5.tar.gz.bundle \
  --certificate-identity-regexp="https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/.github/workflows/slsa-provenance.yml@refs/.*" \
  --certificate-oidc-issuer="https://token.actions.githubusercontent.com" \
  diva-sovereign-core-V2.1.5.tar.gz
~~~


---

## Repository Structure

~~~bash
diva-sovereign-core/
├── .clusterfuzzlite/
│   ├── Dockerfile                # Fuzzing container specification
│   ├── build.sh                  # ClusterFuzzLite build harness
│   └── fuzz_governance.py      # Governance & JSON fuzz target (Atheris)
├── .github/
│   ├── dependabot.yml            # Automated dependency & action security updates
│   └── workflows/
│       ├── ci.yml                             # Continuous integration & Node.js tests
│       ├── ci-verification.yml   # Sovereign CI & governance verification
│       ├── cifuzz.yml            # ClusterFuzzLite supply-chain fuzzing harness
│       ├── codeql.yml            # GitHub CodeQL static security analysis (SAST)
│       ├── dependency-security.yml            # Snyk & dependency vulnerability gating (SHA-pinned)
│       ├── sbom-attestation.yml  # Signed SPDX & CycloneDX SBOM attestation
│       ├── scorecard.yml         # OpenSSF Scorecard supply-chain audit
│       ├── secret-scanning.yml   # Zero-leak credential & entropy guard
│       ├── slsa-provenance.yml                # SLSA Level 3 cryptographic release provenance
│       └── zap-dast.yml                       # OWASP ZAP dynamic application security testing
├── compliance/
│   └── samm/
│       └── samm-scorecard.json   # Machine-readable OWASP SAMM v2.0.6 scorecard (3.00)
├── public/
│   └── trust.html                # Static Trust Center compliance snapshot
├── tests/
│   └── core.test.js              # Automated unit, allowlist & governance test suite
├── editorconfig                  # Consistent coding style rules
├── package.json                  # Node.js ES module & test coverage configuration
├── REUSE.toml                    # SPDX/REUSE v1 license compliance configuration (MIT)
├── README.md                     # Official platform overview, Quick Start & benchmarks
├── ARCHITECTURE.md               # System architecture, trust boundaries & data flow
├── CONSTITUTION.md               # Operational constitution & governance articles
├── CONTINUITY.md                 # Operational continuity & 2-of-3 key custody
├── EVIDENCE.md                   # Control evidence register (EV-001 to EV-014)
├── INCIDENT-RUNBOOK.md           # Incident response, GDPR roles & evidence preservation
├── OWASP-ASSESSMENT.md           # OWASP SAMM v2.0.6 & ASVS self-assessment baseline
├── OSPS_BASELINE.md              # OpenSSF OSPS Security Baseline (8/8 Domains)
├── NIST_SSDF.md                  # NIST SP 800-218 (SSDF v1.1) Evidence-Backed
├── CRA_READINESS.md              # EU Cyber Resilience Act (CRA) Readiness
├── SOC2_READINESS.md                  # AICPA TSC (SOC 2 Type I/II) self-mapping (EV-001..EV-019)
├── RESTORE-DRILL.md              # Resilience testing, RPO verification & restore drill log
├── SECURITY.md                   # Vulnerability disclosure, SLAs & assurance case
├── SUPPLIERS.md                  # Third-party supplier security & governance register
├── THREAT_MODEL.md               # Architecture threat model & mitigation controls
├── PRIVACY.md                    # GDPR-aligned privacy policy & data governance
├── DPA.md                        # GDPR Data Processing Addendum (Article 28) & SLA
├── CONTRIBUTING.md               # Solo-Maintainer governance, coding standards & DCO
├── CODE_OF_CONDUCT.md            # Contributor Covenant v2.1
├── ROADMAP.md                    # 2027 engineering & security roadmap
├── LICENSE                       # MIT open specification license
└── CHANGELOG.md                  # Semantic versioning release history
~~~

---

## Security, Governance & Official Contacts

We welcome coordinated security research and responsible disclosure across `diva-core.com` and this governance portal. Please review [`SECURITY.md`](./SECURITY.md) for reporting protocols, response SLAs, and safe-harbor terms, or access the live RFC 9116 file at [`https://diva-core.com/.well-known/security.txt`](https://diva-core.com/.well-known/security.txt).

* **Security Advisories & Vulnerability Reports:** `security@diva-core.com`
* **Privacy & Data Protection Inquiries (GDPR):** `privacy@diva-core.com`
* **Enterprise Sales & Custom SLAs (`DPA.md`):** `enterprise@diva-core.com`
* **Customer & Technical Support:** `support@diva-core.com`

---

## License

The public specifications, governance templates, and verification workflows in this repository are licensed under the **MIT License** — see [`LICENSE`](./LICENSE) and [`REUSE.toml`](./REUSE.toml) for details.

