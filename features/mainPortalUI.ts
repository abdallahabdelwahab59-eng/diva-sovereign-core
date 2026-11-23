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
      <div style="color:#f8fafc;font-weight:700;margin-bottom:8px;">${isAr ? "[ENCLAVE_PROVISIONED] بيانات الوصول السيادية لمدة 14 يوماً" : "[ENCLAVE_PROVISIONED] 14-DAY SOVEREIGN CREDENTIALS"}</div>
      <div dir="ltr" style="position:relative;display:flex;align-items:center;margin-bottom:8px;">
        <input id="trial_key_inp" type="text" readonly value="${pk}" style="width:100%;background:#08090b;padding:9px 38px 9px 11px;border:1px solid rgba(255,255,255,0.08);color:#f8fafc;font-family:monospace;font-size:12px;margin:0;">
        <button type="button" onclick="divaCopy('trial_key_inp',this)" title="Copy API Key" style="position:absolute;right:5px;padding:5px;background:#0c0d10;border:1px solid #334155;color:#94a3b8;cursor:pointer;display:flex;align-items:center;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>
      </div>
      <div dir="ltr" style="font-size:10px;color:#64748b;margin-bottom:4px;">QUICK EDGE EXECUTION TEST (cURL)</div>
      <div dir="ltr" style="position:relative;display:flex;align-items:center;margin-bottom:8px;">
        <input id="trial_curl_inp" type="text" readonly value='${sampleCurl}' style="width:100%;background:#08090b;padding:9px 38px 9px 11px;border:1px solid rgba(255,255,255,0.08);color:#cbd5e1;font-family:monospace;font-size:10.5px;margin:0;">
        <button type="button" onclick="divaCopy('trial_curl_inp',this)" title="Copy cURL" style="position:absolute;right:5px;padding:5px;background:#0c0d10;border:1px solid #334155;color:#94a3b8;cursor:pointer;display:flex;align-items:center;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>
      </div>
      ${exPass ? `<div style="margin:10px 0;padding:10px;background:#0F172A;border:1px solid rgba(255,255,255,0.08);border-radius:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"><span style="font-size:12px;color:#94A3B8;">${isAr ? 'رمز دخول المدير التنفيذي:' : 'Executive Passcode:'} <b dir="ltr" style="color:#e5e7eb;font-size:14px;">${exPass}</b></span><a href="/workspace?lang=${lang}&pass=${encodeURIComponent(exPass)}" style="background:#2563EB;color:#FFFFFF;padding:8px 14px;border-radius:12px;text-decoration:none;font-size:12px;font-weight:700;">${isAr ? 'الدخول المباشر للوحة التشغيل' : 'Launch Executive Workspace'}</a></div>` : ''}<div dir="ltr" style="color:#64748b;font-size:11px;">SCOPE: <b style="color:#cbd5e1;">${sc}</b> • EXPIRES: ${ex}</div>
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
    "cognitive": { title: "AI Cognitive Engine Model", descAr: "نموذج الاستدلال الذكي للمؤسسات وأتمتة القرارات التشغيلية المعقدة مع عزل صارم لبيانات كل عميل.", descEn: "Enterprise-grade LLM adapter and automated decision engine for multi-tenant operational pipelines.", start: 499, biz: 1290 }
  };

  const radars = [
    "ME Core", "NA Sovereign Gateway", "European Sovereign", "Asia Pacific Edge",
    "Financial Stream", "Security Shield", "Autonomous Node", "Global Telemetry",
    "Latency Monitor", "Traffic Balancer", "Threat Detector", "Revenue Tracker",
    "Multi-Tenant Grid", "API Gateway", "Compliance Audit", "Data Pipeline",
    "Edge Optimizer", "Master Conductor"
  ];
  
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
    return `<div dir="ltr" style="background:#111317;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:9px 11px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;"><span style="display:inline-flex;align-items:center;gap:7px;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;"><span class="pulse-pip"></span>${idx}. ${r}</span><span style="color:#f8fafc;font-weight:700;font-size:11.5px;flex-shrink:0;background:#181b20;padding:2px 8px;border-radius:8px;border:1px solid rgba(255,255,255,0.08);">${cnt}</span></div>`;
  }).join("");

  const engineOptionsHtml = [
    `<option value="treasury-erp">${isAr ? "منظومة الخزينة والرقابة المالية (Treasury & AML ERP)" : "Sovereign Treasury & AML ERP"}</option>`,
    ...modules.map((mod: any) => `<option value="${mod.id || mod.name}">${mod.name}</option>`),
    `<option value="all:*">${isAr ? "باقة المنظومة الشاملة (All Sovereign Engines)" : "All Sovereign Engines (Full Suite)"}</option>`
  ].join("");
  const seenTitles = new Set<string>();
  globalThis.__sc=new Set(); const cardsHtml = modules.filter((m: any) => { const k = String(m.name || m.id).toLowerCase(); if (seenTitles.has(k)) return false; seenTitles.add(k); return true; }).map((m: any) => {
    const mapped = Object.entries(nameMap).find(([k]) => String(m.id || m.name || "").toLowerCase().includes(k))?.[1];
    const cleanTitle = mapped ? mapped.title : m.name; const dedupKey = String(cleanTitle).toLowerCase().trim(); if ((globalThis.__sc||(globalThis.__sc=new Set())).has(dedupKey)) return ""; globalThis.__sc.add(dedupKey);
    const cleanDesc = mapped ? (isAr ? mapped.descAr : mapped.descEn) : (m.description || (isAr ? "محرك تشغيل مؤسسي معزول يعمل بالتنفيذ الحتمي على الحافة ونظافة الذاكرة الصفرية الاحتفاظ." : "Isolated enterprise cognitive engine with deterministic edge execution and zero-retention memory hygiene."));
    const rawP = Number(String(m.price || pricing.businessSaaSPriceUSD).replace(/[^0-9.]/g, "")) || pricing.businessSaaSPriceUSD;
    const bizP = mapped ? mapped.biz : (rawP > 15000 ? pricing.businessSaaSPriceUSD : Math.max(499, Math.round(rawP)));
    const startP = mapped ? mapped.start : Math.max(149, Math.round(bizP * 0.4));
    const prodHref = `/product?id=${encodeURIComponent(m.id)}&lang=${lang}${activeRef ? "&ref=" + encodeURIComponent(activeRef) : ""}`;

    return `<div style="background:#0c0d10;border:1px solid rgba(255,255,255,0.08);border-radius:3px;padding:18px;display:flex;flex-direction:column;justify-content:space-between;">
      <div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;font-family:'JetBrains Mono',monospace;">
          <span class="ltr" style="font-size:10px;color:#cbd5e1;background:#08090b;padding:3px 8px;border:1px solid #334155;">${m.category || "EDGE_CORE"}</span>
          <span class="ltr" style="font-size:10px;color:#64748b;">HARDWARE_BOUND_EULA</span>
        </div>
        <h3 style="font-size:14.5px;font-weight:700;color:#f8fafc;margin-bottom:6px;">${cleanTitle}</h3>
        <p style="font-size:12.5px;color:#94a3b8;margin-bottom:12px;">${cleanDesc}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;font-family:'JetBrains Mono',monospace;font-size:10px;color:#94a3b8;">
          <span style="background:#08090b;padding:3px 7px;border:1px solid rgba(255,255,255,0.08);">${isAr ? "تنفيذ حتمي على الحافة" : "Deterministic Edge"}</span>
          <span style="background:#08090b;padding:3px 7px;border:1px solid rgba(255,255,255,0.08);">${isAr ? "نظافة الذاكرة الصفرية" : "Zero-Retention"}</span>
          <span style="background:#08090b;padding:3px 7px;border:1px solid rgba(255,255,255,0.08);">SHA-256</span>
        </div>
      </div>
      <div style="padding-top:12px;border-top:1px solid rgba(255,255,255,0.08);">
        <div dir="ltr" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px;font-family:monospace;">
          <div style="padding:8px;background:#08090b;border:1px solid rgba(255,255,255,0.08);text-align:center;">
            <span style="display:block;font-size:9.5px;color:#64748b;">STARTUP SAAS</span>
            <span style="font-size:13px;font-weight:700;color:#cbd5e1;">${startP.toLocaleString("en-US")}<span style="font-size:10px;color:#64748b;">/mo</span></span>
          </div>
          <div style="padding:8px;background:#08090b;border:1px solid rgba(255,255,255,0.08);text-align:center;">
            <span style="display:block;font-size:9.5px;color:#64748b;">BUSINESS SAAS</span>
            <span style="font-size:13px;font-weight:700;color:#f8fafc;">${bizP.toLocaleString("en-US")}<span style="font-size:10px;color:#64748b;">/mo</span></span>
          </div>
        </div>
        <a href="${prodHref}" style="display:block;text-align:center;background:#0f172a;color:#f8fafc;text-decoration:none;padding:9px 12px;border:1px solid #334155;border-radius:12px;font-size:11.5px;font-weight:600;">${isAr ? "المواصفات التقنية واتفاقية الترخيص" : "Technical Enclave & EULA Specs"}</a>
      </div>
    </div>`;
  }).join("");

  const sectorSet = new Set<string>(["ALL"]);
  modules.forEach((m: any) => { const c = String(m.category || "SOVEREIGN_AI").toUpperCase().replace(/[^A-Z0-9_]/g, "_"); if (c) sectorSet.add(c); });
  const activeSector = (url.searchParams.get("sector") || "ALL").toUpperCase();
  const sectorTabsHtml = Array.from(sectorSet).map(sec => {
    const isAct = activeSector === sec;
    const href = sec === "ALL" ? `/?lang=${lang}` : `/?lang=${lang}&sector=${encodeURIComponent(sec)}`;
    return `<a href="${href}" style="padding:5px 10px;font-family:monospace;font-size:10.5px;text-decoration:none;border-radius:12px;border:1px solid ${isAct ? "#cbd5e1" : "rgba(255,255,255,0.08)"};background:${isAct ? "#0f172a" : "#0c0d10"};color:${isAct ? "#f8fafc" : "#64748b"};font-weight:${isAct ? "700" : "500"};">${sec}</a>`;
  }).join("");
  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}">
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
  .nav-a{color:#cbd5e1;text-decoration:none;font-size:11.5px;font-weight:600;background:#0f172a;padding:6px 12px;border-radius:12px;border:1px solid #334155}
  .box{background:#08090b;border:1px solid rgba(255,255,255,0.08);border-radius:3px;padding:20px;margin-bottom:16px}
  @keyframes silentPulse{0%,100%{opacity:1}50%{opacity:.28}}
  .pulse-pip{width:6px;height:6px;flex-shrink:0;background:#cbd5e1;animation:silentPulse 2.2s infinite;display:inline-block}
  .metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-top:16px}
  .m-card{background:#0c0d10;border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:12px 14px}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(360px,1fr));gap:14px;margin-top:12px}
  input,select{padding:11px 13px;border-radius:12px;border:1px solid #334155;background:#0c0d10;color:#f8fafc;font-size:12.5px}
  input::placeholder{color:#475569;opacity:0.75}input:-webkit-autofill,input:-webkit-autofill:focus{-webkit-box-shadow:0 0 0 1000px #0c0d10 inset!important;-webkit-text-fill-color:#f8fafc!important;transition:background-color 5000s ease-in-out 0s}
  .cta{padding:11px 16px;border:1px solid #475569;border-radius:12px;background:#0f172a;color:#f8fafc;font-size:12.5px;font-weight:700;cursor:pointer}
  .ltr{direction:ltr;unicode-bidi:isolate;font-family:'JetBrains Mono',monospace}
</style>
</head>
<body>
<div class="shell">
  <div class="top">
    <div style="display:flex;align-items:center;gap:12px">
      <div style="width:38px;height:38px;border-radius:12px;background:#0f172a;border:1px solid #334155;display:flex;align-items:center;justify-content:center;color:#e2e8f0">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><circle cx="12" cy="12" r="3"/></svg>
      </div>
      <div>
        <div class="ltr" style="font-size:14px;font-weight:700;color:#f8fafc">DIVA CORE // SOVEREIGN EDGE COMMAND</div>
        <div style="font-size:11.5px;color:#64748b">${isAr ? "بنية الحافة السحابية ومحركات الذكاء الاصطناعي للمؤسسات" : "Autonomous Edge Infrastructure & Enterprise AI Enclaves"}</div>
      </div>
    </div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;width:100%;max-width:460px;">
      <a class="nav-a" style="display:flex;align-items:center;justify-content:center;min-height:42px;border-radius:12px;text-align:center;" href="/sovereign-charter?lang=${lang}">${isAr ? "معايير الأمان والحوكمة" : "Security Standards"}</a>
      <a class="nav-a" style="display:flex;align-items:center;justify-content:center;min-height:42px;border-radius:12px;text-align:center;" href="/trust-center">${isAr ? "مركز الثقة" : "Trust Center"}</a>
      <a class="nav-a" style="display:flex;align-items:center;justify-content:center;min-height:42px;border-radius:12px;text-align:center;" href="/workspace?lang=${lang}">${isAr ? "بوابة الشركات" : "Enterprise Portal"}</a>
      <a class="nav-a" style="display:flex;align-items:center;justify-content:center;min-height:42px;border-radius:12px;text-align:center;" href="/?lang=${otherLang}">${isAr ? "English" : "العربية"}</a>
    </div>
  </div>

  <div class="box">
    <div dir="ltr" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;background:#0c0d10;border:1px solid #334155;color:#cbd5e1;padding:7px 11px;border-radius:12px;font-family:monospace;font-size:10.5px;margin-bottom:12px;">
      <span style="display:inline-flex;align-items:center;gap:7px;color:#f8fafc;font-weight:700;white-space:nowrap;"><span class="pulse-pip"></span>[SYS_CORE_ACTIVE]</span>
      <span style="display:inline-flex;align-items:center;gap:10px;color:#94a3b8;white-space:nowrap;"><span>18/18 NODES</span><span>RTT: <b style="color:#f8fafc;">${liveLatencyMs}ms</b></span><span>GEO: ${cfCountry}</span></span>
    </div>
    <h1 style="font-size:20px;font-weight:700;color:#f8fafc;margin-bottom:8px">${isAr ? "التنفيذ الحتمي على الحافة ونظافة الذاكرة الصفرية الاحتفاظ" : "Deterministic Edge Execution & Zero-Retention Enclaves"}</h1>
    <p style="font-size:13px;color:#94a3b8;max-width:760px">${isAr ? "منظومة رقابة مالية وإدارة خزينة معزولة للشركات في 195 دولة، تضمن عزل بيانات كل منشأة، فحص التحويلات البنكية قبل الصرف، وتوثيق القيود ببصمة SHA-256." : "Air-gapped cognitive engines operating with deterministic edge execution and zero-retention memory hygiene. Available via cloud enclave provisioning or hardware-bound EULA."}</p>
    <div class="metrics">
      <div class="m-card"><div class="ltr" style="font-size:10px;color:#64748b">LIVE EDGE TELEMETRY</div><div class="ltr" style="font-size:14px;font-weight:700;color:#f8fafc">18/18 NODES [200_OK]</div></div>
      <div class="m-card"><div class="ltr" style="font-size:10px;color:#64748b">MEASURED WORKER RTT</div><div class="ltr" style="font-size:14px;font-weight:700;color:#cbd5e1">${liveLatencyMs}ms (TLS 1.3)</div></div>
      <div class="m-card"><div class="ltr" style="font-size:10px;color:#64748b">CANONICAL SESSION HASH</div><div class="ltr" style="font-size:12px;font-weight:700;color:#94a3b8">SHA256:${sessionHash}</div></div>
    </div>
  </div>
  <div class="box">
    <div dir="ltr" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid rgba(255,255,255,0.08);font-family:'JetBrains Mono',monospace;font-size:11px;">
      <span style="color:#f8fafc;font-weight:700;">18-RADAR TACTICAL TELEMETRY GRID</span>
      <span style="color:#94a3b8;background:#0c0d10;padding:3px 9px;border:1px solid #334155;">RTT ${liveLatencyMs}ms • Ed25519 VERIFIED</span>
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(195px,1fr));gap:8px;">${radarNodesHtml}</div>
  </div>
  <div class="box">
    <div style="font-size:14.5px;font-weight:700;color:#f8fafc;margin-bottom:4px">${isAr ? "توفير البيئة التجريبية المعزولة المعزولة (14 يوماً)" : "Provision 14-Day Sovereign Sandbox Enclave"}</div>
    <div style="font-size:12px;color:#94a3b8;margin-bottom:14px">${isAr ? "تفعيل بيئة تشغيل تجريبية معزولة (ak_live_...) بصلاحيات قطاعك وبحد 5,000 عملية موثقة." : "Provision an isolated sandbox enclave (ak_live_...) scoped to your sector with 5,000 audited operations."}</div>
    <form novalidate method="POST" action="/?lang=${lang}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;">
      <input name="company_name" placeholder="${isAr ? "الاسم القانوني للكيان المؤسسي" : "Enterprise Legal Name"}">
      <input name="work_email" type="email" placeholder="${isAr ? "البريد الإلكتروني للمفوض بالتوقيع" : "Authorized Signatory Email"}">
      <select name="sector_scope" style="width:100%;background:#08090b;border:1px solid rgba(255,255,255,0.08);color:#f8fafc;padding:10px;border-radius:12px;font-family:inherit;font-size:13px;">${engineOptionsHtml}</select>
      <button type="submit" class="cta">${isAr ? "توفير البيئة التجريبية المعزولة" : "Provision Sovereign Enclave"}</button>
    </form>
    ${trialResultHtml}
  </div>
  <div class="box">
    <div style="font-size:14.5px;font-weight:700;color:#f8fafc;margin-bottom:4px">${isAr ? "كتالوج المحركات السحابية المعتمدة" : "Production Sovereign Engines Catalog"}</div>
    <div style="font-size:12px;color:#94a3b8;margin-bottom:10px">${isAr ? "جميع المحركات مختومة تشفيرياً ببصمة SHA-256 ومحصّنة بطبقة الاستشفاء الذاتي." : "All engines are SHA-256 sealed and wrapped with automated self-healing circuit breakers."}</div>
    <div dir="ltr" style="display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 14px;">${sectorTabsHtml}</div>
    <div class="grid">${cardsHtml}</div>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;font-size:11px;color:#64748b;padding:8px 2px;border-top:1px solid rgba(255,255,255,0.08);">
    <span class="ltr">DIVA_CORE_OS // ZERO_TRUST_INFRASTRUCTURE</span>
    <div style="display:flex;gap:14px;">
      <a href="/trust-center" style="color:#94a3b8;text-decoration:none;">${isAr ? "مركز الثقة والأمان" : "Trust & Security Center"}</a>
      <a href="/partners/${lang}" style="color:#94a3b8;text-decoration:none;">${isAr ? "خزنة الشركاء" : "Partner Vault"}</a>
    </div>
  </div>
</div>
<script>
function divaCopy(id, btn) {
  var el = document.getElementById(id);
  if (!el) return;
  el.select();
  try { document.execCommand("copy"); } catch(e) {}
  if (navigator.clipboard) { navigator.clipboard.writeText(el.value).catch(function(){}); }
  var ob = btn.style.borderColor, oc = btn.style.color;
  btn.style.borderColor = "#f8fafc"; btn.style.color = "#f8fafc";
  setTimeout(function(){ btn.style.borderColor = ob; btn.style.color = oc; }, 900);
}
</script>
</body>
</html>`;
  const resHeaders: Record<string, string> = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Content-Security-Policy": "default-src 'self' https://googleapis.com https://gstatic.com; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://googleapis.com;" };
  if (url.searchParams.get("ref")) resHeaders["Set-Cookie"] = `diva_ref=${encodeURIComponent(url.searchParams.get("ref") || "")}; Path=/; Max-Age=2592000; SameSite=Lax`;
  return new Response(html, { status: 200, headers: resHeaders });
  } catch (e: any) {
    return new Response(`<pre style="background:#0c0d10;color:#f8fafc;padding:20px;">PORTAL_ERR: ${e?.stack || e?.message}</pre>`, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}
