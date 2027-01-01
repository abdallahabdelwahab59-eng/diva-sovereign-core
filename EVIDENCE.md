<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Evidence Register — DIVA Sovereign Core

This register maps every operational, security, and compliance control claim to verifiable repository artifacts or live runtime evidence.

| ID | Control / Claim | Constitution Ref | Status | Evidence Summary | Last Verified (UTC) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| EV-001 | Operational Governance Constitution adopted | Articles 1–13 | VERIFIED | `CONSTITUTION.md` | 2026-12-24 |
| EV-002 | Baseline D1 database restore drill (`diva-db-new` → `diva-restore-test`) completed (~66s RTO, 164 tables restored, export SHA-256 verified) | Article 10 | VERIFIED | `RESTORE-DRILL.md` (`RD-2026-001`) | 2026-12-24 |
| EV-003 | Isolated test environment cleanup (`diva-restore-test` deleted, local SQL dump removed, `wrangler.toml` restored) | Article 10 | VERIFIED | `RESTORE-DRILL.md` (`RD-2026-001`) | 2026-12-24 |
| EV-004 | Multi-tenant & scope isolation verification | Article 7 | VERIFIED | `RD-2026-004`: Live two-tenant check (`2026-12-24T07:32:21Z`) on `/api/v2/sentinel/logs`: Tenant `1010` (`ak_live_...2523`, scoped `[finance_banking]`) rejected with `SCOPE_ACCESS_DENIED`; Tenant `1018` (`ak_live_...5bf1`) isolated (`HTTP 200`, `count: 0`, `logs: []`); Sandbox rejected (`403 Forbidden`, `SANDBOX_FORBIDDEN`); Anonymous rejected (`401 Unauthorized`). Signed via `Ed25519 + SHA-256` `sovereignSeal`. | 2026-12-24 |
| EV-005 | Audit log integrity & access control (`/api/v2/sentinel/logs`) | Article 9 | VERIFIED | `RD-2026-002`: Removed from `isPublicRoute` (`server.ts:561`); anonymous returns `401 Unauthorized`, sandbox returns `403 Forbidden`. Version `68aee817-1ddc-4f88-8837-391b69b2642b`. | 2026-12-24 |
| EV-006 | UUID & authentication hardening | Articles 6–7 | DOCUMENTED | `docs/AUDIT_READINESS_SUMMARY.md` | 2026-12-24 |
| EV-007 | Full `isPublicRoute` allowlist audit & critical route lockdown | Articles 7 / 9 | VERIFIED | `RD-2026-003`: Removed 12 sensitive routes from `isPublicRoute` (`server.ts:558-600`); verified `401`/`403` via live `curl`. Version `93305f13-e92e-405e-bd91-68fffa9833a8`. | 2026-12-24 |
| EV-008 | Payment gateway & webhook security probe | Articles 7 / 9 | VERIFIED | `RD-2026-005`: Internal operator probe (`2026-12-24`). Invalid plan `{"plan":"XYZ"}` → `HTTP 400 INVALID_PLAN`; empty body `{}` → `HTTP 400 MISSING_PLAN`; price/currency tampering (`0.01 EGP`) ignored (resolved server-side from `PADDLE_PRICE_<PLAN>`); 20 consecutive `POST`s → Cloudflare Edge WAF `HTTP 429`; unsigned/forged webhooks rejected (`401` Paddle/Stripe, `400` Lifecycle); `diva_billing_transactions` → `0` new records. Ref: `PRIVACY.md` v1.1.2, commit `7be00bf`. | 2026-12-24 |
| EV-009 | Live multi-tenant telemetry isolation verification (`CTRL-SEC-07`) | Articles 7 / 9 | VERIFIED | Rebuilt `diva_telemetry_logs` with `tenant_id TEXT NOT NULL` and `idx_telemetry_tenant_created`. Cross-tenant probe (`1010` vs `1018`) confirmed `0` leaked records; test record purged. Read-path audit confirmed all `SELECT` queries enforce `WHERE tenant_id = ?` with no ID-only lookup endpoint. | 2026-12-24 |
| EV-010 | Autonomous retention lifecycle fix & production release provenance | Articles 9 / 10 | VERIFIED | Fixed `sovereignZeroWasteCleaner.ts` unit mismatch (ms → seconds, 30-day retention) triggered hourly via Cron (`0 * * * *`). Deployed via `buildAndProvenance.mjs production`; Version `99090681-a284-4557-b46d-eea37aa975b1` (SHA-256: `c771ee8e...09473519`). | 2026-12-24 |
| EV-011 | RFC 9116 disclosure, `REUSE.toml` compliance, crawler governance & critical route auth + operator privilege lockdown (`/api/invoice-shield/audit`, `/api/v1/terminal/exec`) | Articles 7 / 9 | VERIFIED | `RD-2026-006`: Deployed `/.well-known/security.txt` (`HTTP/2 200`, expires `2027-12-31`), root `REUSE.toml` (`MIT`, `precedence = "closest"`), and `/robots.txt` blocking `/api/*` & auth routes. Enforced `401 API_KEY_REQUIRED` + `X-Robots-Tag: noindex, nofollow` on `/api/invoice-shield/audit` and `/api/v1/terminal/exec` (`server.ts:381`), and added `403 OPERATOR_ACCESS_REQUIRED` guard blocking non-operator `ak_live_` keys (Version `b0167fbf-7e1c-4aa6-830c-aa9fb6bfaa6b`). Verified `401`/`403` across all critical execution routes. | 2026-12-24 |
| EV-012 | Treasury/ERP RBAC hardening, dead code removal & runtime fix (`/api/v1/treasury/execute`) | Articles 7 / 9 | VERIFIED | `RD-2026-007`: Removed orphaned `r.entry_type === 'JOURNAL'` block in `features/sovereignTreasuryEngine.ts` (eliminating `500 r is not defined`). Removed unreachable `PROCUREMENT` / `SALES` checks in `server.ts` (dead code since `roleUp` only resolves server-side to `EXECUTIVE` via `env.FOUNDER_KEY` or `CLIENT`). Enforced `EXECUTIVE`-only access on `/api/v1/treasury/execute`; live verified `401 API_KEY_REQUIRED` (no key), `403 FORBIDDEN_EXECUTIVE_ONLY` (active non-founder `ak_live_` key), and `200` with `sovereignSeal` (founder key). `server.ts` SHA-256: `2864c06956ebf68bb09a46b9bf9b6dd1cdbe6bf5f95101c0b94c65d0531bd64f`. | 2026-12-24 |
| EV-013 | Hardening & Sovereign Founder access isolation on all 8 edge admin routes (`/api/v2/edge/*`) | Articles 7 / 9 | VERIFIED | `RD-2026-008`: Rotated `FOUNDER_KEY` secret (48-hex suffix), added Sovereign Founder override at primary Auth Gate (`server.ts:678`), and enforced `_edgeAuth` (`403 OPERATOR_ACCESS_REQUIRED`) across `profiler`, `governor`, `sovereign-matrix`, `self-healer`, `crypto-vault`, `behavioral-radar`, `steel-shield`, and `scheduler`. Live verified 3-way matrix (`NO_KEY: 401`, `CLIENT: 403`, `FOUNDER: 200`) on all 8 routes. Version `304b1a46-0cfc-4b24-9feb-caf2aac08cde`. | 2026-12-25 |
| EV-014 | Founder key custody (`2-of-3` encrypted vault), full combination recovery drill & off-site backup | Article 10 | VERIFIED | `RD-2026-009` / `CONTINUITY.md`: Created `AES-256-GCM` (`PBKDF2`, 200,000 iterations) recovery vault (`version: 1.0-2of3`, `1077` bytes). Manual decryption drill verified across all three 2-share combinations (`A+B`, `A+C`, and `B+C`), all returning `SHA256_MATCH: true` against active `FOUNDER_KEY`. Vault backed up off-site to cloud storage (Google Drive); temporary mobile copy removed; all secret shares and vault file strictly excluded from GitHub. | 2026-12-25 |
| **EV-015** | Cryptographic release identity binding (`CycloneDX SBOM` + `release-manifest.json`) & live trust badge accuracy (`Kaspersky OpenTIP`) | Articles 3 / 4 | VERIFIED | `slsa-provenance.yml` (commit `7825026`): Automated generation of `dist/sbom.cdx.json` and `dist/release-manifest.json` linking `commit_sha`, `artifact_sha256`, `sbom`, `slsa_provenance`, and `cloudflare_worker_version_id` (`workflow_dispatch` input). `features/trustBentoBlock.ts` (commit `6dbb129`): Updated Kaspersky OpenTIP badge from `CLEAN` to `PENDING` to reflect live uncategorized report status. |
| EV-016 | Dependency hardening (`axios` CWE-178 removed) & inactive hardcoded token purge (`diva-sovereign-private`) | Articles 1, 2, 4, 6, 9 | VERIFIED | RD-2026-011: Migrated `src/utils/api.js` to native `fetch`, purged inactive token `DIVA_SECURE_ADMIN_TOKEN_2026` (`HTTP/2 401` live check at `06:23:59 GMT`), removed `"axios"` from `scripts/verifyDependencies.mjs`, ran `npm uninstall axios` (`removed 26 packages, audited 54 packages, found 0 vulnerabilities`). Commit `b401200`. |
| EV-017 | Automated CI security gates (`dependency-audit.yml` & `Zero-Leak Secret Guard`) & legacy `aisstream.io` decommissioning | Articles 4, 6 | VERIFIED | `RD-2026-012`: Active Snyk workflow (`dependency-audit.yml` via `SNYK_TOKEN`, 0 issues confirmed in `EV-016`) & `secret-scanning.yml` (Gitleaks / Zero-Leak) passing in `diva-sovereign-private`. Legacy `aisstream.io` WebSocket ending `2026-12-31`; `AISSTREAM_API_KEY` purged from `main` (commit `5a3e667`) and `ais_radar_bridge.cjs` retired. |
| **EV-018** | Tenant enumeration remediation & sandbox isolation (`/api/v1/tenants`) | Articles 1, 2, 3, 4, 7, 9 | `VERIFIED` | `RD-2026-013`: Test `#29 [PRIV]` returned `HTTP 200` for sandbox key (`ak_live_sbx_...`). Enforced `FORBIDDEN_OPERATOR_ONLY` (`HTTP 403`) in `server.ts` & `features/tenantsEngine.ts` (commit `26eb4e9`, Worker `c5e44b51-9522-415e-9bc5-e8934da28cbc`, Ed25519 receipt `9B4B2FCC...`). |
| **EV-019** | Automated sandbox key lifecycle management (12h TTL + quota exhaustion) & ISO 8601 expiry fix | Articles 1, 2, 4, 6, 9 | `VERIFIED` | **RD-2026-014:** Fixed ISO 8601 vs. Unix epoch `expires_at` parsing in `server.ts` (lines 690, 2288) and added hourly Cron Trigger (`0 * * * *`) SQL cleanup in `scheduled()` scoped strictly to `ak_live_sbx_%`. Cleaned 12 stale sandbox keys to `EXPIRED` while 338 `ACTIVE` and 89 `REVOKED` production keys remained untouched in `diva-db-new`. Commit `e7d4699` / CF Version `640473a3-3237-44b3-880b-1fb622d004ba`. |
| **EV-020** | ExposureRadar V1.2 fail-closed authentication gate (`/api/v2/sentinel/exposure-radar`), directive-level CSP analyzer & sensitive session cookie filter | Articles 1, 2, 4, 6, 7, 9 | VERIFIED | `RD-2026-015`: Closed Fail-Open `Authorization` fallback on `POST /api/v2/sentinel/exposure-radar` (`server.ts`); invalid/malformed Bearer keys now return `HTTP/2 401` (`INVALID_OR_REVOKED_API_KEY`) with `Ed25519 + SHA-256` `sovereignSeal` (`receiptHash: DC12F0C4...5A95`). Production Version `1d4423a2-7885-4a4b-8398-77c5169bf6f9`. |
| **EV-021** | `/radar` UI release reconciliation, bilingual RTL/LTR alignment, `switchTab` DOM fix & Article 12 exception (`EX-2027-001`) | Articles 1, 2, 3, 9, 12 | VERIFIED | `RD-2026-016`: Private repo commit `5244ba9` (`diva-sovereign-private`, verified `2027-01-01T02:30:40Z`). Reconciled direct deploys under `EX-2027-001`; SHA-256 digests recorded privately. | 2027-01-01 |
---

