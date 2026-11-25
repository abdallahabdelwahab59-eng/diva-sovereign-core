export interface SovereignProtocolItem {
  code: string;
  titleAr: string;
  titleEn: string;
  impactAr: string;
  impactEn: string;
  category: "SECURITY" | "EDGE_CORE" | "GOVERNANCE";
}

export const SOVEREIGN_PROTOCOLS: SovereignProtocolItem[] = [
  { code: "STD-01", titleAr: "عزل بيانات الشركات وتعدد المستأجرين", titleEn: "Strict Multi-Tenant Isolation", impactAr: "تعمل بيانات كل شركة في نطاق معزول برقم تعريفي مستقل يمنع أي تداخل بين الحسابات.", impactEn: "Each enterprise operates in an isolated tenant scope with strict query filtering.", category: "SECURITY" },
  { code: "STD-02", titleAr: "المعالجة المؤقتة وحفظ السجل التدقيقي", titleEn: "Ephemeral Payload & Audit Trail", impactAr: "تُعالج حمولات التحقق في الذاكرة المؤقتة دون تخزين خام غير مشفر، مع حفظ السجل المحاسبي المعتمد.", impactEn: "Verification payloads execute in transient memory while preserving certified accounting logs.", category: "SECURITY" },
  { code: "STD-03", titleAr: "التوثيق التشفيري للقيود والمستندات", titleEn: "SHA-256 Ledger Sealing", impactAr: "يُختم كل قيد ومستند ضريبي ببصمة SHA-256 تمنع التعديل اللاحق وتوفر دليلاً موثقاً للمراجعة.", impactEn: "Every journal entry and tax document is sealed with a SHA-256 hash to prevent tampering.", category: "GOVERNANCE" },
  { code: "STD-04", titleAr: "فحص الحساب البنكي والمطابقة قبل الصرف", titleEn: "Automated AML & IBAN Check", impactAr: "يطابق النظام رقم الحساب البنكي وأمر الشراء تلقائياً قبل اعتماد الصرف لمنع التحويلات المشبوهة.", impactEn: "Automatically verifies vendor IBAN and purchase orders prior to payment authorization.", category: "SECURITY" },
  { code: "STD-05", titleAr: "صلاحيات الأدوار الوظيفية وإدارة الجلسات", titleEn: "RBAC & Hardened Sessions", impactAr: "فصل كامل لصلاحيات المدير التنفيذي والمحاسب والمشتريات مع جلسات محمية وسجل تدقيق شامل.", impactEn: "Enforces role separation across executives, accountants, and procurement with audited sessions.", category: "GOVERNANCE" },
  { code: "STD-06", titleAr: "التشغيل الموزع والاستجابة اللحظية", titleEn: "Global Edge Execution", impactAr: "تنفيذ المعاملات المالية والربط البرمجي بأقل زمن استجابة عبر شبكة خوادم موزعة عالمياً.", impactEn: "Executes financial workflows and API integrations with ultra-low latency across distributed edge nodes.", category: "EDGE_CORE" },
  { code: "STD-07", titleAr: "الأتمتة التعاقدية والتفعيل الفوري", titleEn: "Automated MSA & Provisioning", impactAr: "إصدار اتفاقية الخدمة الرقمية ومفتاح التشغيل التجريبي أو الإنتاجي فور اعتماد بيانات الشركة.", impactEn: "Generates digital service agreements and provisions isolated keys upon company onboarding.", category: "GOVERNANCE" },
  { code: "STD-08", titleAr: "التكامل البرمجي مع الأنظمة القائمة", titleEn: "Enterprise REST API & Webhooks", impactAr: "ربط مباشر مع أنظمة ERP القائمة لفحص العمليات المالية وإصدار المستندات الرسمية تلقائياً.", impactEn: "Connects directly with existing ERP systems via REST API to validate entries and issue documents.", category: "EDGE_CORE" },
  { code: "STD-09", titleAr: "مراقبة الاستقرار والتعافي التلقائي", titleEn: "Circuit Breakers & Availability", impactAr: "عزل الأعطال الطارئة وإعادة توجيه الطلبات تلقائياً لضمان استمرارية العمل المالي دون توقف.", impactEn: "Isolates transient faults and reroutes requests automatically to maintain continuous operation.", category: "EDGE_CORE" },
];

