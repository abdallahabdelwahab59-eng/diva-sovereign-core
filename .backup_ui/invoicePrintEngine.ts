export function getPrintDocumentJs(isAr: boolean): string {
  const L = JSON.stringify({
    title: isAr ? "مستند ضريبي ومحاسبي رسمي معتمد" : "OFFICIAL CERTIFIED TAX DOCUMENT",
    id: isAr ? "رقم المستند المرجعي" : "Document Reference ID",
    cp: isAr ? "الطرف المقابل / العميل" : "Counterparty / Client",
    dt: isAr ? "تاريخ الإصدار" : "Issue Date",
    net: isAr ? "المبلغ الأساسي الصافي" : "Net Base Amount",
    tax: isAr ? "ضريبة القيمة المضافة" : "Value Added Tax (VAT)",
    tot: isAr ? "الإجمالي النهائي المعتمد" : "Certified Total Gross",
    acc: isAr ? "التوجيه المحاسبي المزدوج" : "Double-Entry Posting",
    btn: isAr ? "طباعة المستند / حفظ PDF" : "PRINT / SAVE AS PDF",
    dir: isAr ? "rtl" : "ltr"
  });
  return `
const PL = ${L};
function openOfficialDocument(docData) {
  var w = window.open('', '_blank');
  if (!w) return;
  var html = '<!DOCTYPE html><html dir="' + PL.dir + '"><head><meta charset="utf-8"><title>' + docData.id + '</title>' +
    '<style>@page{size:A4;margin:18mm}*{box-sizing:border-box}body{font-family:system-ui,-apple-system,sans-serif;margin:0;padding:24px;color:#0F172A;background:#FFFFFF;line-height:1.7}' +
    '.sheet{max-width:760px;margin:0 auto;border:2px solid #0F172A;padding:32px;border-radius:6px}' +
    '.top{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #0F172A;padding-bottom:16px;margin-bottom:20px}' +
    'h1{margin:0;font-size:20px}table{width:100%;border-collapse:collapse;margin:20px 0}' +
    'th,td{border:1px solid #CBD5E1;padding:12px 14px;text-align:start;font-size:14px}th{background:#F1F5F9;width:45%}' +
    '.seal{font-family:monospace;font-size:12px;background:#F8FAFC;padding:12px;border:1px solid #CBD5E1;margin-top:18px;word-break:break-all}' +
    '@media print{body{padding:0}.sheet{border:none;max-width:100%}.no-print{display:none}}</style></head><body><div class="sheet">' +
    '<div class="top"><div><h1>DIVA CORE</h1><div style="font-size:14px;font-weight:700;color:#334155;">' + PL.title + '</div></div><div dir="ltr" style="font-family:monospace;font-weight:800;">' + docData.id + '</div></div>' +
    '<table><tr><th>' + PL.cp + '</th><td>' + docData.cp + '</td></tr>' +
    '<tr><th>' + PL.dt + '</th><td dir="ltr">' + new Date().toISOString().slice(0, 10) + '</td></tr>' +
    '<tr><th>' + PL.net + '</th><td dir="ltr">$' + Number(docData.net).toLocaleString() + '</td></tr>' +
    '<tr><th>' + PL.tax + '</th><td dir="ltr">$' + Number(docData.tax).toLocaleString() + '</td></tr>' +
    '<tr><th>' + PL.tot + '</th><td dir="ltr"><b>$' + Number(docData.tot).toLocaleString() + '</b></td></tr>' +
    '<tr><th>' + PL.acc + '</th><td dir="ltr">' + docData.acc + '</td></tr></table>' +
    '<div class="seal">CRYPTOGRAPHIC AUDIT SEAL (SHA-256): ' + docData.seal + '</div>' +
    '<button class="no-print" onclick="window.print()" style="margin-top:22px;padding:12px 24px;background:#2563EB;color:#FFFFFF;border:none;border-radius:8px;font-weight:700;cursor:pointer;">' + PL.btn + '</button>' +
    '</div></body></html>';
  w.document.open();
  w.document.write(html);
  w.document.close();
}
`;
}