## RD-2026-002: `/api/v2/sentinel/logs` Authentication & Sandbox Isolation Remediation

- **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-24T06:59:30.151Z`
- **Production Version ID:** `68aee817-1ddc-4f88-8837-391b69b2642b`
- **Bundle SHA-256:** `8f0300a36fbad87b5ce8480966213037eccb586ede93cff6b212a701e9be606e`
- **Findings & Remediation:**
  1. **Unauthenticated Exposure:** Removed `/api/v2/sentinel/logs` from `isPublicRoute` (`server.ts:561`). Anonymous requests now return `401 Unauthorized` (previously `200 OK`).
  2. **Sandbox Token Access:** Added `SANDBOX_FORBIDDEN` guard blocking `ak_live_sbx_` tokens in both handlers (`server.ts:855`, `server.ts:1527`). Sandbox requests now return `403 Forbidden` (previously `200 OK`).

## RD-2026-003: Full `isPublicRoute` Audit & Critical Route Lockdown

- **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-24T07:14:18.256Z`
- **Production Version ID:** `93305f13-e92e-405e-bd91-68fffa9833a8`
- **Bundle SHA-256:** `73f6ddbe96b958f418afa07cf2e91ac6b73c38c7fdfbabffb6490a7bc056ec2`
- **Summary:** Audited the full `isPublicRoute` allowlist (`server.ts:558-600`) and removed 12 sensitive routes from public access: `/api/v1/terminal/exec`, `/api/analytics/live`, `/api/system/audit`, `/api/v1/contracts`, `/api/v1/compliance`, `/api/ai/manufacturer`, `/api/runtime/run`, `/api/ai/self-evolve`, `/api/factory/build`, `/api/factory/generate`, `/api/factory/components`, and `/api/v1/security/tenant-policy`.
- **Live Verification (`curl`):**
  - `/api/v1/terminal/exec` → `HTTP 401`
  - `/api/system/audit` → `HTTP 401`
  - `/api/analytics/live` → `HTTP 401`
  - `/api/v1/security/tenant-policy` → `HTTP 401`
  - `/api/ai/self-evolve` → `HTTP 403`

