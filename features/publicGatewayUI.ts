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
  @keyframes divaStaggerUp {
    0% { opacity: 0; transform: translateY(20px) scale(0.985); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }
  html, body {
    background: #050908 !important;
    background-image: radial-gradient(ellipse 85% 55% at 50% 0%, rgba(45, 74, 62, 0.34), transparent 65%), radial-gradient(circle at 82% 88%, rgba(194, 65, 12, 0.14), transparent 55%) !important;
    background-attachment: fixed !important;
    overflow-x: hidden; margin: 0 !important; padding: 26px 16px !important;
    box-sizing: border-box !important; display: flex !important; flex-direction: column !important;
    align-items: center !important; justify-content: center !important; min-height: 100vh !important;
  }
  #diva-3d-neural { position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important; z-index: 0 !important; pointer-events: none !important; }
  body > div, main { position: relative !important; z-index: 10 !important; width: 100% !important; max-width: 470px !important; margin: 0 auto !important; }
  div[style*="justify-content:space-between"], div[style*="justify-content: space-between"] {
    width: 100% !important; display: flex !important; justify-content: space-between !important; align-items: center !important; gap: 12px !important;
  }
  .card, .box, .panel, .modal-box, form, main > div {
    --mx: 50%; --my: 10%;
    position: relative !important; z-index: 10 !important;
    width: 100% !important; max-width: 470px !important; margin: 0 auto !important; box-sizing: border-box !important;
    background:
      radial-gradient(380px circle at var(--mx) var(--my), rgba(251, 146, 60, 0.14), transparent 58%),
      linear-gradient(170deg, rgba(16, 26, 22, 0.78) 0%, rgba(7, 13, 11, 0.88) 100%) !important;
    backdrop-filter: blur(22px) saturate(145%) !important;
    -webkit-backdrop-filter: blur(22px) saturate(145%) !important;
    border: 1px solid rgba(113, 138, 124, 0.26) !important;
    border-top: 1.5px solid rgba(251, 146, 60, 0.42) !important;
    border-radius: 22px !important;
    box-shadow: 0 34px 75px -14px rgba(0, 0, 0, 0.95), 0 0 42px -12px rgba(45, 74, 62, 0.35), inset 0 1px 0 rgba(255, 255, 255, 0.12) !important;
    animation: divaStaggerUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both !important;
  }
  h1, .brand, [class*="logo"] {
    color: #F5F5F0 !important;
    text-shadow: 0 6px 26px rgba(234, 88, 12, 0.25), 0 2px 4px rgba(0, 0, 0, 0.95) !important;
    text-align: center !important;
    animation: divaStaggerUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both !important;
  }
  /* توحيد جميع الأزرار الأساسية بالبرتقالي النحاسي العميق الحديث */
  button:not([id*="show"]):not([id*="toggle"]):not([class*="close"]):not([aria-label*="Close"]),
  a[href*="/signup"]:not(p a):not(span a):not(div[style*="text-align:center"] > a) {
    background: linear-gradient(180deg, #D9531E 0%, #9A3412 100%) !important;
    color: #FFF7ED !important;
    font-weight: 700 !important;
    letter-spacing: 0.01em !important;
    border: 1px solid rgba(251, 146, 60, 0.45) !important;
    border-top: 1px solid rgba(253, 186, 116, 0.75) !important;
    border-radius: 12px !important;
    box-shadow: 0 4px 0 #5C1D08, 0 12px 26px -4px rgba(194, 65, 12, 0.48), inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
    transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease !important;
  }
  button:not([id*="show"]):not([id*="toggle"]):hover,
  a[href*="/signup"]:not(p a):not(span a):hover {
    filter: brightness(1.1) !important;
    transform: translateY(-1.5px) !important;
  }
  button:not([id*="show"]):not([id*="toggle"]):active,
  a[href*="/signup"]:not(p a):not(span a):active {
    transform: translateY(2px) !important;
  }
  /* زر تسجيل الدخول الثانوي بلون زيتي عميق متناسق */
  a[href*="/login"]:not(p a):not(span a):not(div[style*="text-align:center"] > a) {
    background: linear-gradient(180deg, rgba(28, 43, 37, 0.92) 0%, rgba(15, 24, 20, 0.96) 100%) !important;
    color: #E7E5E4 !important;
    border: 1px solid rgba(113, 138, 124, 0.35) !important;
    border-radius: 12px !important;
    box-shadow: 0 4px 0 #090F0D, 0 8px 20px rgba(0, 0, 0, 0.5) !important;
  }
  p a, span a, div[style*="text-align:center"] > a {
    background: transparent !important; border: none !important; box-shadow: none !important;
    color: #FB923C !important; padding: 0 4px !important; font-weight: 700 !important;
  }
  input, select {
    background: rgba(8, 14, 12, 0.85) !important;
    border: 1px solid rgba(113, 138, 124, 0.28) !important;
    color: #F5F5F0 !important;
    border-radius: 11px !important;
  }
  input:focus, select:focus {
    outline: none !important;
    border-color: rgba(251, 146, 60, 0.68) !important;
    box-shadow: 0 0 0 3px rgba(217, 83, 30, 0.18) !important;
  }
</style>
<script id="diva-3d-neural-engine">
(function(){
  function boot3D() {
    if (document.getElementById("diva-3d-neural")) return;
    var c = document.createElement("canvas");
    c.id = "diva-3d-neural";
    document.body.prepend(c);
    var ctx = c.getContext("2d");
    var w = 0, h = 0, ptr = { x: -9999, y: -9999, active: false };
    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth; h = window.innerHeight;
      c.width = w * dpr; c.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    var nodes = [];
    var count = Math.min(58, Math.max(30, Math.floor((w * h) / 18000)));
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: (Math.random() - 0.5) * w * 1.4,
        y: (Math.random() - 0.5) * h * 1.4,
        z: Math.random() * 700 + 120,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        vz: (Math.random() - 0.5) * 0.45
      });
    }

    function updatePointer(cx, cy) {
      ptr.x = cx; ptr.y = cy; ptr.active = true;
      document.querySelectorAll(".card, .box, .panel, .modal-box, form, main > div").forEach(function(el) {
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (cx - r.left) + "px");
        el.style.setProperty("--my", (cy - r.top) + "px");
      });
    }
    window.addEventListener("mousemove", function(e) { updatePointer(e.clientX, e.clientY); }, { passive: true });
    window.addEventListener("touchmove", function(e) { if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    window.addEventListener("touchstart", function(e) { if (e.touches[0]) updatePointer(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });

    function frame() {
      ctx.clearRect(0, 0, w, h);
      var fov = 460, cx = w / 2, cy = h / 2;
      var proj = [];
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        n.x += n.vx; n.y += n.vy; n.z += n.vz;
        if (n.z < 90 || n.z > 850) n.vz *= -1;
        if (Math.abs(n.x) > w * 0.85) n.vx *= -1;
        if (Math.abs(n.y) > h * 0.85) n.vy *= -1;
        var scale = fov / (fov + n.z);
        var sx = cx + n.x * scale;
        var sy = cy + n.y * scale;
        var distPtr = ptr.active ? Math.hypot(sx - ptr.x, sy - ptr.y) : 999;
        var boost = distPtr < 170 ? (1 - distPtr / 170) : 0;
        proj.push({ sx: sx, sy: sy, scale: scale, boost: boost });
      }
      for (var a = 0; a < proj.length; a++) {
        for (var b = a + 1; b < proj.length; b++) {
          var dx = proj[a].sx - proj[b].sx, dy = proj[a].sy - proj[b].sy;
          var d = Math.hypot(dx, dy);
          if (d < 135) {
            var alpha = (1 - d / 135) * (0.26 + Math.max(proj[a].boost, proj[b].boost) * 0.42);
            ctx.strokeStyle = "rgba(231, 213, 195, " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 0.8 + Math.max(proj[a].boost, proj[b].boost) * 0.9;
            ctx.beginPath(); ctx.moveTo(proj[a].sx, proj[a].sy); ctx.lineTo(proj[b].sx, proj[b].sy); ctx.stroke();
          }
        }
      }
      for (var k = 0; k < proj.length; k++) {
        var p = proj[k];
        var r = (1.3 + p.boost * 2.4) * p.scale * 1.6;
        var aNode = 0.45 + p.boost * 0.55;
        ctx.fillStyle = p.boost > 0.1 ? "rgba(251, 146, 60, " + aNode.toFixed(2) + ")" : "rgba(148, 163, 184, " + aNode.toFixed(2) + ")";
        ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot3D);
  else boot3D();
})();
</script></head>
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
        <div class="sp"><div class="sv">E2E ENCRYPTED</div><div class="sl">${isAr ? "عزل بيانات المنشآت" : "Tenant Isolation"}</div></div>
        <div class="sp"><div class="sv">ZERO-TRUST</div><div class="sl">${isAr ? "حماية استباقية للحافة" : "Active Edge Shield"}</div></div>
        <div class="sp"><div class="sv">TOTP 2FA</div><div class="sl">${isAr ? "مصادقة ثنائية إلزامية" : "Mandatory 2FA"}</div></div>
      </div>
    </div>
  </div><style id="diva-unbox-scifi">
  html { font-size: 16px !important; -webkit-text-size-adjust: 100% !important; }
  body {
    background: #050908 !important;
    background-image: radial-gradient(ellipse 90% 45% at 50% 0%, rgba(45, 74, 62, 0.42), transparent 65%), radial-gradient(circle at 50% 98%, rgba(217, 83, 30, 0.28), transparent 55%) !important;
    background-attachment: fixed !important;
    padding: 22px 18px !important;
    width: 100% !important;
    min-width: 0 !important;
  }
  /* فك الصندوق الكبير المغلق عن كل الحاويات ليكون المحتوى طائراً في الفضاء الـ 3D */
  body > div, main, section, form, .wrap, .container, .shell, .card, .box, .panel, .gate-card, .auth-card {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    max-width: 430px !important;
    width: 100% !important;
    margin-left: auto !important;
    margin-right: auto !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
  }
  /* الكبسولات العلوية الطائرة */
  div[style*="justify-content:space-between"], div[style*="justify-content: space-between"],
  div[style*="border-radius:12px"][style*="padding:10px"], div[style*="border-radius: 12px"][style*="padding: 10px"] {
    background: rgba(14, 23, 20, 0.72) !important;
    backdrop-filter: blur(18px) !important;
    -webkit-backdrop-filter: blur(18px) !important;
    border: 1px solid rgba(113, 138, 124, 0.3) !important;
    border-radius: 15px !important;
    padding: 12px 16px !important;
    margin-bottom: 12px !important;
    box-shadow: 0 12px 28px rgba(0, 0, 0, 0.5) !important;
  }
  /* البطاقات الصغيرة الثلاث في الرئيسية (TOTP / ZERO-TRUST / ISO) */
  div[style*="grid-template-columns"] > div {
    background: rgba(14, 23, 20, 0.72) !important;
    backdrop-filter: blur(16px) !important;
    border: 1px solid rgba(113, 138, 124, 0.28) !important;
    border-radius: 14px !important;
    padding: 12px 8px !important;
  }
  /* الحقول والقوائم المنسدلة (بما فيها النطاق العالمي) بلون داكن زجاجي وحد نحاسي */
  input, select, button[id*="jur"], button[aria-haspopup], [class*="select"] {
    background: rgba(8, 13, 11, 0.85) !important;
    backdrop-filter: blur(16px) !important;
    border: 1px solid rgba(217, 83, 30, 0.42) !important;
    color: #F5F5F0 !important;
    border-radius: 14px !important;
    min-height: 50px !important;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.45) !important;
  }
  /* الزرار الأساسي العريض المضيء فقط */
  button#b1, button#b2, button[type="submit"],
  a[href*="/signup"]:not([href*="lang="]):not(p a):not(span a):not(div[style*="text-align"] > a) {
    background: linear-gradient(180deg, #D9531E 0%, #9A3412 100%) !important;
    color: #FFF7ED !important;
    font-size: 16px !important;
    font-weight: 700 !important;
    min-height: 54px !important;
    border: 1px solid rgba(251, 146, 60, 0.55) !important;
    border-top: 1.5px solid rgba(253, 186, 116, 0.85) !important;
    border-radius: 15px !important;
    box-shadow: 0 4px 0 #5C1D08, 0 20px 42px -4px rgba(217, 83, 30, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.25) !important;
  }
  /* زر تسجيل الدخول الثانوي الزجاجي */
  a[href*="/login"]:not([href*="lang="]):not(p a):not(span a):not(div[style*="text-align"] > a) {
    background: rgba(16, 26, 22, 0.82) !important;
    backdrop-filter: blur(16px) !important;
    color: #F5F5F0 !important;
    font-size: 16px !important;
    font-weight: 700 !important;
    min-height: 54px !important;
    border: 1px solid rgba(113, 138, 124, 0.35) !important;
    border-radius: 15px !important;
  }
  /* تنظيف الروابط النصية وزر اللغة */
  a[href*="lang="], p a, span a, div[style*="text-align"] > a {
    background: transparent !important; border: none !important; box-shadow: none !important;
    min-height: auto !important; padding: 0 4px !important; color: #F5F5F0 !important; font-weight: 700 !important;
  }
</style>
<style id="diva-exact-cd-unbox">
  .cd {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    padding: 8px 0 !important;
  }
  .nav {
    background: rgba(14, 23, 20, 0.72) !important;
    backdrop-filter: blur(18px) !important;
    -webkit-backdrop-filter: blur(18px) !important;
    border: 1px solid rgba(113, 138, 124, 0.3) !important;
    border-radius: 14px !important;
    padding: 12px 16px !important;
  }
  .btn-p {
    background: linear-gradient(180deg, #D9531E 0%, #9A3412 100%) !important;
    color: #FFF7ED !important;
    border: 1px solid rgba(251, 146, 60, 0.55) !important;
    border-top: 1.5px solid rgba(253, 186, 116, 0.85) !important;
    border-radius: 14px !important;
    box-shadow: 0 4px 0 #5C1D08, 0 18px 38px -4px rgba(217, 83, 30, 0.62), inset 0 1px 0 rgba(255, 255, 255, 0.25) !important;
  }
  .btn-s {
    background: rgba(16, 26, 22, 0.82) !important;
    backdrop-filter: blur(16px) !important;
    color: #F5F5F0 !important;
    border: 1px solid rgba(113, 138, 124, 0.35) !important;
    border-radius: 14px !important;
  }
  #jurBtn, .jur-btn, select, input {
    background: rgba(8, 13, 11, 0.86) !important;
    border: 1px solid rgba(217, 83, 30, 0.42) !important;
    color: #F5F5F0 !important;
    border-radius: 13px !important;
  }
  .nav a, a[href*="lang="] {
    background: transparent !important;
    border: none !important;
    box-shadow: none !important;
    color: #F5F5F0 !important;
    font-weight: 700 !important;
    min-height: auto !important;
    padding: 0 4px !important;
  }
</style>
<style id="diva-lift-top">body{justify-content:flex-start !important;padding-top:9vh !important;}</style>
<footer dir="${lang === 'ar' ? 'rtl' : 'ltr'}" style="margin-top:38px;padding:18px 14px 0;border-top:1px solid rgba(52,211,153,0.16);text-align:center;font-size:11px;line-height:1.85;color:rgba(167,243,208,0.62);letter-spacing:0.2px;max-width:400px;margin-left:auto;margin-right:auto;">
  <div style="color:rgba(209,250,229,0.78);font-weight:600;unicode-bidi:plaintext;">${lang === 'ar' ? '© 2026 DIVA Core • بنية سحابية عالمية تخدم 195 دولة' : '© 2026 DIVA Core • Global Sovereign Edge Across 195 Markets'}</div>
  <div style="margin-top:4px;padding:0 6px;">${lang === 'ar'
    ? 'حماية <span dir="ltr" style="color:#34D399;">Zero-Trust</span> وعزل كامل • <a href="/privacy?lang=ar" style="color:#34D399;text-decoration:none;font-weight:600;">الخصوصية</a> • <a href="/terms?lang=ar" style="color:#34D399;text-decoration:none;font-weight:600;">الشروط</a> • <a href="/trust?lang=ar" style="color:#34D399;text-decoration:none;font-weight:600;">مركز الأمان</a>'
    : 'Zero-Trust &amp; Tenant Isolation • <a href="/privacy?lang=en" style="color:#34D399;text-decoration:none;font-weight:600;">Privacy</a> • <a href="/terms?lang=en" style="color:#34D399;text-decoration:none;font-weight:600;">Terms</a> • <a href="/trust?lang=en" style="color:#34D399;text-decoration:none;font-weight:600;">Trust Center</a>'}</div>
</footer>
<style id="diva-radiant-emerald-accent">
  body {
    background-image: radial-gradient(ellipse 92% 46% at 50% 0%, rgba(16, 185, 129, 0.24), transparent 65%), radial-gradient(circle at 50% 98%, rgba(217, 83, 30, 0.28), transparent 55%) !important;
  }
  div[style*="grid-template-columns"] > div > div:first-child,
  .nav span, .sub, [class*="badge"] {
    color: #34D399 !important;
    text-shadow: 0 0 14px rgba(52, 211, 153, 0.42) !important;
  }
</style>
<style id="diva-dark-copper-cta-text">
  .btn-p, button#b1, button#b2, button[type="submit"], .cta-back,
  a.btn-p, a[href*="/signup"]:not(.nav a):not(p a):not(span a):not(div[style*="text-align"] > a):not(.sub a) {
    color: #140700 !important;
    font-weight: 800 !important;
    text-shadow: 0 1px 0 rgba(255, 247, 237, 0.45) !important;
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
</body></html>`;

  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
