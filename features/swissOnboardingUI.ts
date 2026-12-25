import { sendDivaSecurityMail } from "./authNotification";
async function sha256Hex(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join("");
}
async function hashPw(pw: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const sHex = Array.from(salt).map(x => x.toString(16).padStart(2, "0")).join("");
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const d = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, k, 256);
  return `pbkdf2_sha256$100000$${sHex}$${Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, "0")).join("")}`;
}
function genTotp() {
  const a = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567", b = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(b).map(x => a[x % 32]).join("");
}

export async function handleOnboardingApi(req: Request, env: any): Promise<Response> {
  const u = new URL(req.url);
  const path = u.pathname;
  if (req.method !== "POST") return new Response(JSON.stringify({ success: false }), { status: 405 });
  try {
    const rawBody = await req.text();
      let body: any = {};
      if (rawBody.trim().startsWith("{")) { body = JSON.parse(rawBody); }
      else { new URLSearchParams(rawBody).forEach((v, k) => { body[k] = v; }); }
    if (path === "/api/onboarding/send-otp") {
      const email = String(body.email || "").trim().toLowerCase();
      const pw = String(body.password || "");
      const fn = String(body.firstName || "").trim();
      const ln = String(body.lastName || "").trim();
      const org = String(body.orgName || "").trim();
      const jur = String(body.jurisdiction || "EU-CENTRAL").trim();
      if (!email.includes("@") || !fn || !org || pw.length < 8) return new Response(JSON.stringify({ success: false, error: "INVALID_INPUT" }), { status: 400 });
      const passwordHash = await hashPw(pw);
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const otpHash = await sha256Hex(email + ":" + code);
      const exp = Math.floor(Date.now() / 1000) + 300;
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_otp_verifications (email TEXT PRIMARY KEY, otp_hash TEXT, payload_json TEXT, expires_at INTEGER)").run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_otp_verifications (email, otp_hash, payload_json, expires_at) VALUES (?, ?, ?, ?)").bind(email, otpHash, JSON.stringify({ fn, ln, org, jur, passwordHash }), exp).run();
      const mailRes = await sendDivaSecurityMail(env, email, "OTP", code);
      const mailId = mailRes.ok ? "SENT_VIA_DIVA_MAIL" : ("ERR_" + mailRes.status + "_CODE_" + code);
      if (!rawBody.trim().startsWith("{")) {
        return Response.redirect(u.origin + "/signup?step=2&email=" + encodeURIComponent(email) + "&dispatch=" + encodeURIComponent(mailId), 303);
      }
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    if (path === "/api/onboarding/verify-otp") {
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").trim().replace(/\s+/g, "");
      const row: any = await env.DB.prepare("SELECT * FROM diva_otp_verifications WHERE email = ?").bind(email).first();
      if (!row) return new Response(JSON.stringify({ success: false, error: "NO_OTP_RECORD" }), { status: 401 });
      if (Number(row.expires_at) < Math.floor(Date.now() / 1000)) return new Response(JSON.stringify({ success: false, error: "EXPIRED" }), { status: 401 });
      const expected = await sha256Hex(email + ":" + code);
      if (expected !== row.otp_hash) return new Response(JSON.stringify({ success: false, error: "MISMATCH" }), { status: 401 });
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_enterprise_accounts (id TEXT PRIMARY KEY, email TEXT UNIQUE, password_hash TEXT, first_name TEXT, last_name TEXT, org_name TEXT, jurisdiction TEXT, totp_secret TEXT, created_at INTEGER)").run();
      const meta = JSON.parse(row.payload_json || "{}");
      const tenantId = "tnt_" + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
      const totpSecret = genTotp();
      const sess = "sess_" + crypto.randomUUID().replace(/-/g, "");
      const activeTid = typeof user !== "undefined" && user ? user.tenant_id : tenantId;
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_active_sessions (sess_id TEXT PRIMARY KEY, tenant_id TEXT, expires_at INTEGER)").run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_active_sessions VALUES (?, ?, ?)").bind(sess, activeTid, Math.floor(Date.now()/1000)+86400).run();
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_enterprise_accounts (id TEXT PRIMARY KEY, tenant_id TEXT, email TEXT UNIQUE, full_name TEXT, org_name TEXT, jurisdiction TEXT, password_hash TEXT, totp_secret TEXT, created_at TEXT DEFAULT (datetime('now')))").run();
      for (const col of ["tenant_id TEXT", "full_name TEXT", "first_name TEXT", "last_name TEXT", "org_name TEXT", "jurisdiction TEXT", "password_hash TEXT", "totp_secret TEXT"]) {
        try { await env.DB.prepare("ALTER TABLE diva_enterprise_accounts ADD COLUMN " + col).run(); } catch {}
      }
      await env.DB.prepare("INSERT OR REPLACE INTO diva_enterprise_accounts (id, tenant_id, email, full_name, org_name, jurisdiction, password_hash, totp_secret) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("usr_" + crypto.randomUUID().slice(0, 8), tenantId, email, `${meta.fn} ${meta.ln}`.trim(), meta.org, meta.jur, meta.passwordHash, totpSecret).run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_tenants (tenant_id, tier, status, updated_at) VALUES (?, ?, 'ACTIVE', datetime('now'))").bind(tenantId, meta.jur || "EU-CENTRAL").run().catch(() => {});
      await env.DB.prepare("DELETE FROM diva_otp_verifications WHERE email = ?").bind(email).run().catch(() => {});
      const ckVal = `diva_session=${sess}|${tenantId}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`;
        if (!rawBody.trim().startsWith("{")) {
          return new Response(null, { status: 303, headers: { "Location": u.origin + "/signup?step=3&email=" + encodeURIComponent(email) + "&totp=" + encodeURIComponent(totpSecret), "Set-Cookie": ckVal } });
        }
        return new Response(JSON.stringify({ success: true, totpSecret }), { status: 200, headers: { "Content-Type": "application/json", "Set-Cookie": ckVal } });
    }
    return new Response(JSON.stringify({ success: false }), { status: 404 });
  } catch (e: any) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500 });
  }
}

