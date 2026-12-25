<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Contributing to DIVA Sovereign Core

Thank you for your interest in **DIVA Sovereign Core** (`diva-core.com`). This repository serves as the canonical public trust specification, security posture, and governance portal for the platform.

Please review our [Code of Conduct](CODE_OF_CONDUCT.md) before participating.

---

## Governance

DIVA Sovereign Core operates under a **Solo-Maintainer Sovereign Governance Model** led by founder and Lead Maintainer **Abdallah Abdelwahab** (`@abdallahabdelwahab59-eng`).

- **Architectural & Security Authority:** All changes to security policies, cryptographic gates, CI/CD attestations, and public specifications require explicit Lead Maintainer review and automated CI verification prior to merging into `main`.
- **Transparent Change Control:** All specification and governance updates are tracked via GitHub Pull Requests and signed/verified commits.
- **Documentation Synchronization:** Any functional or architectural update requires updating the corresponding Markdown documentation (`README.md`, `ARCHITECTURE.md`, `SECURITY.md`, `CHANGELOG.md`) within the same Pull Request. Outdated or inaccurate documentation is tracked and resolved as a standard engineering defect via GitHub Issues.

---

## Roles and Responsibilities

| Role | Maintainer | Responsibilities |
| :--- | :--- | :--- |
| **Lead Maintainer & Security Officer** | Abdallah Abdelwahab (`@abdallahabdelwahab59-eng`) | System architecture, cryptographic key management (`Ed25519`/`AES-256-GCM`), vulnerability triage (`security@diva-core.com`), CI/CD enforcement, release signing (`SLSA Level 3`), and infrastructure operations (`diva-core.com`). |
| **Automated Verification Pipelines** | GitHub Actions & Dependabot | Continuous SAST (`CodeQL`), fuzzing (`ClusterFuzzLite`), secret scanning, SBOM attestation, dependency auditing, and unit/regression test execution. |

---

## Access Continuity

While the project is currently maintained by a single Lead Maintainer (`Bus Factor = 1`), operational and administrative continuity is safeguarded against sudden unavailability:

1. **Encrypted Offline Recovery Lockbox:** Administrative credentials, root domain registrar access (`diva-core.com`), Cloudflare infrastructure recovery keys, and GitHub emergency recovery codes are stored in an offline, hardware-encrypted recovery lockbox with designated legal/operational succession instructions allowing access transfer within **7 days**.
2. **Permissive Open Licensing:** All public specifications, test suites, and governance artifacts in this repository are licensed under the **MIT License** (`LICENSE`), guaranteeing unrestricted community continuity and forkability.

---

## Coding Standards

All contributions to this repository must adhere to strict, automated quality standards:

- **JavaScript / TypeScript (ES2022+):** Strict ECMAScript Modules (`"type": "module"`), modern Web/WinterCG and Cloudflare Workers APIs (`Fetch API`, `Web Crypto API`), zero deprecated interfaces (`eval`, `with`, `document.write`), and consistent 2-space LF formatting enforced via `.editorconfig`.
- **HTML5 & CSS3:** Semantic HTML5 structure, WCAG-aligned monochrome contrast, and nonce-compliant CSP hygiene (`diva-edge-nonce`).
- **SQL (Cloudflare D1):** Deterministic schema definitions with parameterized query patterns only.
- **No Vendored Convenience Copies:** All external dependencies must be declared in `package.json` rather than copied inline into the repository, ensuring clean single-command updates via `npm update` or automated `Dependabot` pull requests.

---

## Regression Testing

DIVA Sovereign Core enforces a strict automated testing policy verified on every push and pull request by `.github/workflows/ci.yml`:

1. **Mandatory Regression Tests:** Every bug fix or security patch **must** include a corresponding automated regression test in `tests/core.test.js` to prevent recurrence.
2. **New Feature Coverage:** Any major new functionality must include unit tests in `tests/core.test.js`, maintaining **>80% statement coverage** measured via Node.js built-in test coverage (`npm test`).

---

## DCO

### Developer Certificate of Origin (DCO 1.1)

By submitting a Pull Request or contribution to DIVA Sovereign Core, you certify under the **Developer Certificate of Origin (DCO 1.1)** that:

1. The contribution was created in whole or in part by you and you have the right to submit it under the repository's **MIT License**; or
2. The contribution is based upon previous work that, to the best of your knowledge, is covered under an appropriate open-source license and you have the right under that license to submit that work with modifications; and
3. You understand and agree that this project and the contribution are public and that a record of the contribution (including all personal information you submit with it, including your sign-off) is maintained indefinitely and may be redistributed consistent with this project or the open-source license involved.