## RD-2026-004: Live Two-Tenant & Scope Isolation Verification (`EV-004`)

- **Status:** VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-24T07:32:21Z`
- **Target Endpoint:** `https://diva-core.com/api/v2/sentinel/logs`
- **Test Subjects:** Two distinct active production tenants from `diva-db-new` (`api_keys`, `status = 'ACTIVE'`, `tenant_id IS NOT NULL`, non-sandbox `ak_live_` keys; masked in public record).
- **Live Verification (`curl`):**
  - **Tenant A (`1010`, `ak_live_...2523`, scoped `[finance_banking]`):** Rejected with `SCOPE_ACCESS_DENIED` (`sovereignSeal`: `Ed25519 + SHA-256`, `keyId: diva-v5-root-2026`).
  - **Tenant B (`1018`, `ak_live_...5bf1`):** `HTTP 200` with strictly isolated tenant payload (`count: 0`, `logs: []`; `sovereignSeal`: `Ed25519 + SHA-256`, `keyId: diva-v5-root-2026`).
  - **Anonymous (No Key):** `HTTP 401 Unauthorized`.

## RD-2026-005: Payment Gateway & Webhook Security Probe (`EV-008`)

- **Status:** VERIFIED (`BEHAVIOR_TESTED`)
- **Date (UTC):** `2026-12-24`
- **Assessor:** Internal operator (not an independent third-party audit)
- **Scope:** Checkout session creation, plan validation, price/currency tampering, rate limiting, unsigned/forged webhooks, and `diva_billing_transactions` table inspection.
- **Reference:** `PRIVACY.md` v1.1.2, commit `7be00bf`
- **Live Verification Results:**
  - **Invalid plan (`{"plan":"XYZ"}`):** `HTTP 400 INVALID_PLAN`
  - **Empty body (`{}`):** `HTTP 400 MISSING_PLAN`
  - **Price/currency tampering (`0.01 EGP`):** Ignored; price resolved server-side from `PADDLE_PRICE_<PLAN>`
  - **Rate limiting (20 consecutive `POST`s):** Cloudflare Edge WAF returned `HTTP 429`
  - **Unsigned/forged webhooks:** Rejected with `HTTP 401` (Paddle/Stripe) and `HTTP 400` (Lifecycle)
  - **`diva_billing_transactions` inspection:** `0` new records written

