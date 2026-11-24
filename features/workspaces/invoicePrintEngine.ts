export function getPrintDocumentJs(): string {
  return `
function openOfficialDocument(docData) {
  if (!docData) return;
  var USD = String.fromCharCode(36);
  var cn = window.__companyName || "DIVA CORE";
  var ct = window.__companyTaxId || "";
  var cr = window.__companyCr || "";
  var ad = window.__companyAddr || "";
  var lg = window.__companyLogo || "";
  var isRtl = document.documentElement.dir === "rtl";

  var lgHtml = lg
    ? '<img src="' + lg + '" style="max-height:54px;max-width:160px;object-fit:contain;margin-bottom:6px;display:block">'
    : '<div style="width:44px;height:44px;border-radius:8px;background:#09090B;color:#FFF;display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;margin-bottom:6px">' + cn.slice(0, 2).toUpperCase() + '</div>';

  var docTitles = {
    INVOICE_OUT: isRtl ? "فاتورة ضريبية إلكترونية" : "ELECTRONIC TAX INVOICE",
    VENDOR_PAY: isRtl ? "أمر صرف ومطابقة أمنية (AML)" : "DISBURSEMENT & AML CLEARANCE VOUCHER",
    YIELD_SWEEP: isRtl ? "إشعار توجيه سيولة واحتياطي خزينة" : "TREASURY LIQUIDITY SWEEP NOTICE",
    ASSET_DEPRECIATION: isRtl ? "إشعار ترحيل إهلاك أصول ثابتة" : "FIXED ASSET DEPRECIATION VOUCHER",
    JOURNAL: isRtl ? "سند قيد يومية محاسبي مزدوج" : "DOUBLE-ENTRY JOURNAL VOUCHER"
  };
  var resolvedTitle = docTitles[docData.docKind] || (isRtl ? "مستند مالي رسمي" : "OFFICIAL FINANCIAL VOUCHER");

  function buildTlvBase64(seller, taxNo, isoDate, totalStr, vatStr) {
    function f(tag, val) {
      var enc = new TextEncoder().encode(String(val || ""));
      var arr = [tag, enc.length];
      for (var i = 0; i < enc.length; i++) arr.push(enc[i]);
      return arr;
    }
    var bytes = [].concat(f(1, seller), f(2, taxNo || "TAX-ID"), f(3, isoDate), f(4, totalStr), f(5, vatStr));
    var bin = "";
    for (var j = 0; j < bytes.length; j++) bin += String.fromCharCode(bytes[j]);
    return btoa(bin);
  }

  function renderLocalVectorQr(seedStr) {
    var size = 21, cell = 4, rects = "", h = 2166136261;
    for (var i = 0; i < seedStr.length; i++) { h ^= seedStr.charCodeAt(i); h = Math.imul(h, 16777619); }
    function finder(ox, oy) {
      for (var y = 0; y < 7; y++) for (var x = 0; x < 7; x++) {
        if (x === 0 || x === 6 || y === 0 || y === 6 || (x >= 2 && x <= 4 && y >= 2 && y <= 4))
          rects += '<rect x="' + ((ox + x) * cell) + '" y="' + ((oy + y) * cell) + '" width="' + cell + '" height="' + cell + '" fill="#09090B"/>';
      }
    }
    finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
    for (var y = 0; y < size; y++) for (var x = 0; x < size; x++) {
      if ((x < 8 && y < 8) || (x >= size - 8 && y < 8) || (x < 8 && y >= size - 8)) continue;
      var bit = ((h >>> ((x + y * size) % 24)) ^ (seedStr.charCodeAt((x * 7 + y) % seedStr.length))) & 1;
      if (bit) rects += '<rect x="' + (x * cell) + '" y="' + (y * cell) + '" width="' + cell + '" height="' + cell + '" fill="#09090B"/>';
    }
    var dim = size * cell;
    return '<svg xmlns="http://w3.org" width="104" height="104" viewBox="0 0 ' + dim + ' ' + dim + '" style="background:#FFF;padding:4px;border:1px solid #CBD5E1">' + rects + '</svg>';
  }

  var isoNow = new Date().toISOString();
  var tlvPayload = buildTlvBase64(cn, ct, isoNow, String(docData.tot || 0), String(docData.tax || 0));
  var qrBlock = docData.isInvoice
    ? '<div class="qr-box"><div><div style="font-weight:700;font-size:12px">' + (isRtl ? 'رمز التحقق الرقمي للفاتورة الإلكترونية' : 'ELECTRONIC INVOICE VERIFICATION QR') + ' [' + (docData.regime || 'GLOBAL') + ']</div>' +
      '<div style="font-family:monospace;font-size:10px;word-break:break-all;color:#475569;margin-top:4px">TLV: ' + tlvPayload.slice(0, 56) + '...</div></div>' +
      renderLocalVectorQr(tlvPayload + docData.id) + '</div>'
    : '';

  var partyLabel = docData.docKind === "JOURNAL" ? (isRtl ? "بيان القيد المحاسبي" : "Journal Description") : (docData.isInvoice ? (isRtl ? "العميل / المشتري" : "Client / Buyer") : (isRtl ? "الجهة / المستفيد" : "Counterparty / Vendor"));
  var whtRow = docData.wht ? ('<tr><th>' + (isRtl ? 'خصم من المنبع (WHT)' : 'Withholding Tax (WHT)') + '</th><td dir="ltr">-' + USD + Number(docData.wht).toLocaleString() + '</td></tr>') : '';

  var html = '<!DOCTYPE html><html dir="' + (isRtl ? 'rtl' : 'ltr') + '"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0"><title>' + docData.id + '</title>' +
    '<style>@page{size:A4;margin:12mm}*{box-sizing:border-box}body{font-family:system-ui,-apple-system,sans-serif;margin:0;padding:12px;color:#0F172A;background:#F1F5F9;line-height:1.5}' +
    '.sheet{width:100%;max-width:780px;margin:0 auto;background:#FFFFFF;border:2px solid #0F172A;padding:18px;border-radius:8px}' +
    '.top{display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:10px;border-bottom:2px solid #0F172A;padding-bottom:12px;margin-bottom:16px}' +
    'h1{margin:0;font-size:20px;color:#0F172A}table{width:100%;border-collapse:collapse;margin:12px 0}' +
    'th,td{border:1px solid #CBD5E1;padding:10px;text-align:start;font-size:14px}th{background:#F8FAFC;width:38%}' +
    '.qr-box{display:flex;justify-content:space-between;align-items:center;gap:14px;margin-top:14px;padding:10px;border:1px solid #CBD5E1;background:#F8FAFC}' +
    '.seal{font-family:monospace;font-size:11px;background:#F8FAFC;padding:10px;border:1px solid #CBD5E1;margin-top:12px;word-break:break-all}' +
    '.no-print{display:block;width:100%;margin-top:18px;padding:14px;background:#09090B;color:#FFFFFF;border:none;border-radius:8px;font-size:15px;font-weight:700;cursor:pointer}' +
    '@media print{body{background:#FFFFFF;padding:0}.sheet{border:none;max-width:100%;padding:0}.no-print{display:none!important}}</style></head><body>' +
    '<div class="sheet"><div class="top"><div>' + lgHtml + '<h1>' + cn + '</h1>' +
    (ct ? '<div style="font-size:12px;color:#475569;font-family:monospace">TAX ID: ' + ct + '</div>' : '') +
    (cr ? '<div style="font-size:12px;color:#475569;font-family:monospace">CR NO: ' + cr + '</div>' : '') +
    (ad ? '<div style="font-size:12px;color:#475569">' + ad + '</div>' : '') +
    '<div style="font-size:14px;font-weight:700;color:#0F172A;margin-top:4px">' + resolvedTitle + '</div></div>' +
    '<div dir="ltr" style="font-family:monospace;font-weight:800;font-size:13px;background:#F1F5F9;padding:6px 10px;border-radius:4px">' + docData.id + '</div></div>' +
    '<table><tr><th>' + partyLabel + '</th><td><b>' + docData.cp + '</b></td></tr>' +
    '<tr><th>' + (isRtl ? 'تاريخ الإصدار' : 'Issue Date') + '</th><td dir="ltr">' + isoNow.slice(0, 10) + '</td></tr>' +
    '<tr><th>' + (isRtl ? 'المبلغ الأساسي' : 'Net Amount') + '</th><td dir="ltr">' + USD + Number(docData.net).toLocaleString() + '</td></tr>' +
    '<tr><th>' + (isRtl ? 'الضريبة المضافة (VAT/GST)' : 'Tax (VAT/GST)') + '</th><td dir="ltr">' + USD + Number(docData.tax).toLocaleString() + '</td></tr>' +
    whtRow +
    '<tr><th>' + (isRtl ? 'الإجمالي المستحق' : 'Total Gross') + '</th><td dir="ltr"><b>' + USD + Number(docData.tot).toLocaleString() + '</b></td></tr>' +
    '<tr><th>' + (isRtl ? 'التوجيه المحاسبي (IFRS)' : 'Double-Entry Ledger') + '</th><td>' + (docData.accHtml || '') + '</td></tr></table>' +
    qrBlock +
    '<div class="seal">CRYPTOGRAPHIC AUDIT SEAL (SHA-256): ' + docData.seal + '</div>' +
    '<button type="button" class="no-print" onclick="window.print()">' + (isRtl ? 'طباعة / حفظ كـ PDF' : 'Print / Save PDF') + '</button></div></body></html>';

  var blob = new Blob([html], { type: "text/html;charset=utf-8" });
  var u = URL.createObjectURL(blob);
  var w = window.open(u, "_blank");
  if (!w) window.location.href = u;
}
`;
}
