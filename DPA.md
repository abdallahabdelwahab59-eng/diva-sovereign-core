<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Data Processing Addendum (GDPR DPA) & SLA Schedule

**Effective Date:** December 2026  
**Processor:** DIVA Sovereign Core (`diva-core.com`)  
**Governing Framework:** Regulation (EU) 2016/679 (GDPR) — Article 28  
**Version:** 1.1.0  

---

## 1. Roles, Confidentiality & Scope of Processing

* **Customer (Data Controller):** Determines the purposes and means of processing data submitted to DIVA Sovereign Core APIs.
* **DIVA Sovereign Core (Data Processor):** Processes transient operational payloads strictly on documented instructions from the Controller via authenticated API calls (`X-Zero-Retention: true`), in alignment with [`PRIVACY.md`](./PRIVACY.md).
* **Confidentiality Commitment (Article 28(3)(b)):** All authorized personnel and automated execution pipelines with logical access to production infrastructure are bound by strict contractual and cryptographic confidentiality obligations.
* **Duration & Termination (Article 28(3)(g)):** Remains in effect for the duration of the active subscription. Upon termination, all tenant credentials and retained metadata are purged via `/api/v1/execute/gdpr-erasure-engine` (`remainingRows=0`), except where retention is strictly required by applicable law.

---

## 2. Ephemeral Zero-Retention Architecture

* **No Persistent Payload Storage (`CTRL-SEC-02`):** Transient request payloads are processed exclusively in volatile edge memory and purged immediately upon execution (`0 Bytes PII` persisted).
* **Cryptographic Receipts (`CTRL-SEC-03`):** Only non-PII execution telemetry and tamper-evident `SHA-256` / `Ed25519` cryptographic receipts are logged for audit verification.
* **No Model Training:** Customer data is never used to train, fine-tune, or improve external AI models.

---

## 3. Technical & Organizational Security Measures (Article 32)

DIVA Sovereign Core enforces the following baseline controls across all processing boundaries:

* **Encryption in Transit & Edge (`CTRL-SEC-10`):** Mandatory `TLS 1.3` and `AES-256-GCM` across global Cloudflare Edge gateways, independently verified (`Qualys SSL Labs A+`, `Mozilla HTTP Observatory A+ (120/100)`, `SecurityHeaders A+`, `Internet.nl 100%`).
* **Strict Multi-Tenant Isolation (`CTRL-SEC-07`):** Cryptographic and query-level tenant boundary enforcement (`leakedRecords=0`).
* **Sensitive Data Redaction (`CTRL-SEC-12` / `CTRL-SEC-13`):** Edge PII masking, PCI-DSS compliant token delegation (`tok_pci_*`), and zero-knowledge PHI hashing.
* **Supply Chain Integrity & Assurance:** Signed **`SLSA Level 3`** production artifacts (`Sigstore` & GitHub OIDC), **`CSA STAR Level 1 (CAIQ v4.1)`** registry listing, and **`OpenSSF Best Practices (Silver Level, #18444)`** compliance.

---

## 4. Authorized Sub-Processors (Article 28(2) & 28(4))

The Controller grants general authorization to engage the following core infrastructure sub-processor under equivalent data protection obligations:

| Sub-Processor | Infrastructure Role | Transfer & Compliance Safeguards |
| :--- | :--- | :--- |
| **Cloudflare, Inc.** | Global Edge Compute (`Workers`), Distributed Metadata Storage (`D1`), TLS Termination & DDoS Mitigation | EU-US Data Privacy Framework & Cloudflare Standard Contractual Clauses (`SCCs`) |

---

## 5. Data Subject Rights, Audits & Breach Notification

* **Assistance with DSARs (`CTRL-SEC-11`):** Automated erasure workflows (`/api/v1/execute/gdpr-erasure-engine`) purge tenant and API credential records upon Controller request with verifiable zero remaining rows (`remainingRows=0`).
* **Verifiable Audit Rights (Article 28(3)(h)):** To preserve multi-tenant isolation, audit verification is fulfilled through continuous public compliance attestations (`CSA STAR Level 1`, `OpenSSF`, `SLSA Level 3`), immutable `SHA-256` execution receipts, and independent security posture scans.
* **Incident Notification (Article 33(2)):** DIVA Sovereign Core shall notify the Controller without undue delay (and within **48 hours**) upon confirming any personal data breach affecting retained tenant metadata.

---

## 6. Service Level Agreement (SLA) & Remedies

* **Availability Commitment:** **99.9%** monthly uptime for **Production Scale**; **99.99%** monthly uptime for **Sovereign Enterprise** agreements.
* **Service Credit Schedule (Exclusive Remedy):** If verified monthly uptime falls below the committed SLA threshold, the Controller is eligible for service credits applied to the next billing cycle (capped at 100% of the monthly fee), provided a written claim is submitted within **15 calendar days** of month-end:

| Tier | Committed Monthly Uptime | Verified Monthly Uptime | Service Credit |
| :--- | :--- | :--- | :--- |
| **Sovereign Enterprise** | `99.99%` | `99.90% – 99.98%` | **10%** |
| **Sovereign Enterprise** | `99.99%` | `< 99.90%` | **25%** |
| **Production Scale** | `99.90%` | `99.50% – 99.89%` | **10%** |
| **Production Scale** | `99.90%` | `< 99.50%` | **25%** |

* **Exclusions:** Scheduled maintenance windows, upstream global cloud/edge provider outages (`Cloudflare`), force majeure events, client-side misconfigurations, and traffic exceeding contracted rate limits (`HTTP 429`).

---
## 7. Execution & Acceptance

For **Production Scale** plans, this DPA is incorporated by reference upon account activation. For **Sovereign Enterprise** customers requiring a countersigned PDF copy or custom SLA schedule, submit a request to **`enterprise@diva-core.com`** or **`privacy@diva-core.com`**, or reach out via the official channels in [`SECURITY.md`](./SECURITY.md) and the [DIVA Trust Center](https://github.com/abdallahabdelwahab59-eng/diva-sovereign-core/discussions).