## RD-2026-006: Disclosure Standards, `REUSE.toml` Compliance & Critical Endpoint Remediation (`EV-011`)

- **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-24T22:50:37.185Z`
- **Production Version ID:** `b0167fbf-7e1c-4aa6-830c-aa9fb6bfaa6b`
- **Bundle SHA-256:** `6f772ae34c4d7714d91cc0d592ed98cff083b670a0db34369d737f05abb4244f`
- **Assessor:** Internal operator (not an independent third-party audit)
- **Findings & Remediation:**
  1. **Unauthenticated Audit Endpoint:** Enforced mandatory `Authorization: Bearer ak_live_...` validation on `/api/invoice-shield/audit` (`server.ts:557`). Anonymous requests now return `HTTP/2 401` (`API_KEY_REQUIRED`) with `X-Robots-Tag: noindex, nofollow` and `Ed25519 + SHA-256` `sovereignSeal` (previously `200 OK`).
  2. **Terminal Exec Auth & Operator Privilege Enforcement:** Discovered `/api/v1/terminal/exec` (`server.ts:381`) bypassed authentication when called via `POST` (`HTTP 200`). Enforced two-layer protection returning `X-Robots-Tag: noindex, nofollow` and `Ed25519 + SHA-256` `sovereignSeal`:
     - Anonymous / non-`ak_live_` requests → `HTTP/2 401` (`API_KEY_REQUIRED`).
     - Non-operator `ak_live_` tenant keys → `HTTP/2 403` (`OPERATOR_ACCESS_REQUIRED`, strictly requiring `SOVEREIGN_ADMIN_KEY` / `ADMIN_API_KEY`).
     - Re-verified companion critical routes: `/api/runtime/run` (`403`), `/api/v1/treasury/execute` (`401`), `/api/ai/self-evolve` (`403`).
  3. **RFC 9116 Security Disclosure:** Published live `/.well-known/security.txt` endpoint (`HTTP/2 200`, `text/plain; charset=utf-8`) with contact (`mailto:security@diva-core.com`), expiration (`2027-12-31T23:59:59.000Z`), preferred languages (`en, ar`), and canonical URL.
<!-- REUSE-IgnoreStart -->
  4. **SPDX License Compliance:** Added root `REUSE.toml` (v1, `SPDX-License-Identifier: MIT`, `precedence = "closest"`) to harmonize repository-wide licensing without overriding existing file-level SPDX headers.
<!-- REUSE-IgnoreEnd -->
  5. **Crawler Governance & Transport Security:** Verified `/robots.txt` blocks crawling of `/api/auth/login`, `/api/auth/recovery/send`, and `/api/auth/recovery/confirm` via Google Search Console Live Test, and confirmed `strict-transport-security: max-age=31536000; includeSubDomains; preload` on edge responses.
  6. **HSTS Preload Submission:** Submitted `diva-core.com` to the Chromium HSTS preload list (`hstspreload.org`) — Status: `pending submission`.


## RD-2026-007: Treasury/ERP Engine Hardening & RBAC Remediation (`EV-012`)

- **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-24T23:31:59.269Z`
- **Source Hash (`server.ts`):** `2864c06956ebf68bb09a46b9bf9b6dd1cdbe6bf5f95101c0b94c65d0531bd64f`
- **Assessor:** Internal operator (not an independent third-party audit)
- **Findings & Remediation:**
  1. **Runtime Exception Fix (`features/sovereignTreasuryEngine.ts`):** Removed duplicate/orphaned `else if (r.entry_type === 'JOURNAL')` block referencing out-of-scope variables (`r`, `grs`, `net`, `tenantId`), eliminating `500 r is not defined` exceptions.
  2. **Role Source Verification (`server.ts:1707`):** Confirmed `roleUp` is strictly derived server-side (`activeKey === env.FOUNDER_KEY ? 'EXECUTIVE' : 'CLIENT'`) and cannot be forged via request body.
  3. **Dead Code Removal & Access Lockdown (`server.ts:1712-1717`):** Removed unreachable `PROCUREMENT` and `SALES` scope checks and enforced strict `EXECUTIVE`-only authorization on `/api/v1/treasury/execute`, blocking all non-founder `CLIENT` keys from executing `INVOICE_OUT`, `VENDOR_PAY`, and ledger actions.
