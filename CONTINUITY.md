<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Operational Continuity & Key Governance — DIVA Sovereign Core

This document provides an honest, verifiable overview of operational continuity, disaster recovery, and key custody for **DIVA Sovereign Core**.

## 1. Operational Structure (Transparency Notice)
- **Single-Founder Operation:** DIVA Sovereign Core is currently developed and operated by a single founder (**Abdallah Abdelwahab**).
- Rather than concealing this fact, this document outlines the concrete technical safeguards in place to protect customer continuity and data integrity.

## 2. Edge-Native Infrastructure
- The production runtime operates entirely on **Cloudflare Workers** and **Cloudflare D1 (`diva-db-new`)** edge infrastructure.
- Production uptime and API availability do **not** depend on any single personal device remaining online.

## 3. Verified Disaster Recovery
- Full D1 database restoration has been tested and recorded in **`RESTORE-DRILL.md` (`RD-2026-001`)** / **`EVIDENCE.md` (`EV-002`, `EV-003`)**:
  - **Scope:** 164 tables restored (`diva-db-new` → `diva-restore-test`)
  - **Observed RTO:** ~66 seconds
  - **Integrity:** Export SHA-256 verified

## 4. Founder Key Custody & 2-of-3 Encrypted Vault
- Administrative and treasury/edge controls currently rely on a single active `FOUNDER_KEY` secret enforced across edge admin routes (`EVIDENCE.md` `EV-013`).
- To eliminate single-device loss without multiplying attack surface across multiple full-privilege keys, the recovery copy of `FOUNDER_KEY` is stored in an **`AES-256-GCM` (PBKDF2, 200,000 iterations)** encrypted vault (`version: 1.0-2of3`):
  - Requires **any 2 of 3 independent secret shares** (`AB`, `AC`, or `BC`) to decrypt.
  - A single lost share does not lock out the founder; a single compromised share cannot decrypt the vault.
  - **Recovery Drill & Off-Site Backup Verified (2026-12-25, `EV-014`):** Vault decryption was tested across all three 2-share combinations (`A+B`, `A+C`, and `B+C`), and in every case the recovered key's `SHA-256` hash matched the active `FOUNDER_KEY` (`SHA256_MATCH: true`). The encrypted vault file is backed up off-site in cloud storage, separate from the secret shares.
  - The vault file and all secret shares are strictly excluded from version control and GitHub.

## 5. Tenant Isolation & Data Portability
- **Isolation:** Multi-tenant isolation is strictly enforced via `tenant_id` scoping (`EVIDENCE.md` `EV-004`, `EV-009`).
- **Data Export (Current State):** There is currently **no self-service tenant data export API endpoint** in production. Tenants may request a full `tenant_id`-scoped export manually via support (`security@diva-core.com`).
- **Licensing:** Repository code is licensed under **MIT** (`REUSE.toml`).

## 6. Roadmap (Not Yet Implemented)
The following items are planned and are **not** claimed as active today:
- Increasing PBKDF2 iterations on the recovery vault from `200,000` to `600,000` upon next rotation.
- Setting up a dedicated support/privacy email address separate from `security@diva-core.com` for tenant data export requests.
- Migrating from a single `env.FOUNDER_KEY` secret to a D1-backed `admin_operators` role table supporting multiple operators and per-key revocation.
- Providing an authenticated, `tenant_id`-scoped self-service data export endpoint.
