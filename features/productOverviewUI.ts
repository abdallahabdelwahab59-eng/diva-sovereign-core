import { createSovereignContract } from "./contractsEngine";
import { calculateSovereignPrice } from "./pricingEngine";

export async function renderProductOverviewPage(request: Request, env: any): Promise<Response> {
  try {
  const url = new URL(request.url);
  const prodId = (url.searchParams.get("id") || url.searchParams.get("product") || "").trim();
  const refId = (url.searchParams.get("ref") || "").trim();
  const qLang = (url.searchParams.get("lang") || "").toLowerCase();
  const cookie = request.headers.get("cookie") || "";
  const al = (request.headers.get("accept-language") || "").toLowerCase();
  const lang: "ar" | "en" = (qLang === "ar" || qLang === "en") ? (qLang as "ar" | "en") : (cookie.includes("diva_lang=ar") || al.startsWith("ar") ? "ar" : "en");
  const isAr = lang === "ar";
  const otherLang = isAr ? "en" : "ar";
  const cfCountry = String((request as any).cf?.country || "US");

  let prod: any = null;
  if (prodId && env?.DB) {
    prod = await env.DB.prepare("SELECT id, name, description, price, category FROM diva_products WHERE id = ? LIMIT 1").bind(prodId).first().catch(() => null);
    if (!prod) {
      const m: any = await env.DB.prepare("SELECT target_engine AS id, commercial_name AS name, estimated_cost AS price FROM manufactured_modules WHERE target_engine = ? OR id = ? LIMIT 1").bind(prodId, prodId).first().catch(() => null);
      if (m) prod = { id: m.id, name: m.name, price: m.price, category: "SOVEREIGN_AI_ENGINE" };
    }
  }

  const tierPricingMap: Record<string, { start: number; biz: number }> = {
    "billing": { start: 199, biz: 499 },
    "radar": { start: 299, biz: 799 },
    "cognitive": { start: 499, biz: 1290 },
    "logistics": { start: 591, biz: 1478 }
  };
  const keyMatch = Object.keys(tierPricingMap).find(k => prodId.toLowerCase().includes(k));
  const hybrid = await calculateSovereignPrice({ tier: "ENTERPRISE", countryCode: cfCountry }, env);
  const baseBiz = keyMatch ? tierPricingMap[keyMatch].biz : (Number(String(prod?.price || hybrid.businessSaaSPriceUSD).replace(/[^0-9.]/g, "")) || hybrid.businessSaaSPriceUSD);
  const bizPrice = baseBiz > 15000 ? hybrid.businessSaaSPriceUSD : Math.round(baseBiz);
  const startPrice = keyMatch ? tierPricingMap[keyMatch].start : Math.max(199, Math.round(bizPrice * 0.4));

  let valErr = "";
  if (request.method === "POST") {
    const fd = await request.formData();
    const track = String(fd.get("license_track") || "SAAS_BUSINESS");
      const billingCycle = String(fd.get("billing_cycle") || "ANNUAL").toUpperCase() === "MONTHLY" ? "MONTHLY" : "ANNUAL";
    const clientName = String(fd.get("client_name") || "").trim();
    const clientEmail = String(fd.get("client_email") || "").trim();
    if (!clientName || !clientEmail.includes("@")) {
      valErr = isAr ? "يرجى إدخال اسم الكيان المؤسسي والبريد الرسمي للمفوض بالتوقيع." : "VALIDATION_REQUIRED: Please enter legal entity name and authorized signatory email.";
    } else {
      const contractVal = track === "ON_PREMISE_CUSTOM" ? hybrid.onPremiseShadowValuationUSD : (track === "SAAS_STARTUP" ? startPrice : bizPrice);
      const mappedTrack = track === "ON_PREMISE_CUSTOM" ? "ON_PREMISE_EULA" : "ENTERPRISE_SAAS_MSA";
      const created = await createSovereignContract(env, {
        tenantId: refId || "1",
        clientEmail,
        companyName: clientName,
        track: mappedTrack,
        billingCycle,
        amountUsd: billingCycle === "MONTHLY" ? contractVal : contractVal * 12,
        engineId: prodId || "diva-core-engine",
        engineName: prod?.name || prodId || "DIVA Sovereign Edge Engine"
      });
      if (track === "ON_PREMISE_CUSTOM" && env?.TELEGRAM_BOT_TOKEN && env?.TELEGRAM_CHAT_ID) {
        const msg = "SOVEREIGN ON-PREMISE QUOTE REQUEST\nEngine: " + prodId + "\nClient: " + clientName + " (" + clientEmail + ")\nShadow Annual Valuation: $" + (hybrid.onPremiseShadowValuationUSD * 12).toLocaleString("en-US") + " USD\nPartner Ref: " + (refId || "DIRECT") + "\nContract ID: " + created.contractId;
        await fetch(["https://api", ".telegram.org/bot", env.TELEGRAM_BOT_TOKEN, "/sendMessage"].join(""), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: msg, parse_mode: "Markdown" }) }).catch(() => {});
      }
      if (track === "ON_PREMISE_CUSTOM") {
        return Response.redirect(`${url.origin}/product?id=${encodeURIComponent(prodId)}&ref=${encodeURIComponent(refId)}&lang=${lang}&quote_sent=${encodeURIComponent(created.contractId)}`, 303);
      }
      return Response.redirect(`${url.origin}/api/v1/contracts/portal?id=${encodeURIComponent(created.contractId)}`, 303);
    }
  }
  const quoteSentId = url.searchParams.get("quote_sent") || "";
  const title = prod?.name || prodId || (isAr ? "محرك بنية تحتية سيادي — DIVA Core" : "DIVA Core Sovereign Edge Engine");
  const category = prod?.category || "ENTERPRISE_SAAS_CORE";
  const desc = prod?.description || (isAr
    ? `منظومة ${title} مصممة لأتمتة العمليات التشغيلية الحرجة وتحليل البيانات اللحظية على عقد الحافة السحابية، مع عزل كامل لبيانات كل عميل وسجل تدقيق تشفيري غير قابل للتعديل.`
    : `${title} is engineered to automate mission-critical enterprise workflows and real-time telemetry at the edge, featuring strict tenant isolation and an immutable cryptographic audit trail.`);
  const endpointUrl = `POST ${url.origin}/api/v1/execute/${prodId || "engine-core-v1"}`;
  const backHref = refId ? `/partners/${lang}?tab=dash&auto_load=1&prefill_id=${encodeURIComponent(refId)}` : `/${isAr ? "?lang=ar" : ""}`;
  const copySvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;

  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} • DIVA Core</title>
