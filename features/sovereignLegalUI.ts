export function renderSovereignLegalPage(req: Request, page: "privacy" | "terms"): Response {
  const url = new URL(req.url);
  const lang = url.searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const toggleHref = `/${page}?lang=${isAr ? "en" : "ar"}`;

  const content = page === "privacy"
    ? {
        badge: isAr ? "حماية البيانات والخصوصية • ZERO-TRUST" : "DATA PRIVACY & PROTECTION • ZERO-TRUST",
        title: isAr ? "سياسة الخصوصية وعزل البيانات السيادي" : "Sovereign Privacy & Tenant Data Isolation Policy",
        updated: isAr ? "آخر تحديث: نوفمبر 2026 • سارٍ عبر 195 سوقاً" : "Last Updated: November 2026 • Effective Across 195 Markets",
        sections: isAr
          ? [
              { h: "1. العزل الصارم لبيانات المستأجرين (Tenant Isolation)", p: "تُعالج بيانات كل منشأة في بيئة تنفيذية مستقلة ومشفرة بالكامل على الحافة، ولا يتم دمج أو مشاركة أي سجلات تشغيلية أو مالية بين المستأجرين تحت أي ظرف." },
              { h: "2. التشفير المتكامل وحوكمة المفاتيح (E2EE)", p: "تُشفَّر جميع الاتصالات والبيانات المخزنة باستخدام معايير تشفير حديثة مع مصادقة ثنائية إلزامية (TOTP 2FA) وسجل تدقيق غير قابل للتعديل لكل عملية دخول." },
              { h: "3. عدم البيع أو الاستغلال التجاري للبيانات", p: "تلتزم DIVA Core بعدم بيع أو تأجير أو مشاركة بيانات المؤسسات مع أي أطراف إعلانية أو خارجية، ويقتصر استخدام البيانات حصراً على تشغيل الخدمة وتأمينها." },
              { h: "4. حقوق الوصول والحذف والامتثال", p: "يحق لمسؤول المنشأة تصدير سجلاته أو طلب التطهير الكامل لبيانات حسابه في أي وقت وفق ضوابط الحوكمة والامتثال المؤسسي." }
            ]
          : [
              { h: "1. Strict Multi-Tenant Data Isolation", p: "Every enterprise workspace operates inside an isolated edge execution boundary. Operational and financial records are strictly partitioned and never commingled across tenants." },
              { h: "2. End-to-End Encryption & Access Governance", p: "All data in transit and at rest is protected with modern cryptographic standards, mandatory TOTP 2FA, and immutable audit logging for every session event." },
              { h: "3. Zero Commercial Exploitation of Data", p: "DIVA Core never sells, rents, or monetizes enterprise records with third parties. Telemetry and records are processed solely to deliver and secure the platform." },
              { h: "4. Portability, Erasure & Compliance Rights", p: "Authorized organization administrators retain full control to audit, export, or permanently purge workspace records in alignment with global data governance frameworks." }
            ]
      }
    : {
        badge: isAr ? "الحوكمة والامتثال • ENTERPRISE TERMS" : "GOVERNANCE & COMPLIANCE • ENTERPRISE TERMS",
        title: isAr ? "الشروط والأحكام المؤسسية لمنظومة DIVA Core" : "DIVA Core Enterprise Terms of Service",
        updated: isAr ? "الإصدار التشغيلي 2026 • بنية الحافة السيادية" : "Operational Release 2026 • Sovereign Edge Infrastructure",
        sections: isAr
          ? [
              { h: "1. نطاق الترخيص والوصول المؤسسي", p: "تمنح DIVA Core المنشآت المسجلة ترخيصاً حصرياً غير قابل للتحويل للوصول إلى البنية السحابية السيادية وأدوات الرقابة المالية والحوكمة وفق الصلاحيات الممنوحة لكل حساب." },
              { h: "2. مسؤولية أمن الحساب والمصادقة الثنائية", p: "يلتزم المستخدم بتأمين بيانات الاعتماد ومفاتيح المصادقة الثنائية (TOTP 2FA) وعدم مشاركة رموز التحقق المؤقتة مع أي جهة." },
              { h: "3. الاستخدام المشروع وسلامة البنية التحتية", p: "يُحظر استخدام المنصة في أي أنشطة غير مشروعة أو محاولة تجاوز ضوابط العزل والحماية الاستباقية على الحافة <span dir='ltr' style='unicode-bidi:isolate;display:inline-block;'>(Zero-Trust Edge Shield)</span>." },
              { h: "4. توافر الخدمة والملكية الفكرية", p: "جميع البرمجيات والمحركات والخوارزميات والواجهات مملوكة حصرياً لمنظومة DIVA Core، وتعمل البنية على شبكة موزعة لضمان أعلى مستويات الاستمرارية." }
            ]
          : [
              { h: "1. Enterprise Access & Licensing Scope", p: "DIVA Core grants verified organizations a non-exclusive, non-transferable license to access the Sovereign Edge Cloud and financial governance modules within authorized workspace boundaries." },
              { h: "2. Credential Security & Mandatory 2FA", p: "Account holders are responsible for safeguarding credentials and TOTP 2FA authenticators, and must never disclose one-time verification codes to third parties." },
              { h: "3. Acceptable Use & Infrastructure Integrity", p: "Any unlawful activity, unauthorized penetration testing, or attempt to circumvent Zero-Trust Edge Shield isolation controls is strictly prohibited." },
              { h: "4. Service Continuity & Intellectual Property", p: "All core engines, cryptographic pipelines, and interfaces remain the exclusive intellectual property of DIVA Core, engineered for resilient global edge availability." }
            ]
      };

  const cardsHtml = content.sections
    .map(
      (s) => `<section style="background:rgba(12,20,17,0.82);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(52,211,153,0.2);border-top:1px solid rgba(251,146,60,0.38);border-radius:16px;padding:18px 20px;margin-bottom:14px;box-shadow:0 16px 36px rgba(0,0,0,0.55);">
        <h2 style="margin:0 0 8px;font-size:15px;font-weight:700;color:#34D399;">${s.h}</h2>
        <p style="margin:0;font-size:13.5px;line-height:1.75;color:#D1FAE5;opacity:0.86;">${s.p}</p>
      </section>`
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${content.title} | DIVA Core</title>
  <link href="https://googleapis.com" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0; padding: 28px 16px 48px; min-height: 100vh;
      font-family: ${isAr ? "'IBM Plex Sans Arabic', 'Inter', sans-serif" : "'Inter', 'IBM Plex Sans Arabic', sans-serif"};
      background: radial-gradient(ellipse 90% 45% at 50% 0%, rgba(16,185,129,0.22), transparent 65%), radial-gradient(circle at 50% 98%, rgba(217,83,30,0.24), transparent 55%), #050908;
      background-attachment: fixed; color: #F5F5F0;
    }
    .wrap { max-width: 640px; margin: 0 auto; position: relative; z-index: 2; }
    .top-bar {
      display: flex; justify-content: space-between; align-items: center; gap: 12px;
      background: rgba(14,23,20,0.78); backdrop-filter: blur(18px);
      border: 1px solid rgba(52,211,153,0.24); border-radius: 14px; padding: 12px 16px; margin-bottom: 24px;
    }
    .top-bar a { color: #34D399; text-decoration: none; font-size: 13px; font-weight: 700; }
    .hero { text-align: center; margin-bottom: 24px; }
    .pill {
      display: inline-block; padding: 6px 16px; border-radius: 999px; font-size: 11px; font-weight: 700;
      letter-spacing: 1px; color: #34D399; background: rgba(14,23,20,0.9); border: 1px solid rgba(52,211,153,0.32); margin-bottom: 14px;
    }
    h1 { margin: 0 0 8px; font-size: 24px; font-weight: 800; color: #F8FAFC; line-height: 1.4; }
    .meta { font-size: 12px; color: #9CA3AF; }
    .cta-back {
      display: inline-block; margin-top: 18px; padding: 12px 26px; border-radius: 13px; text-decoration: none;
      font-weight: 700; font-size: 14px; color: #FFF7ED;
      background: linear-gradient(180deg, #D9531E 0%, #9A3412 100%);
      border: 1px solid rgba(251,146,60,0.55); box-shadow: 0 4px 0 #5C1D08, 0 14px 28px rgba(217,83,30,0.45);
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
  <div class="wrap">
    <nav class="top-bar">
      <a href="/?lang=${lang}">${isAr ? "→ العودة للبوابة الرئيسية" : "← Back to Gateway"}</a>
      <span style="font-weight:800;letter-spacing:0.5px;color:#F8FAFC;">DIVA Core</span>
      <a href="${toggleHref}">${isAr ? "English" : "العربية"}</a>
    </nav>
    <div class="hero">
      <div class="pill">● ${content.badge}</div>
      <h1>${content.title}</h1>
      <div class="meta">${content.updated}</div>
    </div>
    ${cardsHtml}
    <div style="text-align:center;">
      <a class="cta-back" href="/?lang=${lang}">${isAr ? "العودة إلى بوابة DIVA Core" : "Return to DIVA Core Gateway"}</a>
    </div>
  </div>
<style id="diva-dark-copper-cta-text">
  .btn-p, button#b1, button#b2, button[type="submit"], .cta-back,
  a.btn-p, a[href*="/signup"]:not(.nav a):not(p a):not(span a):not(div[style*="text-align"] > a):not(.sub a) {
    color: #FFFFFF !important;
    font-weight: 800 !important;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.45) !important;
  }
  .sub a, p a, span a, div[style*="text-align"] > a {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    color: #FFB86C !important;
    text-shadow: 0 0 12px rgba(255, 184, 108, 0.7) !important;
    padding: 0 4px !important;
  }
</style>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}
