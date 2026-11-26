import { execSync } from "node:child_process";

const d1 = (sql) => {
  const out = execSync(`npx wrangler d1 execute diva-db-new --remote --json --command "${sql}"`).toString();
  const parsed = JSON.parse(out);
  return Array.isArray(parsed) && parsed[0] && parsed[0].results ? parsed[0].results : [];
};

const apiUrl = ["https://diva-core.com", "api", "v1", "execute", "gdpr-erasure-engine"].join("/");
const probeKey = "ak_live_gdpr_" + Date.now();
const subjectId = "gdpr.subject." + Date.now() + "@diva-core.test";

d1(`INSERT INTO api_keys (key_value, client_name, tier, scopes, quota_limit, status) VALUES ('${probeKey}', 'GdprErasureAuditor', 'ENTERPRISE', '*', 50, 'ACTIVE');`);
d1(`INSERT INTO tenant_data_subject_rights (tenant_id, request_type, target_entity_identifier, execution_status) VALUES (1, 'ERASURE', '${subjectId}', 'pending');`);

try {
  const beforeRows = d1(`SELECT COUNT(*) AS c FROM tenant_data_subject_rights WHERE target_entity_identifier = '${subjectId}';`)[0]?.c ?? 0;

  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${probeKey}` },
    body: JSON.stringify({ payload: { compliance_action: "GDPR_PURGE", target_entity_identifier: subjectId } })
  });
  const data = await res.json();
  const ctrl = data.complianceControl || {};

  const afterRows = d1(`SELECT COUNT(*) AS c FROM tenant_data_subject_rights WHERE target_entity_identifier = '${subjectId}';`)[0]?.c ?? -1;

  console.log("Seeded =", beforeRows, "| DeletedRows =", ctrl.deletedRows, "| RemainingRows (API/D1) =", ctrl.remainingRows + "/" + afterRows);

  if (res.status === 200 && Number(beforeRows) === 1 && Number(ctrl.deletedRows) === 1 && Number(ctrl.remainingRows) === 0 && Number(afterRows) === 0 && ctrl.verified === true) {
    const obs = `Verified end-to-end GDPR Art. 17 erasure on /api/v1/execute/gdpr-erasure-engine: seeded=1 row in tenant_data_subject_rights (${subjectId}), GDPR_PURGE returned deletedRows=1, remainingRows=0, independent D1 query confirmed 0 remaining rows (reference workflow, non-legal-opinion self-attestation)`;
    d1(`INSERT OR REPLACE INTO behavior_test_results (control_id, test_name, passed, expected, observed, tested_at) VALUES ('CTRL-SEC-11', 'gdpr-art17-d1-erasure-lifecycle-probe', 1, 'Seed 1 row in tenant_data_subject_rights -> GDPR_PURGE deletes row (deletedRows=1) -> D1 query confirms remainingRows=0', '${obs}', '${new Date().toISOString()}');`);
    console.log("CTRL-SEC-11 BEHAVIORAL PROOF VERIFIED & RECORDED!");
  } else {
    console.error("GDPR ERASURE CHECK FAILED:", { status: res.status, beforeRows, ctrl, afterRows });
    process.exit(1);
  }
} finally {
  d1(`DELETE FROM tenant_data_subject_rights WHERE target_entity_identifier = '${subjectId}';`);
  d1(`DELETE FROM api_keys WHERE key_value = '${probeKey}';`);
}
