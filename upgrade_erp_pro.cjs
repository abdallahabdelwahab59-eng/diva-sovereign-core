const fs = require('fs');
let ts = fs.readFileSync('features/workspaces/treasurySuiteUI.ts', 'utf8');

if (!ts.includes('invoicePrintEngine')) {
  ts = "import { getPrintDocumentJs } from './invoicePrintEngine';\n" + ts;
}

ts = ts.replace(
  '<h3 style="color:#86efac;">${isAr ? \'صافي الربح:\' : \'Net:\'} $${st.pnl.netProfit.toLocaleString()}</h3>',
  '<h3 style="color:#86efac;">${isAr ? \'صافي الربح:\' : \'Net:\'} <span dir="ltr">$${st.pnl.netProfit.toLocaleString()}</span></h3>'
);

ts = ts.replace(
  '<div id="wing_4" class="wing"><div class="card"><h4>${isAr ? \'الفواتير الضريبية\' : \'TAX INVOICE\'}</h4><input id="tax_cp" value="Nile Bank"><input id="tax_amt" type="number" value="50000"><button class="btn-primary" onclick="execWing(\'POST_LEDGER\',{counterparty:val(\'tax_cp\'),amountUsd:num(\'tax_amt\'),entryType:\'INVOICE_OUT\',vatRate:0.14},\'out_4\')">${isAr ? \'إصدار الفاتورة\' : \'ISSUE\'}<\/button><div id="out_4" style="display:none;margin-top:12px;"></div></div></div>',
  '<div id="wing_4" class="wing"><div class="card"><h4>${isAr ? \'إصدار الفواتير الضريبية الرسمية\' : \'OFFICIAL TAX INVOICE\'}</h4><label>${isAr ? \'اسم العميل\' : \'Client Name\'}</label><input id="tax_cp" value="Nile Sovereign Bank"><div class="grid-2"><div><label>${isAr ? \'المبلغ الصافي ($)\' : \'Net ($)\'}</label><input id="tax_amt" type="number" value="50000"></div><div><label>${isAr ? \'نسبة الضريبة\' : \'Tax Rate\'}</label><select id="tax_rate"><option value="0.14">14% (Egypt VAT)</option><option value="0.15">15% (KSA ZATCA)</option><option value="0.05">5% (UAE VAT)</option></select></div></div><button class="btn-primary" onclick="execWing(\'POST_LEDGER\',{counterparty:val(\'tax_cp\'),amountUsd:num(\'tax_amt\'),entryType:\'INVOICE_OUT\',vatRate:Number(val(\'tax_rate\'))},\'out_4\')">${isAr ? \'إصدار الفاتورة الضريبية الرسمية\' : \'ISSUE TAX INVOICE\'}<\/button><div id="out_4" style="display:none;margin-top:14px;"></div></div></div>'
);

ts = ts.replace(
  '<div id="wing_5" class="wing"><div class="card"><h4>${isAr ? \'الأصول والخزينة\' : \'TREASURY\'}</h4><button class="btn-primary" onclick="execWing(\'POST_LEDGER\',{counterparty:\'Treasury Reserve\',amountUsd:15000,entryType:\'ASSET_DEPRECIATION\'},\'out_5\')">${isAr ? \'ترحيل الإهلاك\' : \'RUN\'}<\/button><div id="out_5" style="display:none;margin-top:12px;"></div></div></div>',
  '<div id="wing_5" class="wing"><div class="card"><h4>${isAr ? \'الأصول الثابتة وإدارة الخزينة\' : \'ASSETS & TREASURY\'}</h4><div class="grid-2"><div><label>${isAr ? \'نوع العملية\' : \'Operation\'}</label><select id="tr_op"><option value="YIELD_SWEEP">${isAr ? \'توجيه فائض السيولة لعائد آمن\' : \'Idle Cash Yield Sweep\'}</option><option value="ASSET_DEPRECIATION">${isAr ? \'ترحيل إهلاك الأصول الشهري\' : \'Monthly Depreciation\'}</option></select></div><div><label>${isAr ? \'القيمة ($)\' : \'Amount ($)\'}</label><input id="tr_val" type="number" value="150000"></div></div><button class="btn-primary" onclick="execWing(\'POST_LEDGER\',{counterparty:\'Sovereign Treasury Reserve\',amountUsd:num(\'tr_val\'),vatRate:0,entryType:val(\'tr_op\')},\'out_5\')">${isAr ? \'تنفيذ توجيه الخزينة\' : \'EXECUTE\'}<\/button><div id="out_5" style="display:none;margin-top:14px;"></div></div></div>'
);

ts = ts.replace(
  '<div id="wing_6" class="wing"><div class="card"><h4>${isAr ? \'محاكي النمو\' : \'SIMULATOR\'}</h4><button class="btn-primary" onclick="execWing(\'SIMULATE_GROWTH\',{growthParams:{newBranches:3,monthlyOpexPerBranch:15000,expectedMonthlyRevPerBranch:30000}},\'out_6\')">${isAr ? \'تشغيل المحاكاة\' : \'SIMULATE\'}<\/button><div id="out_6" style="display:none;margin-top:12px;"></div></div></div>',
  '<div id="wing_6" class="wing"><div class="card"><h4>${isAr ? \'محاكي التوسع ودراسة الجدوى (12 شهراً)\' : \'12-MONTH GROWTH SIMULATOR\'}</h4><div class="grid-3"><div><label>${isAr ? \'عدد الفروع\' : \'Branches\'}</label><input id="sim_br" type="number" value="3"></div><div><label>${isAr ? \'تكلفة الفرع شهرياً ($)\' : \'Opex/Branch\'}</label><input id="sim_op" type="number" value="18000"></div><div><label>${isAr ? \'إيراد الفرع شهرياً ($)\' : \'Rev/Branch\'}</label><input id="sim_rv" type="number" value="35000"></div></div><button class="btn-primary" onclick="execWing(\'SIMULATE_GROWTH\',{growthParams:{newBranches:num(\'sim_br\'),monthlyOpexPerBranch:num(\'sim_op\'),expectedMonthlyRevPerBranch:num(\'sim_rv\')}},\'out_6\')">${isAr ? \'تشغيل المحاكاة المالية\' : \'RUN SIMULATION\'}<\/button><div id="out_6" style="display:none;margin-top:14px;"></div></div></div>'
);