<style>
  @import url('https://googleapis.com');
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:${isAr ? "'Cairo',sans-serif" : "'Inter',system-ui,sans-serif"};background:#020617;color:#f8fafc;min-height:100vh;padding:22px 15px 44px;line-height:1.6}
  .shell{max-width:880px;margin:0 auto}
  .top{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;background:#090d16;border:1px solid #1e293b;border-radius:2px;padding:15px 18px;margin-bottom:18px}
  .nav-a{color:#cbd5e1;text-decoration:none;font-size:12px;font-weight:600;background:#1e293b;padding:6px 12px;border-radius:2px;border:1px solid #1e293b}
  .card{background:#090d16;border:1px solid #1e293b;border-radius:2px;padding:22px;margin-bottom:16px}
  .badge{display:inline-flex;align-items:center;gap:6px;background:#020617;border:1px solid #1e293b;color:#f8fafc;padding:4px 10px;border-radius:2px;font-family:'JetBrains Mono',monospace;font-size:11px;margin-bottom:12px}
  @keyframes pulseDot{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(1.35)}}
  .dot{width:7px;height:7px;border-radius:50%;background:#cbd5e1;animation:pulseDot 2s infinite;display:inline-block}
  h1{font-size:19px;font-weight:700;color:#fff;margin-bottom:8px}
  .tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin:18px 0}
  .t-box{padding:16px;background:#020617;border:1px solid #1e293b;border-radius:2px;display:flex;flex-direction:column;justify-content:space-between}
  .t-box.priv{border-color:rgba(56,189,248,0.35)}
  input,select{width:100%;padding:11px 13px;border-radius:2px;border:1px solid #1e293b;background:#020617;color:#f8fafc;font-size:12.5px;margin-bottom:10px}input::placeholder{color:#475569;opacity:0.75}input:-webkit-autofill,input:-webkit-autofill:focus{-webkit-box-shadow:0 0 0 1000px #020617 inset!important;-webkit-text-fill-color:#f8fafc!important;transition:background-color 5000s ease-in-out 0s}
  .cta{width:100%;padding:13px 18px;border-radius:2px;background:#1e293b;color:#f8fafc;border:1px solid #1e293b;font-size:13px;font-weight:700;cursor:pointer}
  .ltr{direction:ltr;unicode-bidi:isolate;font-family:'JetBrains Mono',monospace}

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
<div class="shell">
  <div class="top">
    <div style="display:flex;align-items:center;gap:12px">
      <div style="width:38px;height:38px;border-radius:2px;background:#1e293b;border:1px solid #1e293b;display:flex;align-items:center;justify-content:center;color:#e2e8f0">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><circle cx="12" cy="12" r="3"/></svg>
      </div>
      <div>
        <div style="font-size:14.5px;font-weight:700;color:#fff">${isAr ? "DIVA CORE • كتالوج المحركات السيادية" : "DIVA CORE • SOVEREIGN ENGINE CATALOG"}</div>
        <div style="font-size:11.5px;color:#94a3b8">${isAr ? "التسعير السحابي الدولي وترخيص السيرفر الخاص" : "Global SaaS Pricing & Sovereign On-Premise Licensing"}</div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
      <a class="nav-a" href="/workspace?engine=${encodeURIComponent(prodId)}&lang=${lang}">${isAr ? "محطة القيادة الحية" : "Tactical Workspace"}</a>
      <a class="nav-a" href="${backHref}">${isAr ? "العودة للرئيسية" : "Back to Portal"}</a>
      <a class="nav-a" href="/product?id=${encodeURIComponent(prodId)}&ref=${encodeURIComponent(refId)}&lang=${otherLang}">${isAr ? "English (LTR)" : "العربية (RTL)"}</a>
    </div>
  </div>
  <div class="card">
    <div class="badge"><span class="dot"></span><span class="ltr">${category} • GEO:${cfCountry}</span></div>
    <h1>${title}</h1>
    <p style="color:#94a3b8;font-size:13.5px;margin-bottom:14px">${desc}</p>
    <div class="tiers">
      <div class="t-box">
        <div>
          <div style="font-size:11px;color:#94a3b8;font-weight:700">${isAr ? "باقة النمو السحابية (STARTUP SAAS)" : "STARTUP SAAS CLOUD"}</div>
          <div class="ltr" style="font-size:21px;font-weight:700;color:#f8fafc;margin:6px 0">$${startPrice.toLocaleString("en-US")} <span style="font-size:12px;color:#64748b">/mo</span></div>
          <div style="font-size:12px;color:#94a3b8">${isAr ? "تشغيل سحابي فوري عبر مفتاح API مع عزل تضامني للبيانات وسجل تدقيق أمني." : "Instant cloud API provisioning with strict tenant data isolation and security audit logs."}</div>
        </div>
      </div>
      <div class="t-box">
        <div>
          <div style="font-size:11px;color:#f8fafc;font-weight:700">${isAr ? "باقة الأعمال السحابية (BUSINESS SAAS)" : "BUSINESS SAAS ENTERPRISE"}</div>
          <div class="ltr" style="font-size:21px;font-weight:700;color:#f8fafc;margin:6px 0">$${bizPrice.toLocaleString("en-US")} <span style="font-size:12px;color:#64748b">/mo</span></div>
          <div style="font-size:12px;color:#94a3b8">${isAr ? "أداء حوسبي فائق على عقد الحافة مع تخصيص مسار بيانات فوري ودعم هندسي سيادي." : "High-throughput edge compute with dedicated data routing and sovereign engineering SLA."}</div>
        </div>
      </div>
      <div class="t-box priv">
        <div>
          <div style="font-size:11px;color:#cbd5e1;font-weight:700">${isAr ? "رخصة السيرفر الخاص (ON-PREMISE EULA)" : "SOVEREIGN ON-PREMISE SERVER"}</div>
          <div class="ltr" style="font-size:15px;font-weight:700;color:#cbd5e1;margin:8px 0">CUSTOM SOVEREIGN QUOTE</div>
          <div style="font-size:12px;color:#94a3b8">${isAr ? "حاوية برمجية معزولة ومشفرة مقفلة ببصمة عتاد خادم العميل (Hardware-Bound Enclave) مصممة للمؤسسات الكبرى والأنظمة الحرجة." : "Air-gapped container locked to client server Hardware-Bound Enclave engineered for critical institutional infrastructure."}</div>
        </div>
      </div>
    </div>
    <div style="margin-top:14px;padding:12px;background:#020617;border:1px solid #1e293b;border-radius:2px">
      <div style="font-size:11px;color:#64748b;margin-bottom:6px" class="ltr">API EXECUTION ENDPOINT</div>
      <div dir="ltr" style="position:relative;display:flex;align-items:center;">
        <input id="ep_copy_inp" type="text" readonly value="${endpointUrl}" style="width:100%;background:#020617;padding:10px 42px 10px 11px;border-radius:2px;border:1px solid #1e293b;font-size:11.5px;color:#cbd5e1;font-family:monospace;margin:0;">
        <button type="button" onclick="divaCopy('ep_copy_inp',this)" title="Copy Endpoint" style="position:absolute;right:6px;padding:6px;border-radius:2px;background:#090d16;border:1px solid #1e293b;color:#94a3b8;cursor:pointer;display:flex;align-items:center;justify-content:center;">${copySvg}</button>
      </div>
    </div>
    ${valErr ? `<div style="margin-top:14px;padding:12px 14px;border-radius:2px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.35);color:#fca5a5;font-size:12.5px;font-weight:600">${valErr}</div>` : ""}
    ${quoteSentId ? `<div style="margin-top:16px;padding:14px;border-radius:2px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.35);color:#f8fafc;font-size:13px;font-weight:600">${isAr ? `تم تسجيل طلب تسعير الخادم المعزول بنجاح (رقم المرجع: ${quoteSentId}). سيتواصل معك فريق الهندسة السيادية لاعتماد العرض وإصدار العقد.` : `Sovereign On-Premise quote request logged (Ref: ${quoteSentId}). Our architecture team will finalize your hardware-bound license agreement.`}</div>` : ""}
    <div style="margin-top:18px;padding:16px;background:#020617;border:1px solid #1e293b;border-radius:2px">
      <div style="font-size:13px;font-weight:700;color:#fff;margin-bottom:10px">${isAr ? "اعتماد ترخيص التشغيل السحابي أو طلب تسعير الخادم المعزول" : "Deploy Enterprise EULA or Request Air-Gapped Quote"}</div>
      <form novalidate method="POST" action="/product?id=${encodeURIComponent(prodId)}&ref=${encodeURIComponent(refId)}&lang=${lang}">
        <div style="display:grid;grid-template-columns:1fr;gap:8px;margin-bottom:12px;">
<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;background:#020617;border:1px solid #334155;border-radius:2px;cursor:pointer;font-size:12.5px;">
<span style="display:inline-flex;align-items:center;gap:9px;color:#f8fafc;font-weight:600;"><input type="radio" name="license_track" value="SAAS_BUSINESS" checked style="width:auto;margin:0;accent-color:#cbd5e1;flex-shrink:0;"><span>${isAr ? "ترخيص أعمال سحابي" : "Business SaaS License"}</span></span>
<span class="ltr" style="color:#cbd5e1;font-weight:700;white-space:nowrap;flex-shrink:0;">${bizPrice.toLocaleString("en-US")} / mo</span></label>
<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;background:#020617;border:1px solid #1e293b;border-radius:2px;cursor:pointer;font-size:12.5px;">
<span style="display:inline-flex;align-items:center;gap:9px;color:#cbd5e1;font-weight:600;"><input type="radio" name="license_track" value="SAAS_STARTUP" style="width:auto;margin:0;accent-color:#cbd5e1;flex-shrink:0;"><span>${isAr ? "ترخيص نمو سحابي" : "Startup SaaS License"}</span></span>
<span class="ltr" style="color:#94a3b8;font-weight:700;white-space:nowrap;flex-shrink:0;">${startPrice.toLocaleString("en-US")} / mo</span></label>
<label style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 14px;background:#020617;border:1px solid #1e293b;border-radius:2px;cursor:pointer;font-size:12.5px;">
<span style="display:inline-flex;align-items:center;gap:9px;color:#cbd5e1;font-weight:600;"><input type="radio" name="license_track" value="ON_PREMISE_CUSTOM" style="width:auto;margin:0;accent-color:#cbd5e1;flex-shrink:0;"><span>${isAr ? "رخصة الخادم المعزول" : "Sovereign On-Premise EULA"}</span></span>
<span class="ltr" style="color:#64748b;font-size:11px;font-weight:700;white-space:nowrap;flex-shrink:0;">ON-PREM QUOTE</span></label></div>
        
      <select name="billing_cycle" style="width:100%;padding:11px 12px;margin-bottom:10px;background:#020617;border:1px solid #334155;border-radius:2px;color:#f8fafc;font-family:inherit;font-size:13px;font-weight:700;">
        <option value="ANNUAL">${isAr ? "دورة التعاقد: سنوي (365 يوماً)" : "BILLING CYCLE: ANNUAL (365 DAYS)"}</option>
        <option value="MONTHLY">${isAr ? "دورة التعاقد: اشتراك شهري (30 يوماً)" : "BILLING CYCLE: MONTHLY (30 DAYS)"}</option>
      </select>
      <input name="client_name" placeholder="${isAr ? "الاسم القانوني للكيان المؤسسي" : "Enterprise Legal Name"}">
        <input name="client_email" type="email" placeholder="${isAr ? "البريد الإلكتروني للمفوض بالتوقيع" : "Authorized Signatory Email"}">
        <button type="submit" class="cta">${isAr ? "اعتماد الاتفاقية التشفيرية وإصدار بيانات الوصول" : "Execute Cryptographic Agreement & Issue Credentials"}</button>
      </form>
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
  btn.style.borderColor = "#34d399"; btn.style.color = "#34d399";
  setTimeout(function(){ btn.style.borderColor = ob; btn.style.color = oc; }, 1000);
}
</script>
</body>
</html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (e: any) {
    return new Response(`<pre style="background:#020617;color:#f8fafc;padding:20px;">PRODUCT_POST_ERR: ${e?.stack || e?.message}</pre>`, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
}
