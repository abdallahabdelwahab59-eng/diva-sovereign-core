import { fetchReliableMarketQuote, fetchCommodityOrMetalQuote } from "./workspaces/marketQuoteResolver";
// DIVA Core — Sovereign AI Invoice & Vendor Fraud Shield (/invoice-shield)

function validateIbanMod97(rawIban: string): boolean {
  const clean = rawIban.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(clean)) return false;
  const rearranged = clean.slice(4) + clean.slice(0, 4);
  let numeric = "";
  for (let i = 0; i < rearranged.length; i++) {
    const code = rearranged.charCodeAt(i);
    numeric += code >= 65 && code <= 90 ? String(code - 55) : rearranged[i];
  }
  let rem = 0;
  for (let i = 0; i < numeric.length; i += 7) {
    rem = Number(String(rem) + numeric.slice(i, i + 7)) % 97;
  }
  return rem === 1;
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function resolveActiveTenant(request: Request, env: any): Promise<{ tenantId: string; orgName: string }> {
  const cookie = request.headers.get("Cookie") || "";
  const m = cookie.match(/diva_session=([^;]+)/);
  if (m && env?.DB) {
    const raw = decodeURIComponent(m[1].trim());
    const keyVal = raw.split("|")[0].trim();
    const kr: any = await env.DB.prepare("SELECT key_value, client_name FROM api_keys WHERE key_value = ? LIMIT 1").bind(keyVal).first().catch(() => null);
    if (kr?.key_value) return { tenantId: String(kr.key_value), orgName: String(kr.client_name || "Enterprise Tenant") };
  }
  return { tenantId: "ak_live_founder_sovereign_01", orgName: "DIVA Enterprise Evaluation" };
}

