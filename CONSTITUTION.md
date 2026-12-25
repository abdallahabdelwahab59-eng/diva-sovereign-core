# DIVA Sovereign Core — Operational Constitution

> Applies to `diva-core.com` and `abdallahabdelwahab59-eng/diva-sovereign-core`.

- **Version:** 1.0
- **Effective Date:** 2026-12-24
- **Owner:** Founder, DIVA Sovereign Core
- **Review Cycle:** Quarterly or after any major incident

---

## Article 1: Single Source of Truth
The repository is the sole source of truth. Any code not committed to the repository is treated as non-existent and is prohibited from running in production.

## Article 2: No Uncommitted Deployments
Production deployments from a dirty or uncommitted working tree are strictly prohibited. The mandatory sequence is: Commit → Build → Deploy → Live Verification.

## Article 3: Cryptographic Release Identity
Every production release must be bound to a Commit SHA, artifact hash digest, SLSA provenance attestation, SBOM (SPDX/CycloneDX), and Cloudflare Worker version ID. If any link is missing, the release is uncertified.

## Article 4: Evidence Before Claims
No metric, certification, or compliance result may be published anywhere without a public verification link or independent report. Unverifiable claims are omitted.

## Article 5: Precise Representation
CSA STAR Level 1 must be stated as an officially listed self-assessment (CAIQ v4.1), not a third-party audited certification. OpenSSF Scorecard must reflect its live published score, not a target score. Accuracy in phrasing is non-negotiable.

## Article 6: Principle of Least Privilege
Every human, AI model, and service operates with the minimum permissions required. Shared admin accounts are banned, MFA is mandatory, and secrets are strictly excluded from source code.

## Article 7: Strict Tenant Isolation
Customer data is strictly isolated and tenant-bound. Every request must verify ownership prior to execution. Any ambiguity in isolation halts release immediately until resolved.

## Article 8: Multi-Model Governance
Planning, coding, image, and chat models each operate within defined roles, boundaries, and permissions. No model may exceed its scope, and any action affecting billing or data must pass a human approval gate.

## Article 9: Immutable Audit Trail
Every material action is logged: actor, action, timestamp, and model identifier. Audit logs are append-only and cannot be modified or deleted, including by the founder.

## Article 10: Tested Recovery, Not Assumed
Backups have no operational value unless restoration has been tested. Every restore drill must be documented with its date and verified outcome.

## Article 11: Pre-Defined Incident Response
Major outages or breaches follow a documented runbook: Containment → Investigation → Affected Customer Notification → Documented Remediation. Affected customers are notified without undue delay and no later than 72 hours after confirmation. Improvisation during incidents is prohibited.

## Article 12: Documented Exceptions Only
Any emergency deviation from this constitution must be documented on the same day with justification, timestamp, and remediation plan. Undocumented exceptions constitute a policy violation.

## Article 13: Sell Only What Is Proven
Enterprise commitments may not be sold ahead of verified capability. Delivered features are marketed as available; roadmap items are clearly labeled as planned with target dates.
