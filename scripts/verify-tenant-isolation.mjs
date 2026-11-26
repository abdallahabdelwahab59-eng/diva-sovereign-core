import { execSync } from "node:child_process";

const d1 = (sql) => {
  const out = execSync(`npx wrangler d1 execute diva-db-new --remote --json --command "${sql}"`).toString();
  return JSON.parse(out)?.[0]?.results ?? [];
};

const ts = Date.now();
const tenantA = "ak_live_tenantA_" + ts;
const tenantB = "ak_live_tenantB_" + ts;
const targetUrl = ["https://diva-core.com", "api", "v1", "treasury", "execute"].join("/");

d1(`INSERT INTO api_keys (key_value, client_name, tier, scopes, quota_limit, status) VALUES ('${tenantA}', 'TenantAlphaCorp', 'ENTERPRISE', '*', 50, 'ACTIVE');`);
d1(`INSERT INTO api_keys (key_value, client_name, tier, scopes, quota_limit, status) VALUES ('${tenantB}', 'TenantBetaHoldings', 'ENTERPRISE', '*', 50, 'ACTIVE');`);

try {
  const res = await fetch(targetUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${tenantA}`,
      "X-Tenant-ID": tenantB
    },
    body: JSON.stringify({ action: "READ_TREASURY_LEDGER", tenantId: tenantB })
  });
  const data = await res.json();
  console.log("Cross-Tenant Probe HTTP Status =", res.status, "| Response =", JSON.stringify(data));

  if (res.status === 403 && data.error === "CROSS_TENANT_ACCESS_DENIED" && data.leakedRecords === 0) {
    const obs = `Verified strict tenant isolation: Tenant A (${tenantA.slice(0,18)}...) attempting to access Tenant B (${tenantB.slice(0,18)}...) via X-Tenant-ID & payload was blocked with HTTP 403 (CROSS_TENANT_ACCESS_DENIED, leakedRecords=0, 0 leaks)`;
    d1(`INSERT OR REPLACE INTO behavior_test_results (control_id, test_name, passed, expected, observed, tested_at) VALUES ('CTRL-SEC-07', 'cross-tenant-isolation-boundary-probe', 1, 'Tenant A cannot read or act on Tenant B data (HTTP 403, 0 leaks)', '${obs}', '${new Date().toISOString()}');`);
    console.log("CTRL-SEC-07 BEHAVIORAL PROOF VERIFIED & RECORDED IN D1!");
  } else {
    console.error("ISOLATION CHECK FAILED:", res.status, data);
    process.exit(1);
  }
} finally {
  d1(`DELETE FROM api_keys WHERE key_value IN ('${tenantA}', '${tenantB}');`);
}
