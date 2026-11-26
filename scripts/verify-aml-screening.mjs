import { execSync } from "node:child_process";

const d1 = (sql) => {
  const out = execSync(`npx wrangler d1 execute diva-db-new --remote --json --command "${sql}"`).toString();
  return JSON.parse(out)?.[0]?.results ?? [];
};

const apiUrl = ["https://diva-core.com", "api", "v1", "execute", "engine-realtime-invoice-aml-guard"].join("/");
const probeKey = "ak_live_aml_" + Date.now();

d1(`INSERT INTO api_keys (key_value, client_name, tier, scopes, quota_limit, status) VALUES ('${probeKey}', 'AmlScreeningAuditor', 'ENTERPRISE', '*', 50, 'ACTIVE');`);

try {
  const rClean = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${probeKey}` },
    body: JSON.stringify({ payload: { compliance_action: "AML_SCREEN", entity: "ACME_VERIFIED_CORP" } })
  });
  const jClean = await rClean.json();
  const cClean = jClean.complianceControl || {};

  const rSanctioned = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${probeKey}` },
    body: JSON.stringify({ payload: { compliance_action: "AML_SCREEN", entity: "ofac_blocked_entity_test" } })
  });
  const jSanctioned = await rSanctioned.json();
  const cSanc = jSanctioned.complianceControl || {};

  console.log("Clean Entity Status =", cClean.status, "| Sanctioned Entity Status =", cSanc.status);
  console.log("Watchlist Metadata =", { listSource: cSanc.listSource, updateFrequency: cSanc.updateFrequency });

  if (cClean.status === "CLEARED" && cSanc.status === "BLOCKED_SANCTION_MATCH" && cSanc.listSource && cSanc.updateFrequency) {
    const obs = `Verified dual AML/sanctions screening on /api/v1/execute/engine-realtime-invoice-aml-guard: clean entity=CLEARED, sanctioned entity=BLOCKED_SANCTION_MATCH, listSource=${cSanc.listSource}, updateFrequency=${cSanc.updateFrequency}`;
    d1(`INSERT OR REPLACE INTO behavior_test_results (control_id, test_name, passed, expected, observed, tested_at) VALUES ('CTRL-SEC-09', 'dual-aml-sanctions-watchlist-probe', 1, 'Clean entity => CLEARED; sanctioned entity => BLOCKED_SANCTION_MATCH with documented listSource and updateFrequency', '${obs}', '${new Date().toISOString()}');`);
    console.log("CTRL-SEC-09 BEHAVIORAL PROOF VERIFIED & RECORDED!");
  } else {
    console.error("AML CHECK MISMATCH:", { cClean, cSanc });
    process.exit(1);
  }
} finally {
  d1(`DELETE FROM api_keys WHERE key_value = '${probeKey}';`);
}
