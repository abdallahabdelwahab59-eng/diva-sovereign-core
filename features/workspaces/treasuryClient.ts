import { getPrintDocumentJs } from './invoicePrintEngine';

export function buildTreasuryClientJs(isAr: boolean): string {
  const dict = JSON.stringify({
    proc: isAr ? "جاري المعالجة والتدقيق..." : "PROCESSING...",
    blk: isAr ? "محظور أمنياً / غير متوازن" : "SECURITY BLOCKED",
    ok: isAr ? "معتمد ومتوازن 100%" : "CERTIFIED & BALANCED",
    id: isAr ? "رقم القيد: " : "Doc ID: ",
    net: isAr ? "المبلغ الأساسي: " : "Net: ",
    tax: isAr ? "الضريبة: " : "Tax: ",
    tot: isAr ? "الإجمالي المعتمد: " : "Total: ",
    acc: isAr ? "التوجيه المحاسبي: " : "Posting: ",
    printBtn: isAr ? "معاينة وطباعة المستند الرسمي (A4 PDF)" : "PRINT OFFICIAL A4 PDF",
    simTitle: isAr ? "تحليل الجدوى الاستراتيجية لـ 12 شهراً" : "12-MONTH FEASIBILITY",
    mNet: isAr ? "صافي التدفق الشهري: " : "Monthly Net: ",
    aNet: isAr ? "صافي الربح السنوي المتوقع: " : "Annual Profit: ",
    buf: isAr ? "احتياطي السيولة الموصى به: " : "Safe Buffer: ",
    advTitle: isAr ? "تقرير المستشار المالي الذكي" : "EXECUTIVE BRIEFING",
    idle: isAr ? "السيولة الراكدة المكتشفة: " : "Idle Cash: ",
    yld: isAr ? "العائد السنوي المتوقع: " : "Annual Yield: ",
    advNote: isAr ? "توصية تنفيذية: توجيه السيولة الفائضة لصناديق الخزينة السيادية." : "Allocate idle liquidity to sovereign treasury yield.",
    passLbl: isAr ? "رمز دخول الموظف: " : "STAFF PASSCODE: ",
    openEmp: isAr ? "فتح بوابة الموظف" : "OPEN STAFF PORTAL",
    copyBtn: isAr ? "نسخ الرمز" : "COPY CODE",
    copied: isAr ? "تم النسخ" : "COPIED",
    verified: isAr ? "معتمد ومنفذ" : "VERIFIED & POSTED"
  });

  const code = `
${getPrintDocumentJs()}
const L = ${dict};
window.__lastDoc = null;
window.__lastCode = "";
function val(id){ var el = document.getElementById(id); return el ? el.value : ""; }
function num(id){ var el = document.getElementById(id); return Number(el ? el.value : 0) || 0; }
function chk(id){ var el = document.getElementById(id); return !!(el && el.checked); }
function onVendorSelect(s){
  var o = s.options[s.selectedIndex];
  var ib = o ? (o.getAttribute("data-iban") || "") : "";
  var inp = document.getElementById("aml_iban_txt");
  var reg = document.getElementById("aml_reg_iban");
  if(inp) inp.value = ib;
  if(reg) reg.value = ib;
}
function checkIbanMismatch(){
  var el1 = document.getElementById("aml_iban_txt");
  var el2 = document.getElementById("aml_reg_iban");
  var x = (el1 ? el1.value : "").trim().toUpperCase();
  var r = (el2 ? el2.value : "").trim().toUpperCase();
  return r !== "" && x !== r;
}
function pickRole(r){
  var er = document.getElementById("emp_role");
  if(er) er.value = r;
  ["ACCOUNTANT","PROCUREMENT","SALES"].forEach(function(k){
    var el = document.getElementById("rc_" + k);
    if(el){
      el.style.borderColor = (k === r) ? "#FAFAFA" : "#27272A";
      el.style.background = (k === r) ? "#18181B" : "#09090B";
    }
  });
}
async function genEmpLink(){
  var nm = val("emp_in") || "Staff";
  var rl = val("emp_role") || "ACCOUNTANT";
  var b = document.getElementById("emp_link_box");
  if(b){ b.style.display = "block"; b.textContent = L.proc; }
  var r = await fetch("/workspace?issue_pass=1&emp=" + encodeURIComponent(nm) + "&role=" + encodeURIComponent(rl), { credentials: "same-origin" });
  var d = await r.json();
  if(d.success && b){
    window.__lastCode = d.passCode;
    b.innerHTML = '<div class="res-head"><span>' + L.passLbl + '<b dir="ltr">' + String.fromCharCode(36) + String.fromCharCode(36) + d.passCode + '</b></span><span class="badge badge-ok">' + L.ok + '</span></div>' +
      '<button type="button" class="btn-secondary" style="margin-left:8px;" onclick="navigator.clipboard.writeText(window.__lastCode);this.textContent=L.copied">' + L.copyBtn + '</button>' +
      '<a class="btn-primary" style="width:auto;padding:0 14px;display:inline-flex;align-items:center;text-decoration:none;" href="/workspace?pass=' + encodeURIComponent(d.passCode) + '" target="_blank">' + L.openEmp + '</a>';
  }
}
function exportLedgerCsv(){
  var rows = window.__auditableLedgerRows || [];
  if(!rows.length) return;
  var headers = ["Entry_ID","Date_UTC","Entry_Type","Counterparty","Debit_Account","Credit_Account","Net_USD","VAT_USD","Gross_USD","Currency","Status","SHA256_Seal"];
  var lines = [headers.join(",")];
  rows.forEach(function(r){
    lines.push(headers.map(function(h){
      return '"' + String(r[h] == null ? "" : r[h]).split('"').join('""') + '"';
    }).join(","));
  });
  var blob = new Blob([String.fromCharCode(0xFEFF) + lines.join(String.fromCharCode(10))], { type: "text/csv;charset=utf-8;" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "DIVA_Auditable_Ledger_" + new Date().toISOString().slice(0,10) + ".csv";
  a.click();
}
function approveEntry(id, btn){ return approvePendingEntry(id, btn); }
async function approvePendingEntry(id, btn){
  if(btn) btn.textContent = "...";
  var r = await fetch("/api/v1/treasury/execute", {
    method: "POST",
    credentials: "same-origin",
    headers: { "Content-Type": "application/json", "x-api-key": window.__tenantId || "" },
    body: JSON.stringify({ action: "APPROVE_ENTRY", entryId: id })
  });
  var d = await r.json();
  if(d.success && btn){
    btn.outerHTML = '<span class="badge badge-ok">' + L.verified + '</span>';
    if(box && act !== "POST_LEDGER"){ box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.ok + '</b></div><div>' + (d.message || d.entryId || JSON.stringify(d)) + '</div></div>'; }
        syncLedgerParallel();
  }
}
async function runModuleCmd(payload, outId, reloadAfter){
  var box = document.getElementById(outId);
  if(box){ box.style.display = "block"; box.textContent = L.proc; }
  try {
    var r = await fetch("/api/v1/treasury/execute", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "x-api-key": window.__tenantId || "" },
      body: JSON.stringify(payload)
    });
    var rawText = await r.text();
    var d = {};
    try { d = JSON.parse(rawText); } catch(_e) { d = { success: false, error: rawText || ("HTTP " + r.status) }; }
    if(!r.ok || !d.success){
      if(box) box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.blk + '</b><span class="badge badge-blk">' + L.blk + '</span></div><div>' + (d.error || d.message || ("HTTP " + r.status)) + '</div></div>';
      return;
    }
    if(box) box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.ok + '</b><span class="badge badge-ok">' + L.ok + '</span></div><div>' + (d.message || L.ok) + '</div></div>';
    if(reloadAfter){ setTimeout(function(){ window.location.reload(); }, 800); }
  } catch(err) {
    if(box) box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.blk + '</b><span class="badge badge-blk">' + L.blk + '</span></div><div>' + (err && err.message ? err.message : "NETWORK_ERROR") + '</div></div>';
  }
}
async function syncLedgerParallel(){
  try {
    var res = await fetch(window.location.href, { credentials: "same-origin" });
    var html = await res.text();
    var doc = new DOMParser().parseFromString(html, "text/html");
    var curTbl = document.querySelector("#wing_2 table");
    var nxtTbl = doc.querySelector("#wing_2 table");
    if(curTbl && nxtTbl) curTbl.innerHTML = nxtTbl.innerHTML;
  } catch(e) {}
}
async function execWing(act, extra, outId){
  var btn = document.activeElement && document.activeElement.tagName === "BUTTON" ? document.activeElement : null;
  var origTxt = btn ? btn.textContent : "";
  if(btn){ btn.disabled = true; btn.style.opacity = "0.6"; btn.textContent = L.proc; }
  var box = document.getElementById(outId);
  if(box){ box.style.display = "block"; box.innerHTML = '<div class="res-box">' + L.proc + '</div>'; }
  var C = (window.__baseCurrency || "USD") + " ";
  try {
    var r = await fetch("/api/v1/treasury/execute", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "x-api-key": window.__tenantId || "" },
      body: JSON.stringify(Object.assign({ action: act, amountUsd: 1, currency: window.__baseCurrency || "USD" }, extra))
    });
    var raw = await r.text();
    var d = {};
    try { d = JSON.parse(raw); } catch(_e) { d = { success: false, error: raw || ("HTTP " + r.status) }; }
    if (!r.ok && d.success === undefined) { d.success = false; }
    if(btn){ btn.disabled = false; btn.style.opacity = "1"; btn.textContent = origTxt; }
    if(!d.success){
      if(box) box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.blk + '</b><span class="badge badge-blk">' + L.blk + '</span></div><div>' + (d.error || "ACCESS_DENIED") + '</div></div>';
      return;
    }
    if(act === "POST_LEDGER"){
      var blk = String(d.aiGovernanceAndSecurity && d.aiGovernanceAndSecurity.decision || "").indexOf("BLOCKED") !== -1;
      var tx = d.sovereignTaxEngine || { netUsd: 0, vatUsd: 0, totalGrossUsd: 0 };
      var de = d.doubleEntryIntegrity || { debitAccount: "1100", creditAccount: "4100" };
      var seal = (d.aiGovernanceAndSecurity && d.aiGovernanceAndSecurity.cryptographicSealSha256) ? d.aiGovernanceAndSecurity.cryptographicSealSha256.slice(0, 24) : "VERIFIED";
      syncLedgerParallel();
      window.__lastDoc = {
        docKind: (extra.counterparty === "General Ledger Entry" ? "JOURNAL" : (extra.entryType || "JOURNAL")),
        isInvoice: extra.entryType === "INVOICE_OUT" && extra.counterparty !== "General Ledger Entry",
        id: d.entryId,
        cp: extra.counterparty || "Client",
        net: tx.netUsd,
        tax: tx.vatUsd,
        wht: tx.whtUsd || 0,
        regime: tx.taxRegime || "GLOBAL",
        tot: tx.totalGrossUsd,
        accHtml: (extra.entryType === "VENDOR_PAY"
          ? "<div><b>Debit:</b> " + C + "" + Number(tx.netUsd).toLocaleString() + " (5100-EXP)</div>" + (Number(tx.vatUsd) > 0 ? "<div><b>Debit:</b> " + C + "" + Number(tx.vatUsd).toLocaleString() + " (1400-VAT)</div>" : "") + "<div><b>Credit:</b> " + C + "" + Number(tx.totalGrossUsd).toLocaleString() + " (2100-AP)</div>" + (Number(tx.whtUsd) > 0 ? "<div><b>Credit:</b> " + C + "" + Number(tx.whtUsd).toLocaleString() + " (2250-WHT)</div>" : "")
          : (extra.entryType === "INVOICE_OUT"
            ? "<div><b>Debit:</b> " + C + "" + Number(tx.totalGrossUsd).toLocaleString() + " (1100-AR)</div>" + (Number(tx.whtUsd) > 0 ? "<div><b>Debit:</b> " + C + "" + Number(tx.whtUsd).toLocaleString() + " (1450-WHT)</div>" : "") + "<div><b>Credit:</b> " + C + "" + Number(tx.netUsd).toLocaleString() + " (4100-REV)</div>" + (Number(tx.vatUsd) > 0 ? "<div><b>Credit:</b> " + C + "" + Number(tx.vatUsd).toLocaleString() + " (2200-VAT)</div>" : "")
            : "<div><b>Debit:</b> " + de.debitAccount + " (" + C + Number(tx.totalGrossUsd).toLocaleString() + ") | <b>Credit:</b> " + de.creditAccount + " (" + C + Number(tx.totalGrossUsd).toLocaleString() + ")</div>")),
        seal: seal
      };
      if(box) box.innerHTML = '<div class="res-box"><div class="res-head"><span dir="ltr" style="font-family:monospace;font-weight:700;">' + d.entryId + '</span><span class="badge ' + (blk ? "badge-blk" : "badge-ok") + '">' + (blk ? L.blk : L.ok) + '</span></div>' +
        '<div>' + L.net + '<b dir="ltr">$' + Number(tx.netUsd).toLocaleString() + '</b> | ' + L.tax + '<b dir="ltr">$' + Number(tx.vatUsd).toLocaleString() + '</b>' + (Number(tx.whtUsd) > 0 ? ' | WHT: <b dir="ltr">-$' + Number(tx.whtUsd).toLocaleString() + '</b>' : '') + ' | ' + L.tot + '<b dir="ltr">$' + Number(tx.totalGrossUsd).toLocaleString() + '</b></div>' +
        '<div style="margin-top:6px;font-size:12px;color:#A1A1AA;">' + L.acc + '<span dir="ltr">' + String.fromCharCode(36) + de.debitAccount + ' -> ' + de.creditAccount + '</span></div>' +
        '<button type="button" class="btn-secondary" style="margin-top:12px;" onclick="openOfficialDocument(window.__lastDoc)">' + L.printBtn + '</button></div>';
    } else if(act === "SIMULATE_GROWTH"){
      var p = d.projection12Months || {}, anc = d.liveTelemetryAnchor || {};
      var isSafe = String(p.strategicVerdict || "").indexOf("SAFE") !== -1;
      var rtl = document.documentElement.dir === "rtl";
      if(box) box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.simTitle + '</b><span class="badge ' + (isSafe ? "badge-ok" : "badge-blk") + '">' + (p.strategicVerdict || L.ok) + '</span></div>' +
        '<div>' + L.mNet + '<b dir="ltr">$' + Number(p.monthlyNetCashImpactUsd || 0).toLocaleString() + '</b></div>' +
        '<div>' + L.aNet + '<b dir="ltr">$' + Number(p.annualNetProfitImpactUsd || 0).toLocaleString() + '</b></div>' +
        '<div>' + L.buf + '<b dir="ltr">$' + Number(p.recommendedLiquidityBufferUsd || 0).toLocaleString() + '</b> (' + (rtl ? "المتاح: " : "Cash: ") + '<b dir="ltr">$' + Number(anc.availableTreasuryCashUsd || 0).toLocaleString() + '</b>)</div>' +
        '<div>' + (rtl ? "نقطة التعادل: " : "Break-Even: ") + '<b>' + Number(p.breakEvenMonths || 0) + (rtl ? " أشهر" : " Months") + '</b> | ' + (rtl ? "تغطية السيولة: " : "Coverage: ") + '<b dir="ltr">' + (window.__baseCurrency || "USD") + " " + (p.liquidityCoverageRatio || 1) + 'x</b></div>' +
          '<button type="button" class="btn-primary" style="margin-top:10px;" onclick="execWing(&apos;EXECUTE_EXPANSION&apos;,{newBranches:' + Number(p.expansionBranches || 1) + ',branchPrefix:&apos;EXP-2026-&apos;},&apos;out_6a&apos;)">' + (rtl ? "اعتماد وتأسيس الفروع وربطها بالقيود" : "EXECUTE & PROVISION BRANCHES") + '</button></div>';
    } else if(act === "EXECUTE_EXPANSION"){
      var brs = (d.provisionedBranches || []).join(", ");
      var rtl2 = document.documentElement.dir === "rtl";
      if(box) box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + (rtl2 ? "تم تأسيس الفروع بنجاح" : "BRANCHES PROVISIONED") + '</b><span class="badge badge-ok">' + L.ok + '</span></div><div>' + brs + '</div></div>';
    } else {
      var b = d.executiveBriefing || {};
      var rep = b.aiAnalysisReport ? String(b.aiAnalysisReport).split(String.fromCharCode(10)).join("<br>") : L.advNote;
      if(box) box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.advTitle + '</b><span class="badge badge-ok">' + L.ok + '</span></div>' +
        '<div>' + L.idle + '<b dir="ltr">$' + Number(b.detectedIdleLiquidityUsd || 0).toLocaleString() + '</b></div>' +
        '<div>' + L.yld + '<b dir="ltr">$' + Number(b.automatedYieldOpportunityUsd || 0).toLocaleString() + '</b></div>' +
        '<div style="margin-top:8px;color:#E4E4E7;">' + rep + '</div></div>';
    }
  } catch(err) {
    if(btn){ btn.disabled = false; btn.style.opacity = "1"; btn.textContent = origTxt; }
    if(box) box.innerHTML = '<div class="res-box">ERR: ' + err.message + '</div>';
  }
}
function openPartialCollect(btn, entryId, totalAmt, alreadyPaid){
  var boxHost = btn.closest(".res-box");
  if(!boxHost) return;
  var existing = boxHost.querySelector(".partial-panel");
  if(existing){ existing.remove(); return; }
  var r = document.documentElement.dir === "rtl";
  var rem = Math.max(0, Number(totalAmt) - Number(alreadyPaid || 0));
  var defPay = rem > 0 ? Math.round(rem / 2) : 0;
  var panel = document.createElement("div");
  panel.className = "partial-panel";
  panel.style.cssText = "margin-top:10px;padding:10px;background:#09090B;border:1px solid #27272A;border-radius:8px;display:flex;flex-direction:column;gap:8px;";
  panel.innerHTML = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
    '<div><label style="font-size:11px;color:#A1A1AA;display:block;margin-bottom:4px;">' + (r ? "المبلغ المحصل ($)" : "Amount ($)") + '</label>' +
    '<input type="number" class="p-in" value="' + defPay + '" min="1" max="' + rem + '"></div>' +
    '<div><label style="font-size:11px;color:#A1A1AA;display:block;margin-bottom:4px;">' + (r ? "طريقة التحصيل" : "Method") + '</label>' +
    '<select class="p-md"><option value="BANK">' + (r ? "تحويل بنكي" : "Bank") + '</option><option value="TREASURY">' + (r ? "خزينة" : "Treasury") + '</option></select></div></div>' +
    '<button type="button" class="btn-primary p-go">' + (r ? "اعتماد الدفعة الجزئية" : "Confirm Partial") + '</button>';
  var inp = panel.querySelector(".p-in");
  panel.querySelector(".p-go").addEventListener("click", function(){
    var payNow = Math.min(rem, Math.max(1, Number(inp.value || 0)));
    var totalPaid = Number(alreadyPaid || 0) + payNow;
    var stCode = totalPaid >= Number(totalAmt) ? "PAID_FULL" : ("PAID_PARTIAL:" + totalPaid);
    runModuleCmd({ action: "MARK_INVOICE_PAID", entryId: entryId, payStatus: stCode, paidAmount: payNow, method: panel.querySelector(".p-md").value }, "out_col", true);
  });
  boxHost.appendChild(panel);
}
`;
  return code;
}
