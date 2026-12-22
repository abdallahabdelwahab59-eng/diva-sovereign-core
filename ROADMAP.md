# Product & Security Roadmap — DIVA Sovereign Core (2027)

## Strategic Vision

**DIVA Sovereign Core** (`diva-core.com`) is committed to advancing sovereign, zero-PII edge computing and verifiable supply-chain security throughout 2027. This roadmap outlines planned engineering milestones alongside explicit architectural boundaries.

---

## Planned Milestones (Q1 – Q4 2027)

### Q1 2027 — Sovereign Trust & Governance Baseline
- **OpenSSF Gold Badge Preparation:** Expand automated test statement coverage (>90%) and formalize external security audit reporting.
- **Public Trust Center Live Telemetry:** Surface real-time edge node health and cryptographic attestation proofs on `diva-core.com`.

### Q2 2027 — Multi-Region Edge & Studio Capabilities
- **Expanded Edge Sovereign Regions:** Extend deterministic edge routing across additional isolated regional zones while maintaining zero-PII retention.
- **Declarative Schema & Migration Diffing:** Automated validation and rollback previews for Cloudflare D1 `schema.sql` deployments.

### Q3 2027 — Enterprise Governance & Contributor Scaling
- **Multi-Maintainer Onboarding:** Transition from a Solo-Maintainer (`Bus Factor = 1`) model to a structured Core Maintainer Council with hardware MFA enforcement.
- **Automated Compliance Export:** One-click downloadable compliance bundles (`SBOM`, `SLSA Provenance`, `GDPR DPA`, `CAIQ v4.1`).

### Q4 2027 — Formal Verification & Ecosystem SDKs
- **Signed Client Verification SDKs:** Lightweight, zero-dependency verification libraries for validating `Ed25519` edge attestations client-side.
- **Continuous Formal Policy Verification:** Automated policy-as-code verification across all ingress edge rules.

---

## Explicit Non-Goals (Out of Scope)

To preserve our sovereign security posture, the following items are **explicitly out of scope**:
- **Persistent Storage of Plaintext User Passwords:** DIVA Sovereign Core will never store user passwords; authentication remains strictly passwordless (OAuth / cryptographic ephemeral tokens).
- **Customer PII Retention or Behavioral Tracking:** No customer payload data, analytics tracking cookies, or third-party advertising scripts will ever be introduced.
- **Unverified Vendored Dependencies:** Inline copying of unmaintained third-party libraries is strictly prohibited.