- **Live Verification (`curl`):**
  - **Anonymous / missing key:** `HTTP_CODE: 401` (`API_KEY_REQUIRED`).
  - **Active non-founder `ak_live_` tenant key (`INVOICE_OUT`):** `HTTP_CODE: 403` (`FORBIDDEN_EXECUTIVE_ONLY`) with `Ed25519 + SHA-256` `sovereignSeal`.
  - **Founder key (`APPROVE_ENTRY`, `TEST-NONEXISTENT-001`):** `HTTP_CODE: 200` (`ENTRY_NOT_FOUND_FOR_TENANT`) with `sovereignSeal`.
  - **Founder key (`APPROVE_ENTRY`, valid execution):** `HTTP_CODE: 200` (`BALANCED_IFRS_COMPLIANT`, `VERIFIED_AND_POSTED`, `AI_CANNOT_DISBURSE_FUNDS_WITHOUT_HUMAN_KEY`).

## RD-2026-008: Edge Admin Routes Hardening & Sovereign Founder Isolation (`EV-013`)

- **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-25T00:34:16.302Z`
- **Production Version ID:** `304b1a46-0cfc-4b24-9feb-caf2aac08cde`
- **Bundle SHA-256:** `5d407d06c8bc8f28a0e770d81014d181d11f9ecf27823ce3ef924b7775695974`
- **Source Hash (`server.ts`):** `93b47b76866898d13d085b9a01288bd71703ebc62213139fae1e4903b6ece3cc`
- **Assessor:** Internal operator (not an independent third-party audit)
- **Scope:** `/api/v2/edge/{profiler,governor,sovereign-matrix,self-healer,crypto-vault,behavioral-radar,steel-shield,scheduler}`
- **Findings & Remediation:**
  1. **Founder Key Rotation:** Rotated `FOUNDER_KEY` secret directly onto production Worker `diva-core` (cryptographically generated 48-hex-char suffix).
  2. **Auth Gate Override (`server.ts:678`):** Added Sovereign Founder override so valid `env.FOUNDER_KEY` bypasses D1 `api_keys` lookup while preserving strict `401`/`403` enforcement for unauthenticated and `CLIENT` keys.
  3. **Admin Guard Enforcement (`_edgeAuth`):** Applied `OPERATOR_ACCESS_REQUIRED` (`403`) guard across `crypto-vault`, `behavioral-radar`, `steel-shield`, and `scheduler` (`PATCHED_COUNT: 4`), matching the existing guard on `profiler`, `governor`, `sovereign-matrix`, and `self-healer`.
- **Live Verification (`curl`, all 8 routes):**
  - **Unauthenticated (`NO_KEY`):** `401`
  - **Active Client (`ak_trial_...45cf`):** `403 FORBIDDEN`
  - **Sovereign Owner (`FOUNDER_KEY`):** `200 OK`

## EV-009: Live Multi-Tenant Telemetry Isolation Verification (`CTRL-SEC-07`)

- **Status:** VERIFIED (`PASS` — test record purged)
- **Date (UTC):** `2026-12-24`
- **Environment:** Production (`diva-core.com` / Cloudflare D1 `diva-db-new`)
- **Finding & Remediation:** Detected schema drift on `diva_telemetry_logs` (missing `tenant_id` column). Confirmed table was empty (`cnt = 0`), then recreated with strict `tenant_id TEXT NOT NULL` schema and composite index `idx_telemetry_tenant_created (tenant_id, created_at DESC)`.
- **Probe:**
  - Injected record via `POST /api/v1/sector-run` using active key for Tenant A (`1010`) with `modelId: "iso-probe-1010"` → `HTTP 200`.
  - Query scoped to `tenant_id = '1010'` returned `1` record (`id=1`, `sector=finance_banking`, `status_code=200`, `created_at=1798112604`).
  - Query scoped to `tenant_id = '1018'` returned `0` records (`leakedRecords=0`).
- **Read-Path Isolation Audit:** No public read endpoint queries `diva_telemetry_logs` without `WHERE tenant_id = ?` (`iotCommandCenter.ts:142`, `customerLifecycleProtocol.ts:772`, `customerLifecycleProtocol.ts:805`, `sovereignAuditLedger.ts:11`), and no API endpoint exposes lookup by record `id` alone — preventing cross-tenant access even if an `id` is guessed.

## EV-010: Autonomous Retention Lifecycle & Production Release Provenance

- **Status:** VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-24T19:02:56.044Z`
- **Production Version ID:** `99090681-a284-4557-b46d-eea37aa975b1`
- **Bundle SHA-256:** `c771ee8e776ce3a30ef87054f87a4fdf1e442ed8784e24b89341ff0c09473519`
- **Findings & Remediation:**
  1. **Retention Unit Mismatch:** Fixed `features/sovereignZeroWasteCleaner.ts` (`DELETE FROM diva_telemetry_logs WHERE created_at < ?`) to bind Unix timestamp in seconds (`Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60)`), aligned with `diva_telemetry_logs.created_at`. Executed hourly via Cron trigger (`0 * * * *`).
  2. **SSoT Roles Clarified (`diva-db-new`):** `tenants` (`177` records) is the canonical entity identity SSoT; `diva_tenants` (`38` records) serves as the billing/tier registry; `diva_users` (`11` records) is the canonical user identity SSoT.
