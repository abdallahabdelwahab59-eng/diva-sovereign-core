// DIVA Core — External Sovereign Enterprise Gateway (/)
export function renderPublicGatewayPage(request: Request): Response {
  const url = new URL(request.url);
  const lang = url.searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";

  const html = `<!DOCTYPE html><html lang="${lang}" dir="${dir}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/>
  <title>${isAr ? "DIVA Core • البنية السحابية السيادية لحوكمة المؤسسات" : "DIVA Core • Sovereign Edge Cloud & Enterprise Governance"}</title>
  <link href="https://googleapis.com" rel="stylesheet"/>
  <style>
    *{box-sizing:border-box}
    @keyframes cPulse{0%,100%{opacity:1;box-shadow:0 0 8px #2DD4BF}50%{opacity:.45;box-shadow:0 0 2px #2DD4BF}}
    body{margin:0;min-height:100vh;background:radial-gradient(ellipse 75% 45% at 50% 18%,rgba(45,212,191,.14),transparent 65%),#06080C;color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 14px}
    .sh{width:100%;max-width:560px}
    .brand{text-align:center;margin-bottom:22px}
    .brand-title{font-size:62px;font-weight:800;letter-spacing:-1.8px;background:linear-gradient(135deg,#FFFFFF 0%,#CBD5E1 65%,#2DD4BF 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;line-height:1.15;text-shadow:0 0 38px rgba(45,212,191,.22)}
    .brand-sub{font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:600;letter-spacing:2.2px;color:#CBD5E1;margin-top:8px;text-transform:uppercase}
    .nav{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;border-radius:12px;margin-bottom:14px;font-size:12px;background:rgba(14,16,22,.9);border:1px solid rgba(255,255,255,.08)}
    .nav a{color:#94A3B8;text-decoration:none;font-weight:600}
    .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#2DD4BF;box-shadow:0 0 8px #2DD4BF;margin:0 7px;vertical-align:middle;animation:cPulse 3s ease-in-out infinite}
    .cd{background:linear-gradient(165deg,rgba(19,23,32,.96),rgba(9,11,16,.99));border:1px solid rgba(45,212,191,.28);border-top:1px solid rgba(45,212,191,.55);border-radius:20px;padding:30px 22px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.85),0 0 36px rgba(45,212,191,.12),inset 0 1px 0 rgba(255,255,255,.06)}
    h1{margin:0 0 12px;font-size:21px;line-height:1.4;color:#FFFFFF}
    p.lead{margin:0 auto 26px;font-size:13.5px;line-height:1.7;color:#94A3B8}
    .cta{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:24px}
    .btn-p{padding:14px;border-radius:11px;background:linear-gradient(135deg,#2DD4BF,#14B8A6);color:#041014;font-weight:700;font-size:14px;text-decoration:none;box-shadow:0 6px 22px rgba(45,212,191,.24)}
    .btn-s{padding:14px;border-radius:11px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.14);color:#F8FAFC;font-weight:600;font-size:14px;text-decoration:none}
    .specs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding-top:20px;border-top:1px solid rgba(255,255,255,.08)}
    .sp{background:rgba(255,255,255,.02);border:1px solid rgba(255,255,255,.06);border-radius:11px;padding:11px 6px}
    .sv{font-family:'JetBrains Mono',monospace;font-size:12px;font-weight:700;color:#2DD4BF;margin-bottom:4px}
    .sl{font-size:11px;color:#94A3B8}
  </style><style id="diva-3d-auth-theme">
  html { background: #020707 !important; min-height: 100%; }
  body { background: radial-gradient(ellipse 90% 55% at 50% 10%, rgba(16,185,129,0.18), transparent 65%), #020707 !important; background-attachment: fixed !important; background-repeat: no-repeat !important; overflow-x: hidden; margin: 0 !important; padding: 24px 16px !important; box-sizing: border-box !important; display: flex !important; flex-direction: column !important; align-items: center !important; justify-content: center !important; min-height: 100vh !important; }
  body::before {
    content: ""; position: fixed; inset: 0; z-index: -1; pointer-events: none;
    background-image: linear-gradient(rgba(45, 212, 191, 0.11) 1px, transparent 1px), linear-gradient(90deg, rgba(45, 212, 191, 0.11) 1px, transparent 1px);
    background-size: 40px 40px;
    transform: perspective(900px) rotateX(58deg) scale(1.6) translateY(-10%);
    transform-origin: center top;
    mask-image: radial-gradient(ellipse 75% 65% at 50% 45%, #000 20%, transparent 78%);
    -webkit-mask-image: radial-gradient(ellipse 75% 65% at 50% 45%, #000 20%, transparent 78%);
  }
  body > div, main { width: 100% !important; max-width: 520px !important; margin: 0 auto !important; display: flex !important; flex-direction: column !important; align-items: center !important; }
  .card, .box, .panel, .modal-box, form, main > div {
    width: 100% !important; max-width: 480px !important; margin: 0 auto !important; box-sizing: border-box !important;
    background: linear-gradient(165deg, rgba(16, 34, 31, 0.94) 0%, rgba(5, 13, 12, 0.98) 100%) !important;
    border: 1px solid rgba(45, 212, 191, 0.36) !important;
    border-top: 2px solid rgba(94, 234, 212, 0.68) !important;
    border-radius: 22px !important;
    box-shadow: 0 32px 68px -12px rgba(0, 0, 0, 0.96), 0 0 44px -6px rgba(16, 185, 129, 0.32), inset 0 1px 1px rgba(255, 255, 255, 0.18) !important;
  }
  button, a[href*="signup"], a[href*="login"] {
    border-radius: 13px !important;
    box-shadow: 0 5px 0 rgba(4, 60, 46, 0.95), 0 12px 26px rgba(16, 185, 129, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.25) !important;
    transition: transform 0.15s ease, box-shadow 0.15s ease !important;
  }
  button:active, a[href*="signup"]:active, a[href*="login"]:active { transform: translateY(3px) !important; }
  h1, .brand, [class*="logo"] { text-shadow: 0 6px 26px rgba(45, 212, 191, 0.45), 0 2px 4px rgba(0, 0, 0, 0.95) !important; text-align: center !important; }
</style></head>
  <body><div class="sh">
    <div class="brand">
      <div class="brand-title">DIVA Core</div>
      <div class="brand-sub">Sovereign Edge Cloud &amp; Enterprise Governance</div>
    </div>
    <div class="nav">
      <span style="color:#2DD4BF;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;"><span class="dot"></span>DIVA CORE // PUBLIC GATEWAY</span>
      <a href="/?lang=${isAr ? "en" : "ar"}">${isAr ? "English" : "العربية"}</a>
    </div>
    <div class="cd">
      <h1>${isAr ? "البنية السحابية السيادية للرقابة المالية وحوكمة المؤسسات" : "Sovereign Edge Cloud for Enterprise Financial Governance"}</h1>
      <p class="lead">${isAr ? "بيئة تنفيذية معزولة بالكامل ومحمية بمصادقة ثنائية وتشفير متكامل. أنشئ حساب منشأتك أو سجّل الدخول للوصول إلى مركز القيادة والعمليات." : "Isolated multi-tenant cloud protected by 2FA and end-to-end encryption. Create an enterprise account or sign in to access the command center."}</p>
      <div class="cta">
        <a href="/signup?lang=${lang}" class="btn-p">${isAr ? "إنشاء حساب مؤسسي" : "Create Account"}</a>
        <a href="/login?lang=${lang}" class="btn-s">${isAr ? "تسجيل الدخول" : "Sign In"}</a>
      </div>
      <div class="specs">
        <div class="sp"><div class="sv">ISO-27001</div><div class="sl">${isAr ? "عزل بيانات المنشآت" : "Tenant Isolation"}</div></div>
        <div class="sp"><div class="sv">ZERO-TRUST</div><div class="sl">${isAr ? "حماية استباقية للحافة" : "Active Edge Shield"}</div></div>
        <div class="sp"><div class="sv">TOTP 2FA</div><div class="sl">${isAr ? "مصادقة ثنائية إلزامية" : "Mandatory 2FA"}</div></div>
      </div>
    </div>
  </div></body></html>`;

  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
