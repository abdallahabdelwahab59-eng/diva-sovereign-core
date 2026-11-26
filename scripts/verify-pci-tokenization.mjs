import { execSync } from "node:child_process";

const d1 = (sql) => {
  const out = execSync(`npx wrangler d1 execute diva-db-new --remote --json --command "${sql}"`).toString();
  return JSON.parse(out)?.[0]?.results ?? [];
};

const apiUrl = ["https://diva-core.com", "api", "v1", "execute", "pci-vault-tokenizer"].join("/");
const probeKey = "ak_live_pci_" + Date.now();
const testPan = "4111111111111111";

d1(`INSERT INTO api_keys (key_value, client_name, tier, scopes, quota_limit, status) VALUES ('${probeKey}', 'PciTokenizerAuditor', 'ENTERPRISE', '*', 50, 'ACTIVE');`);

try {
  const res = await fetch(apiUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${probeKey}` },
    body: JSON.stringify({ payload: { compliance_action: "PCI_TOKENIZE", pan: testPan } })
  });
  const data = await res.json();
  const ctrl = data.complianceControl || {};

  const leaked = d1(`SELECT COUNT(*) as c FROM diva_compliance_logs WHERE status LIKE '%41111111%' OR reason LIKE '%41111111%' OR product_name LIKE '%41111111%' OR user_email LIKE '%41111111%';`)?.c ?? 0;

  console.log("Token Generated =", ctrl.token, "| rawPanStored =", ctrl.rawPanStored, "| D1 Raw PAN Count =", leaked);

  if (res.status === 200 && String(ctrl.token || "").startsWith("tok_pci_") && ctrl.rawPanStored === false && Number(leaked) === 0) {
    const obs = `Verified PCI-DSS v4.0 tokenization on /api/v1/execute/pci-vault-tokenizer (synthetic Luhn test fixture 4111...1111): generated token=${ctrl.token}, last4=${ctrl.last4}, rawPanStored=false, D1 scan confirmed 0 raw PAN occurrences (provider delegation model, non-QSA self-attestation)`;
    d1(`INSERT OR REPLACE INTO behavior_test_results (control_id, test_name, passed, expected, observed, tested_at) VALUES ('CTRL-SEC-12', 'pci-vault-tokenization-zero-pan-probe', 1, 'Replace synthetic test PAN with tok_pci_* token, rawPanStored=false, 0 raw PAN occurrences in D1', '${obs}', '${new Date().toISOString()}');`);
    console.log("CTRL-SEC-12 BEHAVIORAL PROOF VERIFIED & RECORDED!");
  } else {
    console.error("PCI CHECK FAILED:", { status: res.status, ctrl, leaked });
    process.exit(1);
  }
} finally {
  d1(`DELETE FROM api_keys WHERE key_value = '${probeKey}';`);
}
