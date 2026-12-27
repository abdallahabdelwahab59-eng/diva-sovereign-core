<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Changelog

All notable changes to the **DIVA Sovereign Core** (`diva-core.com`) public standards, security posture, and governance portal are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.2] - 2026-12-27

### Security
- **Timing-Safe Auth Hardening (`features/swissLoginUI.ts`):** Replaced strict equality (`===`) comparisons with `timingSafeEqualHex()` in `verifyPasswordPBKDF2()` and `verifyTOTP()`, enforced positive finite PBKDF2 iteration guards, typed WebCrypto `keyBytes as BufferSource`, and added `jurisdiction` (`diva_enterprise_accounts`) and `attempts` (`diva_otp_verifications`) schema columns (`EV-021`).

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

