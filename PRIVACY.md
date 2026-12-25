<!--
SPDX-FileCopyrightText: 2026 DIVA Sovereign Core (Abdallah Abdelwahab)
SPDX-License-Identifier: MIT
-->

# Privacy Policy & Data Governance (GDPR-Aligned)

**Effective Date:** December 2026  
**Project:** DIVA Sovereign Core (`diva-core.com`)  
**Version:** 1.1.2  

---

## 1. Zero-PII Storage & Sovereign Data Philosophy

**DIVA Sovereign Core** (`diva-core.com`) is engineered around strict **Data Sovereignty** and a verifiable **`0 Bytes` PII (Personally Identifiable Information) Storage** guarantee across operational payloads. Customers retain full ownership and intellectual property rights over their generated outputs, configurations, and workflows.

* **Zero Raw PII Storage (`0 Bytes`):** We do **not** store raw personal identifiers (names, physical addresses, national IDs, raw payment cards, or plaintext user payloads) in persistent storage.
* **No Data Monetization or Training:** We do **not** sell, rent, or monetize user data, and we **never** use customer request payloads to train external models.

---

## 2. Alignment with EU GDPR Principles (Regulation 2016/679)

While internal operational controls (`CTRL-SEC-01` through `CTRL-SEC-14`) represent automated cryptographic engineering self-attestations and live behavioral probes rather than formal third-party regulatory audits, DIVA Sovereign Core's data handling is architected in strict alignment with **EU GDPR** principles:

* **Data Minimization & Zero-PII Execution (Article 5 — `CTRL-SEC-02`):** Transient payloads processed with `X-Zero-Retention: true` execute in ephemeral memory without writing rows to persistent storage (`persistedRows: 0`, `0 Bytes` PII stored). Only non-PII, pseudonymized technical metadata (cryptographic key hashes, rate-limit counters, and health telemetry) is retained.
* **Lawful Basis & Strict Tenant Isolation (Article 6 — `CTRL-SEC-07`):** Pseudonymized operational metadata is processed strictly for contractual API authentication (`CTRL-SEC-04`) and quota enforcement (`CTRL-SEC-05`), with strict cross-tenant isolation enforced at query and execution boundaries (`leakedRecords=0`).
* **Security of Processing (Article 32 — `CTRL-SEC-10`):** All data in transit is encrypted via **TLS 1.3 across global Cloudflare Edge gateways**, backed by signed **`SLSA Level 2`** production builds (`Sigstore` & GitHub OIDC) and independently verified by **CSA STAR Level 1 (`CAIQ v4.1`)**, **Qualys SSL Labs (`A+`)**, **Mozilla HTTP Observatory (`A+`, 120/100)**, **SecurityHeaders (`A+`)**, **Internet.nl (`100%`)**, and **OpenSSF Best Practices (`Silver Level`, #18444)**.
* **Penetration Testing & Assurance Status:**
  * **Independent Penetration Test:** `IN ROADMAP` (planned).
  * **Internal Penetration Testing:** Performed internally by the operator; most recent cycle completed in **November 2026**, followed by a live payment gateway & webhook security probe on **2026-12-24** (scope and findings logged in [`EVIDENCE.md`](./EVIDENCE.md) under `EV-008`).
  * **Assurance Note:** Operator self-attestation only — not an independent third-party certification.
* **Infrastructure Sovereignty & Sub-Processors (Articles 28 & 44):** Edge routing and pseudonymized metadata storage (`Cloudflare Workers` and `Cloudflare D1`) operate under strict data-processing safeguards detailed in our Data Processing Addendum ([`DPA.md`](./DPA.md)), with zero plaintext PII persisted at rest.

---

## 3. Categories of Data & Live Control Mapping

| Data Category | Control Reference | Processing & Retention Policy |
| :--- | :--- | :--- |
| **Personally Identifiable Info (PII) & Payloads** | `CTRL-SEC-02` (`ISO 27001 A.8.10` ref.) | **`0 Bytes` Stored (Zero-Retention)** — executed in ephemeral memory with zero persistent ledger rows. |
| **Payment Card Data (PAN)** | `CTRL-SEC-12` (`PCI DSS v4.0` delegation) | Delegated exclusively to PCI-compliant payment processors via opaque tokens (`tok_pci_*`); **`0 Bytes` raw PAN stored**. |
| **Protected Health Info (PHI)** | `CTRL-SEC-13` (`HIPAA` technical ref.) | Sealed via zero-knowledge cryptographic hashes; **`0 Bytes` raw plaintext PHI retained**. |
| **API Key Hashes & Scoped RBAC Metadata** | `CTRL-SEC-04` (`ISO 27001 A.5.15` ref.) | One-way hashed API credentials and non-PII tenant scope identifiers retained while active. |
| **Audit & Integrity Ledger** | `CTRL-SEC-03` (`ISO 27001 A.8.15` ref.) | Tamper-evident `SHA-256` hash-chained execution logs containing non-PII event hashes only. |

---

## 4. Data Subject Rights & Automated Erasure (`CTRL-SEC-11`)

Because DIVA Sovereign Core enforces a **`0 Bytes` PII storage** architecture by design (GDPR Article 25 — *Data Protection by Design and by Default*), no plaintext personal profiles are held. Nevertheless, in alignment with **GDPR Articles 12 and 15–21**, DIVA Sovereign Core provides verifiable lifecycle controls and responds to formal inquiries within **30 calendar days**:

* **Right of Access & Portability (Articles 15 & 20):** Export your tenant configurations, API metadata, and workflows in standard machine-readable formats (`JSON` / `SQL`).
* **Right to Rectification (Article 16):** Update or rotate tenant configuration metadata and scoped keys directly.
* **Right to Erasure ("Right to be Forgotten" — Article 17 / `CTRL-SEC-11`):** Automated erasure workflows (`/api/v1/execute/gdpr-erasure-engine`) purge all tenant records and API key hashes from `Cloudflare D1` tables with verified zero remaining rows (`remainingRows=0`).
* **Right to Restriction & Objection (Articles 18 & 21):** Revoke API credentials or terminate tenant metadata processing immediately at any time.

---

## 5. Legal Consistency & Contact

This repository document mirrors the **`0 Bytes` PII Storage** commitment, **Legal & Privacy Framework (DEC 2026)**, and **[DIVA Trust Center](https://diva-core.com/trust)** published for **[https://diva-core.com](https://diva-core.com)**.

* **Privacy & Data Protection Inquiries (GDPR DSARs):** `privacy@diva-core.com`
* **Security Vulnerability Reports:** `security@diva-core.com` (see [`SECURITY.md`](./SECURITY.md))
* **Enterprise Data Processing Addendum (`DPA.md`):** `enterprise@diva-core.com`

