const fs = require('fs');

// 1. تحديث محرك الطباعة (ترويسة الشركة + تجاوب الموبايل + إخفاء زر الطباعة)
const printEngineCode = `export function getPrintDocumentJs(isAr: boolean): string {
  const L = JSON.stringify({
    title: isAr ? "مستند ضريبي ومحاسبي رسمي معتمد" : "OFFICIAL CERTIFIED TAX DOCUMENT",
    id: isAr ? "الرقم المرجعي للمستند" : "Document Reference ID",
    cp: isAr ? "الطرف المقابل / المورد" : "Counterparty / Vendor",
    dt: isAr ? "تاريخ الإصدار" : "Issue Date",
    net: isAr ? "المبلغ الأساسي الصافي" : "Net Base Amount",
    tax: isAr ? "ضريبة القيمة المضافة" : "Value Added Tax (VAT)",
    tot: isAr ? "الإجمالي النهائي المعتمد" : "Certified Total Gross",
    acc: isAr ? "القيد المحاسبي المزدوج" : "Double-Entry Accounting",
    btn: isAr ? "طباعة المستند / حفظ PDF" : "PRINT / SAVE AS PDF",
    dir: isAr ? "rtl" : "ltr"
  });
  return \`
  const PL = \${L};
  function openOfficialDocument(docData) {
    var w = window.open('', '_blank');
    if (!w) return;
    var compName = (window.__companyName || 'DIVA CORE');
    var compTax = (window.__companyTaxId || '');
    var html = '<!DOCTYPE html><html dir="' + PL.dir + '"><head><meta charset="utf-8">' +
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">' +
      '<title>' + docData.id + '</title>' +
      '<style>@page{size:A4;margin:15mm}*{box-sizing:border-box}body{font-family:system-ui,-apple-system,sans-serif;margin:0;padding:16px;color:#0F172A;background:#F1F5F9;line-height:1.6}' +
      '.sheet{width:100%;max-width:780px;margin:0 auto;background:#FFFFFF;border:2px solid #0F172A;padding:24px;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.08)}' +
      '.top{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;border-bottom:2px solid #0F172A;padding-bottom:16px;margin-bottom:20px}' +
      'h1{margin:0;font-size:20px;color:#0F172A}' +
      'table{width:100%;border-collapse:collapse;margin:16px 0}' +
      'th,td{border:1px solid #CBD5E1;padding:10px 12px;text-align:start;font-size:14px}th{background:#F8FAFC;width:42%}' +
      '.seal{font-family:monospace;font-size:11px;background:#F8FAFC;padding:12px;border:1px solid #CBD5E1;margin-top:16px;word-break:break-all}' +
      '.no-print{display:block;width:100%;margin-top:20px;padding:14px;background:#2563EB;color:#FFFFFF;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer}' +
      '@media print{body{background:#FFFFFF;padding:0}.sheet{border:none;box-shadow:none;max-width:100%;padding:0}.no-print{display:none !important;visibility:hidden !important}}</style></head><body><div class="sheet">' +
      '<div class="top"><div><h1>' + compName + '</h1>' + (compTax ? '<div style="font-size:12px;color:#475569;font-family:monospace;">TAX ID: ' + compTax + '</div>' : '') + '<div style="font-size:14px;font-weight:700;color:#1E40AF;margin-top:4px;">' + PL.title + '</div></div><div dir="ltr" style="font-family:monospace;font-weight:800;font-size:14px;background:#F1F5F9;padding:6px 10px;border-radius:4px;">' + docData.id + '</div></div>' +
      '<table><tr><th>' + PL.cp + '</th><td><b>' + docData.cp + '</b></td></tr>' +
      '<tr><th>' + PL.dt + '</th><td dir="ltr">' + new Date().toISOString().slice(0, 10) + '</td></tr>' +
      '<tr><th>' + PL.net + '</th><td dir="ltr">$' + Number(docData.net).toLocaleString() + '</td></tr>' +
      '<tr><th>' + PL.tax + '</th><td dir="ltr">$' + Number(docData.tax).toLocaleString() + '</td></tr>' +
      '<tr><th>' + PL.tot + '</th><td dir="ltr"><b style="font-size:16px;">$' + Number(docData.tot).toLocaleString() + '</b></td></tr>' +
      '<tr><th>' + PL.acc + '</th><td>' + docData.accHtml + '</td></tr></table>' +
      '<div class="seal">CRYPTOGRAPHIC AUDIT SEAL (SHA-256): ' + docData.seal + '</div>' +
      '<button type="button" class="no-print" onclick="window.print()">' + PL.btn + '</button>' +
      '</div></body></html>';
    w.document.open();
    w.document.write(html);
    w.document.close();
  }
  \`;
}
`;
fs.writeFileSync('features/workspaces/invoicePrintEngine.ts', printEngineCode);