function escapeHtml(t: string): string {
  return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function renderSovereignProtocolsPage(langParam: string = "ar"): Response {
  const isAr = langParam !== "en";
  const lang = isAr ? "ar" : "en";
  const otherLang = isAr ? "en" : "ar";

  const catLabels: Record<SovereignProtocolItem["category"], string> = isAr
    ? { SECURITY: "الأمن والعزل", GOVERNANCE: "الحوكمة والتوثيق", EDGE_CORE: "التشغيل والاستقرار" }
    : { SECURITY: "Security & Isolation", GOVERNANCE: "Governance & Audit", EDGE_CORE: "Execution & Stability" };

  const cardsHtml = SOVEREIGN_PROTOCOLS.map((p) => {
    const title = isAr ? p.titleAr : p.titleEn;
    const impact = isAr ? p.impactAr : p.impactEn;
    return `<article class="card" data-cat="${p.category}">
      <div class="card-top"><span class="code" dir="ltr">${escapeHtml(p.code)}</span><span class="badge">${catLabels[p.category]}</span></div>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(impact)}</p>
    </article>`;
  }).join("");

  const html = `<!doctype html>
<html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>DIVA CORE — ${isAr ? "معايير الأمان والحوكمة التشغيلية" : "Security & Operational Governance Standards"}</title>
  <style>
    *{box-sizing:border-box;-webkit-tap-highlight-color:transparent}a,button{touch-action:manipulation;cursor:pointer}
    body{margin:0;font-family:"Segoe UI",Tahoma,Arial,sans-serif;background:#030304;color:#F8FAFC;line-height:1.6}
    .wrap{max-width:980px;margin:0 auto;padding:16px 14px 40px}
    .top-nav{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-bottom:14px}
    @media(min-width:640px){.top-nav{grid-template-columns:repeat(4,1fr)}}
    .nav-btn{display:flex;align-items:center;justify-content:center;min-height:42px;border:1px solid #0d0f13;background:#040406;color:#F8FAFC;text-decoration:none;font-size:12.5px;font-weight:700;border-radius:12px}
    .hero{background:#040406;border:1px solid #0d0f13;border-radius:12px;padding:18px;margin-bottom:14px}
    .tag{font-family:monospace;font-size:11px;color:#D4AF37;margin-bottom:6px;display:block}
    h1{margin:0 0 6px;font-size:20px;font-weight:700}
    .lead{margin:0 0 14px;color:#CBD5E1;font-size:13px}
    .metrics{display:grid;grid-template-columns:1fr;gap:8px;padding-top:12px;border-top:1px solid #0d0f13}
    @media(min-width:640px){.metrics{grid-template-columns:repeat(2,1fr)}}
    .metric{background:#030304;border:1px solid #0d0f13;border-radius:12px;padding:10px 14px;display:flex;justify-content:space-between;align-items:center;gap:8px}
    .metric-k{font-size:12px;color:#CBD5E1;font-weight:600}
    .metric-v{font-size:11.5px;font-weight:700;color:#D4AF37;font-family:monospace;white-space:nowrap}
    .filters{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
    .f-btn{min-height:42px;padding:0 6px;border-radius:12px;border:1px solid #0d0f13;background:#040406;color:#CBD5E1;font-size:12px;font-weight:600;cursor:pointer;text-align:center}
    .f-btn.active{background:#161b22;border-color:#161b22;color:#FFFFFF}
    .grid{display:grid;grid-template-columns:1fr;gap:12px}
    @media(min-width:720px){.grid{grid-template-columns:repeat(2,1fr)}}
    .card{background:#040406;border:1px solid #0d0f13;border-radius:12px;padding:16px}
    .card-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
    .code{font-family:monospace;font-size:11.5px;color:#D4AF37;font-weight:700}
    .badge{font-size:11px;font-weight:600;color:#94A3B8;background:#030304;border:1px solid #0d0f13;padding:3px 10px;border-radius:8px}
    h2{margin:0 0 6px;font-size:15px;font-weight:700;color:#F8FAFC}
    p{margin:0;font-size:13px;color:#CBD5E1;line-height:1.6}
    .hidden{display:none!important}
  </style>

<style id="diva-protocols-obsidian">
  html, body {
    background-color: #040406 !important;
    background-image: radial-gradient(circle at 20% 10%, rgba(45, 212, 191, 0.045) 0%, transparent 45%) !important;
    color: #F8FAFC !important;
    overflow-x: hidden !important;
  }
  header, nav {
    background: rgba(8, 9, 12, 0.9) !important;
    backdrop-filter: blur(18px) !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.08) !important;
  }
  button[class*="active"], button[aria-selected="true"], .active {
    background: rgba(45, 212, 191, 0.12) !important;
    border: 1px solid rgba(45, 212, 191, 0.45) !important;
    color: #2DD4BF !important;
  }
  .diva-sync-banner {
    max-width: 1200px;
    margin: 16px auto;
    padding: 16px 20px;
    background: rgba(14, 15, 19, 0.78);
    backdrop-filter: blur(18px);
    border: 1px solid rgba(45, 212, 191, 0.25);
    border-radius: 14px;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
</style>


<style id="diva-luxury-charter">
  html, body {
    background-color: #030304 !important;
    background-image: 
      radial-gradient(circle at 15% 12%, rgba(212, 175, 55, 0.06) 0%, transparent 42%),
      radial-gradient(circle at 85% 85%, rgba(45, 212, 191, 0.05) 0%, transparent 45%) !important;
    color: #F8FAFC !important;
    overflow-x: hidden !important;
  }
  header, nav, footer, section, div {
    border-color: rgba(255, 255, 255, 0.08) !important;
  }
  /* تحويل أزرار التنقل والفلاتر إلى زجاج فحمي راقٍ */
  a, button {
    background: rgba(14, 15, 19, 0.82) !important;
    backdrop-filter: blur(16px) !important;
    -webkit-backdrop-filter: blur(16px) !important;
    border: 1px solid rgba(255, 255, 255, 0.09) !important;
    color: #F8FAFC !important;
    transition: all 0.25s ease !important;
  }
  a:hover, button:hover, button.active, button[aria-selected="true"] {
    background: rgba(212, 175, 55, 0.12) !important;
    border-color: rgba(212, 175, 55, 0.45) !important;
    color: #D4AF37 !important;
    box-shadow: 0 0 20px rgba(212, 175, 55, 0.1) !important;
  }
  /* بطاقات المعايير الهندسية */
  .std-luxury-card {
    background: linear-gradient(165deg, rgba(18, 19, 24, 0.88) 0%, rgba(9, 10, 13, 0.94) 100%) !important;
    backdrop-filter: blur(20px) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    border-top: 1px solid rgba(212, 175, 55, 0.28) !important;
    border-radius: 16px !important;
    padding: 20px !important;
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.6) !important;
    position: relative;
    overflow: hidden;
  }
  .std-luxury-card:hover {
    border-color: rgba(45, 212, 191, 0.4) !important;
    transform: translateY(-2px);
  }
  .std-live-badge {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-family: 'JetBrains Mono', monospace;
    font-size: 10px;
    color: #2DD4BF;
    background: rgba(45, 212, 191, 0.08);
    border: 1px solid rgba(45, 212, 191, 0.22);
    padding: 3px 9px;
    border-radius: 999px; white-space: nowrap;
  }
</style>


<style id="diva-charter-perfection">
  /* إزالة أي لون أزرق متبقٍ في النصوص */
  [style*="color:#"], [style*="color: #"] {
    --clean-color: inherit;
  }
  header div, nav div {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 8px !important;
    width: 100% !important;
  }
  header a, nav a, header button, nav button {
    width: 100% !important;
    text-align: center !important;
    justify-content: center !important;
    padding: 10px 8px !important;
    font-size: 12px !important;
    border-radius: 10px !important;
    background: linear-gradient(180deg, #181b22 0%, #0f1116 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
  }
  /* ترقية البطاقة العلوية وبطاقات المعايير إلى زجاج فحمي بارز */
  section > div:first-child, .std-luxury-card {
    background: linear-gradient(165deg, #1b1e26 0%, #101217 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.12) !important;
    border-top: 1px solid rgba(212, 175, 55, 0.35) !important;
    border-radius: 16px !important;
    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.65) !important;
  }
  /* أزرار التصنيف الثلاثة في الوسط */
  div:has(> button[data-cat]), div:has(> button[onclick*="filter"]) {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 8px !important;
  }
  div:has(> button[data-cat]) button, div:has(> button[onclick*="filter"]) button {
    width: 100% !important;
    height: 100% !important;
    min-height: 48px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    text-align: center !important;
    font-size: 11.5px !important;
    line-height: 1.3 !important;
    padding: 8px 6px !important;
    border-radius: 12px !important;
  }
</style>

<style id="diva-charter-3d-luxury">
  body {
    background: radial-gradient(ellipse 80% 45% at 50% 0%, rgba(16, 185, 129, 0.14) 0%, #050706 62%) !important;
    color: #F8FAFC !important;
  }
  .nav-btn, .f-btn {
    background: linear-gradient(180deg, #181e1c 0%, #090c0b 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
    border-top-color: rgba(255, 255, 255, 0.22) !important;
    border-bottom-color: #000 !important;
    color: #E2E8F0 !important;
    border-radius: 12px !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.1), 0 5px 12px rgba(0,0,0,0.8) !important;
    transition: transform 0.12s ease, border-color 0.2s ease !important;
  }
  .nav-btn:active, .f-btn:active {
    transform: translateY(2px) !important;
  }
  .f-btn.active {
    background: linear-gradient(180deg, #073b2d 0%, #021c15 100%) !important;
    border-color: #0d9488 !important;
    border-top-color: #34d399 !important;
    color: #99f6e4 !important;
    box-shadow: inset 0 1.5px 1px rgba(167,243,208,0.4), 0 6px 16px rgba(2,44,34,0.85) !important;
  }
  .hero {
    position: relative !important;
    overflow: hidden !important;
    border-radius: 20px !important;
    background:
      radial-gradient(ellipse 65% 75% at 50% 35%, rgba(16, 185, 129, 0.16) 0%, rgba(6, 78, 59, 0.06) 55%, transparent 85%),
      linear-gradient(180deg, rgba(16, 22, 20, 0.9) 0%, #060809 100%) !important;
    border: 1px solid rgba(52, 211, 153, 0.22) !important;
    border-top-color: rgba(110, 231, 183, 0.42) !important;
    box-shadow: inset 0 1.5px 1px rgba(255,255,255,0.12), 0 16px 36px rgba(0,0,0,0.88) !important;
  }
  .hero .tag, .code, .metric-v {
    color: #6EE7B7 !important;
    text-shadow: 0 0 10px rgba(16, 185, 129, 0.35) !important;
  }
  .metric {
    background: linear-gradient(180deg, #0c100f 0%, #050706 100%) !important;
    border: 1px solid rgba(52, 211, 153, 0.16) !important;
    border-top-color: rgba(255,255,255,0.12) !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), 0 6px 14px rgba(0,0,0,0.75) !important;
  }
  .card, .std-luxury-card {
    background: linear-gradient(170deg, rgba(20, 26, 24, 0.88) 0%, rgba(8, 11, 10, 0.96) 100%) !important;
    backdrop-filter: blur(14px) !important;
    border: 1px solid rgba(255, 255, 255, 0.09) !important;
    border-top: 1.5px solid rgba(52, 211, 153, 0.26) !important;
    border-radius: 18px !important;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.08), 0 12px 28px rgba(0,0,0,0.85) !important;
    transition: transform 0.18s ease, border-color 0.2s ease !important;
  }
  .card:hover, .std-luxury-card:hover {
    transform: translateY(-2px) !important;
    border-top-color: rgba(110, 231, 183, 0.5) !important;
  }
  .cat-pill {
    background: #050706 !important;
    border: 1px solid rgba(255,255,255,0.1) !important;
    color: #CBD5E1 !important;
  }
  .std-live-badge {
    display: inline-flex !important;
    align-items: center !important;
    gap: 6px !important;
    padding: 5px 11px !important;
    border-radius: 999px !important;
    font-size: 10.5px !important;
    font-weight: 700 !important;
    white-space: nowrap !important;
  }
  .std-badge-3d-verified {
    background: linear-gradient(180deg, #073b2d 0%, #021c15 100%) !important;
    border: 1px solid #0d9488 !important;
    border-top-color: #34d399 !important;
    color: #99f6e4 !important;
    box-shadow: inset 0 1.5px 1px rgba(167,243,208,0.42), inset 0 -2px 4px rgba(0,0,0,0.78), 0 4px 12px rgba(2,44,34,0.85) !important;
  }
  .std-badge-3d-active {
    background: linear-gradient(180deg, #451a03 0%, #1c0a00 100%) !important;
    border: 1px solid #d97706 !important;
    border-top-color: #fbbf24 !important;
    color: #fde68a !important;
    box-shadow: inset 0 1.5px 1px rgba(253,230,138,0.42), inset 0 -2px 4px rgba(0,0,0,0.78), 0 4px 12px rgba(69,26,3,0.8) !important;
  }
  .std-badge-3d-declared {
    background: linear-gradient(180deg, #1e293b 0%, #090d14 100%) !important;
    border: 1px solid #475569 !important;
    border-top-color: #94a3b8 !important;
    color: #e2e8f0 !important;
    box-shadow: inset 0 1.5px 1px rgba(226,232,240,0.35), inset 0 -2px 4px rgba(0,0,0,0.8), 0 4px 12px rgba(9,13,20,0.85) !important;
  }
</style>
</head>
<body>
  <main class="wrap">
    <nav class="top-nav">
      <a class="nav-btn" href="/?lang=${lang}">${isAr ? "البوابة الرئيسية" : "Main Portal"}</a>
      <a class="nav-btn" href="/trust-center?lang=${lang}">${isAr ? "مركز الثقة" : "Trust Center"}</a>
      <a class="nav-btn" href="/workspace?lang=${lang}">${isAr ? "بوابة الدخول" : "Enterprise Portal"}</a>
      <a class="nav-btn" href="/sovereign-charter?lang=${otherLang}">${isAr ? "English" : "العربية"}</a>
    </nav>
    <section class="hero">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">
        <div style="width:44px;height:44px;border-radius:12px;background:linear-gradient(145deg,#151d1a 0%,#060807 100%);border:1px solid rgba(52,211,153,0.42);border-top-color:rgba(167,243,208,0.55);box-shadow:inset 0 1.5px 1px rgba(255,255,255,0.2),0 6px 16px rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
          <svg width="26" height="26" viewBox="0 0 36 36" aria-hidden="true"><polygon points="18,3 31,10.5 31,25.5 18,33 5,25.5 5,10.5" fill="rgba(6,78,59,0.28)" stroke="#94A3B8" stroke-width="2.2"/><circle cx="18" cy="18" r="4.2" fill="#10B981"/></svg>
        </div>
        <div>
          <span class="tag" style="margin:0;">${isAr ? "DIVA CORE // معايير الحوكمة والأمان السيادي" : "DIVA CORE // GOVERNANCE & SECURITY STANDARDS"}</span>
          <h1 style="margin:3px 0 0;">${isAr ? "معايير الأمان والحوكمة التشغيلية" : "Security & Operational Governance Standards"}</h1>
        </div>
      </div>
      <p class="lead">${isAr ? "الضوابط الهندسية والمالية المعتمدة لحماية بيانات الشركات ومنع الاحتيال المالي." : "Certified engineering and financial controls protecting corporate data and preventing payment fraud."}</p>
      <div style="margin:10px 0;padding:9px 12px;border-radius:11px;background:linear-gradient(180deg,#0b100e 0%,#050706 100%);border:1px solid rgba(52,211,153,0.22);display:flex;align-items:center;justify-content:center;gap:8px;overflow-x:auto;white-space:nowrap;font-size:11.5px;font-weight:700;color:#CBD5E1;">
        <span style="color:#6EE7B7;">${isAr ? "STD (المعيار)" : "STD (Standard)"}</span>
        <span style="color:#475569;">&rarr;</span>
        <span style="color:#6EE7B7;">${isAr ? "CTRL (الضابط)" : "CTRL (Control)"}</span>
        <span style="color:#475569;">&rarr;</span>
        <span style="color:#E2E8F0;" dir="ltr">Ed25519 / SHA-256</span>
      </div>
      <div class="metrics">
        <div class="metric"><span class="metric-k">${isAr ? "عزل بيانات المنشآت" : "Corporate Data Isolation"}</span><span class="metric-v">${isAr ? "عزل تام (Tenant Isolation)" : "Tenant Isolation"}</span></div>
        <div class="metric"><span class="metric-k">${isAr ? "الختم التشفيري للقيود والمستندات" : "Ledger & Document Sealing"}</span><span class="metric-v" dir="ltr">SHA-256</span></div>
      </div>
    </section>
    <div class="filters" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));">
      <button type="button" class="f-btn active" data-c="">${isAr ? "الكل (11)" : "All (11)"}</button>
      <button type="button" class="f-btn" data-c="SECURITY">${catLabels.SECURITY}</button>
      <button type="button" class="f-btn" data-c="GOVERNANCE">${catLabels.GOVERNANCE}</button>
      <button type="button" class="f-btn" data-c="EDGE_CORE">${catLabels.EDGE_CORE}</button>
    </div>
    <section class="grid" id="g">${cardsHtml}</section>
    <footer style="margin-top:18px;padding:14px 16px;border-radius:14px;background:#070a09;border:1px solid rgba(255,255,255,0.07);font-size:11.5px;color:#94A3B8;line-height:1.65;text-align:center;">
      ${isAr ? 'هذا السجل يعرض المعايير التشغيلية المربوطة حياً بشهادة التقييم الذاتي المؤتمت الموقّعة بـ <bdi dir="ltr">Ed25519</bdi> ومختومة بـ <bdi dir="ltr">SHA-256</bdi> (وليس تدقيقاً خارجياً مستقلاً).' : 'This charter maps operational standards directly to DIVA Core’s automated <bdi dir="ltr">Ed25519</bdi>-signed self-assessment (not an independent external audit).'}
    </footer>
  </main>
  <script>
    (function(){
      var bs=Array.from(document.querySelectorAll(".f-btn")),cs=Array.from(document.querySelectorAll(".card")),ac="";
      bs.forEach(function(b){
        b.addEventListener("click",function(){
          var c=b.dataset.c||"";
          ac=(ac===c)?"":c;
          bs.forEach(function(x){x.classList.toggle("active",x.dataset.c===ac)});
          cs.forEach(function(card){card.classList.toggle("hidden",ac!==""&&card.dataset.cat!==ac)});
        });
      });
    })();
  </script>

<script id="diva-exact-charter-sync">
(async function syncCharterWithRealMatrix() {
  const isAr = document.documentElement.lang === "ar";
  try {
    const res = await fetch('/trust-center/attestation-v5.json');
    if (!res.ok) return;
    const v5obj = await res.json();
    const matrix = (v5obj && v5obj.payload && Array.isArray(v5obj.payload.sovereignControlsMatrix)) ? v5obj.payload.sovereignControlsMatrix : [];
    const byId = {};
    matrix.forEach(item => { const k = item.controlId || item.id; if (k) byId[k] = item; });

    const stdToCtrl = { "STD-01": "CTRL-SEC-07", "STD-02": "CTRL-SEC-02", "STD-03": "CTRL-SEC-03", "STD-04": "CTRL-SEC-12", "STD-05": "CTRL-SEC-04", "STD-06": "CTRL-SEC-05", "STD-07": "CTRL-SEC-10", "STD-08": "CTRL-SEC-08", "STD-09": "CTRL-SEC-06", "STD-10": "CTRL-ECON-01", "STD-11": "CTRL-SEC-14" };
    const probeMap = { "CTRL-SEC-01": "firewall-sqli", "CTRL-SEC-02": "zero-retention", "CTRL-SEC-04": "tamper-reject", "CTRL-SEC-14": "firewall-sqli" };

    document.querySelectorAll(".card").forEach(card => {
      card.classList.add("std-luxury-card");
      card.style.cursor = "pointer";
      const stdCode = (card.querySelector(".code")?.textContent || "").trim();
      const ctrlId = stdToCtrl[stdCode] || "CTRL-SEC-01";
      const ctrlObj = byId[ctrlId] || {};
      const classification = ctrlObj.evidenceClassification || "DECLARED";
      const isVerified = (classification === "BEHAVIOR_TESTED" || classification === "VERIFIED");
      const isChecked = (classification === "PRESENCE_CHECKED");

      let badgeClass = isVerified ? "std-badge-3d-verified" : (isChecked ? "std-badge-3d-active" : "std-badge-3d-declared");
      let dotColor = isVerified ? "#34D399" : (isChecked ? "#FBBF24" : "#94A3B8");
      let labelTxt = (isVerified ? "VERIFIED • TESTED (" : (isChecked ? "ACTIVE • CHECKED (" : "DECLARED (")) + ctrlId + ")";

      const oldFooter = card.querySelector("div:last-child");
      if (oldFooter && oldFooter.querySelector(".std-live-badge")) oldFooter.remove();

      const footer = document.createElement("div");
      footer.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.08);";
      footer.innerHTML = '<span dir="ltr" class="std-live-badge ' + badgeClass + '"><span style="width:6px;height:6px;border-radius:50%;background:' + dotColor + ';"></span>' + labelTxt + '</span><span dir="ltr" style="font-family:JetBrains Mono,monospace;font-size:10.5px;color:#CBD5E1;white-space:nowrap;">SHA-256 SEALED &#9662;</span>';
      card.appendChild(footer);

      const drawer = document.createElement("div");
      drawer.style.cssText = "display:none;margin-top:10px;padding:10px;border-radius:10px;background:#050706;border:1px solid rgba(52,211,153,0.2);font-size:11px;line-height:1.55;color:#CBD5E1;";
      const obs = (ctrlObj.behaviorTest && ctrlObj.behaviorTest.observed) || (ctrlObj.liveVerification && ctrlObj.liveVerification.detail) || "Automated control telemetry registered.";
      const pMode = probeMap[ctrlId];
      drawer.innerHTML =
        '<div dir="ltr" style="font-family:monospace;color:#6EE7B7;margin-bottom:4px;">Control: ' + ctrlId + ' | Status: ' + classification + '</div>' +
        '<div dir="ltr" style="font-family:monospace;font-size:10.5px;color:#94A3B8;word-break:break-word;margin-bottom:8px;">' + obs + '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;">' +
          '<button type="button" class="nav-btn" style="min-height:30px;padding:0 10px;font-size:10.5px;" onclick="event.stopPropagation();navigator.clipboard.writeText(this.dataset.proof);this.textContent=\'' + (isAr ? 'تم النسخ ✓' : 'Copied ✓') + '\';" data-proof="' + (ctrlId + ': ' + obs).replace(/"/g, '&quot;') + '">' + (isAr ? 'نسخ الدليل' : 'Copy Proof') + '</button>' +
          (pMode ? '<button type="button" class="nav-btn" style="min-height:30px;padding:0 10px;font-size:10.5px;border-color:#0d9488 !important;color:#6EE7B7 !important;" onclick="event.stopPropagation();runStdProbe(this,\'' + pMode + '\')">Run Live</button>' : '') +
        '</div>' +
        '<pre class="std-probe-out" dir="ltr" style="display:none;margin:8px 0 0;padding:8px;border-radius:8px;background:#030404;border:1px solid rgba(255,255,255,0.06);color:#A7F3D0;font-family:monospace;font-size:10px;white-space:pre-wrap;"></pre>';
      card.appendChild(drawer);
      card.addEventListener("click", () => { drawer.style.display = (drawer.style.display === "none") ? "block" : "none"; });
    });
  } catch (e) {}
})();

async function runStdProbe(btn, mode) {
  const out = btn.parentElement.nextElementSibling;
  if (!out) return;
  out.style.display = "block";
  out.textContent = "Probing Edge (" + mode + ")...";
  try {
    const t0 = performance.now();
    const r = await fetch("/trust-center/sandbox-token", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ probeMode: mode }) });
    const ms = Math.max(1, Math.round(performance.now() - t0));
    const d = await r.json();
    out.textContent = "HTTP " + r.status + " (" + ms + "ms) -> " + JSON.stringify(d);
  } catch (e) { out.textContent = "Error: " + e.message; }
}
</script>
</body>
</html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
