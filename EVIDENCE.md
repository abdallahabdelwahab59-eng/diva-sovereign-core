# Evidence Register — DIVA Sovereign Core

This file maps every operational, security, and compliance claim to verifiable repository or runtime evidence.

| ID | Control / Claim | Constitution Ref | Status | Evidence | Last Verified (UTC) |
| --- | --- | --- | --- | --- | --- |
| EV-001 | Operational Governance Constitution adopted | Articles 1–13 | VERIFIED | `CONSTITUTION.md` | 2026-12-24 |
| EV-002 | Baseline D1 database restore drill (`diva-db-new` → `diva-restore-test`) completed (~66s RTO, 164 tables restored, export SHA-256 verified) | Article 10 | VERIFIED | `RESTORE-DRILL.md` (`RD-2026-001`) | 2026-12-24 |
| EV-003 | Isolated test environment cleanup (`diva-restore-test` deleted, local SQL dump removed, `wrangler.toml` restored) | Article 10 | VERIFIED | `RESTORE-DRILL.md` (`RD-2026-001`) | 2026-12-24 |
| EV-004 | Tenant isolation verification | Article 7 | PENDING | Scheduled as `RD-2026-002` | — |
| EV-005 | Audit log integrity check | Article 9 | PENDING | Scheduled as `RD-2026-002` | — |
