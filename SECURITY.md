# Security Policy

## Supported Versions
Security updates and hardening policies are continuously maintained for the active production release of **DIVA Sovereign Core** (`https://diva-core.com`).

## Reporting a Vulnerability
We take the security of our infrastructure and users seriously. If you discover a security vulnerability, please report it responsibly:

- **Security Contact:** `security@diva-core.com`
- **Trust Center:** `https://diva-core.com/trust-center`

Please do not disclose security vulnerabilities publicly until we have investigated and resolved the issue. We aim to acknowledge all valid security reports within 48 hours.
---

## Security Requirements

| Guarantee / Boundary | Specification |
| :--- | :--- |
| **What Users Can Expect** | End-to-end TLS 1.3 transport encryption (`HSTS Preload`), `Ed25519`/`AES-256-GCM` cryptographic gate validation, strict allowlist schema enforcement (`HTTP 400` on malformed input), isolated sandbox execution (`diva-edge-nonce`), zero customer PII retention, and coordinated vulnerability response. |
| **What Users Cannot Expect (User Responsibility)** | Protection of client-side API keys or ephemeral tokens if exposed publicly by the user, or the security posture of external third-party systems outside `diva-core.com`. |

---

## Vulnerability Response Process

- **Private Intake Channels:** Security researchers must report vulnerabilities privately via GitHub Private Vulnerability Reporting or `security@diva-core.com` (never via public GitHub Issues prior to remediation).
- **Response & Remediation SLAs:**
  - **Acknowledgment:** Within **24 hours** of report receipt.
  - **Triage & CVSS v3.1 Assessment:** Within **48 hours**.
  - **Critical Remediation (CVSS 9.0–10.0):** Edge patch deployed within **24–72 hours**.
  - **High Remediation (CVSS 7.0–8.9):** Patch deployed within **7 days**.
  - **Medium / Low Remediation:** Patch deployed within **14–30 days**.
- **Coordinated Disclosure & Credit:** Upon patch deployment, a GitHub Security Advisory is published and `CHANGELOG.md` is updated with full credit to the reporting researcher (unless anonymity is requested).

---

## Dependency Monitoring

DIVA Sovereign Core continuously monitors external dependencies using GitHub **Dependabot** automated security updates, GitHub Dependency Graph alerts, and scheduled `npm audit` / supply-chain verification workflows (`SBOM` & `CodeQL`) in GitHub Actions CI.

---

## Assurance Case

DIVA Sovereign Core maintains a formal **Security Assurance Case** grounded in defense-in-depth threat modeling:
1. **Perimeter Defense:** Edge schema allowlisting (`CTRL-SEC-01`) blocks injection and malformed payloads before compute invocation.
2. **Cryptographic Isolation:** Passwordless ephemeral tokens (60-minute TTL) and `Ed25519`/`AES-256-GCM` signatures eliminate credential stuffing and replay vectors.
3. **Supply-Chain Integrity:** Pinned GitHub Actions SHAs, automated `CodeQL` SAST, `ClusterFuzzLite` fuzzing, signed `SPDX` SBOMs, and `SLSA Level 3` provenance prevent build and dependency tampering.
