import { execSync } from "node:child_process";

const d1 = (sql) => {
  const out = execSync(`npx wrangler d1 execute diva-db-new --remote --json --command "${sql}"`).toString();
  return JSON.parse(out)?.[0]?.results ?? [];
};

const countRows = () => Number(d1("SELECT COUNT(*) as c FROM diva_compliance_logs;")[0]?.c ?? 0);
const apiUrl = ["https://diva-core.com", "api", "v1", "execute", "engine-realtime-invoice-aml-guard"].join("/");
const probeKey = "ak_live_probe_" + Date.now();

d1(`INSERT INTO api_keys (key_value, client_name, tier, scopes, quota_limit, status) VALUES ('${probeKey}', 'ZeroRetentionAuditor', 'ENTERPRISE', '*', 100, 'ACTIVE');`);

try {
  const c0 = countRows();
  console.log("1. Initial rows =", c0);

  const r1 = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${probeKey}` },
    body: JSON.stringify({ payload: { compliance_action: "AML_SCREEN", entity: "CONTROL_PROBE_01" } })
  });
  const j1 = await r1.json();
  const c1 = countRows();
  console.log("2. After Normal Control Request =", c1, "(Delta = +" + (c1 - c0) + ", persistedRows=" + j1.persistedRows + ")");

  const r2 = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${probeKey}`, "X-Zero-Retention": "true" },
    body: JSON.stringify({ payload: { compliance_action: "AML_SCREEN", entity: "ZERO_RETENTION_PROBE_02" } })
  });
  const j2 = await r2.json();
  const c2 = countRows();
  console.log("3. After X-Zero-Retention:true =", c2, "(Delta = +" + (c2 - c1) + ", persistedRows=" + j2.persistedRows + ")");

  if (j1.persistedRows === 1 && j2.zeroRetention === true && j2.persistedRows === 0 && c2 === c1) {
    const obs = `Mathematical Zero-Retention Proof: Normal POST wrote +1 row (${c0}->${c1}), whereas X-Zero-Retention:true returned 200 OK (persistedRows:0) with +0 rows (${c1}->${c2})`;
    d1(`UPDATE behavior_test_results SET observed = '${obs}', tested_at = '${new Date().toISOString()}' WHERE control_id = 'CTRL-SEC-02';`);
    console.log("PROOF VERIFIED & RECORDED IN D1!");
  } else {
    console.error("PROOF MISMATCH:", { c0, c1, c2, j1, j2 });
    process.exit(1);
  }
} finally {
  d1(`DELETE FROM api_keys WHERE key_value = '${probeKey}';`);
}
