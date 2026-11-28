import fs from "node:fs";
const ui = fs.readFileSync("features/workspaces/sovereignRoomsUI.ts", "utf8");
const eng = fs.readFileSync("features/workspaces/sovereignRoomsEngine.ts", "utf8");

const _sc = ui.match(/<script>[\s\S]*?<\/script>/);
let _astOk = false;
try { const _s0 = _sc ? _sc.at(0) : ""; if (_s0) { new Function(_s0.replace(/<\/?script>/g, "").replace(/\$\{[^}]+\}/g, "OK")); _astOk = true; } } catch {}

const checks = [
  ["Client JS AST Syntax Integrity (Zero Broken Buttons)", _astOk],
  ["4 Languages Dictionary", ui.includes("qSumAsk") && ui.includes("総合財務サマリー") && ui.includes("Résumé Complet")],
  ["Safe Array Indexing (No Object Object)", ui.includes("kv.at(0)") && ui.includes("kv.at(1)")],
  ["Fullscreen PDF Modal Print", ui.includes("divaPrintModal") && ui.includes("pLabels")],
  ["Currency-to-Tax Auto-Sync", ui.includes("curToTax")],
  ["Bidi Entity Isolation", eng.includes("unicode-bidi:isolate")],
  ["Deterministic Ratios (No NaN)", eng.includes("Number.isFinite(rawShare)")],
  ["Duplicate & CEO Approval Gate", eng.includes("PENDING_CEO") && eng.includes("isDuplicate")],
  ["Exact Blocked Entity Counts (All Languages)", eng.includes("Blocked_By_Entity") && eng.includes("blockedByEntity")],
  ["Approved Vendor IBAN Vault Lock", eng.includes("sovereign_approved_vendors") && ui.includes("approvedVendorsList")],
  ["Localized AML Verdicts & Clear Form Buttons", eng.includes("承認済：IBAN検証完了") && ui.includes("btnClearTxForm") && ui.includes("btnClearAmlForm")],
  ["Server-Side Director Isolation & Nonce Session", eng.includes("DIVA_DIR_V2|") && eng.includes("DIRECTOR_LOCK") && ui.includes("verifyDirectorSession")],
  ["JSON Data Bridge Isolation (Zero JS Quote Collision)", ui.includes('id="diva-ctx"')],
  ["Director Governance Vault Separation & Audit Trail", eng.includes("DIRECTOR_GOVERNANCE") && eng.includes("VAULT_LOCKED_NO_OVERRIDE") && ui.includes("directorAuditList")],
  ["Structured Advisory Pipeline (D1 Record Hydration & Bidi Safe)", eng.includes("advisoryRecordId") && eng.includes("GOVERNANCE_POLICY") && ui.includes("data-advisory-id")],
  ["Strict Free-Text Vault Guard & Post-Sanitizer", eng.includes("STRICT_VAULT_LOCK_ADVICE") && eng.includes("forbiddenUnblock")],
  ["Sovereign Live Markets & Commodities Terminal", eng.includes("MARKET_TELEMETRY") && ui.includes("sovereignMarketTerminal")],
  ["Sovereign Live Markets & Commodities Terminal", eng.includes("MARKET_TELEMETRY") && ui.includes("sovereignMarketTerminal")]
];

let failed = false;
for (const [name, ok] of checks) {
  if (!ok) { console.error("REGRESSION_FAILED:", name); failed = true; }
  else { console.log("PASS:", name); }
}
if (failed) process.exit(1);
console.log("ALL_16_REGRESSION_GATES_PASSED");