- **Security Gate Checks (`buildAndProvenance.mjs production`):**
  - `EDGE_RESPONSE_NON_NULL`
  - `SECURITY_HEADERS_ENFORCED`
  - `SOVEREIGN_SEAL_ACTIVE`
  - `CROSS_BORDER_AES_256_GCM_ENCRYPTION`
  - `UNAUTHORIZED_ADMIN_REJECTION`
  - `CSP_STRICT_HTML_COMPLIANCE`

## RD-2026-009: 2-of-3 Encrypted Founder Key Vault & Full Recovery Drill (`EV-014`)

- **Status:** VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** `2026-12-25`
- **Scope:** Offline `AES-256-GCM` (`PBKDF2`, 200,000 iterations) recovery vault (`diva_owner_vault.enc.json`, `version: 1.0-2of3`, `1077` bytes) for `FOUNDER_KEY`
- **Assessor:** Internal operator (founder)
- **Verification Results:**
  - **All 2-Share Combinations Tested:** Manual decryption drill executed across **`A+B`**, **`A+C`**, and **`B+C`**; in every combination the recovered key's `SHA-256` hash matched the active production `FOUNDER_KEY` (`SHA256_MATCH: true`).
  - **Off-Site Backup:** Encrypted vault file uploaded to cloud storage (Google Drive), and temporary copy in `/sdcard/Download/diva_owner_vault.enc.json` was removed immediately after upload.
  - **Custody Hygiene:** Vault file and all three secret shares (`A`, `B`, `C`) are strictly excluded from GitHub and stored separately from the cloud vault location.
- **Reference:** `CONTINUITY.md` Section 4

## RD-2026-010: Cryptographic Release Identity & Live Trust Badge Alignment (`EV-015`)

- **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
- **Verified At:** 2026-12-28T02:11:00Z
- **Assessor:** Internal operator (founder)
- **Findings & Remediation:**
  1. **Article 3 — Cryptographic Release Identity (`.github/workflows/slsa-provenance.yml`, commit `7825026`):** Added automated generation of `dist/sbom.cdx.json` (`CycloneDX` SBOM via `npm sbom` with a `1.5` spec fallback when `package-lock.json` is absent) and `dist/release-manifest.json` linking all five constitutional release artifacts: `commit_sha`, `artifact_sha256`, `sbom`, `slsa_provenance` (`.intoto.jsonl`), and `cloudflare_worker_version_id` (via optional `workflow_dispatch` input).
  2. **Article 4 — Evidence Before Claims (`features/trustBentoBlock.ts`, commit `6dbb129`):** Aligned the public `KASPERSKY OPENTIP` badge with the live report state by changing it from `CLEAN` to `PENDING` while domain reanalysis is pending.
- **Live Verification (`curl`):** Confirmed `https://diva-core.com/` serves `<span>KASPERSKY OPENTIP · PENDING</span>`.
- **Reference:** `CONSTITUTION.md` Articles 3 & 4, `.github/workflows/slsa-provenance.yml`, `features/trustBentoBlock.ts`

### RD-2026-011: Dependency Hardening & Hardcoded Token Removal (`EV-016`)

* **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
* **Verified At:** `2026-12-28T06:33:00Z` (`08:33 EET`)
* **Scope:** `abdallahabdelwahab59-eng/diva-sovereign-private` (`src/utils/api.js`, `scripts/verifyDependencies.mjs`, `package.json`, `package-lock.json`)
* **Commit SHA:** `b401200` (`4 files changed, 56 insertions(+), 331 deletions(-)`)
* **Assessor:** Internal operator (founder)
* **Findings & Remediation:**
  i. **Dependency Vulnerability (`axios`, CWE-178, Medium):** Replaced `axios.create` in `src/utils/api.js` with native `fetch` preserving the `{ data, status }` response contract, removed `"axios"` from `scripts/verifyDependencies.mjs`, and executed `npm uninstall axios` (`removed 26 packages, audited 54 packages, found 0 vulnerabilities`).
  ii. **Inactive Hardcoded Token (`DIVA_SECURE_ADMIN_TOKEN_2026`):** Live check against `https://diva-core.com/api/v1/tenants` at `06:23:59 GMT` returned `HTTP/2 401 Unauthorized`; confirmed unreferenced in `server.ts` and purged from `src/utils/api.js` per `CONSTITUTION.md` Article 6.
