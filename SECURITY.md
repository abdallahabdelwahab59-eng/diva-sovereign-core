<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Security Policy

## Supported Versions

Security updates, edge hardening policies, and cryptographic attestations are continuously maintained for the active production release of **DIVA Sovereign Core** (`https://diva-core.com`) and the latest tagged specification release (`V2.1.4+`) in this repository.

---

## Reporting a Vulnerability

We take the security of our edge infrastructure and users seriously. If you discover a security vulnerability, please report it privately and responsibly via one of our official intake channels:

- **GitHub Private Vulnerability Reporting:** [Report a Vulnerability](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/security/advisories/new) (Preferred)
- **Security Contact:** `security@diva-core.com`
- **RFC 9116 Security Disclosure (`security.txt`):** [`https://diva-core.com/.well-known/security.txt`](https://diva-core.com/.well-known/security.txt) (`200 OK`, expires `2027-12-31`)
- **Live & Governance Trust Centers:** [diva-core.com](https://diva-core.com) • [GitHub Trust Center](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/discussions)

Please do **not** disclose security vulnerabilities publicly via GitHub Issues, Discussions, or external forums until we have investigated, patched, and coordinated disclosure.

---

## Security Requirements

| Guarantee / Boundary | Specification |
| :--- | :--- |
| **What Users Can Expect** | End-to-end `TLS 1.3` transport encryption (`HSTS Preload`), `Ed25519` / `AES-256-GCM` cryptographic gate validation, strict allowlist schema enforcement (`HTTP 400` on malformed input), isolated sandbox execution (`diva-edge-nonce`), **`0 Bytes` customer PII retention** (`X-Zero-Retention: true`), and coordinated vulnerability response. |
| **What Users Cannot Expect (User Responsibility)** | Protection of client-side API keys or ephemeral tokens if exposed publicly by the user, or the security posture of external third-party systems outside `diva-core.com`. |

---

## Vulnerability Response Process

- **Private Intake Channels:** Security researchers must report vulnerabilities privately via GitHub Private Vulnerability Reporting or `security@diva-core.com`.
- **Response & Remediation SLAs:**
  - **Initial Acknowledgment:** Within **24–48 hours** of report receipt.
  - **Triage & CVSS v3.1 Assessment:** Within **48 hours** of acknowledgment.
  - **Critical Remediation (`CVSS 9.0–10.0`):** Edge patch deployed within **24–72 hours**.
  - **High Remediation (`CVSS 7.0–8.9`):** Patch deployed within **7 days**.
  - **Medium / Low Remediation (`CVSS 0.1–6.9`):** Patch deployed within **14–30 days**.
- **Coordinated Disclosure & Credit:** Upon patch deployment, a GitHub Security Advisory is published and [`CHANGELOG.md`](./CHANGELOG.md) is updated with full credit to the reporting researcher (unless anonymity is requested).

---

## Safe Harbor for Good-Faith Security Research

We authorize good-faith security research conducted in strict compliance with this policy:
- Testing must be restricted to your own tenant scope or ephemeral **12-hour Sandbox tokens**.
- Automated volumetric stress testing (`DDoS`), quota exhaustion (`HTTP 429` flooding), social engineering, or attempts to access cross-tenant boundaries are strictly prohibited.
- Researchers acting in good faith will not face legal action from DIVA Sovereign Core for accidental, non-destructive boundary discovery reported privately prior to public disclosure.

---

## Dependency Monitoring

DIVA Sovereign Core continuously monitors external dependencies using GitHub **Dependabot** automated security updates, GitHub Dependency Graph alerts, and scheduled `npm audit` / supply-chain verification workflows (`SPDX` & `CycloneDX` SBOMs and `CodeQL` SAST) in GitHub Actions CI.

---

## Assurance Case

DIVA Sovereign Core maintains a formal **Security Assurance Case** grounded in defense-in-depth threat modeling across all **14 automated controls (`CTRL-SEC-01` – `CTRL-SEC-14`)**:

1. **Perimeter Defense:** Edge schema allowlisting (`CTRL-SEC-01` & `CTRL-SEC-14`) blocks prompt/SQL injection and malformed payloads (`HTTP 400`) before compute invocation.
2. **Cryptographic & Tenant Isolation:** Passwordless ephemeral tokens (`12-hour TTL for `ak_live_sbx_*` sandbox keys`), `Ed25519` / `AES-256-GCM` signatures (`CTRL-SEC-10`), query-level tenant isolation (`CTRL-SEC-07`), and `0 Bytes` PII memory execution (`CTRL-SEC-02`) eliminate credential stuffing, cross-tenant leakage, and data-at-rest exposure.
3. **Supply-Chain Integrity:** SHA-pinned GitHub Actions, automated `CodeQL` SAST, `ClusterFuzzLite` fuzzing, `Zero-Leak` secret scanning (`Gitleaks`), signed `SPDX` & `CycloneDX` SBOMs, and `SLSA Level 3` provenance prevent build and dependency tampering.


- **Latest Dependency Audit (2026-12-28):** Remediated `axios` (`CWE-178`, Medium) and purged inactive hardcoded token `DIVA_SECURE_ADMIN_TOKEN_2026` in `diva-sovereign-private` (commit `b401200`). Confirmed `0 of 0 issues` (`0 C | 0 H | 0 M | 0 L`) on Snyk; documented in [`EVIDENCE.md` (`EV-016` / `RD-2026-011`)](./EVIDENCE.md#rd-2026-011-dependency-hardening--hardcoded-token-removal-ev-016).

- **Latest Release Provenance (2026-12-28):** Automated CycloneDX SBOM and `release-manifest.json` generation in `slsa-provenance.yml` (`EV-015` / `RD-2026-010`, commit `7825026`; Kaspersky OpenTIP badge aligned to `PENDING`).
- **Latest CI Security Gates (2026-12-28):** Active Snyk (`dependency-audit.yml`) and Gitleaks (`secret-scanning.yml`) CI enforcement verified green, with legacy `aisstream.io` decommissioned (`EV-017` / `RD-2026-012`).
- **Latest Runtime Hardening (2026-12-29):** Blocked sandbox key tenant enumeration on `POST /api/v1/tenants` (`HTTP 403`, `EV-018` / `RD-2026-013`, commit `26eb4e9`) and deployed automated zero-touch sandbox key lifecycle management (`ak_live_sbx_%`, 12h TTL + quota exhaustion) with hybrid ISO 8601 `expires_at` parsing (`EV-019` / `RD-2026-014`, commit `e7d4699`, CF Version `640473a3-3237-44b3-880b-1fb622d004ba`).