// 2. تحديث كود العميل لإظهار القيد المحاسبي (مدين / دائن بالأرقام) + التعبئة التلقائية للـ IBAN
let clientJs = fs.readFileSync('features/workspaces/treasuryClient.ts', 'utf8');

const oldAccBlock = `acc: (extra.entryType === 'YIELD_SWEEP' ? '1010-OPERATING_CASH (دائن) -> 1050-TREASURY_YIELD_RESERVE (مدين)' : (de.debitAccount + ' -> ' + de.creditAccount)),`;
const newAccBlock = `accHtml: (extra.entryType === 'VENDOR_PAY'
          ? '<div style="line-height:1.8;"><div><span style="color:#1D4ED8;font-weight:700;">مدين (Debit):</span> $' + Number(tx.netUsd).toLocaleString() + ' — 5100-OPERATING_EXPENDITURE</div>' +
            (Number(tx.vatUsd) > 0 ? '<div><span style="color:#1D4ED8;font-weight:700;">مدين (Debit):</span> $' + Number(tx.vatUsd).toLocaleString() + ' — 1400-VAT_INPUT</div>' : '') +
            '<div><span style="color:#047857;font-weight:700;">دائن (Credit):</span> $' + Number(tx.totalGrossUsd).toLocaleString() + ' — 2100-ACCOUNTS_PAYABLE</div></div>'
          : '<div><b>مدين:</b> ' + de.debitAccount + ' ($' + Number(tx.totalGrossUsd).toLocaleString() + ') | <b>دائن:</b> ' + de.creditAccount + ' ($' + Number(tx.totalGrossUsd).toLocaleString() + ')</div>'),`;

clientJs = clientJs.replace(oldAccBlock, newAccBlock);

const oldPostingDiv = `'<div style="margin-top:6px;font-size:13px;color:#94A3B8;">' + L.acc + ' <span dir="ltr">' + de.debitAccount + ' -> ' + de.creditAccount + '</span></div>' +`;
const newPostingDiv = `'<div style="margin-top:8px;padding:8px;background:#0F172A;border-radius:6px;font-size:12.5px;border:1px solid #1E293B;">' + window.__lastDoc.accHtml + '</div>' +`;

clientJs = clientJs.replace(oldPostingDiv, newPostingDiv);

// إضافة دالة اختيار المورد وتعبئة الـ IBAN والتحقق الحقيقي من التطابق
const vendorHelperJs = `
function onVendorSelect(sel) {
  var opt = sel.options[sel.selectedIndex];
  var regIban = opt ? (opt.getAttribute('data-iban') || '') : '';
  var ibanInput = document.getElementById('aml_iban_txt');
  var regInput = document.getElementById('aml_reg_iban');
  if (ibanInput) ibanInput.value = regIban;
  if (regInput) regInput.value = regIban;
}
function checkIbanMismatch() {
  var currentIban = (document.getElementById('aml_iban_txt')?.value || '').trim().toUpperCase();
  var regIban = (document.getElementById('aml_reg_iban')?.value || '').trim().toUpperCase();
  return regIban !== '' && currentIban !== regIban;
}
`;
if (!clientJs.includes('onVendorSelect')) {
  clientJs = clientJs.replace('function pickRole(r){', vendorHelperJs + '\nfunction pickRole(r){');
}
fs.writeFileSync('features/workspaces/treasuryClient.ts', clientJs);

// 3. تنظيف التكرار في treasurySuiteUI.ts وربط قائمة الموردين واسم الشركة
let ui = fs.readFileSync('features/workspaces/treasurySuiteUI.ts', 'utf8');

// إزالة التكرارات المتكررة لـ reconTableRows و invoicesTrackHtml و treasuryMovesHtml
ui = ui.replace(/(<div class="card"><h4>\$\{isAr \? "تقرير المصالحة التفصيلي وجدول القيود \(مدين \/ دائن\)" : "RECONCILIATION & DEBIT\/CREDIT LEDGER"\}<\/h4>[\s\S]*?<\/tbody><\/table><\/div><\/div>)\1+/g, '$1');
ui = ui.replace(/(<div class="card"><h4>\$\{isAr \? "متابعة تحصيل الفواتير الصادرة والمدفوعات" : "INVOICES & COLLECTIONS TRACKER"\}<\/h4>[\s\S]*?<\/div>)\1+/g, '$1');
ui = ui.replace(/(<div class="card"><h4>\$\{isAr \? "سجل حركات الخزينة والإهلاك \(Cash Sweep\)" : "TREASURY & RESERVE LOG"\}<\/h4>[\s\S]*?<\/div>)\1+/g, '$1');

