<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Product & Security Roadmap — DIVA Sovereign Core (2027)

**Last Updated:** December 2026  
**Baseline Release:** `V2.1.4` (`OpenSSF Silver` • `SLSA Level 3` • `CSA STAR Level 1`)  
**Status:** Active Strategic Plan  

---

## Strategic Vision

**DIVA Sovereign Core** (`diva-core.com`) is committed to advancing sovereign, **`0 Bytes` PII** edge computing and verifiable supply-chain security throughout 2027. Building upon our established **Dual-Repository Sovereign Architecture** and **14 automated cryptographic controls (`CTRL-SEC-01` – `CTRL-SEC-14`)**, this roadmap outlines planned engineering milestones alongside explicit architectural boundaries.

---

## Planned Milestones (Q1 – Q4 2027)

| Quarter | Focus Area | Primary Deliverables | Target Status |
| :--- | :--- | :--- | :--- |
| **Q1 2027** | **Assurance & Telemetry Expansion** | `OpenSSF Gold` readiness (`>90%` coverage) & expanded 18-node SLA telemetry | `Planned` |
| **Q2 2027** | **Multi-Region Edge & Studio** | Deterministic regional edge pinning & declarative `schema.sql` diffing | `Planned` |
| **Q3 2027** | **Enterprise Governance Scaling** | Multi-maintainer council onboarding & one-click compliance bundles | `Planned` |
| **Q4 2027** | **Formal Verification & SDKs** | Zero-dependency client `Ed25519` SDKs & formal ingress policy verification | `Planned` |

---

### Q1 2027 — Sovereign Trust & Governance Baseline
- **OpenSSF Gold Badge Progression (Project `#18444`):** Advance from **Silver Level (100% Met)** to **Gold Level** by expanding automated test statement coverage from `>80%` to `>90%` and formalizing external security audit reporting.
- **Expanded Trust Center Telemetry:** Extend the live `Ed25519`-signed Trust Center on `diva-core.com` with historical `99.99%` SLA uptime feeds and automated status webhooks across all **18 global edge gateways**.

### Q2 2027 — Multi-Region Edge & Studio Capabilities
- **Deterministic Regional Edge Pinning:** Introduce explicit jurisdiction-pinned routing options across isolated edge zones while preserving strict **`0 Bytes` PII** ephemeral execution.
- **Declarative Schema & Migration Diffing:** Automated static validation, dry-run diffing, and safe rollback previews for `Cloudflare D1` (`schema.sql`) deployments.

### Q3 2027 — Enterprise Governance & Contributor Scaling
- **Multi-Maintainer Council Onboarding:** Evolve from a Solo-Maintainer (`Bus Factor = 1`) governance model to a structured Core Maintainer Council with mandatory hardware MFA (`FIDO2/WebAuthn`) enforcement.
- **One-Click Compliance Evidence Bundles:** Automated export of cryptographically signed audit packages (`SPDX` & `CycloneDX` SBOMs, `SLSA Level 3` provenance, `CAIQ v4.1`, and `GDPR DPA` attestations).

### Q4 2027 — Formal Verification & Ecosystem SDKs
- **Signed Client Verification SDKs:** Publish lightweight, zero-dependency JavaScript/TypeScript and Python libraries for verifying `Ed25519` + `SHA-256` edge execution receipts client-side.
- **Continuous Formal Policy Verification:** Automated policy-as-code verification across all ingress edge rules and multi-tenant isolation boundaries (`CTRL-SEC-07`).

---

## Explicit Non-Goals (Out of Scope)

To preserve our sovereign security posture and **`0 Bytes` PII** architecture, the following items are **explicitly out of scope**:
- **Persistent Storage of Plaintext User Passwords:** DIVA Sovereign Core will never store user passwords; authentication remains strictly passwordless (OAuth / scoped cryptographic API keys and ephemeral tokens).
- **Customer PII Retention or Behavioral Tracking:** No customer payload data, analytics tracking cookies, or third-party advertising scripts will ever be introduced.
- **Unverified Vendored Dependencies:** Inline copying of unmaintained or unsigned third-party libraries is strictly prohibited.

---

## Community Feedback & Proposals

Enterprise customers, security researchers, and contributors are invited to submit feature proposals and architectural feedback under the **Ideas & Roadmap** category in the [DIVA Trust Center](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/discussions).
