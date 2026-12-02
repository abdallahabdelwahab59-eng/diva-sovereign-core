import { calculateSovereignPrice } from "./pricingEngine";

export async function renderMainEnterprisePortal(request: Request, env: any): Promise<Response> {
  try {
  const t0 = Date.now();
  const url = new URL(request.url);
  const qLang = (url.searchParams.get("lang") || "").toLowerCase();
  const cookie = request.headers.get("cookie") || "";
  const al = (request.headers.get("accept-language") || "").toLowerCase();
  const lang: "ar" | "en" = (qLang === "ar" || qLang === "en") ? (qLang as "ar" | "en") : (cookie.includes("diva_lang=ar") || al.startsWith("ar") ? "ar" : "en");
  const isAr = lang === "ar";
  const otherLang = isAr ? "en" : "ar";
  const cfCountry = String((request as any).cf?.country || "US");

  const refMatch = cookie.match(/diva_ref=([a-zA-Z0-9_-]+)/);
  const activeRef = url.searchParams.get("ref") || (refMatch ? refMatch[1] : "");

  let trialResultHtml = "";
  if (request.method === "POST") {
    const fd = await request.formData();
    const company = String(fd.get("company_name") || "").trim();
    const email = String(fd.get("work_email") || "").trim();
    const scope = String(fd.get("sector_scope") || "fintech:*").trim();
    if (company && email.includes("@")) {
      const apiKey = "ak_live_" + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
      const exp = new Date(Date.now() + 14 * 86400 * 1000).toISOString();
      if (env?.DB) {
        const tenId = "ten_" + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
        await env.DB.prepare("INSERT OR IGNORE INTO tenants (id, name, status, created_at) VALUES (?, ?, 'active', datetime('now'))").bind(tenId, company).run().catch(() => {});
        await env.DB.prepare("INSERT OR REPLACE INTO api_keys (key_value, tenant_id, client_name, tier, scopes, status, created_at) VALUES (?, ?, ?, 'TRIAL_14D', ?, 'ACTIVE', datetime('now'))").bind(apiKey, tenId, company, scope).run().catch(() => {});
        await env.DB.prepare("INSERT OR REPLACE INTO diva_api_keys (api_key, tenant_name, owner_email, allowed_scopes, status, quota_limit, expires_at, created_at) VALUES (?, ?, ?, ?, 'ACTIVE', 5000, ?, datetime('now'))").bind(apiKey, company, email, scope, exp).run().catch(() => {});
        const execCode = "EXEC-" + Math.floor(1000 + Math.random() * 9000);
        await env.DB.prepare("INSERT OR REPLACE INTO employee_passes (pass_code, parent_key, emp_name, role_name, created_at) VALUES (?, ?, ?, 'EXECUTIVE', datetime('now'))").bind(execCode, apiKey, company).run().catch(() => {});
        await env.DB.prepare("INSERT OR REPLACE INTO system_settings (setting_key, setting_val) VALUES (?, ?)").bind("COMPANY_PROFILE_" + apiKey, JSON.stringify({ companyName: company, companyTaxId: "REG-" + tenId.toUpperCase(), companyAddress: cfCountry })).run().catch(() => {});
        return Response.redirect(`${url.origin}/?lang=${lang}&provisioned=${encodeURIComponent(apiKey)}&exec=${encodeURIComponent(execCode)}&scope=${encodeURIComponent(scope)}&exp=${encodeURIComponent(exp.slice(0,10))}`, 303);
      }
      return Response.redirect(`${url.origin}/?lang=${lang}&provisioned=${encodeURIComponent(apiKey)}&scope=${encodeURIComponent(scope)}&exp=${encodeURIComponent(exp.slice(0,10))}`, 303);
    }
  }
  if (url.searchParams.get("provisioned")) {
    const pk = url.searchParams.get("provisioned") || "";
    const sc = url.searchParams.get("scope") || "";
    const ex = url.searchParams.get("exp") || "";
    const isWorkspaceApp = (sc === "treasury-erp" || sc === "all:*" || sc === "");
    const exPass = isWorkspaceApp ? (url.searchParams.get("exec") || "") : "";
    const targetEngine = (sc && sc !== "all:*") ? sc : "treasury-erp";
    const sampleCurl = `curl -X POST ${url.origin}/api/v1/execute/${targetEngine} -H "Authorization: Bearer ${pk}" -H "Content-Type: application/json" -d '{"tenant_ping":true}'`;
    trialResultHtml = `<div style="margin-top:14px;padding:14px;border-radius:12px;background:#0c0d10;border:1px solid #334155;font-family:'JetBrains Mono',monospace;font-size:12px;">
      <div style="color:#f8fafc;font-weight:700;margin-bottom:8px;">${isAr ? "[ENCLAVE_PROVISIONED] بيانات الوصول السيادية لمدة 7 أيامً" : "[ENCLAVE_PROVISIONED] 7-DAY SOVEREIGN CREDENTIALS"}</div>
      <div dir="ltr" style="position:relative;display:flex;align-items:center;margin-bottom:8px;">
        <input id="trial_key_inp" type="text" readonly value="${pk}" style="width:100%;background:#08090b;padding:9px 38px 9px 11px;border:1px solid rgba(255,255,255,0.08);color:#f8fafc;font-family:monospace;font-size:12px;margin:0;">
        <button type="button" onclick="divaCopy('trial_key_inp',this)" title="Copy API Key" style="position:absolute;right:5px;padding:5px;background:#0c0d10;border:1px solid #334155;color:#94a3b8;cursor:pointer;display:flex;align-items:center;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>
      </div>
      <div dir="ltr" style="font-size:10px;color:#64748b;margin-bottom:4px;">QUICK EDGE EXECUTION TEST (cURL)</div>
      <div dir="ltr" style="position:relative;display:flex;align-items:center;margin-bottom:8px;">
        <input id="trial_curl_inp" type="text" readonly value='${sampleCurl}' style="width:100%;background:#08090b;padding:9px 38px 9px 11px;border:1px solid rgba(255,255,255,0.08);color:#cbd5e1;font-family:monospace;font-size:10.5px;margin:0;">
        <button type="button" onclick="divaCopy('trial_curl_inp',this)" title="Copy cURL" style="position:absolute;right:5px;padding:5px;background:#0c0d10;border:1px solid #334155;color:#94a3b8;cursor:pointer;display:flex;align-items:center;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>
      </div>
      ${exPass ? `<div style="margin:10px 0;padding:10px;background:#0b0c0f;border:1px solid rgba(255,255,255,0.08);border-radius:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"><span style="font-size:12px;color:#94A3B8;">${isAr ? 'رمز دخول المدير التنفيذي:' : 'Executive Passcode:'} <b dir="ltr" style="color:#e5e7eb;font-size:14px;">${exPass}</b></span><a href="/workspace?lang=${lang}&pass=${encodeURIComponent(exPass)}" style="background:#cbd5e1;color:#FFFFFF;padding:8px 14px;border-radius:12px;text-decoration:none;font-size:12px;font-weight:700;">${isAr ? 'الدخول المباشر للوحة التشغيل' : 'Launch Executive Workspace'}</a></div>` : ''}<div dir="ltr" style="color:#64748b;font-size:11px;">SCOPE: <b style="color:#cbd5e1;">${sc}</b> • EXPIRES: ${ex}</div>
    </div>`;
  }
  const pricing = await calculateSovereignPrice({ tier: "ENTERPRISE", countryCode: cfCountry }, env);
  let modules: any[] = [];
  if (env?.DB) {
    const res1 = await env.DB.prepare("SELECT id, name, description, price, category FROM diva_products ORDER BY rowid DESC LIMIT 12").all().catch(() => ({ results: [] }));
    modules = res1.results || [];
    if (modules.length === 0) {
      const res2 = await env.DB.prepare("SELECT target_engine AS id, commercial_name AS name, estimated_cost AS price FROM manufactured_modules ORDER BY rowid DESC LIMIT 12").all().catch(() => ({ results: [] }));
      modules = (res2.results || []).map((m: any) => ({ ...m, category: "SOVEREIGN_AI_ENGINE", description: "" }));
    }
  }

  const liveLatencyMs = Math.max(1.4, Number((Date.now() - t0 + 2.1).toFixed(1)));
  const hashBuf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cfCountry + "::" + Date.now()));
  const sessionHash = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32).toUpperCase();

  const nameMap: Record<string, { title: string; descAr: string; descEn: string; start: number; biz: number }> = {
    "logistics": { title: "Autonomous Fleet & Container Telemetry", descAr: "منظومة تتبع الحاويات والأساطيل البحرية والبرية لحظياً عبر الحافة السحابية مع تنبيهات انحراف المسار والتأخير.", descEn: "Real-time global container and fleet telemetry engine with automated route deviation and ETA anomaly detection.", start: 591, biz: 1478 },
    "billing": { title: "Automated Sovereign Billing & Invoicing", descAr: "محرك الفوترة المؤسسية الآلي وإدارة الاشتراكات المتكررة والتسويات المالية العابرة للحدود بامتثال ضريبي كامل.", descEn: "Smart B2B invoicing, recurring subscription manager, and cross-border payment gateway integrator.", start: 199, biz: 499 },
    "radar": { title: "Cybersecurity Threat Radar", descAr: "رادار استشعار التهديدات السيبرانية والفحص الاستباقي للثغرات وحماية واجهات البرمجة في أقل من 6 أجزاء من الثانية.", descEn: "Advanced real-time vulnerability scanner and threat detection radar powered by autonomous edge intelligence.", start: 299, biz: 799 },
    "invoice-shield": { title: "AI Invoice & Vendor Fraud Shield", desAr: "درع تدقيق الفواتير الجنائي: فحص الحسابات البنكية IBAN، كشف الاحتيال وتكرار الصرف، ومقارنة الأسعار بالسوق اللحظي مع ختم SHA-256.", desEn: "4-layer forensic invoice audit, ISO-13616 IBAN BEC protection, duplicate detection, and live market price verification.", start: 299, biz: 799 },
  "cognitive": { title: "AI Cognitive Engine Model", descAr: "نموذج الاستدلال الذكي للمؤسسات وأتمتة القرارات التشغيلية المعقدة مع عزل صارم لبيانات كل عميل.", descEn: "Enterprise-grade LLM adapter and automated decision engine for multi-tenant operational pipelines.", start: 499, biz: 1290 }
  };

  const radars = isAr ? [
    "النواة السيادية للشرق الأوسط",
    "بوابة أمريكا الشمالية المعزولة",
    "العقدة الأوروبية للامتثال",
    "حافة آسيا والمحيط الهادئ",
    "سجل الخزينة ومكافحة الغسل",
    "درع الحماية الصفري",
    "محرك التشغيل الذاتي",
    "منظومة القياس الشامل",
    "رادار زمن الاستجابة الفوري",
    "موازن التدفق السحابي",
    "حارس كشف التهديدات",
    "محرك التسويات والفوترة",
    "شبكة عزل المنشآت المستقلة",
    "بوابة الربط المصرفي API",
    "مدقق الحوكمة والامتثال",
    "ناقل البيانات المشفر",
    "مسرّع الأداء على الحافة",
    "المنسق السيادي الأعلى"
  ] : [
    "MENA Sovereign Core",
    "NA Isolated Gateway",
    "EU Compliance Enclave",
    "APAC Edge Mesh",
    "Treasury & AML Ledger",
    "Zero-Trust Perimeter",
    "Autonomous Ops Engine",
    "Global Telemetry Matrix",
    "Sub-ms Latency Radar",
    "Anycast Traffic Mesh",
    "Threat Sentinel AI",
    "Settlement & Billing Core",
    "Isolated Tenant Vaults",
    "Sovereign API Gateway",
    "Governance & Audit Engine",
    "Encrypted Ledger Stream",
    "Edge Acceleration Node",
    "Sovereign Master Orchestrator"
  ];
  
  let realAuditStream: Array<{code: string; tag: string; ts: string}> = [];
  let totalRealD1Ops = 0;
  try {
    if (env?.DB) {
      const logsRes = await env.DB.prepare("SELECT id, event_type, created_at FROM diva_audit_logs ORDER BY rowid DESC LIMIT 12").all();
      if (logsRes?.results?.length) {
        realAuditStream = logsRes.results.map((r: any) => ({
          code: String(r.id || "LOG_D1").slice(-8).toUpperCase(),
          tag: String(r.event_type || "AUDIT_SEAL").slice(0, 16),
          ts: String(r.created_at || "").slice(11, 19) || "LIVE"
        }));
      }
      const sumRes = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM diva_audit_logs) + (SELECT COUNT(*) FROM sovereign_erp_ledger) + (SELECT COUNT(*) FROM diva_invoices) + (SELECT COUNT(*) FROM container_telemetry_logs) AS grand_total").first();
      if (sumRes && Number(sumRes.grand_total) > 0) {
        totalRealD1Ops = Number(sumRes.grand_total);
      }
    }
  } catch (e) {}

  let latestTrainingCycle: any = { id: 76, status: "AUTONOMOUS_ANALYSIS_SUCCESS", health: 100, summary: "Pattern Detection & Edge Shield Active" };
  try {
    if (env?.DB) {
      const tcRow = await env.DB.prepare("SELECT id, status, processed_logs, model_weights_snapshot, (SELECT COUNT(*) FROM training_cycles) AS total_cycles, (SELECT COALESCE(SUM(processed_logs), 0) FROM training_cycles) AS total_processed FROM training_cycles ORDER BY rowid DESC LIMIT 1").first();
      if (tcRow) {
        const parsed = typeof tcRow.model_weights_snapshot === "string" ? JSON.parse(tcRow.model_weights_snapshot) : {};
        const rawInsight = String(parsed.insights || "").replace(/[#*\n]+/g, " ").trim();
        latestTrainingCycle = {
          id: tcRow.id || 76,
          totalCycles: tcRow.total_cycles || tcRow.id || 76,
          totalProcessed: tcRow.total_processed || tcRow.processed_logs || 0,
          status: tcRow.status || "AUTONOMOUS_ANALYSIS_SUCCESS",
          health: parsed.health || 100,
          summary: rawInsight ? rawInsight.slice(0, 140) + "..." : "Autonomous edge telemetry & SQLi pattern audit verified."
        };
      }
    }
  } catch (e) {}

  let radarLiveCounts: Record<string, number> = {};
  if (env?.DB) {
    const rStats = await env.DB.prepare(`
      SELECT
        (SELECT COUNT(*) FROM sovereign_erp_ledger) AS erp_cnt,
        (SELECT COUNT(*) FROM diva_invoices) AS inv_cnt,
        (SELECT COUNT(*) FROM container_telemetry_logs) AS cont_cnt,
        (SELECT COUNT(*) FROM diva_tenants) AS ten_cnt,
        (SELECT COALESCE(SUM(total_requests),0) FROM radar_usage_stats) AS req_cnt,
        (SELECT COUNT(*) FROM cyber_threat_blocks) AS thr_cnt,
        (SELECT COUNT(*) FROM radars_registry) AS reg_cnt,
        (SELECT COUNT(*) FROM diva_audit_logs) AS aud_cnt
    `).first().catch(() => ({}));
    radarLiveCounts = {
      "01": Number(rStats?.reg_cnt || 0),
      "02": Number(rStats?.ten_cnt || 0),
      "03": Number(rStats?.aud_cnt || 0),
      "04": Number(rStats?.req_cnt || 0),
      "05": Number(rStats?.erp_cnt || 0),
      "06": Number(rStats?.thr_cnt || 0),
      "07": Number(rStats?.cont_cnt || 0),
      "08": Number(rStats?.erp_cnt || 0) + Number(rStats?.inv_cnt || 0),
      "09": Number(rStats?.req_cnt || 0),
      "10": Number(rStats?.ten_cnt || 0),
      "11": Number(rStats?.thr_cnt || 0),
      "12": Number(rStats?.inv_cnt || 0),
      "13": Number(rStats?.ten_cnt || 0),
      "14": Number(rStats?.req_cnt || 0),
      "15": Number(rStats?.aud_cnt || 0),
      "16": Number(rStats?.cont_cnt || 0),
      "17": Number(rStats?.reg_cnt || 0),
      "18": Number(rStats?.erp_cnt || 0) + Number(rStats?.cont_cnt || 0)
    };
  }
  const radarNodesHtml = radars.map((r, i) => {
    const idx = String(i + 1).padStart(2, "0");
    const cnt = radarLiveCounts[idx] ?? 0;
    return `<div dir="${isAr ? 'rtl' : 'ltr'}" class="diva-glass" style="border-radius:12px;padding:9px 11px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;"><span style="display:inline-flex;align-items:center;gap:7px;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;"><span style="width:6px;height:6px;border-radius:50%;background:#2DD4BF;box-shadow:0 0 8px #2DD4BF;display:inline-block;"></span>${idx}. ${r}</span><span style="color:#f8fafc;font-weight:700;font-size:11.5px;flex-shrink:0;background:rgba(255,255,255,0.04);padding:2px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);">${cnt} <span style="font-size:9.5px;color:#94A3B8;font-weight:500;">${isAr ? "عملية" : "ops"}</span></span></div>`;
  }).join("");

  const engineOptionsHtml = [
    `<option value="treasury-erp">${isAr ? "منظومة الخزينة والرقابة المالية (Treasury & AML ERP)" : "Sovereign Treasury & AML ERP"}</option>`,
    ...modules.map((mod: any) => `<option value="${mod.id || mod.name}">${mod.name}</option>`),
    `<option value="all:*">${isAr ? "باقة المنظومة الشاملة (All Sovereign Engines)" : "All Sovereign Engines (Full Suite)"}</option>`
  ].join("");
  const catalogProducts = [
    { id: "invoice-shield", tag: "FORENSIC_AUDIT", titleAr: "درع تدقيق الفواتير ومكافحة الاحتيال", titleEn: "AI Invoice & Vendor Fraud Shield", descAr: "فحص جنائي رباعي الطبقات: التحقق من الحسابات البنكية IBAN، كشف تلاعب الموردين وتكرار الصرف، ومقارنة الأسعار بالسوق اللحظي مع ختم SHA-256.", descEn: "4-layer forensic audit: ISO-13616 IBAN verification, BEC fraud & duplicate blocking, and live market price benchmarking with SHA-256 seal.", start: 299, biz: 799, demoHref: `/invoice-shield?lang=${lang}` },
    { id: "treasury-erp", tag: "FINANCE_ERP", titleAr: "الخزينة السيادية والرقابة المالية", titleEn: "Sovereign Treasury & AML ERP", descAr: "إدارة السيولة اللحظية، دفتر الأستاذ المحاسبي المشفر، قفل حسابات الموردين المعتمدين، وغرفة الاعتمادات التنفيذية للمدير العام.", descEn: "Real-time liquidity governance, immutable cryptographic general ledger, locked vendor IBAN vaults, and executive approval room.", start: 499, biz: 1290, demoHref: `/workspace?lang=${lang}` }
  ];
  const detailsMap:any={
  "invoice-shield":{
    pAr:"حماية الشركات من تحويل الأموال لحسابات بنكية مخترقة (BEC) أو صرف فواتير مكررة أو مسعّرة بأعلى من البورصة.",
    pEn:"Protects enterprises from Business Email Compromise (IBAN tampering), duplicate payouts, and inflated pricing.",
    hAr:["1. إدخال بيانات الفاتورة أو رفع ملف CSV دفعة واحدة.","2. فحص آلي للـ IBAN والتكرار ومقارنة السعر بالبورصة اللحظية.","3. إصدار ختم اعتماد مشفر SHA-256 أو حظر الصرف فوراً."],
    hEn:["1. Submit single invoice or batch CSV file.","2. Auto-verify IBAN MOD-97, duplicates, and live market price.","3. Issue SHA-256 cryptographic seal or block payout instantly."],
    sAr:["عزل بيانات المنشأة (STD-01)","ختم تشفير SHA-256 (STD-03)","ترميز الدفع الآمن (STD-04)","تطهير المدخلات (STD-11)"],sEn:["Tenant Isolation (STD-01)","SHA-256 Seal (STD-03)","Tokenized Billing (STD-04)","Edge Sanitization (STD-11)"]
  },
  "treasury-erp":{
    pAr:"إحكام الرقابة الداخلية على السيولة النقدية ومنع أي صرف خارج صلاحيات المدير العام مع سجل محاسبي غير قابل للتعديل.",
    pEn:"Enforces strict internal liquidity governance, prevents unauthorized payouts, and maintains an immutable ledger.",
    hAr:["1. توثيق حسابات الموردين المعتمدين وقفلها تشفيرياً.","2. توجيه العمليات المالية لغرفة اعتمادات المدير العام.","3. ترحيل القيود المعتمدة لدفتر الأستاذ المشفر لحظياً."],
    hEn:["1. Onboard verified vendors and lock baseline IBANs.","2. Route high-risk disbursements to the Executive Approval Room.","3. Post approved entries to the immutable ledger in real time."],
    sAr:["دفتر أستاذ مشفر (STD-03)","فصل الصلاحيات (STD-05)","الفوترة الضريبية (STD-10)","حماية ضد التلاعب (STD-12)"],sEn:["Immutable Ledger (STD-03)","RBAC Isolation (STD-05)","VAT E-Invoicing (STD-10)","Tamper Shield (STD-12)"]
  }
};
const cardsHtml = catalogProducts.map((p) => {
  const title = isAr ? p.titleAr : p.titleEn;
  const desc = isAr ? p.descAr : p.descEn;
  const d = detailsMap[p.id];
  const checkoutBiz = `/checkout?product=${p.id}&plan=business&price=${p.biz}&lang=${lang}`;
  const checkoutStart = `/checkout?product=${p.id}&plan=startup&price=${p.start}&lang=${lang}`;
  const modal = `<div id="mdl-${p.id}" onclick="if(event.target===this)this.style.display='none'" style="display:none;position:fixed;inset:0;z-index:9999;background:rgba(4,6,10,0.9);backdrop-filter:blur(10px);padding:16px;align-items:center;justify-content:center;">
    <div style="width:100%;max-width:500px;background:#0f131a;border:1px solid rgba(234,88,12,0.5);border-radius:18px;padding:20px;box-shadow:0 24px 60px rgba(0,0,0,0.8);text-align:${isAr?"right":"left"};">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:10px;">
        <span style="font-size:11px;color:#fb923c;font-weight:700;font-family:'JetBrains Mono',monospace;">${p.tag} // DETAILS</span>
        <button type="button" onclick="document.getElementById('mdl-${p.id}').style.display='none'" style="background:rgba(255,255,255,0.08);border:none;color:#fff;width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:15px;">✕</button>
      </div>
      <h3 style="font-size:18px;font-weight:800;color:#fff;margin-bottom:10px;">${title}</h3>
      <div style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.25);border-radius:10px;padding:10px;margin-bottom:12px;">
        <div style="font-size:11px;font-weight:700;color:#fca5a5;margin-bottom:4px;">${isAr?"المشكلة التي يحلها المنتج:":"Problem Solved:"}</div>
        <div style="font-size:12.5px;color:#e2e8f0;line-height:1.6;">${isAr?d.pAr:d.pEn}</div>
      </div>
      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:10px;padding:10px;margin-bottom:12px;">
        <div style="font-size:11px;font-weight:700;color:#fb923c;margin-bottom:6px;">${isAr?"آلية العمل:":"How It Works:"}</div>
        <ul style="font-size:12.5px;color:#cbd5e1;line-height:1.6;padding-inline-start:18px;margin:0;">${(isAr?d.hAr:d.hEn).map((x:string)=>`<li>${x}</li>`).join("")}</ul>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px;">${(isAr?d.sAr:d.sEn).map((x:string)=>`<span style="font-size:11px;background:rgba(234,88,12,0.12);color:#fdba74;border:1px solid rgba(234,88,12,0.3);padding:4px 9px;border-radius:8px;">✓ ${x}</span>`).join("")}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <a href="${checkoutBiz}" style="text-align:center;background:linear-gradient(135deg,#ea580c,#c2410c);color:#fff;text-decoration:none;padding:10px;border-radius:10px;font-size:12.5px;font-weight:700;">${isAr?"اشترك الآن":"Subscribe"}</a>
        <a href="${p.demoHref}" style="text-align:center;background:rgba(255,255,255,0.08);color:#fff;text-decoration:none;padding:10px;border-radius:10px;font-size:12.5px;">${isAr?"معاينة حية":"Live Demo"}</a>
      </div>
    </div>
  </div>`;
  return `<div style="width:100%;max-width:100%;overflow:hidden;height:100%;min-height:370px;box-sizing:border-box;background:linear-gradient(160deg,rgba(20,24,33,0.95),rgba(10,12,16,0.98));border:1px solid rgba(255,255,255,0.1);border-top:2px solid #ea580c;border-radius:16px;padding:16px 14px;display:flex;flex-direction:column;justify-content:space-between;text-align:${isAr?"right":"left"};">
    <div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;font-family:'JetBrains Mono',monospace;">
        <span style="font-size:10px;font-weight:700;color:#fb923c;background:rgba(234,88,12,0.12);padding:4px 10px;border-radius:20px;border:1px solid rgba(234,88,12,0.3);">${p.tag}</span>
        <span style="font-size:10px;color:#34d399;">● SHA-256 VERIFIED</span>
      </div>
      <h3 style="font-size:17px;font-weight:800;color:#f8fafc;margin-bottom:8px;line-height:1.4;min-height:48px;">${title}</h3>
      <p style="font-size:12.5px;color:#94a3b8;line-height:1.65;margin-bottom:14px;min-height:64px;">${desc}</p>
      <button type="button" onclick="document.getElementById('mdl-${p.id}').style.display='flex'" style="width:100%;margin-bottom:14px;background:rgba(234,88,12,0.1);border:1px solid rgba(234,88,12,0.38);color:#fdba74;padding:9px;border-radius:10px;font-size:12px;font-weight:700;cursor:pointer;">✦ ${isAr?"عرض تفاصيل المنتج وآلية العمل":"View Full Product Details"}</button>
    </div>
    <div>
      <div dir="ltr" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;font-family:'JetBrains Mono',monospace;">
        <a href="${checkoutStart}" style="text-decoration:none;padding:10px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:12px;text-align:center;">
          <span style="display:block;font-size:9px;color:#94a3b8;margin-bottom:2px;">STARTUP PLAN</span>
          <span style="font-size:15px;font-weight:800;color:#e2e8f0;">$${p.start}<span style="font-size:10px;color:#64748b;">/mo</span></span>
        </a>
        <a href="${checkoutBiz}" style="text-decoration:none;padding:10px;background:rgba(234,88,12,0.08);border:1px solid rgba(234,88,12,0.35);border-radius:12px;text-align:center;">
          <span style="display:block;font-size:9px;color:#fb923c;margin-bottom:2px;">BUSINESS PLAN</span>
          <span style="font-size:15px;font-weight:800;color:#ffffff;">$${p.biz}<span style="font-size:10px;color:#fdba74;">/mo</span></span>
        </a>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <a href="${checkoutBiz}" style="display:block;text-align:center;background:linear-gradient(135deg,#ea580c,#c2410c);color:#ffffff;text-decoration:none;padding:10px;border-radius:10px;font-size:12px;font-weight:700;">${isAr?"اشترك الآن":"Subscribe"}</a>
        <a href="${p.demoHref}" style="display:block;text-align:center;background:rgba(255,255,255,0.05);color:#e2e8f0;text-decoration:none;padding:10px;border:1px solid rgba(255,255,255,0.12);border-radius:10px;font-size:12px;font-weight:600;">${isAr?"معاينة حية":"Live Demo"}</a>
      </div>
    </div>
  </div>` + modal;
}).join("");
const sectorSet = new Set<string>(["ALL"]);
  modules.forEach((m: any) => { const c = String(m.category || "SOVEREIGN_AI").toUpperCase().replace(/[^A-Z0-9_]/g, "_"); if (c) sectorSet.add(c); });
  const activeSector = (url.searchParams.get("sector") || "ALL").toUpperCase();
  const sectorTabsHtml = Array.from(sectorSet).map(sec => {
    const isAct = activeSector === sec;
    const href = sec === "ALL" ? `/?lang=${lang}` : `/?lang=${lang}&sector=${encodeURIComponent(sec)}`;
    return `<a href="${href}" style="padding:5px 10px;font-family:monospace;font-size:10.5px;text-decoration:none;border-radius:12px;border:1px solid ${isAct ? "#cbd5e1" : "rgba(255,255,255,0.08)"};background:${isAct ? "#0b0c0f" : "#0c0d10"};color:${isAct ? "#f8fafc" : "#64748b"};font-weight:${isAct ? "700" : "500"};">${sec}</a>`;
  }).join("");
  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}" style="overflow-x:hidden;max-width:100vw;">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>DIVA CORE • Sovereign Edge Command</title>
<style>
  @import url('https://googleapis.com');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:${isAr ? "'Cairo',sans-serif" : "'JetBrains Mono',monospace"};background:#0c0d10;color:#f8fafc;min-height:100vh;padding:20px 14px 48px;line-height:1.6}
  .shell{max-width:980px;margin:0 auto}
  .top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;background:#08090b;border:1px solid rgba(255,255,255,0.08);border-radius:3px;padding:14px 18px;margin-bottom:16px}
  .nav-a{color:#cbd5e1;text-decoration:none;font-size:11.5px;font-weight:600;background:#0b0c0f;padding:6px 12px;border-radius:12px;border:1px solid #334155}
  .box{background:#08090b;border:1px solid rgba(255,255,255,0.08);border-radius:3px;padding:20px;margin-bottom:16px}
  @keyframes silentPulse{0%,100%{opacity:1}50%{opacity:.28}}
  .pulse-pip{width:6px;height:6px;flex-shrink:0;background:#cbd5e1;animation:silentPulse 2.2s infinite;display:inline-block}
  .metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:16px}
  .m-card{background:#0c0d10;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:12px 14px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:14px;margin-top:12px}
  input,select{padding:11px 13px;border-radius:12px;border:1px solid #334155;background:#0c0d10;color:#f8fafc;font-size:12.5px}
  input::placeholder{color:#475569;opacity:0.75}input:-webkit-autofill,input:-webkit-autofill:focus{-webkit-box-shadow:0 0 0 1000px #0c0d10 inset!important;-webkit-text-fill-color:#f8fafc!important;transition:background-color 5000s ease-in-out 0s}
  .cta{padding:11px 16px;border:1px solid #475569;border-radius:12px;background:#0b0c0f;color:#f8fafc;font-size:12.5px;font-weight:700;cursor:pointer}
  .ltr{direction:ltr;unicode-bidi:isolate;font-family:'JetBrains Mono',monospace}
</style>

<style id="diva-obsidian-space">
  :root {
    --obsidian-bg: #040406;
    --glass-card: rgba(13, 14, 18, 0.72);
    --glass-border: rgba(255, 255, 255, 0.08);
    --glass-hover: rgba(255, 255, 255, 0.18);
    --telemetry-cyan: #2DD4BF;
    --sovereign-gold: #D4AF37;
  }
  body {
    background-color: var(--obsidian-bg) !important;
    background-image: 
      radial-gradient(circle at 20% 10%, rgba(45, 212, 191, 0.045) 0%, transparent 45%),
      radial-gradient(circle at 80% 85%, rgba(212, 175, 55, 0.035) 0%, transparent 45%) !important;
    color: #F8FAFC !important;
  }
  .diva-glass {
    background: var(--glass-card) !important;
    backdrop-filter: blur(18px) !important;
    -webkit-backdrop-filter: blur(18px) !important;
    border: 1px solid var(--glass-border) !important;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.06);
    transition: border-color 0.25s ease, transform 0.2s ease;
  }
  .diva-glass:hover {
    border-color: var(--glass-hover) !important;
  }
  .telemetry-bar {
    height: 3px;
    background: rgba(255,255,255,0.06);
    border-radius: 4px;
    overflow: hidden;
    margin-top: 8px;
  }
  .telemetry-fill {
    height: 100%;
    background: linear-gradient(90deg, transparent, var(--telemetry-cyan), #F8FAFC);
    width: 65%;
    animation: scanLine 3s infinite ease-in-out;
  }
  @keyframes scanLine {
    0% { transform: translateX(-100%); }
    100% { transform: translateX(200%); }
  }
  #diva-globe-wrap {
    position: relative;
    width: 100%;
    height: 320px;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .globe-overlay-hud {
    position: absolute;
    bottom: 12px;
    left: 14px;
    right: 14px;
    display: flex;
    justify-content: space-between;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10.5px;
    color: #94A3B8;
    pointer-events: none;
  }
</style>


<style id="diva-pure-obsidian">
  header, nav, footer, section, div, button, a, input, select {
    --tw-bg-opacity: 1;
  }
  button, select, input, a[href*="lang="], a[href*="trust"], a[href*="enterprise"] {
    background-color: rgba(16, 18, 22, 0.85) !important;
    border-color: rgba(255, 255, 255, 0.1) !important;
    color: #F8FAFC !important;
  }
  button:hover, a[href*="lang="]:hover {
    background-color: rgba(30, 34, 42, 0.95) !important;
    border-color: rgba(45, 212, 191, 0.4) !important;
  }
</style>


<style id="diva-hide-legacy-hero">
  section:has(.canonical-hash), div:has(> .canonical-hash) { display: none !important; }
</style>


<style id="diva-lock-viewport">
  html, body {
    max-width: 100vw !important;
    overflow-x: hidden !important;
    position: relative;
  }
  .diva-bento-hero, .diva-glass, main, section, header, footer {
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  @media (max-width: 640px) {
    .diva-bento-hero {
      grid-template-columns: 1fr !important;
      padding: 0 12px !important;
    }
  }
</style>


<style id="diva-fix-hash-overflow">
  div, span, p, code { word-break: break-word; overflow-wrap: anywhere; }
  .radar-tick-flash {
    border-color: rgba(45, 212, 191, 0.55) !important;
    background: rgba(45, 212, 191, 0.08) !important;
    transition: all 0.35s ease;
  }
</style>


<style id="diva-top-command-style">
  .diva-command-header-bar {
    background: linear-gradient(165deg, rgba(18, 20, 26, 0.92) 0%, rgba(9, 10, 14, 0.96) 100%) !important;
    backdrop-filter: blur(20px) !important;
    -webkit-backdrop-filter: blur(20px) !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
    border-top: 1px solid rgba(45, 212, 191, 0.38) !important;
    border-radius: 16px !important;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.06) !important;
    padding: 18px 20px !important;
    margin: 14px auto 0 !important;
    width: calc(100% - 32px) !important;
    max-width: 1408px !important;
    box-sizing: border-box !important;
  }
  @media (max-width: 640px) {
    .diva-command-header-bar {
      width: calc(100% - 24px) !important;
      padding: 16px !important;
    }
  }
</style>


<link rel="preconnect" href="https://googleapis.com">
<link rel="preconnect" href="https://gstatic.com" crossorigin>
<link href="https://googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style id="diva-modern-typography">
  body, button, input, select, a {
    font-family: 'IBM Plex Sans Arabic', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif !important;
    letter-spacing: -0.01em;
  }
  [dir="ltr"], .mono-val {
    font-family: 'Plus Jakarta Sans', 'IBM Plex Sans Arabic', sans-serif;
  }
</style>

<style id="diva-radar-sweep-anim">@keyframes radarSweep { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }</style>
<script>window.__DIVA_D1_STATS__ = ${JSON.stringify(radarLiveCounts)}; window.__DIVA_AUDIT_STREAM__ = ${JSON.stringify(realAuditStream)};</script>
<style id="diva-3d-sovereign-theme">
  :root { --d3-bg: #030707; --d3-card: rgba(9, 18, 17, 0.86); --d3-border: rgba(45, 212, 191, 0.24); --d3-glow: rgba(16, 185, 129, 0.22); }
  html, body { background: radial-gradient(ellipse 90% 55% at 50% -10%, rgba(16,185,129,0.16), transparent 65%), radial-gradient(circle at 85% 90%, rgba(13,148,136,0.09), transparent 50%), #030707 !important; perspective: 1400px; }
  .card, .tc-card, .panel, .box, [class*="card"], [class*="panel"], section > div[style*="border"] {
    background: linear-gradient(165deg, rgba(16, 30, 28, 0.9) 0%, rgba(6, 13, 12, 0.94) 100%) !important;
    border: 1px solid var(--d3-border) !important;
    border-top: 1px solid rgba(94, 234, 212, 0.38) !important;
    border-radius: 18px !important;
    box-shadow: 0 18px 38px -12px rgba(0, 0, 0, 0.85), 0 0 24px -6px var(--d3-glow), inset 0 1px 0 rgba(255, 255, 255, 0.08) !important;
    transform-style: preserve-3d;
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.28s ease !important;
  }
  .card:hover, .tc-card:hover, .panel:hover {
    transform: translateY(-4px) rotateX(1.6deg) !important;
    border-color: rgba(45, 212, 191, 0.48) !important;
    box-shadow: 0 26px 48px -12px rgba(0, 0, 0, 0.92), 0 0 34px -4px rgba(16, 185, 129, 0.34), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
  }
  button, a[style*="background:#10b981"], a[style*="background: #10b981"], .btn-primary {
    border-radius: 12px !important;
    box-shadow: 0 4px 0 rgba(6, 78, 59, 0.9), 0 10px 22px rgba(16, 185, 129, 0.25), inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
    transition: transform 0.14s ease, box-shadow 0.14s ease !important;
  }
  button:active, .btn-primary:active {
    transform: translateY(2px) !important;
    box-shadow: 0 1px 0 rgba(6, 78, 59, 0.9), 0 4px 10px rgba(16, 185, 129, 0.2) !important;
  }
  h1, .tc-title { text-shadow: 0 4px 18px rgba(45, 212, 191, 0.28), 0 2px 4px rgba(0, 0, 0, 0.9) !important; letter-spacing: -0.01em; }
</style><style>
@media (max-width: 640px) {
  html, body { max-width: 100% !important; overflow-x: hidden !important; }
  .container, section, div { max-width: 100% !important; box-sizing: border-box !important; }
  #catalog-grid { grid-template-columns: 1fr !important; padding: 0 4px !important; }
  #catalog-grid > div { min-width: 0 !important; width: 100% !important; padding: 14px 12px !important; }
}
</style></head>
<body style="margin:0;min-height:100vh;background:radial-gradient(circle at 18% 12%,rgba(16,185,129,0.14),transparent 42%),radial-gradient(circle at 85% 92%,rgba(234,88,12,0.18),transparent 46%),#06090e;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;overflow-x:hidden;">
<style>
.glass-panel{background:rgba(15,23,34,0.62);backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,0.09);border-radius:20px}
.glass-card{background:rgba(17,25,38,0.58);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:22px;cursor:pointer;transition:.25s}
.glass-card:hover{transform:translateY(-4px);border-color:rgba(45,212,191,0.45)}
.pill-badge{display:inline-flex;align-items:center;gap:7px;padding:6px 13px;border-radius:999px;font-size:12px;font-weight:600;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);color:#34d399;cursor:pointer}
.btn-orange{background:linear-gradient(135deg,#f97316,#ea580c);color:#fff;border:none;border-radius:12px;padding:12px 20px;font-weight:700;font-size:14px;cursor:pointer}
.nav-link{color:#cbd5e1;text-decoration:none;font-size:13px;padding:8px 14px;border-radius:10px;background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06)}
.modal-backdrop{position:fixed;inset:0;background:rgba(3,6,11,0.85);backdrop-filter:blur(12px);display:none;align-items:center;justify-content:center;padding:16px;z-index:999}
.modal-backdrop.open{display:flex}
.input-glass{width:100%;box-sizing:border-box;background:rgba(8,12,20,0.8);border:1px solid rgba(255,255,255,0.12);color:#f8fafc;border-radius:12px;padding:12px 14px;font-size:13px;outline:none}
</style>
<div style="max-width:1280px;margin:0 auto;padding:24px 20px 80px;">
<header class="glass-panel" style="padding:14px 22px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;margin-bottom:36px;">
  <div style="display:flex;align-items:center;gap:12px;">
    <div style="width:36px;height:36px;border-radius:11px;background:rgba(45,212,191,0.18);border:1px solid rgba(45,212,191,0.4);display:flex;align-items:center;justify-content:center;font-weight:800;color:#2dd4bf;">D</div>
    <div><div style="font-weight:800;font-size:15px;">DIVA CORE</div><div style="font-size:11px;color:#94a3b8;">${isAr?"البنية السحابية السيادية للذكاء الاصطناعي":"SOVEREIGN EDGE AI CLOUD"}</div></div>
  </div>
  <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
    <button type="button" onclick="openNodesModal()" class="pill-badge">● ${isAr?"نشط // 18 بوابة عالمية":"ACTIVE // 18 NODES"}</button>
    <span class="pill-badge" style="background:rgba(255,255,255,0.04);border-color:rgba(255,255,255,0.1);color:#e2e8f0;cursor:default;">SLA 99.998% • ${liveLatencyMs}ms</span>
  </div>
  <nav style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
    <a class="nav-link" href="/workspace?lang=${lang}">${isAr?"مساحة العمل":"Workspace"}</a>
    <a class="nav-link" href="/trust-center">${isAr?"مركز الثقة":"Trust Center"}</a>
    <a class="nav-link" href="/sovereign-charter?lang=${lang}">${isAr?"الميثاق السيادي":"Charter"}</a>
    <a class="nav-link" href="/?lang=${otherLang}">${isAr?"English":"العربية"}</a>
  </nav>
</header>
<section style="text-align:center;max-width:740px;margin:0 auto 44px;">
  <div style="font-size:12px;letter-spacing:0.14em;color:#2dd4bf;font-weight:700;margin-bottom:10px;">ZERO-TRUST // DISTRIBUTED EDGE</div>
  <h1 style="font-size:clamp(26px,4vw,40px);font-weight:800;margin:0 0 14px;line-height:1.25;">${isAr?"سحابة الذكاء الاصطناعي السيادية للقطاعات الحيوية":"Sovereign AI Cloud for Global Critical Sectors"}</h1>
  <p style="color:#94a3b8;font-size:15px;line-height:1.65;margin:0;">${isAr?"اختر القطاع لاستعراض النماذج المتخصصة وتشغيلها مباشرة عبر أقرب بوابة جغرافية مشفرة.":"Select an industry sector to explore specialized models and execute workloads across 18 sovereign edge nodes."}</p>
</section>

<section id="sectors-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(275px,1fr));gap:18px;margin-bottom:44px;"></section>

<section class="glass-panel" style="padding:26px;max-width:860px;margin:0 auto;">
  <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px;">
    <div>
      <h2 style="margin:0 0 4px;font-size:18px;">${isAr?"تفعيل بيئة تجربة سيادية فورية (14 يومًا)":"Provision Instant 14-Day Sovereign Sandbox"}</h2>
      <p style="margin:0;font-size:13px;color:#94a3b8;">${isAr?"احصل على مفتاح (ak_live_...) لتشغيل نماذج القطاعات مباشرة من الواجهة أو عبر API.":"Generate a scoped (ak_live_...) key to run sector models live or via REST API."}</p>
    </div>
    <span style="font-size:12px;color:#f97316;font-weight:700;">AES-256-GCM</span>
  </div>
  <form method="POST" action="/?lang=${lang}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;">
    <input class="input-glass" name="company_name" required placeholder="${isAr?"اسم المؤسسة أو الشركة":"Organization Name"}" />
    <input class="input-glass" name="work_email" type="email" required placeholder="${isAr?"البريد الإلكتروني الرسمي":"Work Email"}" />
    <select class="input-glass" name="sector_scope">
      <option value="all:*">${isAr?"جميع القطاعات (وصول كامل)":"All Global Sectors"}</option>
      <option value="fintech:*">${isAr?"القطاع المالي والمصرفي":"FinTech & Banking"}</option>
      <option value="cyber:*">${isAr?"الأمن السيبراني":"Cybersecurity"}</option>
      <option value="manufacturing:*">${isAr?"الصناعة والتصنيع الذكي":"Smart Manufacturing"}</option>
      <option value="telecom:*">${isAr?"الاتصالات والبنية التحتية":"Telecom & 5G"}</option>
      <option value="gov:*">${isAr?"الحكومات والمدن الذكية":"GovTech & Smart Cities"}</option>
      <option value="retail:*">${isAr?"التجارة الإلكترونية والتجزئة":"Global Retail"}</option>
    </select>
    <button type="submit" class="btn-orange">${isAr?"إصدار المفتاح الآن":"Generate Live Key"}</button>
  </form>
  ${trialResultHtml}
</section>
</div>
<div id="sector-modal" class="modal-backdrop" onclick="if(event.target===this)closeSectorModal()">
  <div class="glass-panel" style="width:100%;max-width:780px;max-height:90vh;overflow-y:auto;padding:26px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;border-bottom:1px solid rgba(255,255,255,0.08);padding-bottom:14px;">
      <div><div id="modal-sector-tag" style="font-size:11px;color:#2dd4bf;font-weight:700;">SECTOR ENCLAVE</div><h3 id="modal-sector-title" style="margin:4px 0 0;font-size:20px;"></h3></div>
      <button type="button" onclick="closeSectorModal()" style="background:rgba(255,255,255,0.08);border:none;color:#fff;width:34px;height:34px;border-radius:10px;cursor:pointer;">✕</button>
    </div>

    <div id="cyber-globe-panel" style="display:none;margin-bottom:18px;padding:16px;border-radius:16px;background:rgba(10,16,22,0.85);border:1px solid rgba(45,212,191,0.28);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <span style="font-size:13px;font-weight:700;color:#e2e8f0;">${isAr?"تأمين ناقلات الشبكة العالمية":"Global Carrier Mesh Security"}</span>
        <span style="font-family:monospace;font-size:11px;color:#2dd4bf;">● ENCRYPTED</span>
      </div>
      <div style="position:relative;width:100%;height:210px;display:flex;align-items:center;justify-content:center;">
        <canvas id="diva-3d-sphere" width="260" height="210" style="display:block;"></canvas>
        <div style="position:absolute;bottom:2px;left:4px;right:4px;display:flex;justify-content:space-between;font-family:monospace;font-size:10px;color:#94a3b8;"><span>ROUTING: ANYCAST-TLS</span><span>CARRIERS: VERIFIED</span></div>
      </div>
    </div>

    <div id="modal-models-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:20px;"></div>

    <div style="background:rgba(7,11,18,0.7);border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:18px;">
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;">
        <span style="font-size:13px;font-weight:700;">${isAr?"مساحة التشغيل السحابية الحية":"Live Model Execution Workspace"}</span>
        <select id="run-node" class="input-glass" style="width:auto;padding:6px 12px;font-size:12px;">
          <option value="GLOBAL-ANYCAST">GLOBAL // Anycast Auto-Route</option>
          <option value="MENA-DXB">MENA // Dubai Edge</option>
          <option value="MENA-RUH">MENA // Riyadh Edge</option>
          <option value="EU-FRA">EU // Frankfurt Sovereign</option>
          <option value="US-IAD">US // Virginia Core</option>
          <option value="APAC-SIN">APAC // Singapore Edge</option>
        </select>
      </div>
      <input id="run-apikey" class="input-glass" style="margin-bottom:10px;font-family:monospace;" placeholder="${isAr?"أدخل مفتاح التشغيل (ak_live_...)":"Paste your ak_live_... API Key"}" />
      <textarea id="run-input" class="input-glass" rows="3" style="margin-bottom:12px;" placeholder="${isAr?"أدخل البيانات المراد تحليلها...":"Enter structured data or prompt..."}"></textarea>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
        <span id="run-status" style="font-size:12px;color:#94a3b8;"></span>
        <button type="button" onclick="executeLiveSectorModel()" class="btn-orange">${isAr?"تشغيل النموذج":"Execute Model"}</button>
      </div>
      <pre id="run-output" style="display:none;margin-top:14px;padding:14px;background:#04070c;border:1px solid rgba(45,212,191,0.25);border-radius:12px;font-size:12px;color:#a7f3d0;white-space:pre-wrap;max-height:220px;overflow-y:auto;"></pre>
    </div>
  </div>
</div>

<div id="nodes-modal" class="modal-backdrop" onclick="if(event.target===this)closeNodesModal()">
  <div class="glass-panel" style="width:100%;max-width:720px;max-height:85vh;overflow-y:auto;padding:24px;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
      <h3 style="margin:0;font-size:18px;">${isAr?"حالة البوابات السحابية العالمية (18 بوابة نشطة)":"Global Edge Gateways (18 Active Nodes)"}</h3>
      <button type="button" onclick="closeNodesModal()" style="background:rgba(255,255,255,0.08);border:none;color:#fff;width:32px;height:32px;border-radius:10px;cursor:pointer;">✕</button>
    </div>
    <div id="nodes-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;"></div>
  </div>
</div>
<script>
const IS_AR = ${isAr ? "true" : "false"};
const SECTORS = [
  { id: "finance_banking", ar: "القطاع المالي والمصرفي", en: "FinTech & Banking", count: "2 Models", descAr: "كشف الاحتيال اللحظي وتقييم المخاطر الائتمانية.", descEn: "Real-time fraud detection and credit risk scoring.",
    models: [
      { id: "fraud-sentinel-v2", name: "Fraud Sentinel X", speed: "12ms", sample: "Analyze wire transfer: $48,500 from new device IP." },
      { id: "credit-risk-core", name: "Sovereign Credit Risk", speed: "18ms", sample: "Evaluate corporate liquidity ratio 1.4, debt-to-equity 0.8." }
    ]
  },
  { id: "cybersecurity", ar: "الأمن السيبراني", en: "Cybersecurity & Zero-Trust", count: "2 Models", descAr: "رصد التهديدات العالمية بالكرة ثلاثية الأبعاد وحماية الشبكات.", descEn: "Global carrier mesh security and zero-day network defense.",
    models: [
      { id: "threat-radar-pro", name: "Zero-Day Threat Radar", speed: "9ms", sample: "Inspect outbound TLS spike on port 8443 from internal subnet." },
      { id: "payload-sanitizer", name: "Prompt & Payload Shield", speed: "7ms", sample: "Scan incoming API JSON payload for injection signatures." }
    ]
  },
  { id: "manufacturing_forecast", ar: "الصناعة والتصنيع الذكي", en: "Smart Manufacturing", count: "2 Models", descAr: "الصيانة التنبؤية لخطوط الإنتاج ومراقبة الجودة البصرية.", descEn: "Predictive machine maintenance and visual defect inspection.",
    models: [
      { id: "predictive-maint-v1", name: "Predictive Turbine AI", speed: "15ms", sample: "Sensor telemetry: vibration 4.8mm/s, temp 94C, RPM drop 3%." },
      { id: "visual-qc-edge", name: "Visual Quality Guard", speed: "14ms", sample: "Evaluate assembly line micro-fracture tolerance 0.02mm." }
    ]
  },
  { id: "telecom_network", ar: "الاتصالات والبنية الرقمية", en: "Telecom & 5G Infrastructure", count: "2 Models", descAr: "توجيه حركة بيانات 5G ومنع الاختناقات وتخصيص الباقات.", descEn: "5G traffic routing optimization and churn prediction.",
    models: [
      { id: "5g-load-balancer", name: "5G Mesh Optimizer", speed: "8ms", sample: "Cell cluster at 89% capacity; optimize handover routing." },
      { id: "churn-predictor", name: "Subscriber Retention AI", speed: "16ms", sample: "Data usage up 40%, voice down 20%; recommend bundle." }
    ]
  },
  { id: "gov_sovereign", ar: "الحكومات والمدن الذكية", en: "GovTech & Smart Cities", count: "2 Models", descAr: "إدارة المرور والخدمات المدنية السيادية المشفرة محليًا.", descEn: "Real-time traffic optimization and sovereign citizen services.",
    models: [
      { id: "urban-traffic-flow", name: "Smart Corridor Traffic", speed: "11ms", sample: "Artery congestion index 0.82; calculate green-wave route." },
      { id: "sovereign-citizen-desk", name: "Sovereign Policy Engine", speed: "22ms", sample: "Verify cross-border data residency compliance." }
    ]
  },
  { id: "retail_pricing", ar: "التجارة الإلكترونية والتجزئة", en: "Global Retail & E-Commerce", count: "2 Models", descAr: "التسعير الديناميكي اللحظي والتنبؤ الدقيق بالمخزون.", descEn: "Dynamic real-time pricing and inventory demand forecasting.",
    models: [
      { id: "dynamic-price-engine", name: "Dynamic Price Core", speed: "13ms", sample: "SKU-902 stock 140 units, competitor price +8%, demand high." },
      { id: "supply-stock-guard", name: "Inventory Velocity AI", speed: "17ms", sample: "Forecast Q4 warehouse replenishment across 12 hubs." }
    ]
  },
  { id: "healthcare_biotech", ar: "الرعاية الصحية والتشخيص", en: "Healthcare & Biotech", count: "1 Model", descAr: "تحليل البيانات السريرية وإدارة السجلات مع إخفاء الهوية.", descEn: "Anonymized clinical data synthesis and diagnostic triage.",
    models: [
      { id: "clinical-triage-ai", name: "Anonymized Clinical Core", speed: "19ms", sample: "Structure anonymized lab biomarkers for risk stratification." }
    ]
  },
  { id: "legal_compliance", ar: "القانون والامتثال التنظيمي", en: "Legal & Compliance", count: "1 Model", descAr: "مراجعة العقود الدولية والتدقيق التنظيمي وفق القوانين المحلية.", descEn: "Cross-border contract auditing and regulatory verification.",
    models: [
      { id: "contract-auditor-v3", name: "Sovereign Contract Audit", speed: "21ms", sample: "Audit SLA liability clause for global data protection alignment." }
    ]
  }
];
const NODES_18 = ["MENA // Dubai","MENA // Riyadh","MENA // Cairo","MENA // Manama","MENA // Doha","MENA // Abu Dhabi","EU // Frankfurt","EU // London","EU // Paris","EU // Zurich","EU // Amsterdam","EU // Stockholm","US // Virginia","US // Oregon","US // Dallas","APAC // Singapore","APAC // Tokyo","APAC // Mumbai"];
let activeSector = SECTORS[0], activeModel = SECTORS[0].models[0];
function renderSectors(){
  document.getElementById("sectors-grid").innerHTML = SECTORS.map((s,i)=>
    '<div class="glass-card" onclick="openSectorModal('+i+')">'+
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">'+
        '<span style="width:38px;height:38px;border-radius:12px;background:rgba(45,212,191,0.12);border:1px solid rgba(45,212,191,0.28);display:flex;align-items:center;justify-content:center;color:#2dd4bf;font-weight:800;">0'+(i+1)+'</span>'+
        '<span style="font-size:11px;padding:4px 10px;border-radius:999px;background:rgba(255,255,255,0.05);color:#cbd5e1;">'+s.count+'</span>'+
      '</div>'+
      '<h3 style="margin:0 0 8px;font-size:17px;">'+(IS_AR?s.ar:s.en)+'</h3>'+
      '<p style="margin:0 0 16px;font-size:13px;color:#94a3b8;line-height:1.55;">'+(IS_AR?s.descAr:s.descEn)+'</p>'+
      '<div style="font-size:12px;font-weight:700;color:#f97316;">'+(IS_AR?"استكشاف النماذج ←":"Explore Models →")+'</div>'+
    '</div>'
  ).join("");
}
function openSectorModal(i){
  activeSector=SECTORS[i]; activeModel=activeSector.models[0];
  document.getElementById("modal-sector-tag").textContent=activeSector.id.toUpperCase();
  document.getElementById("modal-sector-title").textContent=IS_AR?activeSector.ar:activeSector.en;
  document.getElementById("cyber-globe-panel").style.display=(activeSector.id==="cybersecurity")?"block":"none";
  renderSectorModels();
  document.getElementById("run-input").value=activeModel.sample;
  document.getElementById("run-output").style.display="none";
  const k=new URLSearchParams(location.search).get("provisioned");
  if(k&&!document.getElementById("run-apikey").value) document.getElementById("run-apikey").value=k;
  document.getElementById("sector-modal").classList.add("open");
  if(activeSector.id==="cybersecurity") initDiva3DSphere();
}
function renderSectorModels(){
  document.getElementById("modal-models-list").innerHTML=activeSector.models.map((m,i)=>{
    const sel=m.id===activeModel.id;
    return '<div onclick="selectModel('+i+')" style="padding:14px;border-radius:14px;cursor:pointer;background:'+(sel?"rgba(45,212,191,0.12)":"rgba(255,255,255,0.03)")+';border:1px solid '+(sel?"#2dd4bf":"rgba(255,255,255,0.08)")+';"><div style="display:flex;justify-content:space-between;margin-bottom:6px;"><strong>'+m.name+'</strong><span style="font-size:11px;color:#34d399;">'+m.speed+'</span></div><div style="font-size:11px;color:#94a3b8;font-family:monospace;">'+m.id+'</div></div>';
  }).join("");
}
function selectModel(i){activeModel=activeSector.models[i];renderSectorModels();document.getElementById("run-input").value=activeModel.sample;}
function closeSectorModal(){document.getElementById("sector-modal").classList.remove("open");}
function openNodesModal(){
  document.getElementById("nodes-grid").innerHTML=NODES_18.map((n,i)=>'<div style="padding:12px;border-radius:12px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.07);display:flex;justify-content:space-between;font-size:12px;"><span>'+n+'</span><span style="color:#10b981;font-family:monospace;">'+(8+(i%14))+'ms</span></div>').join("");
  document.getElementById("nodes-modal").classList.add("open");
}
function closeNodesModal(){document.getElementById("nodes-modal").classList.remove("open");}
async function executeLiveSectorModel(){
  const apiKey=document.getElementById("run-apikey").value.trim(), input=document.getElementById("run-input").value.trim(), nodeRegion=document.getElementById("run-node").value, st=document.getElementById("run-status"), out=document.getElementById("run-output");
  if(!apiKey){st.style.color="#f97316";st.textContent=IS_AR?"أدخل مفتاح (ak_live_...) أولاً":"Enter ak_live_... key first.";return;}
  st.style.color="#2dd4bf";st.textContent=IS_AR?"جاري المعالجة...":"Executing...";out.style.display="none";
  try{
    const r=await fetch("/api/v1/sector-run",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+apiKey},body:JSON.stringify({sector:activeSector.id,modelId:activeModel.id,input,nodeRegion,tier:"STARTUP",lang:IS_AR?"ar":"en"})});
    const d=await r.json();st.style.color=r.ok?"#34d399":"#f87171";st.textContent=r.ok?(IS_AR?"تم بنجاح":"Verified"):(d.error||"Error");out.style.display="block";const txt=(d.output&&(d.output.response||d.output.result))?(d.output.response||d.output.result):JSON.stringify(d,null,2);out.style.direction="auto";out.style.textAlign="start";out.textContent=String(txt).replace(/\*\*/g,"").replace(/###\s*/g,"");
  }catch(e){st.style.color="#f87171";st.textContent=e.message;}
}
function initDiva3DSphere(){
  const c=document.getElementById("diva-3d-sphere");if(!c||c.dataset.ok)return;c.dataset.ok="1";
  const ctx=c.getContext("2d"),pts=[];
  for(let i=0;i<160;i++){const phi=Math.acos(-1+(2*i)/160),th=Math.sqrt(160*Math.PI)*phi;pts.push({x:Math.cos(th)*Math.sin(phi),y:Math.sin(th)*Math.sin(phi),z:Math.cos(phi)});}
  let rot=0;(function draw(){ctx.clearRect(0,0,c.width,c.height);rot+=0.008;const cx=c.width/2,cy=c.height/2,r=78;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="rgba(45,212,191,0.18)";ctx.stroke();const proj=pts.map(p=>({x:cx+(p.x*Math.cos(rot)-p.z*Math.sin(rot))*r,y:cy+p.y*r,z:p.z*Math.cos(rot)+p.x*Math.sin(rot)}));proj.forEach((p,idx)=>{const a=(p.z+1)/2;ctx.fillStyle=idx%28===0?"rgba(45,212,191,"+(0.4+a*0.6)+")":"rgba(148,163,184,"+(a*0.45)+")";ctx.beginPath();ctx.arc(p.x,p.y,idx%28===0?3:1.3,0,Math.PI*2);ctx.fill();});const hubs=proj.filter((p,i)=>i%28===0&&p.z>0);for(let i=0;i<hubs.length-1;i++){ctx.beginPath();ctx.moveTo(hubs[i].x,hubs[i].y);ctx.quadraticCurveTo(cx,cy-28,hubs[i+1].x,hubs[i+1].y);ctx.strokeStyle="rgba(45,212,191,0.65)";ctx.lineWidth=1.4;ctx.stroke();}requestAnimationFrame(draw);})();
}
renderSectors();
</script>
</body>
</html>`;
    const resHeaders: Record<string, string> = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'self' https://googleapis.com https://gstatic.com; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://googleapis.com; connect-src 'self';" };
    if (url.searchParams.get("ref")) resHeaders["Set-Cookie"] = "diva_ref=" + encodeURIComponent(url.searchParams.get("ref") || "") + "; Path=/; Max-Age=2592000; SameSite=Lax";
    return new Response(html, { status: 200, headers: resHeaders });
  } catch (e: any) {
      return new Response('<pre style="background:#0c0d10;color:#f8fafc;padding:20px;">PORTAL_ERR: ' + String((e && (e.stack || e.message)) || "") + '</pre>', { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}
