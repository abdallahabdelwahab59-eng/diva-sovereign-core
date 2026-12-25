export function renderAffiliatePortalHTML(origin: string, tab = "reg", resultHtml = "", lang: "ar" | "en" = "en", prefillId = "", prefillEmail = ""): Response {
  const isAr = lang === "ar";
  const isDash = tab === "dash";
  const otherLang = isAr ? "en" : "ar";

  const svgGlobe = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`;
  const svgKey = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>`;
  const svgChart = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`;
  const svgShield = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`;

  const t = isAr ? {
    dir: "rtl",
    brandTitle: "DIVA CORE • خزنة الشركاء السيادية",
    brandSub: "قياس بيانات الحافة وتوجيه الإيرادات الآلي",
    statusBadge: "برنامج تقاسم الإيرادات المؤسسي • حتى 30%",
    switchBtn: "English (LTR)",
    t1Tag: "الشريحة 01 • شريك معتمد", t1Desc: "من 0 إلى 4 صفقات مؤسسية مؤكدة",
    t2Tag: "الشريحة 02 • شريك نمو", t2Desc: "من 5 إلى 14 صفقة مؤسسية مؤكدة",
    t3Tag: "الشريحة 03 • سفير سيادي", t3Desc: "15 صفقة مؤسسية مؤكدة فأكثر",
    tabReg: "إصدار معرّف الشريك والرابط",
    tabDash: "كشف الحساب وروابط المنتجات",
    regH: "تفعيل حساب الشريك وإصدار رابط الإحالة",
    regP: "يُصدر النظام معرّف شريك فريد ورابط إحالة موثق. تُعتمد العمولات تلقائياً بعد التحصيل البنكي الفعلي وفق فترة ضمان 14 يوماً.",
    lblName: "الاسم الكامل أو اسم الكيان التجاري",
    phName: "شركة آفاق التقنية",
    lblEmail: "البريد الإلكتروني المؤسسي",
    phEmail: "partner@enterprise.com",
    btnReg: "إنشاء معرّف الشريك الآمن ومسار التتبع",
    dashH: "سجل العمليات الحية وكتالوج المنتجات",
    dashP: "أدخل معرّف الشريك وبريدك الإلكتروني المسجل لعرض النقرات الموثقة والرصيد المعلّق وروابط التسويق.",
    lblCode: "معرّف الشريك (aff_...)",
    lblRegEmail: "البريد الإلكتروني المسجل",
    btnDash: "استعراض السجل وروابط التسويق",
    foot: "DIVA Core Sovereign Edge • حظر الإحالة الذاتية • سجل تدقيق غير قابل للتعديل SHA-256"
  } : {
    dir: "ltr",
    brandTitle: "DIVA CORE • SOVEREIGN PARTNER VAULT",
    brandSub: "Edge Telemetry & Automated Revenue Routing",
    statusBadge: "INSTITUTIONAL REVENUE SHARE • UP TO 30%",
    switchBtn: "العربية (RTL)",
    t1Tag: "TIER 01 • CERTIFIED PARTNER", t1Desc: "0 – 4 Verified Enterprise Settlements",
    t2Tag: "TIER 02 • GROWTH PARTNER", t2Desc: "5 – 14 Verified Enterprise Settlements",
    t3Tag: "TIER 03 • SOVEREIGN AMBASSADOR", t3Desc: "15+ Verified Enterprise Settlements",
    tabReg: "Partner Provisioning & Referral Link",
    tabDash: "Ledger Audit & Product Links",
    regH: "Provision Cryptographic Partner ID",
    regP: "Generate a unique partner identifier and verified attribution link. Commissions clear automatically upon bank settlement following a 14-day escrow hold.",
    lblName: "Legal Name or Enterprise Entity",
    phName: "Horizon Digital Ventures",
    lblEmail: "Corporate Email Address",
    phEmail: "partner@enterprise.com",
    btnReg: "Generate Secure Partner ID & Tracking Enclave",
    dashH: "Live Attribution Ledger & Product Catalog",
    dashP: "Authenticate with your partner identifier and registered email to inspect verified telemetry, escrow holds, and direct product links.",
    lblCode: "Partner Identifier (aff_...)",
    lblRegEmail: "Registered Corporate Email",
    btnDash: "Query Ledger & Product Links",
    foot: "DIVA Core Sovereign Edge • Self-Referral Mitigation Enforced • SHA-256 Audit Chain"
  };

  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${t.brandTitle}</title>
<style>
  @import url('https://googleapis.com');
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    font-family:${isAr ? "'Cairo',sans-serif" : "'Inter',system-ui,sans-serif"};
    background:#0a0f1d;
    color:#f8fafc;
    min-height:100vh;
    padding:24px 16px 48px;
    line-height:1.55;
    -webkit-font-smoothing:antialiased;
  }
  .shell{max-width:920px;margin:0 auto}
  .topbar{
    display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:14px;
    background:#0f172a;
    border:1px solid rgba(148,163,184,0.16);
    border-radius:12px;
    padding:16px 20px;
    margin-bottom:20px;
  }
  .brand{display:flex;align-items:center;gap:12px}
  .logo-mark{
    width:38px;height:38px;border-radius:8px;
    background:#1e293b;border:1px solid rgba(148,163,184,0.22);
    display:flex;align-items:center;justify-content:center;color:#e2e8f0;
  }
  .title{font-size:15px;font-weight:700;letter-spacing:-0.2px;color:#ffffff}
  .sub{font-size:12px;color:#94a3b8}
  .actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  .micro-pill{
    display:inline-flex;align-items:center;gap:7px;
    background:rgba(15,23,42,0.9);
    border:1px solid rgba(148,163,184,0.2);
    color:#cbd5e1;
    padding:5px 11px;border-radius:6px;
    font-size:11px;font-weight:600;letter-spacing:0.3px;
  }
  @keyframes pulseGlow{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.35)}}
  .dot-green{width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;animation:pulseGlow 2s infinite;display:inline-block}
  .lang-switch{
    display:inline-flex;align-items:center;gap:6px;
    background:#1e293b;border:1px solid rgba(148,163,184,0.22);
    color:#e2e8f0;padding:5px 11px;border-radius:6px;
    font-size:12px;font-weight:600;text-decoration:none;
    transition:border-color .15s ease;
  }
  .lang-switch:hover{border-color:#64748b}
  .grid-tiers{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:12px;margin-bottom:20px}
  .tier-box{
    background:#0f172a;
    border:1px solid rgba(148,163,184,0.16);
    border-radius:12px;padding:18px;
    transition:border-color .2s ease;
  }
  .tier-box:hover{border-color:rgba(148,163,184,0.35)}
  .tier-tag{font-size:11px;font-weight:600;letter-spacing:0.5px;color:#94a3b8;margin-bottom:8px;display:block}
  .tier-val{font-family:'JetBrains Mono',monospace;font-size:26px;font-weight:600;color:#ffffff;margin-bottom:4px;display:block}
  .tier-sub{font-size:12.5px;color:#94a3b8}
  .seg-nav{
    display:grid;grid-template-columns:1fr 1fr;gap:6px;
    background:#0f172a;border:1px solid rgba(148,163,184,0.16);
    padding:5px;border-radius:10px;margin-bottom:20px;
  }
  .seg-link{
    display:flex;align-items:center;justify-content:center;gap:8px;
    text-decoration:none;padding:10px 12px;border-radius:7px;
    font-size:13px;font-weight:600;color:#94a3b8;
    transition:all .15s ease;
  }
  .seg-link.active{
    background:#1e293b;color:#ffffff;
    border:1px solid rgba(148,163,184,0.24);
  }
  .panel{
    background:#0f172a;
    border:1px solid rgba(148,163,184,0.16);
    border-radius:12px;padding:24px;
  }
  .panel-title{font-size:16px;font-weight:700;color:#ffffff;margin-bottom:6px}
  .panel-desc{font-size:13px;color:#94a3b8;margin-bottom:20px}
  .field{margin-bottom:16px}
  label{display:block;font-size:12px;font-weight:600;color:#cbd5e1;margin-bottom:6px}
  input{
    width:100%;padding:11px 13px;border-radius:8px;
    border:1px solid rgba(148,163,184,0.22);
    background:#0a0f1d;color:#ffffff;font-size:13.5px;outline:none;
    transition:border-color .15s ease;
  }
  input:focus{border-color:#38bdf8}
  .submit-btn{
    width:100%;padding:12px 16px;border-radius:8px;cursor:pointer;
    background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.34);
    font-size:13.5px;font-weight:700;
    transition:opacity .15s ease;
  }
  .submit-btn:hover{opacity:0.92}
  .res{
    margin-top:18px;padding:16px;border-radius:8px;
    background:#0a0f1d;border:1px solid rgba(16,185,129,0.4);
    font-size:13px;color:#e2e8f0;
  }
  .prod{
    background:#0f172a;border:1px solid rgba(148,163,184,0.16);
    border-inline-start:2px solid #10b981;border-radius:8px;padding:12px;margin-top:10px;
  }
  .ltr{direction:ltr;unicode-bidi:isolate;font-family:'JetBrains Mono',monospace;font-size:12px;user-select:all}
  .footer{
    display:flex;align-items:center;justify-content:center;gap:8px;
    font-size:11.5px;color:#64748b;margin-top:22px;text-align:center;
  }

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
  <div class="topbar">
    <div class="brand">
      <div class="logo-mark">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 21 7 21 17 12 22 3 17 3 7 12 2"/><circle cx="12" cy="12" r="3"/></svg>
      </div>
      <div>
        <div class="title">${t.brandTitle}</div>
        <div class="sub">${t.brandSub}</div>
      </div>
    </div>
    <div class="actions">
      <span class="micro-pill"><span class="dot-green"></span>${t.statusBadge}</span>
      <a class="lang-switch" href="/partners/${otherLang}?tab=${tab}">${svgGlobe}<span>${t.switchBtn}</span></a>
    </div>
  </div>

  <div class="grid-tiers">
    <div class="tier-box"><span class="tier-tag">${t.t1Tag}</span><span class="tier-val">20.0%</span><div class="tier-sub">${t.t1Desc}</div></div>
    <div class="tier-box"><span class="tier-tag">${t.t2Tag}</span><span class="tier-val">25.0%</span><div class="tier-sub">${t.t2Desc}</div></div>
    <div class="tier-box"><span class="tier-tag">${t.t3Tag}</span><span class="tier-val">30.0%</span><div class="tier-sub">${t.t3Desc}</div></div>
  </div>

  ${!(isDash && resultHtml && prefillId) ? `<div class="seg-nav">
    <a class="seg-link ${!isDash ? "active" : ""}" href="/partners/${lang}?tab=reg">${svgKey}<span>${t.tabReg}</span></a>
    <a class="seg-link ${isDash ? "active" : ""}" href="/partners/${lang}?tab=dash">${svgChart}<span>${t.tabDash}</span></a>
  </div>` : ""}

  ${!isDash ? `
  <div class="panel">
    <div class="panel-title">${t.regH}</div>
    <div class="panel-desc">${t.regP}</div>
    <form novalidate method="POST" action="/partners/${lang}">
      <input type="hidden" name="action" value="REGISTER_PARTNER">
      <div class="field"><label>${t.lblName}</label><input name="partner_name" placeholder="${t.phName}"></div>
      <div class="field"><label>${t.lblEmail}</label><input name="partner_email" type="email" placeholder="${t.phEmail}"></div>
      <button type="submit" class="submit-btn">${t.btnReg}</button>
    </form>
    ${resultHtml}
  </div>` : (resultHtml && prefillId ? `
  <div class="panel">
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-bottom:14px;margin-bottom:14px;border-bottom:1px solid rgba(148,163,184,0.14);">
      <div style="display:flex;align-items:center;gap:8px;">
        <span class="dot-green"></span>
        <span style="font-size:13px;font-weight:700;color:#fff;">${isAr ? "لوحة تحكم الشريك النشطة" : "Active Partner Workspace"}</span>
      </div>
      <a href="/partners/${lang}?tab=dash" style="font-size:11.5px;color:#cbd5e1;text-decoration:none;background:#1e293b;padding:6px 12px;border-radius:6px;border:1px solid rgba(148,163,184,0.22);">${isAr ? "تسجيل الخروج" : "Sign Out"}</a>
    </div>
    ${resultHtml}
  </div>` : `
  <div class="panel">
    <div class="panel-title">${t.dashH}</div>
    <div class="panel-desc">${t.dashP}</div>
    <form novalidate method="POST" action="/partners/${lang}">
      <input type="hidden" name="action" value="PARTNER_DASHBOARD">
      <div class="field"><label>${t.lblCode}</label><input name="affiliate_id" value="${prefillId}" placeholder="aff_xxxxxxxxxxxx"></div>
      <div class="field"><label>${t.lblRegEmail}</label><input name="partner_email" type="email" value="${prefillEmail}" placeholder="${t.phEmail}"></div>
      <button type="submit" class="submit-btn">${t.btnDash}</button>
    </form>
    ${resultHtml}
  </div>`)}

  <div class="footer">${svgShield}<span>${t.foot}</span></div>
</div>
<script>
function divaCopy(id, btn) {
  var el = document.getElementById(id);
  if (!el) return;
  el.select();
  try { document.execCommand("copy"); } catch(e) {}
  if (navigator.clipboard) { navigator.clipboard.writeText(el.value).catch(function(){}); }
  var origBorder = btn.style.borderColor;
  var origColor = btn.style.color;
  btn.style.borderColor = "#34d399";
  btn.style.color = "#34d399";
  setTimeout(function() { btn.style.borderColor = origBorder; btn.style.color = origColor; }, 1000);
}
</script>
</body>
</html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store, no-cache, must-revalidate", "Content-Security-Policy": "default-src 'self' https://googleapis.com https://gstatic.com; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://googleapis.com;", "Set-Cookie": "diva_lang=" + lang + "; Path=/; Max-Age=31536000; SameSite=Lax" } });
}
