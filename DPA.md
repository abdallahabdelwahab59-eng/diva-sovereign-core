# Data Processing Addendum (GDPR DPA) & SLA Schedule

**Effective Date:** December 2026  
**Processor:** DIVA Sovereign Core (`diva-core.com`)  
**Governing Framework:** Regulation (EU) 2016/679 (GDPR) — Article 28  

---

## 1. Roles & Scope of Processing
* **Customer (Data Controller):** Determines the purposes and means of processing data submitted to DIVA Core APIs.
* **DIVA Core (Data Processor):** Processes transient operational payloads strictly on documented instructions from the Controller via API calls (`X-Zero-Retention: true`).
* **Duration:** Remains in effect for the duration of the active Enterprise or Production subscription agreement.

---

## 2. Ephemeral Zero-Retention Architecture
* **No Persistent Payload Storage (`CTRL-SEC-02`):** Transient request payloads are processed exclusively in volatile edge memory and purged immediately upon execution (`0 Bytes PII` persisted).
* **Cryptographic Receipts (`CTRL-SEC-03`):** Only non-PII execution telemetry and tamper-evident `SHA-256` / `Ed25519` cryptographic receipts are logged for audit verification.
* **No Model Training:** Customer data is never used to train, fine-tune, or improve external AI models.

---

## 3. Technical & Organizational Security Measures (Article 32)
DIVA Core enforces the following baseline controls across all processing boundaries:
* **Encryption in Transit & Edge (`CTRL-SEC-10`):** Mandatory `TLS 1.3` and `AES-256-GCM` across 18 global edge gateways, independently verified (`Qualys SSL Labs A+`, `Mozilla Observatory A+`, `Internet.nl 100%`).
* **Strict Multi-Tenant Isolation (`CTRL-SEC-07`):** Cryptographic and query-level tenant boundary enforcement (`leakedRecords=0`).
* **Sensitive Data Redaction (`CTRL-SEC-12` / `CTRL-SEC-13`):** Edge PII masking, PCI-DSS compliant token delegation (`tok_pci_*`), and zero-knowledge PHI hashing.
* **Supply Chain Integrity:** Signed `SLSA-Level-2` production artifacts (`Ed25519`) and `OpenSSF Best Practices (#18444)` compliance.

---

## 4. Authorized Sub-Processors (Article 28(2))
The Controller grants general authorization to engage the following infrastructure sub-processor:
* **Cloudflare, Inc.** — Global Edge Compute (`Workers`), Distributed Storage (`D1`), TLS Termination, and DDoS Mitigation (GDPR-compliant under Cloudflare's Standard Contractual Clauses).

---

## 5. Data Subject Rights & Breach Notification
* **Assistance with DSARs (`CTRL-SEC-11`):** Automated erasure workflows (`/api/v1/execute/gdpr-erasure-engine`) purge account and API credential records upon Controller request with verifiable zero remaining rows (`remainingRows=0`).
* **Incident Notification:** DIVA Core shall notify the Controller without undue delay (and within **48 hours**) upon confirming any personal data breach affecting retained account metadata.

---

## 6. Service Level Agreement (SLA) & Remedies
* **Availability Commitment:** **99.9%** monthly uptime for Production Scale; **99.99%** monthly uptime for Sovereign Enterprise agreements.
* **Exclusive Remedy (Service Credits):** If monthly uptime falls below the committed SLA threshold, the Controller is eligible for a **10% to 25% service credit** applied to the following billing cycle (capped at 100% of the monthly fee).
* **Exclusions:** Scheduled maintenance, upstream global cloud provider outages, force majeure events, and traffic exceeding contracted rate limits (`HTTP 429`).

---

## 7. Execution & Acceptance
For **Production Scale** plans, this DPA is incorporated by reference upon account activation. For **Sovereign Enterprise** customers requiring a countersigned PDF copy, submit a request via the official channels in `SECURITY.md`.
