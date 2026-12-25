# Threat Model — diva-core.com

- **Version:** 1.0
- **Date:** 2026-12-25
- **Scope:** Core Backend (`server.ts`), Database (`Cloudflare D1` / `schema.sql`), Multi-Tenant APIs, and Studio Frontend (Live Preview sandboxed `<iframe>`, Code IDE, AI Co-Pilot).
- **Methodology:** STRIDE-lite (Practical Risk-Based Threat Modeling aligned with OWASP SAMM v2.0.6).
- **Related Governance & Evidence:** `CONSTITUTION.md`, `EVIDENCE.md`, `PRIVACY.md`, `REUSE.toml`, `security.txt`.

---

## 1. System Architecture & Data Flow

1. **Client Layer (Web Studio):**
   - Multi-tab interface (Live Preview with sandboxed `<iframe>`, Code IDE, D1 Data, Sovereign Log & Observability).
   - Bilingual AR/EN interface communicating with backend endpoints over HTTPS.
2. **Application Layer (`server.ts` — TypeScript):**
   - Enforces authentication, API key rotation workflows, and role-based access control (`RBAC` via `roleUp` checking `EXECUTIVE`, `PROCUREMENT`, `SALES`).
   - Exposes operational and sensitive endpoints including:
     - `/api/runtime/run`
     - `/api/ai/self-evolve`
     - `/api/v1/treasury/execute`
3. **Data Layer (`Cloudflare D1` / `schema.sql`):**
   - Stores multi-tenant application data, configuration, and audit/observability records.

---

## 2. Core Trust Boundaries

- **Boundary 1 (Internet ↔ `server.ts`):** Untrusted external HTTP requests entering API routes.
- **Boundary 2 (Tenant A ↔ Tenant B):** Logical isolation boundary between tenants sharing `Cloudflare D1` storage and runtime APIs.
- **Boundary 3 (Operator / Privileged Roles ↔ Standard Users):** Separation between operator-level controls and tenant-scoped actions (`EXECUTIVE`, `PROCUREMENT`, `SALES`).
- **Boundary 4 (Host Studio ↔ Sandboxed `<iframe>`):** Isolation preventing untrusted generated preview code from accessing studio tokens, cookies, or parent DOM.

---

## 3. Threat Register & Mitigations

| ID | Category (STRIDE) | Threat Description | Affected Component | Current Mitigation | Evidence / Reference | Status |
|---|---|---|---|---|---|---|
| **TM-01** | Spoofing / Elevation of Privilege | Unauthorized caller invoking sensitive treasury operations or bypassing role checks. | `/api/v1/treasury/execute` | Strict authorization boundary verification, operator vs. tenant-scoped checks, and `roleUp` enforcement (`EXECUTIVE`, `PROCUREMENT`, `SALES`). | `EVIDENCE.md` (`EV-011`, `RD-2026-006`) | Mitigated / Under continuous audit |
| **TM-02** | Information Disclosure / Tampering | Cross-tenant data leakage or modification across shared backend resources. | `server.ts`, `schema.sql` (Cloudflare D1) | Multi-tenant isolation audits across runtime and database queries; operator vs. tenant scope separation. | `CONSTITUTION.md`, `EVIDENCE.md` | Mitigated |
| **TM-03** | Elevation of Privilege / Repudiation | Abuse of runtime execution or AI self-evolution endpoints without authorization or audit trail. | `/api/runtime/run`, `/api/ai/self-evolve` | Access control enforcement and structured observability/audit logging. | `server.ts`, `EVIDENCE.md` | Mitigated |
| **TM-04** | Spoofing / Information Disclosure | Compromised or stale API keys granting persistent unauthorized access. | API Key Management (`server.ts`) | Documented API key rotation procedures and deployment update workflow. | `EVIDENCE.md` | Active Control |
| **TM-05** | Tampering / Information Disclosure | Malicious scripts inside live-generated UI previews attempting to escape into the host studio. | Studio Live Preview (`<iframe>`) | Preview rendering isolated inside a sandboxed `<iframe>`. | Studio Frontend | Mitigated |
| **TM-06** | Information Disclosure | Missing or unclear privacy, licensing, or vulnerability reporting obligations. | Public Documentation & Headers | Explicit compliance documentation and disclosure channels. | `PRIVACY.md`, `REUSE.toml`, `security.txt` | Mitigated |

---

## 4. Review & Update Policy

This threat model is reviewed and updated **upon significant application changes** (new API endpoints, schema changes in `schema.sql`, authentication/RBAC updates, or new external integrations), matching **OWASP SAMM `Threat Assessment`**.