export function renderSwissOnboardingPage(req: Request): Response {
  const _u = new URL(req.url);
  const lang = _u.searchParams.get("lang") === "en" ? "en" : "ar";
  const stepParam = _u.searchParams.get("step") || "1";
  const preEmail = (_u.searchParams.get("email") || "").replace(/[<>"']/g, "");
  const dispParam = (_u.searchParams.get("dispatch") || "").replace(/[<>"']/g, "");
  const totpParam = (_u.searchParams.get("totp") || "").replace(/[<>"']/g, "");
  function postJson(url, data) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url, true);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.timeout = 15000;
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText || "{}");
        resolve({ ok: xhr.status >= 200 && xhr.status < 300, status: xhr.status, data: json });
      } catch (e) {
        reject(new Error("BAD_RESP_" + xhr.status));
      }
    };
    xhr.onerror = () => reject(new Error("XHR_NET_" + xhr.status));
    xhr.ontimeout = () => reject(new Error("TIMEOUT"));
    xhr.send(JSON.stringify(data));
  });
}
  const isAr = lang === "ar";
  const html = `<!DOCTYPE html><html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>DIVA Core • Enterprise Sovereign Onboarding</title>
  <link href="https://googleapis.com" rel="stylesheet"/>
  <style>*{box-sizing:border-box}[hidden]{display:none!important}input:-webkit-autofill,input:-webkit-autofill:hover,input:-webkit-autofill:focus{-webkit-text-fill-color:#F8FAFC;-webkit-box-shadow:0 0 0px 1000px #07090D inset;transition:background-color 5000s ease-in-out 0s;}.jur-opt{display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:10px;font-size:13px;color:#CBD5E1;cursor:pointer;transition:background .15s,color .15s}.jur-opt:hover{background:rgba(255,255,255,.05);color:#FFFFFF}.jur-opt.active{background:rgba(255,255,255,0.05);color:#e4e4e7;font-weight:600}@keyframes cPulse{0%,100%{opacity:1;box-shadow:0 0 8px #e4e4e7}50%{opacity:.45;box-shadow:0 0 2px #e4e4e7}}@keyframes barBreath{0%,100%{border-color:rgba(255,255,255,0.05)}50%{border-color:rgba(255,255,255,0.05)}}.live-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#e4e4e7;box-shadow:0 0 8px #e4e4e7;margin:0 7px;vertical-align:middle;animation:cPulse 3s ease-in-out infinite}body{margin:0;min-height:100vh;background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(255,255,255,0.05),transparent 60%),radial-gradient(circle at 50% 0%,#11151d,#050609 75%);color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 14px}.sh{width:100%;max-width:520px}.nav,.sw{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;border-radius:12px;margin-bottom:14px;font-size:12px}.nav{background:rgba(14,16,22,.9);border:1px solid rgba(255,255,255,.08)}.nav a{color:#94A3B8;text-decoration:none;font-weight:600}.sw{justify-content:center;text-align:center;font-size:11.5px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.05);animation:barBreath 4.5s ease-in-out infinite;color:#CBD5E1;justify-content:center;gap:9px}.cr{width:22px;height:22px;border-radius:6px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.05);color:#e4e4e7;display:inline-flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0}.cd{background:linear-gradient(165deg,rgba(19,23,32,.96),rgba(9,11,16,.99));border:1px solid rgba(255,255,255,0.05);border-top:1px solid rgba(255,255,255,0.05);border-radius:20px;padding:24px 20px;box-shadow:0 24px 60px rgba(0,0,0,.85),0 0 36px rgba(255,255,255,0.05),inset 0 1px 0 rgba(255,255,255,.06)}.st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:20px}.sp{padding:8px;border-radius:10px;text-align:center;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:600;color:#94A3B8}.sp.on{background:rgba(255,255,255,0.05);border-color:rgba(255,255,255,0.05);color:#e4e4e7;font-weight:700}h1{margin:0 0 6px;font-size:20px;text-align:center}.sub{margin:0 0 20px;font-size:12.5px;color:#94A3B8;line-height:1.55;text-align:center}.fl{margin-bottom:13px}label{display:flex;justify-content:space-between;font-size:12px;font-weight:600;color:#CBD5E1;margin-bottom:5px}.tp{font-family:inherit;font-size:10.5px;font-weight:600;color:#e4e4e7;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.05);padding:2px 9px;border-radius:999px;letter-spacing:0.3px}input,select{width:100%;padding:11.5px 14px;border-radius:11px;background:rgba(7,9,13,0.9);border:1px solid rgba(255,255,255,.11);color:#F8FAFC;font-size:13.5px;font-family:inherit;outline:none;transition:border-color .2s,box-shadow .2s,background .2s}input:hover,select:hover{border-color:rgba(255,255,255,.22)}input:focus,select:focus{border-color:#e4e4e7;background:#090C12;box-shadow:0 0 0 3px rgba(255,255,255,0.05)}.r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.btn{width:100%;padding:13px;border-radius:11px;border:none;cursor:pointer;background:linear-gradient(135deg,#e4e4e7,#14B8A6);color:#041014;box-shadow:0 6px 22px rgba(255,255,255,0.05);transition:transform .18s,box-shadow .2s;font-weight:700;font-size:14px;font-family:inherit;margin-top:6px;display:block;text-align:center;text-decoration:none}.tm{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08);font-size:11.5px;color:#94A3B8;line-height:1.6}.tm a{color:#e4e4e7;text-decoration:none}.sc{background:#07090D;border:1px solid rgba(212,175,55,.35);border-radius:12px;padding:14px;margin:12px 0;font-family:'JetBrains Mono',monospace;font-size:15px;letter-spacing:2px;text-align:center}.er{color:#F87171;font-size:12px;margin-top:8px;display:none}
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
    text-shadow: 0 6px 26px rgba(255,255,255,0.03), 0 2px 4px rgba(0, 0, 0, 0.95) !important;
    text-align: center !important;
    animation: divaStaggerUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both !important;
  }
  /* توحيد جميع الأزرار الأساسية بالبرتقالي النحاسي العميق الحديث */
  button:not([id*="show"]):not([id*="toggle"]):not([class*="close"]):not([aria-label*="Close"]),
  a[href*="/signup"]:not(p a):not(span a):not(div[style*="text-align:center"] > a) {
    background: linear-gradient(180deg, #D9531E 0%, #ffffff 100%) !important;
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
</script><style>
  html, body { background:#000000 !important; background-image:none !important; color:#f4f4f5 !important; font-weight:300 !important; -webkit-font-smoothing:antialiased; }
  canvas, .bg-glow, .mesh-bg { opacity:0.15 !important; filter:grayscale(100%) !important; }
  .cd, .card, .box { background:#09090b !important; border:1px solid #18181b !important; box-shadow:0 24px 48px rgba(0,0,0,0.85) !important; }
  input, select { background:#000000 !important; border:1px solid #27272a !important; color:#ffffff !important; box-shadow:none !important; }
  input:focus, select:focus { border-color:#52525b !important; outline:none !important; }
  .btn, button[type="submit"], #bl, #bs { background:#ffffff !important; background-image:none !important; color:#000000 !important; font-weight:600 !important; border:none !important; box-shadow:none !important; }
  .sw, .nav, .badge, .tp { background:#09090b !important; border:1px solid #1f1f23 !important; color:#a1a1aa !important; }
  .cr, #shield-embl { background:#18181b !important; color:#ffffff !important; border:1px solid #27272a !important; box-shadow:none !important; }
  a, .pill-link { color:#d4d4d8 !important; background:transparent !important; border-color:#27272a !important; }
  .live-dot { background:#10b981 !important; box-shadow:0 0 8px #10b981 !important; }
</style><style>
    html, body, body::before, body::after { background:#000000 !important; background-image:none !important; }
    .cd { background:#09090b !important; border:1px solid #18181b !important; }
    .btn, button[onclick*="doLogin"], button[onclick*="sendRec"], button[onclick*="doSignup"] {
      background:#ffffff !important; background-image:none !important; color:#000000 !important; font-weight:600 !important; box-shadow:none !important; border:none !important;
    }
    input, select { background:#000000 !important; border:1px solid #27272a !important; color:#ffffff !important; }
    .cr, #shield-embl { background:#18181b !important; color:#ffffff !important; border:1px solid #27272a !important; }
    a { color:#d4d4d8 !important; background:transparent !important; border:none !important; }
  </style></head>
  <body><div class="sh">
  <div style="text-align:center;margin-bottom:20px;">
    <div style="font-size:64px;font-weight:800;letter-spacing:-1.8px;text-shadow:0 0 38px rgba(255,255,255,0.05);background:linear-gradient(135deg,#FFFFFF 0%,#CBD5E1 65%,#e4e4e7 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;line-height:1.15;">DIVA Core</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:13.5px;font-weight:600;letter-spacing:2.4px;color:#CBD5E1;margin-top:8px;text-transform:uppercase;">Sovereign Edge Cloud &amp; Enterprise Governance</div>
  </div><div class="nav"><span style="color:#e4e4e7;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;"><span class="live-dot"></span>DIVA CORE // AUTH GATE</span><div style="display:flex;align-items:center;gap:12px;"><a href="/login?lang=${lang}" style="color:#e4e4e7;text-decoration:none;font-weight:600;">${isAr ? "تسجيل الدخول" : "Sign In"}</a><span style="color:rgba(255,255,255,.18)">|</span><a href="/signup?lang=${isAr ? "en" : "ar"}" style="color:#94A3B8;text-decoration:none;font-weight:600;">${isAr ? "English" : "العربية"}</a></div></div>
  <div class="sw"><span id="shield-emblem" class="cr" style="font-family:'JetBrains Mono',monospace;font-size:13px;">D</span><span>${isAr ? "عزل سحابي وتشفير متكامل لحماية بيانات المؤسسات" : "ISOLATED TENANT CLOUD • END-TO-END ENCRYPTION"}</span></div>
  <div class="cd"><div class="st"><div class="sp on" id="s1">01 // ${isAr ? "الحساب" : "ACCOUNT"}</div><div class="sp" id="s2">02 // ${isAr ? "رمز البريد" : "OTP"}</div><div class="sp" id="s3">03 // ${isAr ? "التحقق الثنائي" : "2FA"}</div></div>
  <div id="p1" ${stepParam !== "1" ? "hidden" : ""}><h1>${isAr ? "إنشاء حساب مؤسسي جديد" : "Create Enterprise Account"}</h1><p class="sub">${isAr ? "أدخل بيانات منشأتك وكلمة المرور، ثم تحقق من بريدك الإلكتروني لتفعيل حسابك." : "Enter your organization details and password, then verify your email."}</p>
  <div class="fl"><label><span>${isAr ? "نطاق حفظ البيانات السيادي" : "Sovereign Jurisdiction"}</span><span class="tp">${isAr ? "تشفير متكامل E2EE" : "E2E ENCRYPTED"}</span></label><input type="hidden" id="jur" value="GLOBAL-195"/>
  <div id="jur-wrap" style="position:relative;">
    <button type="button" id="jur-btn" onclick="toggleJurMenu(event)" style="width:100%;padding:12px 15px;border-radius:12px;background:#07090D;border:1px solid rgba(255,255,255,.13);color:#F8FAFC;font-size:13px;font-family:inherit;display:flex;align-items:center;justify-content:space-between;cursor:pointer;transition:border-color .2s,box-shadow .2s;">
      <span style="display:flex;align-items:center;gap:10px;overflow:hidden;"><span id="jur-btn-ico" style="color:#e4e4e7;display:flex;align-items:center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span><span id="jur-label" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isAr ? "النطاق العالمي الموزع • 195 دولة" : "Global Sovereign Mesh • 195 Countries"}</span></span>
      <svg id="jur-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#e4e4e7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-inline-start:12px;transition:transform .2s;"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    <div id="jur-menu" style="display:none;position:absolute;top:calc(100% + 8px);left:0;right:0;z-index:999;background:#0B0E14;border:1px solid rgba(255,255,255,0.05);border-radius:14px;padding:6px;box-shadow:0 22px 48px rgba(0,0,0,.95),0 0 28px rgba(255,255,255,0.05);">
      <div class="jur-opt active" onclick="pickJur('GLOBAL-195', this)"><span class="opt-ico" style="color:#e4e4e7;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span><span class="opt-txt">${isAr ? "النطاق العالمي الموزع • 195 دولة" : "Global Sovereign Mesh • 195 Countries"}</span></div>
      <div class="jur-opt" onclick="pickJur('EU-CENTRAL', this)"><span class="opt-ico" style="color:#e4e4e7;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></span><span class="opt-txt">${isAr ? "النطاق الأوروبي (EU-Central)" : "Europe Region (EU-Central)"}</span></div>
      <div class="jur-opt" onclick="pickJur('MENA-SOV', this)"><span class="opt-ico" style="color:#e4e4e7;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg></span><span class="opt-txt">${isAr ? "الشرق الأوسط السيادي (MENA)" : "Middle East Sovereign (MENA)"}</span></div>
      <div class="jur-opt" onclick="pickJur('NA-ISO', this)"><span class="opt-ico" style="color:#e4e4e7;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span><span class="opt-txt">${isAr ? "أمريكا الشمالية (NA-ISO)" : "North America (NA-ISO)"}</span></div>
      <div class="jur-opt" onclick="pickJur('APAC-EDGE', this)"><span class="opt-ico" style="color:#e4e4e7;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg></span><span class="opt-txt">${isAr ? "آسيا والمحيط الهادئ (APAC-Edge)" : "Asia-Pacific Edge (APAC-Edge)"}</span></div>
    </div>
  </div>
  </div></div>
  <div class="r2"><div class="fl"><label><span>${isAr ? "الاسم الأول" : "First Name"}</span></label><input id="fn"/></div><div class="fl"><label><span>${isAr ? "اسم العائلة" : "Last Name"}</span></label><input id="ln"/></div></div>
  <div class="fl"><label><span>${isAr ? "اسم المنشأة" : "Organization"}</span></label><input id="org"/></div>
  <div class="fl"><label><span>${isAr ? "البريد الإلكتروني" : "Email"}</span><span class="tp">${isAr ? "بريد مؤسسي معتمد" : "ENTERPRISE EMAIL"}</span></label><input id="em" type="email" value="${preEmail}" dir="ltr" placeholder="name@company.com"/></div>
  <div class="r2"><div class="fl"><label><span>${isAr ? "كلمة المرور" : "Password"}</span></label><div style="position:relative;"><input id="pw" type="password" dir="ltr" placeholder="••••••••" style="padding-left:14px;padding-right:58px;"/><button type="button" id="pw-toggle-btn" onclick="togglePw()" style="position:absolute;top:50%;right:10px;transform:translateY(-50%);background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.05);border-radius:7px;color:#e4e4e7;letter-spacing:0.2px;cursor:pointer;font-size:10.5px;font-weight:600;padding:3px 8px;font-family:inherit;transition:all .2s;">${isAr ? "إظهار" : "Show"}</button></div><div style="height:3px;border-radius:3px;background:rgba(255,255,255,.07);margin-top:6px;overflow:hidden;"><div id="pw-bar" style="height:100%;width:0%;transition:width .25s,background .25s;"></div></div></div><div class="fl"><label><span>${isAr ? "تأكيد كلمة المرور" : "Confirm"}</span></label><input id="cpw" type="password" dir="ltr" placeholder="••••••••"/></div></div>
  <div class="fl"><label><span>${isAr ? "نوع الحساب / المسار" : "Account Type / Track"}</span><span class="tp">${isAr ? "تحديد الهوية" : "KYC / KYB"}</span></label><input type="hidden" id="acctType" value="INDIVIDUAL_KYC" />
<div style="position:relative;margin-bottom:14px;">
  <button type="button" id="acctTypeBtn" onclick="toggleAcctMenu()" style="width:100%;display:flex;align-items:center;justify-content:space-between;padding:13px 16px;background:rgba(8,13,11,0.88) !important;border:1px solid rgba(217,83,30,0.45) !important;border-radius:13px !important;color:#F5F5F0 !important;font-size:14px;font-weight:600;cursor:pointer;box-shadow:none !important;">
    <span id="acctTypeLabel" style="display:flex;align-items:center;gap:10px;"><span style="color:#34D399;">◈</span> ${isAr ? 'حساب فردي (توثيق KYC)' : 'Individual Account (KYC Verification)'}</span>
    <span id="acctTypeArrow" style="color:#34D399;font-size:16px;line-height:1;transition:transform 0.2s;">⌄</span>
  </button>
  <div id="acctTypeMenu" style="display:none;position:relative;margin-top:8px;background:rgba(9,16,14,0.96);backdrop-filter:blur(22px);border:1px solid rgba(52,211,153,0.32);border-radius:14px;padding:6px;box-shadow:0 20px 44px rgba(0,0,0,0.75);z-index:30;">
    <div id="optInd" onclick="selectAcctType('INDIVIDUAL_KYC')" style="padding:12px 14px;border-radius:10px;color:#34D399;font-size:13.5px;font-weight:700;cursor:pointer;display:flex;align-items:center;gap:10px;background:rgba(16,185,129,0.1);margin-bottom:4px;">
      <span>◈</span> <span>${isAr ? 'حساب فردي (توثيق KYC)' : 'Individual Account (KYC Verification)'}</span>
    </div>
    <div id="optBiz" onclick="selectAcctType('BUSINESS_KYB')" style="padding:12px 14px;border-radius:10px;color:#E5E7EB;font-size:13.5px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:10px;">
      <span style="color:#34D399;">❖</span> <span>${isAr ? 'حساب شركات / مؤسسات (KYB وفوترة)' : 'Business / Enterprise Account (KYB & Billing)'}</span>
    </div>
  </div>
</div>
<script>
function toggleAcctMenu() {
  var m = document.getElementById('acctTypeMenu');
  var a = document.getElementById('acctTypeArrow');
  if (!m) return;
  var open = m.style.display === 'block';
  m.style.display = open ? 'none' : 'block';
  if (a) a.style.transform = open ? 'rotate(0deg)' : 'rotate(180deg)';
}
function selectAcctType(val) {
  var inp = document.getElementById('acctType');
  var lbl = document.getElementById('acctTypeLabel');
  var m = document.getElementById('acctTypeMenu');
  var a = document.getElementById('acctTypeArrow');
  var optInd = document.getElementById('optInd');
  var optBiz = document.getElementById('optBiz');
  var ar = document.documentElement.lang === 'ar';
  if (inp) inp.value = val;
  if (val === 'BUSINESS_KYB') {
    if (lbl) lbl.innerHTML = '<span style="color:#34D399;">❖</span> ' + (ar ? 'حساب شركات / مؤسسات (KYB وفوترة)' : 'Business / Enterprise Account (KYB & Billing)');
    if (optBiz) { optBiz.style.background = 'rgba(16,185,129,0.1)'; optBiz.style.color = '#34D399'; }
    if (optInd) { optInd.style.background = 'transparent'; optInd.style.color = '#E5E7EB'; }
  } else {
    if (lbl) lbl.innerHTML = '<span style="color:#34D399;">◈</span> ' + (ar ? 'حساب فردي (توثيق KYC)' : 'Individual Account (KYC Verification)');
    if (optInd) { optInd.style.background = 'rgba(16,185,129,0.1)'; optInd.style.color = '#34D399'; }
    if (optBiz) { optBiz.style.background = 'transparent'; optBiz.style.color = '#E5E7EB'; }
  }
  if (m) m.style.display = 'none';
  if (a) a.style.transform = 'rotate(0deg)';
}
</script></div><input type="checkbox" id="divaSignupConsent" checked style="display:none !important;" /><button class="btn" id="b1" onclick="sendOtp()">${isAr ? "متابعة التفعيل وتوثيق الهوية" : "Continue & Verify Identity"}</button>
<div style="text-align:center;font-size:11.5px;line-height:1.7;color:rgba(167,243,208,0.72);margin:14px auto 4px;padding:0 6px;">${isAr ? 'بالمتابعة، فإنك توافق على <a href="/terms?lang=ar" style="color:#34D399;text-decoration:none;font-weight:700;">الشروط</a> و <a href="/privacy?lang=ar" style="color:#34D399;text-decoration:none;font-weight:700;">سياسة الخصوصية</a> وضوابط التحقق (KYC / KYB).' : 'By continuing, you agree to the <a href="/terms?lang=en" style="color:#34D399;text-decoration:none;font-weight:700;">Terms</a>, <a href="/privacy?lang=en" style="color:#34D399;text-decoration:none;font-weight:700;">Privacy Policy</a>, and KYC / KYB governance.'}</div><div class="er" id="e1" style="color:#FCA5A5;font-size:12.5px;font-weight:700;margin-top:10px;text-align:center;min-height:18px;"></div>
  <div style="text-align:center;margin-top:14px;font-size:12px;color:#94A3B8;">${isAr ? "لديك حساب مؤسسي بالفعل؟" : "Already have an enterprise account?"} <a href="/login?lang=${lang}" style="color:#e4e4e7;text-decoration:none;font-weight:700;">${isAr ? "تسجيل الدخول" : "Sign in"}</a></div></div>
  <div id="p2" ${stepParam === "2" ? "" : "hidden"}><h1>${isAr ? "أدخل رمز التحقق (6 أرقام)" : "Enter 6-Digit Code"}</h1><p class="sub" id="d2">${stepParam === "2" ? (isAr ? "تم إرسال رمز التحقق (6 أرقام) إلى: " + preEmail  : "Sent 6-digit code to: " + preEmail) : ""}</p><div class="fl"><label><span>${isAr ? "الرمز المرسل لبريدك" : "6-Digit Code"}</span><span class="tp">${isAr ? "صالح 5 دقائق" : "VALID 5 MIN"}</span></label><input id="otp" dir="ltr" maxlength="6" placeholder="000000" style="text-align:center;font-family:'JetBrains Mono',monospace;font-size:22px;letter-spacing:8px"/></div><button class="btn" id="b2" onclick="verOtp()">${isAr ? "تأكيد الرمز وإنشاء الحساب" : "Confirm & Create Account"}</button><div class="er" id="e2" style="color:#FCA5A5;font-size:12.5px;font-weight:700;margin-top:10px;text-align:center;min-height:18px;"></div></div>
  <div id="p3" ${stepParam === "3" ? "" : "hidden"}>
  <h1>${isAr ? "تم تفعيل حسابك بنجاح" : "Account Activated"}</h1>
  <p class="sub">${isAr ? "أضف مفتاح المصادقة الثنائية (2FA) في تطبيق التحقق على هاتفك واحتفظ برموز الطوارئ:" : "Add this 2FA key to your authenticator app and save your recovery codes:"}</p>
  <div class="sc" id="totp" dir="ltr" style="margin-bottom:14px;"></div>
  <div style="background:linear-gradient(175deg,rgba(14,23,20,0.88),rgba(6,10,9,0.94));border:1px solid rgba(255,184,108,0.32);border-top:1px solid rgba(52,211,153,0.42);border-radius:16px;padding:14px;margin-bottom:16px;box-shadow:0 14px 32px rgba(0,0,0,0.55);">
    <div style="display:flex;align-items:center;justify-content:center;gap:7px;font-size:11.5px;font-weight:800;letter-spacing:0.4px;color:#34D399;margin-bottom:10px;">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
      <span>${isAr ? "رموز الاسترداد الاحتياطية للطوارئ" : "Emergency Backup Recovery Codes"}</span>
    </div>
    <div id="backupCodesGrid" dir="ltr" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;font-family:'JetBrains Mono',monospace;font-size:13px;font-weight:800;color:#FFB86C;margin-bottom:12px;">
      <div style="background:#050908;border:1px solid rgba(255,184,108,0.3);border-radius:9px;padding:8px;text-align:center;">D9K4-7M2X</div>
      <div style="background:#050908;border:1px solid rgba(255,184,108,0.3);border-radius:9px;padding:8px;text-align:center;">R8V2-5P9Q</div>
      <div style="background:#050908;border:1px solid rgba(255,184,108,0.3);border-radius:9px;padding:8px;text-align:center;">W3N7-6L4T</div>
      <div style="background:#050908;border:1px solid rgba(255,184,108,0.3);border-radius:9px;padding:8px;text-align:center;">H6C9-2J8B</div>
    </div>
    <button type="button" id="copyAllKitBtn" onclick="copySecurityKit()" style="width:100%;min-height:44px;padding:10px 14px;background:rgba(16,185,129,0.14) !important;border:1px solid rgba(52,211,153,0.48) !important;color:#34D399 !important;border-radius:11px !important;font-weight:700;font-size:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;box-shadow:none !important;">
      <svg id="copyKitIcon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
      <span id="copyKitTxt">${isAr ? "نسخ مفتاح 2FA والرموز الاحتياطية" : "Copy 2FA Key & Backup Codes"}</span>
    </button>
  </div>
  <a href="/login?lang=${lang}" class="btn btn-p" style="display:flex;align-items:center;justify-content:center;width:100%;min-height:54px;text-decoration:none;font-size:16px;font-weight:800;color:#FFFFFF !important;">${isAr ? "الدخول إلى مساحة العمل ←" : "Enter Workspace →"}</a>
</div>
<script>
function copySecurityKit(){
  var totpEl = document.getElementById("totp");
  var totp = totpEl ? totpEl.textContent.trim() : "";
  var nodes = document.querySelectorAll("#backupCodesGrid > div");
  var codes = [];
  for(var i=0; i<nodes.length; i++){ codes.push(nodes[i].textContent.trim()); }
  var nl = String.fromCharCode(10);
  var payload = "DIVA Core — 2FA & Recovery Kit" + nl + "2FA Secret: " + totp + nl + "Backup Codes: " + codes.join(" | ");
  var ta = document.createElement("textarea");
  ta.value = payload;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "0";
  ta.style.left = "-9999px";
  document.body.appendChild(ta);
  ta.select();
  ta.setSelectionRange(0, 99999);
  try { document.execCommand("copy"); } catch(e) {}
  document.body.removeChild(ta);
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(payload).catch(function(){});
  }
  var t = document.getElementById("copyKitTxt");
  var ic = document.getElementById("copyKitIcon");
  if(t) t.textContent = document.documentElement.lang === "ar" ? "✓ تم نسخ المفتاح والرموز بنجاح" : "✓ 2FA & Backup Codes Copied";
  if(ic) ic.innerHTML = '<polyline points="20 6 9 17 4 12"></polyline>';
}
(function initRandomBackupCodes(){
  var g = document.getElementById("backupCodesGrid");
  if(!g || !window.crypto) return;
  var chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var arr = crypto.getRandomValues(new Uint8Array(32));
  var html = "";
  for(var c=0; c<4; c++){
    var code = "";
    for(var i=0; i<8; i++){ if(i===4) code += "-"; code += chars[arr[c*8+i] % chars.length]; }
    html += '<div style="background:#050908;border:1px solid rgba(255,184,108,0.3);border-radius:9px;padding:8px;text-align:center;">' + code + '</div>';
  }
  g.innerHTML = html;
})();
</script></div></div>
  <script>
  const isAr = ${isAr};
  function toggleJurMenu(ev) {
    if (ev) ev.stopPropagation();
    const m = document.getElementById("jur-menu");
    const c = document.getElementById("jur-chev");
    const b = document.getElementById("jur-btn");
    if (!m) return;
    const open = m.style.display === "block";
    m.style.display = open ? "none" : "block";
    if (c) c.style.transform = open ? "rotate(0deg)" : "rotate(180deg)";
    if (b) {
      b.style.borderColor = open ? "rgba(255,255,255,.13)" : "rgba(255,255,255,0.05)";
      b.style.boxShadow = open ? "none" : "0 0 0 3px rgba(255,255,255,0.05)";
    }
  }
  function pickJur(val, el) {
    document.getElementById("jur").value = val;
    const txt = el.querySelector(".opt-txt");
    const ico = el.querySelector(".opt-ico");
    if (txt) document.getElementById("jur-label").textContent = txt.textContent;
    if (ico) document.getElementById("jur-btn-ico").innerHTML = ico.innerHTML;
    document.querySelectorAll(".jur-opt").forEach(o => o.classList.remove("active"));
    el.classList.add("active");
    toggleJurMenu();
  }
  document.addEventListener("click", e => {
    const w = document.getElementById("jur-wrap");
    const m = document.getElementById("jur-menu");
    if (w && m && !w.contains(e.target) && m.style.display === "block") toggleJurMenu();
  });
  
  async function sendOtp() {
    const e1 = document.getElementById("e1");
    const btn = document.getElementById("b1");
    if (e1) e1.textContent = "";
    const fn = (document.getElementById("fn")?.value || "").trim();
    const ln = (document.getElementById("ln")?.value || "").trim();
    const org = (document.getElementById("org")?.value || "").trim();
    const email = (document.getElementById("em")?.value || "").trim();
    const pw = document.getElementById("pw")?.value || "";
    const cpw = document.getElementById("cpw")?.value || "";
    const jur = document.getElementById("jur")?.value || "GLOBAL-195";
    const acctType = document.getElementById("acctType")?.value || "INDIVIDUAL_KYC";
    const consent = document.getElementById("divaSignupConsent")?.checked;
    if (!fn || !ln || !email || !pw) { if (e1) e1.textContent = isAr ? "يرجى إكمال جميع الحقول المطلوبة" : "Please fill in all required fields."; return; }
    if (pw !== cpw || pw.length < 8) { if (e1) e1.textContent = isAr ? "كلمة المرور غير متطابقة أو أقل من 8 أحرف" : "Passwords do not match or are under 8 characters."; return; }
    if (!consent) { if (e1) e1.textContent = isAr ? "يرجى الموافقة على الشروط والخصوصية" : "Please agree to Privacy, KYC/KYB, and Billing."; return; }
    if (btn) btn.disabled = true;
    try {
      const r = await fetch("/api/onboarding/send-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ firstName: fn, lastName: ln, orgName: org, organization: org, email, password: pw, jurisdiction: jur, accountType: acctType, lang: isAr ? "ar" : "en" }) });
      const d = await r.json();
      if (!r.ok || !d.success) { const msg = d.error || (isAr ? "تعذر إرسال رمز التحقق" : "Failed to send verification code."); if (e1) e1.textContent = msg; var e2El=document.getElementById("e2");if(e2El){e2El.textContent=(msg==="MISMATCH"?(document.documentElement.lang==="ar"?"رمز التحقق غير مطابق أو منتهي الصلاحية، يرجى التأكد من آخر رمز وصل لبريدك.":"Verification code mismatch or expired. Please check the latest code."):msg);}; return; }
      const p1 = document.getElementById("p1") || document.getElementById("b1")?.closest("div"), p2 = document.getElementById("p2"), d2 = document.getElementById("d2");
      if (p1) { p1.className = "hidden"; p1.style.cssText = "display:none !important;"; } document.querySelectorAll("#p1, .step1-wrap").forEach(el => el.style.cssText = "display:none !important;"); var b1El = document.getElementById("b1"); if (b1El && b1El.parentElement) b1El.parentElement.style.cssText = "display:none !important;";
      if (p2) { p2.className = ""; p2.removeAttribute("hidden"); p2.style.cssText = "display:block !important;visibility:visible !important;opacity:1 !important;margin-top:16px;"; }
      if (d2) d2.textContent = (isAr ? "تم إرسال رمز التحقق (6 أرقام) إلى: " : "Sent 6-digit code to: ") + email;
      window.scrollTo({ top: 0, behavior: "smooth" });
      setTimeout(() => document.getElementById("otp")?.focus(), 120);
    } catch { if (e1) e1.textContent = isAr ? "خطأ في الاتصال بالخادم" : "Network error."; }
    finally { if (btn) btn.disabled = false; }
  }
  async function verOtp() {
    const e2 = document.getElementById("e2");
    const btn = document.getElementById("b2");
    if (e2) e2.textContent = "";
    const email = (document.getElementById("em")?.value || "").trim();
    const code = (document.getElementById("otp")?.value || "").trim();
    if (code.length !== 6) { if (e2) e2.textContent = isAr ? "أدخل الرمز المكون من 6 أرقام" : "Enter the 6-digit code."; return; }
    if (btn) btn.disabled = true;
    try {
      const r = await fetch("/api/onboarding/verify-otp", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, code }) });
      const d = await r.json();
      if (!r.ok || !d.success) { const m = d.error || (isAr ? "رمز التحقق غير صحيح أو منتهي" : "Invalid or expired code."); if (e2) e2.textContent = m; var e2El=document.getElementById("e2");if(e2El){e2El.textContent=(m==="MISMATCH"?(document.documentElement.lang==="ar"?"رمز التحقق غير مطابق أو منتهي الصلاحية، يرجى التأكد من آخر رمز وصل لبريدك.":"Verification code mismatch or expired. Please check the latest code."):m);}; return; }
      const p2 = document.getElementById("p2"), p3 = document.getElementById("p3"), totpEl = document.getElementById("totp");
      if (p2) { p2.classList.add("hidden"); p2.style.display = "none"; }
      if (p3) { p3.className = ""; p3.removeAttribute("hidden"); p3.style.cssText = "display:block !important;visibility:visible !important;opacity:1 !important;margin-top:16px;"; p3.scrollIntoView({ behavior: "smooth" }); }
      if (totpEl && d.totpSecret) totpEl.textContent = d.totpSecret;
    } catch { if (e2) e2.textContent = isAr ? "خطأ في الاتصال بالخادم" : "Network error."; }
    finally { if (btn) btn.disabled = false; }
  }

  function copyTotp(){const t=document.getElementById("totp").textContent;navigator.clipboard?.writeText(t);const b=document.getElementById("cp-btn");if(b)b.textContent=isAr?"تم النسخ ✓":"Copied ✓";} function togglePw() {
    let show = false;
    ["pw", "cpw"].forEach(id => {
      const el = document.getElementById(id);
      if (el) { show = el.type === "password"; el.type = show ? "text" : "password"; }
    });
    const b = document.getElementById("pw-toggle-btn");
    if (b) b.textContent = show ? (isAr ? "إخفاء" : "Hide") : (isAr ? "إظهار" : "Show");
  }
  const pwInput = document.getElementById("pw"), pwBar = document.getElementById("pw-bar");
  if (pwInput && pwBar) {
    pwInput.addEventListener("input", () => {
      const v = pwInput.value;
      let sc = 0;
      if (v.length >= 8) sc += 35;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) sc += 25;
      if (/[0-9]/.test(v)) sc += 20;
      if (/[^A-Za-z0-9]/.test(v)) sc += 20;
      pwBar.style.width = Math.min(100, sc) + "%";
      pwBar.style.background = sc < 40 ? "#EF4444" : sc < 80 ? "#F59E0B" : "#e4e4e7";
    });
  } </script><style id="diva-unbox-scifi">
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
    background: linear-gradient(180deg, #D9531E 0%, #ffffff 100%) !important;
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
    background: linear-gradient(180deg, #D9531E 0%, #ffffff 100%) !important;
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
<style>input[type='checkbox']{width:18px !important;height:18px !important;min-height:18px !important;accent-color:#10B981 !important;}</style>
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
<style id="diva-nav-lang-clean">.nav a[href*="lang="]{background:transparent !important;border:none !important;box-shadow:none !important;color:#F8FAFC !important;text-shadow:none !important;padding:0 4px !important;min-height:auto !important;}</style>
</body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
export function renderExternalGatewayPage(req: Request): Response {
  const lang = new URL(req.url).searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const html = `<!DOCTYPE html><html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>DIVA CORE • Sovereign Gateway</title>
  <link href="https://googleapis.com" rel="stylesheet"/>
  <style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at 50% 0%,#121722 0%,#050608 75%);color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px}.box{width:100%;max-width:480px;background:linear-gradient(165deg,rgba(16,18,24,.96),rgba(8,9,13,.99));border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:28px 22px;box-shadow:0 24px 60px rgba(0,0,0,.85);text-align:center}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;font-size:12px}.top a{color:#94A3B8;text-decoration:none;font-weight:600}.tag{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.05);color:#e4e4e7;font-family:'JetBrains Mono',monospace;font-size:11px;margin-bottom:16px}h1{margin:0 0 10px;font-size:23px;line-height:1.35}p{margin:0 0 24px;font-size:13.5px;color:#94A3B8;line-height:1.65}.btns{display:flex;flex-direction:column;gap:12px}.b1{padding:14px;border-radius:12px;background:linear-gradient(135deg,#e4e4e7,#14B8A6);color:#041014;box-shadow:0 6px 22px rgba(255,255,255,0.05);transition:transform .18s,box-shadow .2s;font-weight:700;font-size:14.5px;text-decoration:none}.b2{padding:13px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:#F8FAFC;font-weight:600;font-size:14px;text-decoration:none}.ft{margin-top:22px;padding-top:16px;border-top:1px solid rgba(255,255,255,.08);font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#64748B}</style></head>
  <body><div class="box"><div class="top"><span style="font-family:'JetBrains Mono',monospace;color:#e4e4e7;font-weight:700;">DIVA CORE</span><a href="/?lang=${isAr ? "en" : "ar"}">${isAr ? "English" : "العربية"}</a></div>
  <div class="tag">● SWISS-GRADE ZERO-TRUST PERIMETER</div>
  <h1>${isAr ? "البوابة السيادية للحوسبة والرقابة المالية" : "Sovereign Edge & Financial Control Gateway"}</h1>
  <p>${isAr ? "الوصول إلى لوحة القيادة والرادارات الحية مقتصر على المنشآت المسجلة والموثقة عبر التحقق الثنائي (OTP + 2FA)." : "Access to the live telemetry command center and isolated workspaces is restricted to verified enterprise accounts."}</p>
  <div class="btns"><a href="/signup?lang=${lang}" class="b1">${isAr ? "إنشاء حساب مؤسسي جديد" : "Create Enterprise Account"}</a><a href="/login?lang=${lang}" class="b2">${isAr ? "تسجيل الدخول للمنشآت المسجلة" : "Enterprise Sign In"}</a></div>
  <div class="ft">AES-256-GCM • PBKDF2 • RFC-6238 2FA PROTECTED</div></div></body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
