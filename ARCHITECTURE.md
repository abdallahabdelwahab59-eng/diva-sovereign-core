<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# System Architecture — DIVA Sovereign Core

## Overview

**DIVA Sovereign Core** (`diva-core.com`) is an enterprise-grade, AI-native edge platform engineered under a **Dual-Repository Sovereign Architecture**:

1. **Public Trust & Specification Repository (`diva-sovereign-core`):** Publishes canonical security policies, compliance attestations (`OpenSSF Silver`, `CSA STAR Level 1`, `SLSA Level 3`), reproducible `SPDX` & `CycloneDX` SBOM manifests, governance specifications, and automated verification test suites (`package.json`, `tests/core.test.js`).
2. **Isolated Production Edge Runtime (`diva-core.com`):** Executes proprietary studio code generation, multi-tenant isolation, and sovereign security enforcement across **18 distributed edge nodes** with **`0 Bytes` customer PII retention**.

---

## Core Architectural Layers

### 1. Edge Perimeter & Transport Hardening
- **Global Edge Ingress:** All traffic enters via `TLS 1.3` with `HSTS Preload`, `DNSSEC`, `RPKI`, and strict `CAA` records (`A+` Qualys SSL Labs, `A+` Mozilla HTTP Observatory `120/100`, `100%` Internet.nl).
- **Allowlist Schema Enforcement:** Incoming payloads pass strict schema validation (`CTRL-SEC-01` & `CTRL-SEC-14`) at the edge perimeter, rejecting unexpected fields or malformed requests with deterministic `HTTP 400` (`RFC 7807`) responses prior to compute execution.

### 2. Dual-Layer Sovereign Cryptographic Gate
- **Cryptographic Verification:** Enforces `Ed25519` request signatures, replay-window protection, and `AES-256-GCM` payload confidentiality (`CTRL-SEC-10`).
- **Passwordless Ephemeral Authentication:** Eliminates static password storage by relying exclusively on federated OAuth providers and cryptographically signed **60-minute ephemeral sandbox tokens** alongside scoped RBAC API keys (`CTRL-SEC-04`).

### 3. Sandboxed Live-Preview & Multi-File Studio Pipeline
- **Multi-File Synthesis Engine:** Orchestrates atomic generation across `index.html`, `styles.css`, `app.js`, and `schema.sql`.
- **Cross-Tenant Sandbox Isolation (`CTRL-SEC-07`):** Live previews execute inside isolated sandbox origins (`diva-core-sandbox`) governed by nonce-based Content Security Policy (`diva-edge-nonce`) and strict `Cross-Origin-Opener-Policy` / `Cross-Origin-Embedder-Policy` boundaries (`leakedRecords=0`).

### 4. Distributed Storage & Zero-Retention Layer (`Cloudflare D1`)
- **Edge Relational Persistence:** Structured application schemas (`schema.sql`) run on `Cloudflare D1` with parameterized query enforcement and strict tenant-level isolation.
- **Zero-PII Ephemeral Processing (`CTRL-SEC-02` & `CTRL-SEC-03`):** Payloads executed with `X-Zero-Retention: true` run strictly in volatile memory (`0 Bytes` PII stored, `persistedRows: 0`) and emit tamper-evident `SHA-256` hash-chained audit receipts.

---

## Trust Boundaries & Data Flow

~~~text
[ External Client / Browser ]
         │  (TLS 1.3 + HSTS + Nonce CSP)
         ▼
[ Edge Security Perimeter (18 Nodes) ] ──► Rejects malformed payloads (HTTP 400)
         │  (Ed25519 / AES-256-GCM Gate + Ephemeral 60m Token)
         ▼
[ Isolated Compute & Sandbox Runtime ] ──► Strict Cross-Tenant Isolation & Zero-PII
         │  (Parameterized Queries Only)
         ▼
[ Cloudflare D1 Edge Database ]        ──► Non-PII Metadata & SHA-256 Audit Chain
~~~

---

## Automated CI/CD & Supply-Chain Verification

Every commit and Pull Request in this repository is continuously verified by GitHub Actions:
- **Unit, Allowlist & Regression Testing (`npm test`):** Executes `node --test --experimental-test-coverage tests/core.test.js` maintaining `>80%` statement coverage.
- **Static & Supply-Chain Security:** Automated `CodeQL` SAST scanning, `ClusterFuzzLite` fuzzing, `Zero-Leak` secret scanning (`Gitleaks`), `Dependabot` dependency monitoring, signed `SPDX` & `CycloneDX` SBOM attestations, and `SLSA Level 3` release provenance.

---

## Related Governance & Trust Specifications

- **Security Policy & Controls (`CTRL-SEC-01` – `14`):** [`SECURITY.md`](./SECURITY.md)
- **Privacy Policy (`0 Bytes` PII Governance):** [`PRIVACY.md`](./PRIVACY.md)
- **GDPR Data Processing Addendum & SLA:** [`DPA.md`](./DPA.md)
- **Live Verification & Community Portal:** [DIVA Trust Center](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/discussions)
