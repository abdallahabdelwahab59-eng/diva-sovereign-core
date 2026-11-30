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
    background: #04070D !important;
    background-image: radial-gradient(ellipse 80% 50% at 50% 0%, rgba(30, 64, 175, 0.22), transparent 65%), radial-gradient(circle at 80% 85%, rgba(14, 116, 144, 0.14), transparent 55%) !important;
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
      radial-gradient(380px circle at var(--mx) var(--my), rgba(96, 165, 250, 0.16), transparent 58%),
      linear-gradient(170deg, rgba(12, 18, 30, 0.74) 0%, rgba(6, 10, 18, 0.86) 100%) !important;
    backdrop-filter: blur(22px) saturate(150%) !important;
    -webkit-backdrop-filter: blur(22px) saturate(150%) !important;
    border: 1px solid rgba(148, 163, 184, 0.22) !important;
    border-top: 1.5px solid rgba(147, 197, 253, 0.48) !important;
    border-radius: 22px !important;
    box-shadow: 0 34px 75px -14px rgba(0, 0, 0, 0.95), 0 0 40px -12px rgba(37, 99, 235, 0.26), inset 0 1px 0 rgba(255, 255, 255, 0.14) !important;
    animation: divaStaggerUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both !important;
  }
  h1, .brand, [class*="logo"] {
    color: #F8FAFC !important;
    text-shadow: 0 6px 28px rgba(96, 165, 250, 0.35), 0 2px 4px rgba(0, 0, 0, 0.95) !important;
    text-align: center !important;
    animation: divaStaggerUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both !important;
  }
  /* أزرار ملكية ياقوتية داكنة فخمة (بدون أبيض سادة وبدون أخضر فاقع) */
  button#b1, button#b2, button[type="submit"], .btn-primary, a.btn-primary, div[style*="grid"] > a[href*="signup"] {
    background: linear-gradient(180deg, #1E3A8A 0%, #172554 100%) !important;
    color: #F8FAFC !important;
    font-weight: 700 !important;
    letter-spacing: 0.01em !important;
    border: 1px solid rgba(147, 197, 253, 0.42) !important;
    border-top: 1px solid rgba(191, 219, 254, 0.72) !important;
    border-radius: 12px !important;
    box-shadow: 0 4px 0 #0B132B, 0 12px 26px -4px rgba(30, 58, 138, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.22) !important;
    transition: transform 0.16s ease, box-shadow 0.16s ease, filter 0.16s ease !important;
  }
  button#b1:hover, button#b2:hover, button[type="submit"]:hover, div[style*="grid"] > a[href*="signup"]:hover {
    filter: brightness(1.14) !important;
    transform: translateY(-1.5px) !important;
  }
  button#b1:active, button#b2:active, button[type="submit"]:active, div[style*="grid"] > a[href*="signup"]:active {
    transform: translateY(2px) !important;
  }
  /* إبقاء الروابط النصية الصغيرة نظيفة بدون مستطيلات */
  p a, span a, div[style*="text-align:center"] > a {
    background: transparent !important; border: none !important; box-shadow: none !important;
    color: #93C5FD !important; padding: 0 4px !important; font-weight: 700 !important;
  }
  input, select {
    background: rgba(5, 9, 17, 0.82) !important;
    border: 1px solid rgba(148, 163, 184, 0.24) !important;
    color: #F1F5F9 !important;
    border-radius: 11px !important;
  }
  input:focus, select:focus {
    outline: none !important;
    border-color: rgba(147, 197, 253, 0.65) !important;
    box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.18) !important;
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
            ctx.strokeStyle = "rgba(186, 210, 235, " + alpha.toFixed(3) + ")";
            ctx.lineWidth = 0.8 + Math.max(proj[a].boost, proj[b].boost) * 0.9;
            ctx.beginPath(); ctx.moveTo(proj[a].sx, proj[a].sy); ctx.lineTo(proj[b].sx, proj[b].sy); ctx.stroke();
          }
        }
      }
      for (var k = 0; k < proj.length; k++) {
        var p = proj[k];
        var r = (1.3 + p.boost * 2.4) * p.scale * 1.6;
        var aNode = 0.45 + p.boost * 0.55;
        ctx.fillStyle = p.boost > 0.1 ? "rgba(248, 250, 252, " + aNode.toFixed(2) + ")" : "rgba(148, 163, 184, " + aNode.toFixed(2) + ")";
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
        <div class="sp"><div class="sv">ISO-27001</div><div class="sl">${isAr ? "عزل بيانات المنشآت" : "Tenant Isolation"}</div></div>
        <div class="sp"><div class="sv">ZERO-TRUST</div><div class="sl">${isAr ? "حماية استباقية للحافة" : "Active Edge Shield"}</div></div>
        <div class="sp"><div class="sv">TOTP 2FA</div><div class="sl">${isAr ? "مصادقة ثنائية إلزامية" : "Mandatory 2FA"}</div></div>
      </div>
    </div>
  </div></body></html>`;

  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