* **Post-Remediation Verification:**
  * `npm audit` (local `~/DIVA`): `0 vulnerabilities`
  * Snyk retest (`package.json`): CONFIRMED `0 of 0 issues` (`0 C | 0 H | 0 M | 0 L`) on Snyk
* **Reference:** `CONSTITUTION.md` Articles 1, 2, 4, 6, 9; commit `b401200` in `diva-sovereign-private`.

## RD-2026-012: Automated CI Security Gates & Legacy Key Decommissioning (`EV-017`)

* **Status:** VERIFIED (`CI_GATES_ACTIVE`)
* **Verified At:** `2026-12-28`
* **Scope:** `abdallahabdelwahab59-eng/diva-sovereign-private` (`.github/workflows/dependency-audit.yml`, `.github/workflows/secret-scanning.yml`)
* **Assessor:** Internal operator (founder)
* **Findings & Verification:**
  i. **Automated Dependency Auditing (`dependency-audit.yml`):** Configured with `SNYK_TOKEN` secret to run Snyk Open Source scans automatically on `package.json`, reinforcing the `0 of 0 issues` baseline established in `EV-016` / `RD-2026-011`.
  ii. **Secret & Credential Guard (`secret-scanning.yml`):** `Zero-Leak Secret & Credential Guard` (Gitleaks) verified passing (green) following remediation of historical secret fingerprints.
  iii. **Legacy Service Decommissioning (`aisstream.io`):** Confirmed official vendor shutdown of `stream.aisstream.io` WebSocket API on `2026-12-31`. Associated legacy `AISSTREAM_API_KEY` was removed from `main` (commit `5a3e667`) and the local test bridge (`ais_radar_bridge.cjs`) was retired.
* **Reference:** `CONSTITUTION.md` Articles 4 & 6; `EV-016` / `RD-2026-011`.

### RD-2026-013: Tenant Enumeration Remediation & Sandbox Isolation (EV-018)

* **Status:** `REMEDIATED & VERIFIED (BEHAVIOR_TESTED)`
* **Verified At:** `2026-12-29T00:37:46.002Z`
* **Scope:** `abdallahabdelwahab59-eng/diva-sovereign-private` (`server.ts`, `features/tenantsEngine.ts`)
* **Commit SHA:** `26eb4e9` (`main`)
* **Production Version ID:** `c5e44b51-9522-415e-9bc5-e8934da28cbc`
* **Assessor:** Internal operator (founder)
* **Findings & Remediation:**
  * **i. Sandbox Enumeration Exposure (Before):** Test `#29 [PRIV]` in the 50-point security audit suite returned `HTTP 200 OK` on `POST /api/v1/tenants` when called with a sandbox key (`ak_live_sbx_...`), exposing the tenant list.
  * **ii. Defense-in-Depth Enforcement (After):** Enforced explicit sandbox-key rejection (`FORBIDDEN_OPERATOR_ONLY` → `HTTP 403`) in both `server.ts` (with `BLOCKED_SBX_TENANTS` immutable audit logging) and `features/tenantsEngine.ts`.
* **Live Verification Receipt Hash:** `9B4B2FCC7EE539AD0C8F768AB81D9141B5E5D676741D2079839D9FAB784F31FF` (`Ed25519 + SHA-256`)
* **Reference:** `CONSTITUTION.md` Articles 1, 2, 3, 4, 7 & 9; commit `26eb4e9` in `diva-sovereign-private`.

### RD-2026-014: Automated Sandbox Key Lifecycle Management & ISO 8601 Expiry Fix (EV-019)

* **Status:** `REMEDIATED & VERIFIED (BEHAVIOR_TESTED)`
* **Verified At:** `2026-12-29T01:30:18.035Z`
* **Scope:** `abdallahabdelwahab59-eng/diva-sovereign-private` (`server.ts`, Cloudflare D1 `diva-db-new`)
* **Commit SHA:** `e7d4699` (`main`)
* **Production Version ID:** `640473a3-3237-44b3-880b-1fb622d004ba`
* **Assessor:** Internal operator (founder)
* **Findings & Remediation:**
  * **i. Date-Parsing Mismatch (Before):** Legacy `Number(expires_at)` comparisons in `server.ts` (lines 690, 2288) evaluated ISO 8601 strings to `NaN`, leaving 12 expired sandbox keys in `ACTIVE` status.
  * **ii. Hybrid Real-Time Enforcement (After):** Patched both auth checks to support hybrid Unix epoch and ISO 8601 parsing via `Date.parse`, enforcing immediate `401 INVALID_OR_EXPIRED_CLIENT_KEY` rejection upon TTL expiration.
  * **iii. Autonomous Cron Cleanup:** Added hourly Cron Trigger (`0 * * * *`) SQL `UPDATE` inside `scheduled()` strictly scoped to `key_value LIKE 'ak_live_sbx_%' AND status = 'ACTIVE'` to transition expired or quota-exhausted keys to `EXPIRED`.