// بناء خيارات الموردين من قاعدة البيانات
const vendorOptionsInject = `
  const vendorOptionsHtml = (pRes.results || []).filter((p: any) => p.p_type === 'VENDOR').map((v: any) => \`<option value="\${v.name}" data-iban="\${v.iban || ''}">\${v.name} (\${v.tax_id || 'No Tax ID'})</option>\`).join('');
  const firstVendorIban = ((pRes.results || []).find((p: any) => p.p_type === 'VENDOR')?.iban) || 'EG380019000500000000263180002';
`;

if (!ui.includes('vendorOptionsHtml')) {
  ui = ui.replace('const iRes: any =', vendorOptionsInject + '\n  const iRes: any =');
}

// استبدال حقل المورد الثابت بقائمة منسدلة ديناميكية + فحص حقيقي للـ IBAN
const oldVendorForm = `<label class="lbl">\${isAr ? "المورد المسجل" : "Registered Vendor"}</label><input id="aml_cp" value="Global Infrastructure Ltd"></div><div><label class="lbl">\${isAr ? "قيمة الفاتورة ($)" : "Amount ($)"}</label><input id="aml_amt" type="number" value="68000"></div><div><label class="lbl">\${isAr ? "رقم الـ IBAN البنكي في الفاتورة" : "Invoice IBAN"}</label><input dir="ltr" id="aml_iban_txt" value="EG380019000500000000263180002"></div></div><div style="display:flex;flex-wrap:wrap;gap:20px;margin-bottom:16px;"><label style="display:flex;align-items:center;gap:8px;"><input id="aml_po" type="checkbox" checked style="width:auto;height:auto;margin:0;"> \${isAr ? "مطابقة أمر شراء معتمد (PO)" : "Verified PO"}</label><label style="display:flex;align-items:center;gap:8px;"><input id="aml_iban" type="checkbox" style="width:auto;height:auto;margin:0;"> \${isAr ? "محاكاة تغيير مشبوه في الـ IBAN" : "Simulate IBAN Fraud"}</label></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{counterparty:val('aml_cp'),amountUsd:num('aml_amt'),iban:val('aml_iban_txt'),entryType:'VENDOR_PAY',hasPurchaseOrder:chk('aml_po'),ibanChanged:chk('aml_iban')},'out_3')">`;

mkdir -p .backup_ui && cp features/workspaces/invoicePrintEngine.ts features/workspaces/treasuryClient.ts features/workspaces/treasurySuiteUI.ts .backup_ui/ && cat << 'EOF' >> fix_all_clean.cjs
"`;

const newVendorForm = `<label class="lbl">\${isAr ? "اختيار المورد المعتمد" : "Select Registered Vendor"}</label><select id="aml_cp" onchange="onVendorSelect(this)">\${vendorOptionsHtml || '<option value="Global Infrastructure Ltd" data-iban="EG380019000500000000263180002">Global Infrastructure Ltd</option>'}</select><input type="hidden" id="aml_reg_iban" value="\${firstVendorIban}"></div><div><label class="lbl">\${isAr ? "قيمة الفاتورة ($)" : "Amount ($)"}</label><input id="aml_amt" type="number" value="68000"></div><div><label class="lbl">\${isAr ? "رقم الـ IBAN البنكي في الفاتورة (تلقائي من السجل)" : "Invoice IBAN (Auto-filled)"}</label><input dir="ltr" id="aml_iban_txt" value="\${firstVendorIban}"></div></div><div style="display:flex;flex-wrap:wrap;gap:20px;margin-bottom:16px;"><label style="display:flex;align-items:center;gap:8px;"><input id="aml_po" type="checkbox" checked style="width:auto;height:auto;margin:0;"> \${isAr ? "مطابقة أمر شراء معتمد (PO)" : "Verified PO"}</label><span style="font-size:12px;color:#94A3B8;display:flex;align-items:center;">\${isAr ? "🛡️ يتم فحص تطابق الـ IBAN مع سجل المورد تلقائياً" : "🛡️ IBAN verified automatically against vendor registry"}</span></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{counterparty:val('aml_cp'),amountUsd:num('aml_amt'),iban:val('aml_iban_txt'),entryType:'VENDOR_PAY',hasPurchaseOrder:chk('aml_po'),ibanChanged:checkIbanMismatch()},'out_3')">`;

ui = ui.replace(oldVendorForm, newVendorForm);
ui = ui.replace('<script>${clientJs}</script>', '<script>window.__companyName = ${JSON.stringify(companyCfg.companyName)}; window.__companyTaxId = ${JSON.stringify(companyCfg.companyTaxId)};\n${clientJs}</script>');

fs.writeFileSync('features/workspaces/treasurySuiteUI.ts', ui);
console.log("ALL_4_UPDATES_APPLIED_SAFELY");
