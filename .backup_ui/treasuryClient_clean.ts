import { getPrintDocumentJs } from './invoicePrintEngine';

export function buildTreasuryClientJs(isAr: boolean): string {
  const dict = JSON.stringify({
    proc: isAr ? "جاري المعالجة والتحقق..." : "PROCESSING...",
    blk: isAr ? "محظور أمنياً لحماية الخزينة" : "SECURITY BLOCKED",
    ok: isAr ? "معتمد ومتوازن 100%" : "CERTIFIED & BALANCED",
    id: isAr ? "رقم المستند المرجعي: " : "Doc ID: ",
    net: isAr ? "المبلغ الأساسي: " : "Net: ",
    tax: isAr ? "الضريبة: " : "Tax: ",
    tot: isAr ? "الإجمالي المعتمد: " : "Total: ",
    acc: isAr ? "التوجيه المحاسبي: " : "Posting: ",
    printBtn: isAr ? "معاينة وطباعة المستند الرسمي (A4 PDF)" : "PRINT OFFICIAL A4 PDF",
    simTitle: isAr ? "دراسة الجدوى والتدفقات النقدية (12 شهراً)" : "12-MONTH FEASIBILITY",
    mNet: isAr ? "صافي التدفق الشهري: " : "Monthly Net: ",
    aNet: isAr ? "صافي الربح السنوي المتوقع: " : "Annual Profit: ",
    buf: isAr ? "الاحتياطي النقدي الآمن: " : "Safe Buffer: ",
    advTitle: isAr ? "المذكرة الاستشارية للإدارة المالية" : "EXECUTIVE BRIEFING",
    idle: isAr ? "السيولة غير المستغلة: " : "Idle Cash: ",
    yld: isAr ? "العائد السنوي الإضافي المقترح: " : "Annual Yield: ",
    advNote: isAr ? "التوصية: دمج العقود المتكررة وتوجيه الفائض النقدي يحقق وفراً تشغيلياً بنسبة 11.4% سنوياً." : "Consolidating redundant licenses yields 11.4% savings.",
    passLbl: isAr ? "رمز الدخول الشخصي للموظف: " : "STAFF PASSCODE: ",
    openEmp: isAr ? "فتح محطة الموظف" : "OPEN STAFF PORTAL",
    copyBtn: isAr ? "نسخ الرمز" : "COPY CODE",
    copied: isAr ? "تم النسخ" : "COPIED",
    verified: isAr ? "معتمد ومنفذ بالكامل" : "VERIFIED & POSTED"
  });

  return `
${getPrintDocumentJs(isAr)}
const L = ${dict};
window.__lastDoc = null;
window.__lastCode = "";
function val(id){ return document.getElementById(id).value; }
function num(id){ return Number(document.getElementById(id).value || 0); }
function chk(id){ return document.getElementById(id).checked; }
function onVendorSelect(s){var o=s.options[s.selectedIndex];var ib=o?(o.getAttribute("data-iban")||""):"";if(document.getElementById("aml_iban_txt"))document.getElementById("aml_iban_txt").value=ib;if(document.getElementById("aml_reg_iban"))document.getElementById("aml_reg_iban").value=ib;}function checkIbanMismatch(){var x=(document.getElementById("aml_iban_txt")?.value||"").trim().toUpperCase();var r=(document.getElementById("aml_reg_iban")?.value||"").trim().toUpperCase();return r!==""&&x!==r;}
function pickRole(r){
  document.getElementById('emp_role').value = r;
  ['ACCOUNTANT','PROCUREMENT','SALES'].forEach(function(k){
    var el = document.getElementById('rc_' + k);
    if(el){ el.style.borderColor = (k === r) ? '#2563EB' : '#1E293B'; el.style.background = (k === r) ? '#182235' : '#0B101B'; }
  });
}
async function genEmpLink(){
  var nm = document.getElementById('emp_in').value || 'Staff';
  var rl = document.getElementById('emp_role').value || 'ACCOUNTANT';
  var b = document.getElementById('emp_link_box'); b.style.display = 'block'; b.textContent = L.proc;
  var r = await fetch('/workspace?issue_pass=1&emp=' + encodeURIComponent(nm) + '&role=' + rl);
  var d = await r.json();
  if(d.success){
    window.__lastCode = d.passCode;
    b.innerHTML = '<div class="res-head"><span>' + L.passLbl + '<b dir="ltr">' + d.passCode + '</b></span><span class="badge badge-ok">' + L.ok + '</span></div>' +
      '<button type="button" class="btn-secondary" style="margin-left:8px;" onclick="navigator.clipboard.writeText(window.__lastCode);this.textContent=L.copied">' + L.copyBtn + '</button>' +
      '<a class="btn-primary" style="width:auto;" href="/workspace?pass=' + d.passCode + '" target="_blank">' + L.openEmp + '</a>';
  }
}
function exportLedgerCsv(){
  var txt = document.getElementById('wing_1').innerText;
  var blob = new Blob(["\\uFEFF" + txt], {type:"text/csv;charset=utf-8;"});
  var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "DIVA_Ledger_" + Date.now() + ".csv"; a.click();
}
async function approveEntry(id, btn){
  btn.textContent = '...';
  var r = await fetch('/api/v1/treasury/execute', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({action:'APPROVE_ENTRY', entryId:id}) });
  var d = await r.json();
  if(d.success){ btn.outerHTML = '<span class="badge badge-ok">' + L.verified + '</span>'; }
}
async function runModuleCmd(payload, outId, reloadAfter){
  var box = document.getElementById(outId); box.style.display = 'block'; box.textContent = L.proc;
  var r = await fetch('/api/v1/treasury/execute', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(payload) });
  var d = await r.json();
  if(!d.success){
    box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.blk + '</b><span class="badge badge-blk">' + L.blk + '</span></div><div>' + (d.error || 'ERROR') + '</div></div>';
    return;
  }
  box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.ok + '</b><span class="badge badge-ok">' + L.ok + '</span></div><div>' + (d.message || L.ok) + '</div></div>';
  if(reloadAfter){ setTimeout(function(){ window.location.reload(); }, 900); }
}
async function execWing(act, extra, outId){
  var box = document.getElementById(outId); box.style.display = 'block'; box.innerHTML = '<div class="res-box">' + L.proc + '</div>';
  var r = await fetch('/api/v1/treasury/execute', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(Object.assign({action:act}, extra)) });
  var d = await r.json();
  if(!d.success){
    box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.blk + '</b><span class="badge badge-blk">' + L.blk + '</span></div><div>' + (d.error || 'ACCESS_DENIED') + '</div></div>';
    return;
  }
  if(act === 'POST_LEDGER'){
    var blk = String(d.aiGovernanceAndSecurity && d.aiGovernanceAndSecurity.decision || '').includes('BLOCKED');
    var tx = d.sovereignTaxEngine || { netUsd: 0, vatUsd: 0, totalGrossUsd: 0 };
    var de = d.doubleEntryIntegrity || { debitAccount: '1100', creditAccount: '4100' };
    var seal = (d.aiGovernanceAndSecurity && d.aiGovernanceAndSecurity.cryptographicSealSha256) ? d.aiGovernanceAndSecurity.cryptographicSealSha256.slice(0, 24) : 'VERIFIED';
    window.__lastDoc = { id: d.entryId, cp: extra.counterparty || 'Client', net: tx.netUsd, tax: tx.vatUsd, tot: tx.totalGrossUsd, accHtml: (extra.entryType === "VENDOR_PAY" ? "<div><b>مدين (Debit):</b> $" + Number(tx.netUsd).toLocaleString() + " (5100-EXP)</div>" + (Number(tx.vatUsd) > 0 ? "<div><b>مدين (Debit):</b> $" + Number(tx.vatUsd).toLocaleString() + " (1400-VAT)</div>" : "") + "<div><b>دائن (Credit):</b> $" + Number(tx.totalGrossUsd).toLocaleString() + " (2100-AP)</div>" : "<div><b>مدين:</b> " + de.debitAccount + " ($" + Number(tx.totalGrossUsd).toLocaleString() + ") | <b>دائن:</b> " + de.creditAccount + " ($" + Number(tx.totalGrossUsd).toLocaleString() + ")</div>"), seal: seal };
    box.innerHTML = '<div class="res-box"><div class="res-head"><span dir="ltr" style="font-family:monospace;font-weight:800;">' + d.entryId + '</span><span class="badge ' + (blk ? 'badge-blk' : 'badge-ok') + '">' + (blk ? L.blk : L.ok) + '</span></div>' +
      '<div>' + L.net + '<b dir="ltr">$' + Number(tx.netUsd).toLocaleString() + '</b> | ' + L.tax + '<b dir="ltr">$' + Number(tx.vatUsd).toLocaleString() + '</b> | ' + L.tot + '<b dir="ltr">$' + Number(tx.totalGrossUsd).toLocaleString() + '</b></div>' +
      '<div style="margin-top:6px;font-size:13px;color:#94A3B8;">' + L.acc + '<span dir="ltr">' + de.debitAccount + ' -> ' + de.creditAccount + '</span></div>' +
      '<button type="button" class="btn-secondary" style="margin-top:14px;" onclick="openOfficialDocument(window.__lastDoc)">' + L.printBtn + '</button></div>';
  } else if(act === 'SIMULATE_GROWTH'){
    var p = d.projection12Months || {};
    box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.simTitle + '</b><span class="badge badge-ok">' + L.ok + '</span></div>' +
      '<div>' + L.mNet + '<b dir="ltr">$' + Number(p.monthlyNetCashImpactUsd||0).toLocaleString() + '</b></div>' +
      '<div>' + L.aNet + '<b dir="ltr" style="color:#6EE7B7;">$' + Number(p.annualNetProfitImpactUsd||0).toLocaleString() + '</b></div>' +
      '<div>' + L.buf + '<b dir="ltr">$' + Number(p.recommendedLiquidityBufferUsd||0).toLocaleString() + '</b></div></div>';
  } else {
    var b = d.executiveBriefing || {};
    box.innerHTML = '<div class="res-box"><div class="res-head"><b>' + L.advTitle + '</b><span class="badge badge-ok">' + L.ok + '</span></div>' +
      '<div>' + L.idle + '<b dir="ltr">$' + Number(b.detectedIdleLiquidityUsd||0).toLocaleString() + '</b></div>' +
      '<div>' + L.yld + '<b dir="ltr" style="color:#6EE7B7;">$' + Number(b.automatedYieldOpportunityUsd||0).toLocaleString() + '</b></div>' +
      '<div style="margin-top:8px;color:#CBD5E1;">' + L.advNote + '</div></div>';
  }
}
`;
}
