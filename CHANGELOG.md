<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Changelog

All notable changes to the **DIVA Sovereign Core** (`diva-core.com`) public standards, security posture, and governance portal are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.3] - 2026-12-29

### Added

- **Cryptographic Release Identity (`EV-015` / `RD-2026-010`):** Automated `dist/sbom.cdx.json` (CycloneDX SBOM) and `dist/release-manifest.json` generation in `.github/workflows/slsa-provenance.yml` (commit `7825026`), plus aligned Kaspersky OpenTIP trust badge to `PENDING` (`6dbb129`).
- **Automated CI Security Gates (`EV-017` / `RD-2026-012`):** Activated `.github/workflows/dependency-audit.yml` (Snyk) and `.github/workflows/secret-scanning.yml` (Gitleaks / Zero-Leak) in `diva-sovereign-private`, and retired legacy `aisstream.io` (`5a3e667`).

### Security

- **Dependency Hardening & Token Purge (`EV-016` / `RD-2026-011`):** Replaced `axios` (CWE-178, Medium) with native `fetch` and purged inactive hardcoded token `DIVA_SECURE_ADMIN_TOKEN_2026` (commit `b401200`; 0 vulnerabilities on `npm audit` and Snyk).
- **Tenant Enumeration Remediation (`EV-018` / `RD-2026-013`):** Blocked sandbox keys (`ak_live_sbx_*`) on `POST /api/v1/tenants` with explicit `HTTP 403 FORBIDDEN_OPERATOR_ONLY` in `server.ts` and `features/tenantsEngine.ts` (commit `26eb4e9`, CF Version `c5e44b51-9522-415e-9bc5-e8934da28cbc`).
- **Automated Sandbox Key Lifecycle (`EV-019` / `RD-2026-014`):** Patched hybrid ISO 8601 and Unix epoch `expires_at` parsing in `server.ts` (lines 690, 2288) and added hourly Cron Trigger (`0 * * * *`) SQL cleanup in `scheduled()` scoped strictly to `ak_live_sbx_%` (commit `e7d4699`, CF Version `640473a3-3237-44b3-880b-1fb622d004ba`; 338 `ACTIVE` / 89 `REVOKED` production keys untouched).

## [1.1.2] - 2026-12-27

### Security
- **Timing-Safe Auth Hardening (`features/swissLoginUI.ts`):** Replaced strict equality (`===`) comparisons with `timingSafeEqualHex()` in `verifyPasswordPBKDF2()` and `verifyTOTP()`, enforced positive finite PBKDF2 iteration guards, typed WebCrypto `keyBytes as BufferSource`, and added `jurisdiction` (`diva_enterprise_accounts`) and `attempts` (`diva_otp_verifications`) schema columns (`EV-021`).

## [1.1.1] - 2026-12-26

### Added
- **Read-Only System Map (`scripts/diva-map.mjs`):** Added executable, read-only topology mapper scanning `server.ts`, `features/`, and `schema.sql` with dependency graph, export verification, circular-dep check, route auth mapping, `--find`, `--diff`, and `--json` snapshot (`EV-020`).

## [1.1.0] - 2026-12-24

### Added
- RFC 9116 vulnerability disclosure endpoint (`/.well-known/security.txt`) served live over HTTPS (`200 OK`) with contact, expiration (`2027-12-31`), preferred languages (`en, ar`), and canonical URL.
- Machine-readable `REUSE.toml` license compliance configuration (`MIT`, `precedence = "closest"`) at the repository root to standardize SPDX attribution across documentation and governance files.
- Crawler governance policy via `/robots.txt` blocking indexing of internal/API routes (`/api/`, `/console`, `/login`, `/signup`, `/workspace`, `/owner`).

### Security
- Enforced strict Bearer API key authentication (`401 Unauthorized` / `API_KEY_REQUIRED`) and `X-Robots-Tag: noindex, nofollow` on `/api/invoice-shield/audit`.
- Enforced `405 Method Not Allowed` with `Allow: POST` and `X-Robots-Tag: noindex, nofollow` for non-`POST` requests to sensitive authentication routes (`/api/auth/login`, `/api/auth/recovery/*`).
- Verified `Ed25519 + SHA-256` Sovereign Seal signing on edge API responses and `HSTS` preload-ready headers (`max-age=31536000; includeSubDomains; preload`).

## [1.0.0] - 2026-12-21

### Added
- Public governance portal and architectural security benchmarks (`README.md`) covering Mozilla HTTP Observatory (A+), SecurityHeaders.com (A+), Qualys SSL Labs (A+), Internet.nl (100%), and Google PageSpeed Insights (100/100).
- Responsible vulnerability disclosure policy and cryptographic security standards (`SECURITY.md`).
- Open-source MIT licensing (`LICENSE`).
- Automated CI governance verification workflow (`DIVA Sovereign Core CI Verification`) via GitHub Actions.