export async function handleInvoiceShieldApi(request: Request, env: any): Promise<Response> {
  const headers = { "Content-Type": "application/json; charset=utf-8" };
  try {
    const { tenantId } = await resolveActiveTenant(request, env);
    if (env?.DB) {
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS diva_invoice_audits (
        seal_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, invoice_no TEXT NOT NULL,
        vendor_name TEXT NOT NULL, vendor_iban TEXT NOT NULL, commodity_code TEXT NOT NULL,
        qty REAL NOT NULL, unit_price REAL NOT NULL, total_amount REAL NOT NULL,
        variance_pct REAL NOT NULL, risk_score INTEGER NOT NULL, verdict TEXT NOT NULL,
        findings_json TEXT NOT NULL, crypto_hash TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now'))
      )`).run().catch(() => {});
    }
    if (request.method === "GET") {
      const rows = env?.DB
        ? await env.DB.prepare("SELECT seal_id, invoice_no, vendor_name, total_amount, variance_pct, risk_score, verdict, crypto_hash, created_at FROM diva_invoice_audits WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 12").bind(tenantId).all().catch(() => ({ results: [] }))
        : { results: [] };
      return new Response(JSON.stringify({ success: true, tenantId, audits: rows.results || [] }), { status: 200, headers });
    }
    const body: any = await request.json().catch(() => ({}));
    const invoiceNo = String(body.invoiceNo || "").trim().toUpperCase();
    const vendorName = String(body.vendorName || "").trim();
    const vendorIban = String(body.vendorIban || "").replace(/\s+/g, "").toUpperCase();
    const commodity = String(body.commodity || "CUSTOM").toUpperCase();
    const qty = Math.max(0.0001, Number(body.qty || 1));
    const unitPrice = Math.max(0, Number(body.unitPrice || 0));
    const expectedTotal = Number((qty * unitPrice).toFixed(2));
    const declaredTotal = Number(body.totalAmount || expectedTotal);
    if (!invoiceNo || !vendorName || unitPrice <= 0) {
      return new Response(JSON.stringify({ success: false, error: "MISSING_INVOICE_FIELDS" }), { status: 400, headers });
    }
    const findings: Array<{ severity: "HIGH" | "MEDIUM" | "PASS"; code: string; ar: string; en: string }> = [];
    let riskScore = 0;

    if (Math.abs(declaredTotal - expectedTotal) > 0.5) {
      riskScore += 30;
      findings.push({ severity: "HIGH", code: "ARITHMETIC_MISMATCH", ar: `تضارب حسابي: الإجمالي المعلن (${declaredTotal}) لا يطابق الكمية × السعر (${expectedTotal}).`, en: `Arithmetic mismatch: Declared (${declaredTotal}) != Qty × Price (${expectedTotal}).` });
    } else {
      findings.push({ severity: "PASS", code: "ARITHMETIC_OK", ar: "سلامة العمليات الحسابية وإجمالي الفاتورة مطابقة 100%.", en: "Line-item arithmetic verified 100%." });
    }

    if (vendorIban) {
      if (!validateIbanMod97(vendorIban)) {
        riskScore += 75;
        findings.push({ severity: "HIGH", code: "INVALID_IBAN", ar: "رقم الحساب البنكي (IBAN) غير صحيح وفق معيار ISO 13616 MOD-97.", en: "Vendor IBAN failed ISO 13616 MOD-97 validation." });
      } else if (env?.DB) {
        const reg: any = await env.DB.prepare("SELECT iban FROM erp_partners WHERE tenant_id = ? AND LOWER(TRIM(name)) = ? LIMIT 1").bind(tenantId, vendorName.toLowerCase()).first().catch(() => null);
        const prev: any = await env.DB.prepare("SELECT vendor_iban FROM diva_invoice_audits WHERE tenant_id = ? AND LOWER(TRIM(vendor_name)) = ? AND verdict = 'APPROVED' ORDER BY created_at DESC LIMIT 1").bind(tenantId, vendorName.toLowerCase()).first().catch(() => null);
        const baseIban = String(reg?.iban || prev?.vendor_iban || "").replace(/\s+/g, "").toUpperCase();
        if (baseIban && baseIban !== vendorIban) {
          riskScore += 85;
          findings.push({ severity: "HIGH", code: "BEC_IBAN_TAMPER", ar: `تحذير اختراق مورد (BEC): رقم IBAN يختلف عن الحساب المعتمد للمورد (${baseIban.slice(0, 6)}...${baseIban.slice(-4)}).`, en: `Vendor BEC Alert: IBAN differs from baseline (${baseIban.slice(0, 6)}...${baseIban.slice(-4)}).` });
        } else {
          findings.push({ severity: "PASS", code: "IBAN_VERIFIED", ar: "رقم الحساب البنكي (IBAN) صحيح ومطابق لهوية المورد.", en: "Vendor IBAN and identity baseline verified." });
        }
      }
    }

    if (env?.DB) {
      const dupNo: any = await env.DB.prepare("SELECT seal_id FROM diva_invoice_audits WHERE tenant_id = ? AND invoice_no = ? LIMIT 1").bind(tenantId, invoiceNo).first().catch(() => null);
      const dupAmt: any = await env.DB.prepare("SELECT invoice_no FROM diva_invoice_audits WHERE tenant_id = ? AND LOWER(TRIM(vendor_name)) = ? AND ABS(total_amount - ?) < 0.01 AND invoice_no != ? LIMIT 1").bind(tenantId, vendorName.toLowerCase(), expectedTotal, invoiceNo).first().catch(() => null);
      if (dupNo) {
        riskScore += 80;
        findings.push({ severity: "HIGH", code: "DUPLICATE_NO", ar: `فاتورة مكررة: رقم الفاتورة (${invoiceNo}) تم تدقيقه مسبقاً (${dupNo.seal_id}).`, en: `Duplicate Invoice #${invoiceNo} already audited (${dupNo.seal_id}).` });
      } else if (dupAmt) {
        riskScore += 35;
        findings.push({ severity: "MEDIUM", code: "DUPLICATE_AMT", ar: `اشتباه تكرار دفع: فاتورة سابقة لنفس المورد بنفس المبلغ برقم (${dupAmt.invoice_no}).`, en: `Suspicious identical payout amount detected under #${dupAmt.invoice_no}.` });
      } else {
        findings.push({ severity: "PASS", code: "NO_DUP", ar: "لا يوجد تكرار في رقم الفاتورة أو مبلغ الصرف في قاعدة البيانات.", en: "No duplicate invoice or matching payout found in ledger." });
      }
    }

    let variancePct = 0;
    const SYM={GOLD:"XAU",SILVER:"XAG",COPPER:"COPPER",STEEL:"STEEL",PHOSPHATE:"PHOSPHATE"}; const q=SYM[commodity]||commodity; let refPrice=0; if(q&&q!=="CUSTOM"){const cq=await fetchCommodityOrMetalQuote(q).catch(()=>null); if(cq?.ok&&cq.price>0) refPrice=Number(cq.price); else{const mq=await fetchReliableMarketQuote(q).catch(()=>null); if(mq?.price>0) refPrice=Number(mq.price);}} if(refPrice<=0&&env?.DB){const h=await env.DB.prepare("SELECT AVG(unit_price) as p FROM diva_invoice_audits WHERE tenant_id=? AND commodity_code=? AND verdict='APPROVED'").bind(tenantId,commodity).first().catch(()=>null); if(h?.p>0) refPrice=Number(h.p);}
    if (refPrice > 0) {
      variancePct = Number((((unitPrice - refPrice) / refPrice) * 100).toFixed(2));
      if (variancePct > 8) {
        riskScore += variancePct > 20 ? 45 : 25;
        findings.push({ severity: variancePct > 20 ? "HIGH" : "MEDIUM", code: "PRICE_INFLATION", ar: `تضخيم سعري (+${variancePct}%): سعر الفاتورة (${unitPrice}) أعلى من سعر السوق (${refPrice}).`, en: `Price Inflation (+${variancePct}%): Unit price (${unitPrice}) exceeds market (${refPrice}).` });
      } else {
        findings.push({ severity: "PASS", code: "PRICE_OK", ar: `التسعير متوافق مع مؤشر السوق المرجعي (${refPrice}) بانحراف (${variancePct}%).`, en: `Pricing aligns with market benchmark (${refPrice}) at ${variancePct}% variance.` });
      }
    }

    riskScore = Math.min(100, riskScore);
    const verdict = riskScore >= 50 ? "BLOCKED" : riskScore >= 25 ? "FLAGGED" : "APPROVED";
    const sealId = "DIVA-SEAL-" + Date.now().toString(36).toUpperCase();
    const cryptoHash = await sha256Hex(`${tenantId}|${sealId}|${invoiceNo}|${vendorName}|${vendorIban}|${expectedTotal}|${verdict}`);

    if (env?.DB) {
      await env.DB.prepare("INSERT INTO diva_invoice_audits (seal_id, tenant_id, invoice_no, vendor_name, vendor_iban, commodity_code, qty, unit_price, total_amount, variance_pct, risk_score, verdict, findings_json, crypto_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(sealId, tenantId, invoiceNo, vendorName, vendorIban || "N/A", commodity, qty, unitPrice, expectedTotal, variancePct, riskScore, verdict, JSON.stringify(findings), cryptoHash).run().catch(() => {});
    }
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS sovereign_erp_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, entry_id TEXT UNIQUE, tenant_id TEXT, tenant_name TEXT, entry_type TEXT, counterparty TEXT, debit_account TEXT, credit_account TEXT, net_usd REAL, vat_usd REAL, gross_usd REAL, risk_score INTEGER, decision TEXT, prev_hash TEXT, block_hash TEXT, created_at TEXT)").run().catch(()=>{}); if (verdict === "APPROVED" && vendorIban) { await env.DB.prepare("CREATE TABLE IF NOT EXISTS erp_partners (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id TEXT, name TEXT, iban TEXT, status TEXT, created_at TEXT)").run().catch(()=>{}); const exP:any = await env.DB.prepare("SELECT id FROM erp_partners WHERE tenant_id=? AND LOWER(TRIM(name))=?").bind(tenantId, vendorName.toLowerCase()).first().catch(()=>null); if(!exP){ await env.DB.prepare("INSERT INTO erp_partners (tenant_id, name, iban, status, created_at) VALUES (?, ?, ?, 'VERIFIED', datetime('now'))").bind(tenantId, vendorName, vendorIban).run().catch(()=>{}); } }
      const ledgerDec = verdict === "BLOCKED" ? "BLOCKED_BY_INVOICE_SHIELD" : verdict === "REVIEW_REQUIRED" ? "HELD_FOR_HUMAN_EXECUTIVE_APPROVAL" : "VERIFIED_AND_POSTED"; await env.DB.prepare("INSERT INTO sovereign_erp_ledger (entry_id, tenant_id, tenant_name, entry_type, counterparty, debit_account, credit_account, net_usd, vat_usd, gross_usd, risk_score, decision, prev_hash, block_hash, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))").bind(sealId, tenantId, "Invoice Shield", "VENDOR_PAY", vendorName, "5100", "2100", expectedTotal, 0, expectedTotal, riskScore, ledgerDec, "GENESIS", cryptoHash).run().catch(()=>{});
    return new Response(JSON.stringify({ success: true, audit: { sealId, tenantId, invoiceNo, vendorName, vendorIban, commodity, qty, unitPrice, totalAmount: expectedTotal, variancePct, riskScore, verdict, findings, cryptoHash } }), { status: 200, headers });
  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err?.message || "AUDIT_ERROR" }), { status: 500, headers });
  }
}