* **Production Safety Verification (`diva-db-new`):**
  * `PRODUCTION`: `338 ACTIVE`, `89 REVOKED` (0 touched).
  * `SANDBOX`: `12 EXPIRED`, `13 REVOKED` (all stale keys retired).
* **Reference:** `CONSTITUTION.md` Articles 1, 2, 4, 6 & 9; commit `e7d4699` in `diva-sovereign-private`.

### RD-2026-015: ExposureRadar Fail-Closed Auth Gate, Directive-Level CSP & Cookie Filter (`EV-020`)

* **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
* **Verified At:** `2026-12-30T07:00:56.478Z`
* **Scope:** `abdallahabdelwahab59-eng/diva-sovereign-private` (`server.ts`, `features/enterpriseExposureRadar.ts`)
* **Production Version ID:** `1d4423a2-7885-4a4b-8398-77c5169bf6f9`
* **Assessor:** Internal operator (founder)
* **Findings & Remediation:**
  * **i. Fail-Open Authorization Fallback (Before):** In `server.ts`, `POST /api/v2/sentinel/exposure-radar` only validated `Authorization` headers matching `Bearer ak_live_` (excluding `ak_live_sbx_`). Any malformed or invalid token (e.g., `Bearer invalid_key`) was silently downgraded to `SANDBOX_SURFACE` returning `HTTP 200 OK`.
  * **ii. Fail-Closed Enforcement (After):** Enforced strict `Authorization` gate in `server.ts`: empty header remains `SANDBOX_SURFACE`, `ak_live_sbx_*` maps explicitly to `public-sandbox`, valid `ak_live_*` upgrades to `ENTERPRISE_VERIFIED`, and any other malformed, invalid, or revoked Bearer value returns `HTTP/2 401` (`INVALID_OR_REVOKED_API_KEY`).
  * **iii. Zero False-Positive Radar Upgrades (`features/enterpriseExposureRadar.ts`):** Deployed directive-level CSP analysis (evaluating `script-src`/`default-src` and respecting `nonce-`/`strict-dynamic`) and a sensitive session cookie regex filter (`session|sess|sid|auth|token|jwt|csrf|xsrf|__host-|__secure-`).
* **Live Verification (`curl`):**
  * `Authorization: Bearer invalid_key` → `HTTP/2 401` (`{"success":false,"error":"INVALID_OR_REVOKED_API_KEY"}`), `tlsVersion: TLSv1.3`, `edgeColo: MRS`, `edgeCountry: EG`.
  * **Live Verification Receipt Hash:** `DC12F0C4AAC610CDEB4C83FC68AAB246D3C36AA5FAD1EAB7E8AE913430AE5A95` (`Ed25519 + SHA-256`, `keyId: diva-prod-ed25519-2026-01`).
* **Reference:** `CONSTITUTION.md` Articles 1, 2, 4, 6, 7 & 9; `server.ts`, `features/enterpriseExposureRadar.ts`.

---


### RD-2026-016: `/radar` UI Release Reconciliation & Article 12 Exception (`EV-021`)

* **Status:** REMEDIATED & VERIFIED (`BEHAVIOR_TESTED`)
* **Verified At:** `2027-01-01T02:30:40Z`
* **Scope:** `abdallahabdelwahab59-eng/diva-sovereign-private` (`features/brandLogo.ts`, `features/radarConsoleUI.ts`, `server.ts`)
* **Commit SHA:** `5244ba94164c6e46a7792689f7d66fe822654c1d` (`main`)
* **Assessor:** Internal operator (founder)
* **Summary:**
  * Verified `/radar` typography, bilingual RTL/LTR alignment, and `switchTab` navigation fixes without exposing internal model logic.
  * **Article 12 Exception (`EX-2027-001`):** Reconciled direct production deploys executed prior to repository commit; future changes strictly follow `Branch → Commit → Deploy → Live Verification`.
* **Reference:** `CONSTITUTION.md` Articles 1, 2, 3, 9 & 12; commit `5244ba9` in `diva-sovereign-private`.

---

## Application Security KPIs & Acceptability Thresholds (OWASP SAMM Governance)

* **Status:** ADOPTED (2026-12-25)
* **Owner:** Internal operator (founder)

| KPI ID | Metric / KPI | Target | Acceptability Threshold (Action Trigger) | Cadence | Source |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **KPI-01** | **Critical / High Vulnerabilities** | `0` | `> 0` in production → Block deploy & remediate within 24h | Per deploy (CI/CD) | Security gates / edge logs |
| **KPI-02** | **Core Evidence Coverage** | `100%` | `< 90%` for core controls → Open remediation task immediately | Monthly | `EVIDENCE.md` |
| **KPI-03** | **API / Founder Key Rotation** | `≤ 90 days` | `> 90 days` without rotation → Mandatory rotation | Quarterly | `server.ts` / Cloudflare |
| **KPI-04** | **RBAC / Auth Incident Response** | `≤ 4 hours` | `> 24 hours` unresolved → Executive escalation | Per incident | Sovereign Log & Observability |