const newExecWing = `
\${getPrintDocumentJs(isAr)}
window.__lastDoc = null;
async function execWing(act, extra, outId){
  var box = document.getElementById(outId); box.style.display = 'block';
  box.innerHTML = '<div style="padding:12px;color:#cbd5e1;">' + (${isAr ? "'جاري المعالجة والاعتماد المحاسبي...'" : "'PROCESSING...'"}) + '</div>';
  var r = await fetch('/api/v1/treasury/execute', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(Object.assign({action:act}, extra)) });
  var d = await r.json();
  if(!d.success){ box.innerHTML = '<div style="color:#fca5a5;padding:12px;">' + (d.error || 'ERROR') + '</div>'; return; }
  if(act === 'POST_LEDGER'){
    var tx = d.sovereignTaxEngine || { netUsd: 0, vatUsd: 0, totalGrossUsd: 0 };
    var de = d.doubleEntryIntegrity || { debitAccount: '1100', creditAccount: '4100' };
    var seal = (d.aiGovernanceAndSecurity && d.aiGovernanceAndSecurity.cryptographicSealSha256) ? d.aiGovernanceAndSecurity.cryptographicSealSha256.slice(0, 24) : 'VERIFIED';
    window.__lastDoc = { id: d.entryId, cp: extra.counterparty || 'Client', net: tx.netUsd, tax: tx.vatUsd, tot: tx.totalGrossUsd, acc: de.debitAccount + ' -> ' + de.creditAccount, seal: seal };
    box.innerHTML = '<div style="background:#020617;border:1px solid #475569;border-right:4px solid #22c55e;padding:18px;line-height:1.9;">' +
      '<b style="color:#86efac;">' + (${isAr ? "'تم اعتماد القيد المحاسبي المزدوج بنجاح'" : "'CERTIFIED DOUBLE-ENTRY POSTED'"}) + '</b><br>' +
      (${isAr ? "'رقم المستند المرجعي: '" : "'Doc ID: '"}) + '<span dir="ltr">' + d.entryId + '</span><br>' +
      (${isAr ? "'المبلغ الأساسي: '" : "'Net: '"}) + '<span dir="ltr">$' + Number(tx.netUsd).toLocaleString() + '</span> | ' +
      (${isAr ? "'الضريبة: '" : "'Tax: '"}) + '<span dir="ltr">$' + Number(tx.vatUsd).toLocaleString() + '</span> | ' +
      (${isAr ? "'الإجمالي: '" : "'Total: '"}) + '<b dir="ltr">$' + Number(tx.totalGrossUsd).toLocaleString() + '</b><br>' +
      (${isAr ? "'التوجيه المحاسبي: '" : "'Posting: '"}) + '<span dir="ltr">' + de.debitAccount + ' -> ' + de.creditAccount + '</span><br>' +
      '<button type="button" class="btn-white" style="margin-top:12px;" onclick="openOfficialDocument(window.__lastDoc)">' + (${isAr ? "'معاينة وطباعة المستند الرسمي (A4 PDF)'" : "'PRINT OFFICIAL A4 DOCUMENT'"}) + '</button></div>';
  } else if(act === 'SIMULATE_GROWTH'){
    var p = d.projection12Months || {};
    box.innerHTML = '<div style="background:#020617;border:1px solid #475569;border-right:4px solid #38bdf8;padding:18px;line-height:1.9;">' +
      '<b style="color:#38bdf8;">' + (${isAr ? "'نتائج دراسة الجدوى والتدفقات النقدية (12 شهراً)'" : "'12-MONTH FEASIBILITY STUDY'"}) + '</b><br>' +
      (${isAr ? "'صافي التدفق الشهري: '" : "'Monthly Net: '"}) + '<span dir="ltr">$' + Number(p.monthlyNetCashImpactUsd||0).toLocaleString() + '</span><br>' +
      (${isAr ? "'صافي الربح السنوي المتوقع: '" : "'Annual Profit: '"}) + '<b dir="ltr" style="color:#86efac;">$' + Number(p.annualNetProfitImpactUsd||0).toLocaleString() + '</b><br>' +
      (${isAr ? "'الاحتياطي النقدي الآمن الموصى به: '" : "'Safe Buffer: '"}) + '<span dir="ltr">$' + Number(p.recommendedLiquidityBufferUsd||0).toLocaleString() + '</span></div>';
  }
}`;

ts = ts.replace(/async function execWing\(act, extra, outId\)\{[\s\S]*?\}\n<\/script>/, newExecWing + '\n</script>');
fs.writeFileSync('features/workspaces/treasurySuiteUI.ts', ts);
console.log('PRO_ERP_UPGRADE_COMPLETE');