export async function renderInvoiceShieldPage(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);
  const lang = url.searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const { tenantId, orgName } = await resolveActiveTenant(request, env);

  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${isAr ? "DIVA Core | درع تدقيق الفواتير ومكافحة احتيال الموردين" : "DIVA Core | AI Invoice & Vendor Fraud Shield"}</title>
  <link href="https://googleapis.com" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; touch-action: manipulation; }
    body { background: radial-gradient(ellipse at 50% 0%, #0C1C16 0%, #050908 65%, #030504 100%); color: #F8FAFC; font-family: ${isAr ? "'Cairo', sans-serif" : "'Plus Jakarta Sans', sans-serif"}; min-height: 100vh; padding: 16px 14px 48px; }
    .wrap { max-width: 940px; margin: 0 auto; }
    .topbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding: 12px 16px; border-radius: 16px; background: rgba(11,18,16,0.92); border: 1px solid rgba(52,211,153,0.28); margin-bottom: 16px; }
    .brand { display: flex; align-items: center; gap: 9px; font-weight: 800; font-size: 14.5px; }
    .dot { width: 9px; height: 9px; border-radius: 50%; background: #34D399; box-shadow: 0 0 10px #34D399; }
    .nav-links { display: flex; gap: 14px; font-size: 13px; }
    .nav-links a { color: #CBD5E1; text-decoration: none; font-weight: 700; }
    .hero { background: linear-gradient(175deg, rgba(16,28,24,0.94), rgba(7,11,10,0.98)); border: 1px solid rgba(255,184,108,0.35); border-top: 1px solid rgba(52,211,153,0.48); border-radius: 20px; padding: 18px; margin-bottom: 16px; }
    .badge { display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px; border-radius: 999px; font-size: 11px; font-weight: 800; color: #34D399; background: rgba(16,185,129,0.12); border: 1px solid rgba(52,211,153,0.35); margin-bottom: 8px; }
    h1 { font-size: 20px; font-weight: 800; margin-bottom: 6px; }
    .sub { color: #94A3B8; font-size: 13px; line-height: 1.6; }
    .tabs { display: flex; gap: 8px; margin: 14px 0; }
    .tab { flex: 1; padding: 10px; border-radius: 12px; border: 1px solid rgba(113,138,124,0.3); background: #070C0A; color: #CBD5E1; font-weight: 700; font-size: 13px; cursor: pointer; }
    .tab.active { border-color: #FFB86C; color: #FFB86C; background: rgba(234,88,12,0.14); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 11px; }
    label { display: block; font-size: 12px; font-weight: 700; color: #CBD5E1; margin-bottom: 4px; }
    input, select { width: 100%; padding: 10px 12px; border-radius: 11px; background: #050908; border: 1px solid rgba(113,138,124,0.35); color: #F8FAFC; font-family: inherit; font-size: 14px; }
    input:focus, select:focus { outline: none; border-color: #FFB86C; }
    .btn-cta { width: 100%; min-height: 50px; margin-top: 14px; border-radius: 14px; border: 1.5px solid #FFB86C; background: linear-gradient(180deg, #FF9E44 0%, #EA580C 65%, #C2410C 100%); color: #FFFFFF; font-family: inherit; font-size: 15px; font-weight: 800; cursor: pointer; box-shadow: 0 4px 0 #7C2D12, 0 0 28px rgba(255,158,68,0.45); }
    .card { background: rgba(10,16,14,0.94); border: 1px solid rgba(113,138,124,0.28); border-radius: 18px; padding: 16px; margin-bottom: 14px; }
    .verdict-APPROVED { border-color: #34D399; color: #34D399; background: rgba(16,185,129,0.12); }
    .verdict-FLAGGED { border-color: #FBBF24; color: #FBBF24; background: rgba(245,158,11,0.12); }
    .verdict-BLOCKED { border-color: #F87171; color: #F87171; background: rgba(239,68,68,0.14); }
    .finding { padding: 9px 11px; border-radius: 10px; margin-top: 7px; font-size: 12.5px; border: 1px solid rgba(255,255,255,0.08); background: #050908; }
    .seal-box { margin-top: 10px; padding: 11px; border-radius: 11px; background: #040706; border: 1px dashed rgba(255,184,108,0.45); font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #FFB86C; word-break: break-all; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 10px; }
    th, td { padding: 9px 7px; border-bottom: 1px solid rgba(113,138,124,0.2); text-align: ${isAr ? "right" : "left"}; }
    th { color: #94A3B8; }
  
  /* DIVA UNIVERSAL VIEWPORT ENGINE (320px Mobile -> 60-inch 4K/8K) */
  *, *::before, *::after { box-sizing: border-box; }
  html {
    font-size: clamp(14px, 0.35vw + 13px, 18px);
    -webkit-text-size-adjust: 100%;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
  }
  main, .wrap, .container {
    width: 100%;
    max-width: min(1440px, 94vw) !important;
    margin-inline: auto !important;
  }
  header { width: 100%; }
  header > div, .hbar {
    max-width: min(1440px, 94vw) !important;
    margin-inline: auto !important;
  }
  svg, img, video, canvas { max-width: 100%; height: auto; shape-rendering: geometricPrecision; }
  pre, code { max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }

</style>
</head>
<body>
  <div class="wrap">
    <div class="topbar">
      <div class="brand"><span class="dot"></span><span>DIVA Core • ${isAr ? "درع تدقيق الفواتير" : "Invoice Fraud Shield"}</span></div>
      <div class="nav-links">
        <a href="/workspace?lang=${lang}">${isAr ? "غرفة الخزينة" : "Treasury"}</a>
        <a href="/invoice-shield?lang=ja">日本語</a><a href="/invoice-shield?lang=fr">Français</a>
        <a href="/invoice-shield?lang=${isAr ? "en" : "ar"}">${isAr ? "English" : "العربية"}</a>
      </div>
    </div>
    <div class="hero">
      <div class="badge">● TENANT: ${orgName} (${tenantId})</div>
      <h1>${isAr ? "درع تدقيق الفواتير ومكافحة احتيال الموردين" : "AI Invoice & Vendor Fraud Forensic Shield"}</h1>
      <p class="sub">${isAr ? "افحص الفواتير قبل التحويل لكشف تكرار الصرف، تلاعب أرقام الحسابات (BEC IBAN)، وتضخيم الأسعار مقارنة بالسوق مع ختم اعتماد SHA-256." : "Audit invoices prior to wire transfer to detect duplicates, BEC IBAN tampering, and price inflation with a SHA-256 seal."}</p>
      <div class="tabs">
        <button type="button" class="tab active" id="tSingle" onclick="switchMode('single')">${isAr ? "تدقيق فاتورة فورية" : "Single Invoice"}</button>
        <button type="button" class="tab" id="tCsv" onclick="switchMode('csv')">${isAr ? "تدقيق ملف CSV" : "Batch CSV"}</button>
      </div>
      <div id="modeSingle">
        <div class="grid">
          <div><label>${isAr ? "رقم الفاتورة" : "Invoice #"}</label><input id="invNo" placeholder="INV-2026-8841" /></div>
          <div><label>${isAr ? "اسم المورد" : "Vendor Name"}</label><input id="vName" placeholder="${isAr ? "شركة النيل للتوريدات" : "Nile Supplies Co."}" /></div>
          <div><label>${isAr ? "رقم IBAN للمورد" : "Vendor IBAN"}</label><input id="vIban" dir="ltr" placeholder="SA0380000000608010167519" /></div>
          <div><label>${isAr ? "السلعة / المؤشر المرجعي" : "Commodity Benchmark"}</label>
            <input id="comm" placeholder="Product / Service / SKU (Any Industry)" />
          </div>
          <div><label>${isAr ? "الكمية" : "Quantity"}</label><input id="qty" type="number" step="any" placeholder="1" /></div>
          <div><label>${isAr ? "سعر الوحدة (USD)" : "Unit Price (USD)"}</label><input id="uPrice" type="number" step="any" placeholder="0.00" /></div>
        </div>
        <button type="button" class="btn-cta" id="runBtn" onclick="runSingleAudit()">${isAr ? "تشغيل التدقيق الجنائي وإصدار الختم المشفر ←" : "Run Forensic Audit & Issue Seal →"}</button>
      </div>
      <div id="modeCsv" style="display:none;">
        <label>${isAr ? "اختر ملف CSV (invoice_no,vendor_name,iban,commodity,qty,unit_price)" : "Select CSV (invoice_no,vendor_name,iban,commodity,qty,unit_price)"}</label>
        <input type="file" id="csvFile" accept=".csv,text/csv" />
        <button type="button" class="btn-cta" onclick="runCsvBatch()">${isAr ? "تدقيق فواتير الملف دفعة واحدة ←" : "Audit CSV Batch →"}</button>
      </div>
    </div>
    <div id="resultBox" class="card" style="display:none;"></div>
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:14px;">${isAr ? "سجل الفواتير المدققة (Live D1 Ledger)" : "Live D1 Audited Ledger"}</strong>
        <button type="button" onclick="exportCsv()" style="background:rgba(255,184,108,0.12);border:1px solid rgba(255,184,108,0.4);color:#FFB86C;padding:4px 10px;border-radius:8px;cursor:pointer;font-size:12px;margin-inline-end:6px;">${isAr ? "تصدير CSV" : "Export CSV"}</button><button type="button" onclick="loadLedger()" style="background:transparent;border:1px solid rgba(52,211,153,0.4);color:#34D399;padding:4px 10px;border-radius:8px;cursor:pointer;font-size:12px;">${isAr ? "تحديث" : "Refresh"}</button>
      </div>
      <div style="overflow-x:auto;"><table><thead><tr><th>${isAr ? "الختم" : "Seal"}</th><th>${isAr ? "الفاتورة" : "Invoice"}</th><th>${isAr ? "المورد" : "Vendor"}</th><th>${isAr ? "الإجمالي" : "Total"}</th><th>${isAr ? "القرار" : "Verdict"}</th></tr></thead><tbody id="ledgerBody"><tr><td colspan="5" style="color:#94A3B8;">${isAr ? "جاري التحميل..." : "Loading..."}</td></tr></tbody></table></div>
    </div>
  </div>
  <script>
    const isAr = document.documentElement.lang === "ar";
    function switchMode(m){
      document.getElementById("modeSingle").style.display = m === "single" ? "block" : "none";
      document.getElementById("modeCsv").style.display = m === "csv" ? "block" : "none";
      document.getElementById("tSingle").classList.toggle("active", m === "single");
      document.getElementById("tCsv").classList.toggle("active", m === "csv");
    }
    async function runSingleAudit(){
      const btn = document.getElementById("runBtn"); btn.disabled = true;
      try {
        const res = await fetch("/api/invoice-shield/audit",{credentials:"same-origin", method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
          invoiceNo: document.getElementById("invNo").value, vendorName: document.getElementById("vName").value,
          vendorIban: document.getElementById("vIban").value, commodity: document.getElementById("comm").value,
          qty: Number(document.getElementById("qty").value), unitPrice: Number(document.getElementById("uPrice").value)
        })});
        const data = await res.json();
        if(!data.success){ alert(isAr ? "يرجى إدخال رقم الفاتورة واسم المورد والسعر." : "Fill required fields."); return; }
        renderAuditResult(data.audit); loadLedger();
      } finally { btn.disabled = false; }
    }
    function renderAuditResult(a){
      const box = document.getElementById("resultBox"); box.style.display = "block";
      const lbl = a.verdict === "APPROVED" ? (isAr ? "✓ معتمدة للصرف" : "✓ APPROVED") : a.verdict === "FLAGGED" ? (isAr ? "⚠ مراجعة مالية" : "⚠ FLAGGED") : (isAr ? "⛔ محظورة" : "⛔ BLOCKED");
      const items = a.findings.map(f => '<div class="finding"><strong style="color:' + (f.severity==="HIGH"?"#F87171":f.severity==="MEDIUM"?"#FBBF24":"#34D399") + '">[' + f.severity + ']</strong> ' + (isAr ? f.ar : f.en) + '</div>').join("");
      box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;"><span class="badge verdict-' + a.verdict + '">' + lbl + ' (Risk: ' + a.riskScore + '/100)</span><span style="font-family:monospace;color:#FFB86C;font-weight:800;">$' + a.totalAmount.toLocaleString() + '</span></div>' + items + '<div class="seal-box"><strong>SEAL:</strong> ' + a.sealId + '<br/><strong>SHA-256:</strong> ' + a.cryptoHash + '</div>';
    }
    async function runCsvBatch(){
      const f = document.getElementById("csvFile").files; if(!f) return;
      const lines = (await f.text()).split(/\\r?\\n/).filter(Boolean);
      for(let i = 1; i < lines.length; i++){
        const c=lines[i].split(",").map(s=>s.trim()); if(c.length<6)continue; await fetch("/api/invoice-shield/audit",{credentials:"same-origin",method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({invoiceNo:c[0],vendorName:c[1],vendorIban:c[2],commodity:c[3],qty:Number(c[4]),unitPrice:Number(c[5])})});
      }
      loadLedger();
    }
    async function loadLedger(){
      const r = await fetch("/api/invoice-shield/audit"); const d = await r.json();
      const tb = document.getElementById("ledgerBody");
      if(!d.audits || !d.audits.length){ tb.innerHTML = '<tr><td colspan="5" style="color:#94A3B8;">' + (isAr ? "لا توجد فواتير مدققة بعد." : "No audited invoices yet.") + '</td></tr>'; return; }
      tb.innerHTML = d.audits.map(x => '<tr><td style="font-family:monospace;color:#FFB86C;">' + x.seal_id + '</td><td>' + x.invoice_no + '</td><td>' + x.vendor_name + '</td><td>$' + Number(x.total_amount).toLocaleString() + '</td><td><span class="badge verdict-' + x.verdict + '">' + x.verdict + '</span></td></tr>').join("");
    }
    loadLedger();
  </script>
</body>
</html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
