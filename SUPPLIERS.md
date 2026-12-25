# Third-Party Suppliers & Subprocessors — diva-core.com

- **Version:** 1.0
- **Date:** 2026-12-25
- **Scope:** External infrastructure, hosting, database, and CI/CD suppliers supporting `diva-core.com`.
- **Related Governance & Evidence:** `CONSTITUTION.md`, `PRIVACY.md`, `THREAT_MODEL.md`, `EVIDENCE.md`, `OWASP-ASSESSMENT.md`, `REUSE.toml`.

---

## 1. Approved Supplier Register

| Supplier | Service Provided | Data Handled | Security & Privacy Terms / Controls | Review Status | Evidence Ref |
|---|---|---|---|---|---|
| **Cloudflare** | Edge Workers (`server.ts`) & D1 Database (`diva-db-new`) | API requests, multi-tenant data, audit/observability logs | Mandatory HTTPS/HSTS (`max-age=31536000; includeSubDomains; preload`), logical tenant isolation (`WHERE tenant_id = ?`), WAF rate limiting (`429`), Cloudflare Security & DPA terms. | Reviewed | `EVIDENCE.md` (`EV-002`, `EV-007`, `EV-010`) |
| **GitHub** | Source Code Hosting & GitHub Actions CI/CD | Repository source code, governance docs, automated workflows (`sbom-attestation.yml`) | Least-privilege workflow permissions (`contents: read`, `id-token: write`, `attestations: write`), Sigstore & OIDC cryptographic attestation, scheduled monthly verification (`cron: '0 0 1 * *'`). | Reviewed | `.github/workflows/sbom-attestation.yml`, `EVIDENCE.md` |

---

## 2. Supplier Security Review Policy

1. **Onboarding Check:** Any new external API, cloud service, or subprocessor must have its security posture, data residency, and privacy terms documented in this file before production integration.
2. **Ongoing Verification:** Automated supply-chain integrity checks run on every push/PR/release and on a recurring monthly schedule via `sbom-attestation.yml`.
3. **Offboarding / Key Rotation:** When a supplier or external integration is replaced or deprecated, associated API keys and credentials are revoked and rotated per documented key rotation procedures in `EVIDENCE.md`.
