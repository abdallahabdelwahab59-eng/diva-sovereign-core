# Privacy Policy & Data Governance (GDPR-Aligned)

**Effective Date:** December 2026  
**Project:** DIVA Sovereign Core (`diva-core.com`)  
**Version:** 1.0.0  

---

## 1. Sovereign Data & Zero-Retention Philosophy

**DIVA Sovereign Core** is architected around strict **Data Sovereignty** and a **Zero-Retention architecture for transient operational payloads**. Customers retain full ownership and intellectual property rights over their generated outputs, configurations, and workflows.

We do **not** sell, rent, or monetize user data, and we **never** use customer request payloads to train external models without explicit user consent.

---

## 2. Alignment with EU GDPR Principles (Regulation 2016/679)

While internal operational controls (`CTRL-SEC-01` through `CTRL-SEC-14`) represent automated `Ed25519`-signed engineering self-attestations and live behavioral probes rather than formal regulatory certifications, DIVA Core's data handling is architected in strict alignment with **EU GDPR** principles:

* **Data Minimization & Zero-Retention (Article 5 — `CTRL-SEC-02`):** Transient payloads processed with `X-Zero-Retention: true` execute in ephemeral memory without writing rows to persistent storage (`persistedRows: 0`). Only essential account, billing, security, and health telemetry metadata is retained.
* **Lawful Basis & Strict Tenant Isolation (Article 6 — `CTRL-SEC-07`):** Essential metadata is processed strictly for contractual service delivery, API key authentication (`CTRL-SEC-04`), and quota enforcement (`CTRL-SEC-05`), with strict cross-tenant isolation enforced at query and execution boundaries (`leakedRecords=0`).
* **Security of Processing (Article 32 — `CTRL-SEC-10`):** All data in transit is encrypted via **TLS 1.3 across 18 global edge gateways**, backed by signed `SLSA-Level-2` production builds (`Ed25519`) and independently verified by **Qualys SSL Labs (`A+`)**, **Mozilla HTTP Observatory (`A+`)**, **SecurityHeaders (`A+`)**, **Internet.nl (`100%`)**, and **OpenSSF Best Practices (`#18444`)**.

---

## 3. Categories of Data & Live Control Mapping

| Data Category | Control Reference | Processing & Retention Policy |
| :--- | :--- | :--- |
| **Transient Operational Payloads** | `CTRL-SEC-02` (`ISO 27001 A.8.10` ref.) | **Zero-Retention** — executed in ephemeral memory with zero persistent ledger rows. |
| **Payment Card Data (PAN)** | `CTRL-SEC-12` (`PCI DSS v4.0` delegation) | Replaced via cryptographic tokens (`tok_pci_*`) via compliant provider delegation; **zero raw PAN stored**. |
| **Protected Health Info (PHI)** | `CTRL-SEC-13` (`HIPAA` technical ref.) | Sealed via zero-knowledge hashes; **zero raw plaintext PHI retained**. |
| **Account, Billing & API Credentials** | `CTRL-SEC-04` (`ISO 27001 A.5.15` ref.) | Encrypted API keys and scoped RBAC metadata retained while account is active. |
| **Audit & Integrity Ledger** | `CTRL-SEC-03` (`ISO 27001 A.8.15` ref.) | Tamper-evident `SHA-256` hash-chained execution logs containing metadata only. |

---

## 4. Data Subject Rights & Automated Erasure (`CTRL-SEC-11`)

In alignment with **GDPR Articles 15–17**, DIVA Core provides verifiable lifecycle controls for data subject rights:

* **Right of Access & Portability:** Export your account records, configurations, and outputs in standard machine-readable formats.
* **Right to Rectification:** Update or correct inaccurate registration or account details directly.
* **Right to Erasure ("Right to be Forgotten" — `CTRL-SEC-11`):** Automated erasure workflows (`/api/v1/execute/gdpr-erasure-engine`) purge user records and API credentials from D1 tables with verified zero remaining rows (`remainingRows=0`).
* **Right to Restriction & Objection:** Object to non-essential processing or revoke explicit consent at any time.

---

## 5. Legal Consistency & Contact

This repository document mirrors the **Legal & Privacy Framework (DEC 2026)** and **Sovereign Trust Center** published on **[https://diva-core.com](https://diva-core.com)**. For privacy inquiries, data deletion requests, or enterprise Data Processing Addendum (DPA) discussions, please reach out via the official channels documented in [`SECURITY.md`](./SECURITY.md).
