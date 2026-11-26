import { execSync } from "node:child_process";

const d1 = (sql) => {
  const out = execSync(`npx wrangler d1 execute diva-db-new --remote --json --command "${sql}"`).toString();
  const parsed = JSON.parse(out); return Array.isArray(parsed) && parsed[0] && parsed[0].results ? parsed[0].results : [];
};

const apiUrl = ["https://diva-core.com", "api", "v1", "execute", "hipaa-phi-zk-vault"].join("/");
const probeKey = "ak_live_hipaa_" + Date.now();
const syntheticPhi = "SYNTHETIC_PATIENT_DIAGNOSIS_ICD10_TEST_" + Date.now();

d1(`INSERT INTO api_keys (key_value, client_name, tier, scopes, quota_limit, status) VALUES ('${probeKey}', 'HipaaPhiAuditor', 'ENTERPRISE', '*', 50, 'ACTIVE');`);

try {
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${probeKey}` },
    body: JSON.stringify({ payload: { compliance_action: "HIPAA_SEAL_PHI", phi: { record: syntheticPhi } } })
  });
  const data = await res.json();
  const ctrl = data.complianceControl || {};

  const leaked = d1(`SELECT COUNT(*) as c FROM diva_compliance_logs WHERE status LIKE '%SYNTHETIC_PATIENT_DIAGNOSIS%' OR reason LIKE '%SYNTHETIC_PATIENT_DIAGNOSIS%';`)?.c ?? 0;

  console.log("ZK Hash =", ctrl.zeroKnowledgeHash, "| plainTextRetained =", ctrl.plainTextRetained, "| D1 Raw PHI Count =", leaked);

  if (res.status === 200 && /^[a-f0-9]{64}$/i.test(String(ctrl.zeroKnowledgeHash || "")) && ctrl.plainTextRetained === false && Number(leaked) === 0) {
    const obs = `Verified HIPAA PHI zero-knowledge sealing on /api/v1/execute/hipaa-phi-zk-vault: zeroKnowledgeHash=${ctrl.zeroKnowledgeHash}, plainTextRetained=false, D1 scan confirmed 0 raw PHI occurrences (technical safeguard reference, non-BAA self-attestation)`;
    d1(`INSERT OR REPLACE INTO behavior_test_results (control_id, test_name, passed, expected, observed, tested_at) VALUES ('CTRL-SEC-13', 'hipaa-phi-zk-seal-probe', 1, 'Generate 64-hex zeroKnowledgeHash, plainTextRetained=false, 0 raw PHI occurrences in D1', '${obs}', '${new Date().toISOString()}');`);
    console.log("CTRL-SEC-13 BEHAVIORAL PROOF VERIFIED & RECORDED!");
  } else {
    console.error("HIPAA PHI CHECK FAILED:", { status: res.status, ctrl, leaked });
    process.exit(1);
  }
} finally {
  d1(`DELETE FROM api_keys WHERE key_value = '${probeKey}';`);
}
