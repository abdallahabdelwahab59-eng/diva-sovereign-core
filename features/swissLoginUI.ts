import { sendDivaSecurityMail } from "./authNotification";
// DIVA Core — Enterprise Sovereign Login (/login) with PBKDF2 Password + RFC-6238 Google Authenticator 2FA

async function verifyPasswordPBKDF2(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = parseInt(parts[1], 10);
  const saltBytes = new Uint8Array(parts[2].match(/.{1,2}/g)!.map((b) => parseInt(b, 16)));
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const derived = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" }, keyMaterial, 256);
  const hashHex = Array.from(new Uint8Array(derived)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return hashHex === parts[3];
}

function base32ToBytes(base32: string): Uint8Array {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const clean = base32.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (const ch of clean) {
    const val = alphabet.indexOf(ch);
    if (val >= 0) bits += val.toString(2).padStart(5, "0");
  }
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }
  return new Uint8Array(bytes);
}

async function verifyTOTP(secret: string, token: string): Promise<boolean> {
  if (!/^\d{6}$/.test(token)) return false;
  const keyBytes = base32ToBytes(secret);
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const epoch = Math.floor(Date.now() / 1000 / 30);
  // التحقق من النافذة الحالية والسابقة واللاحقة (±30 ثانية)
  for (let offset = -1; offset <= 1; offset++) {
    const counter = epoch + offset;
    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);
    view.setUint32(4, counter, false);
    const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, buf));
    const idx = sig[sig.length - 1] & 0x0f;
    const code = (((sig[idx] & 0x7f) << 24) | ((sig[idx + 1] & 0xff) << 16) | ((sig[idx + 2] & 0xff) << 8) | (sig[idx + 3] & 0xff)) % 1000000;
    if (code.toString().padStart(6, "0") === token) return true;
  }
  return false;
}

export async function handleSwissLoginApi(req: Request, env: any): Promise<Response> {
  if (req.method !== "POST") return new Response(JSON.stringify({ success: false }), { status: 405 });
  try {
    const body = (await req.json()) as any;
    
    if (new URL(req.url).pathname === "/api/auth/recover-request") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!email.includes("@")) return new Response(JSON.stringify({ success: false }), { status: 400 });
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_enterprise_accounts (id TEXT PRIMARY KEY, tenant_id TEXT, email TEXT UNIQUE, full_name TEXT, org_name TEXT, jurisdiction TEXT, password_hash TEXT, totp_secret TEXT, created_at TEXT DEFAULT (datetime('now')))").run();
      const user = await env.DB.prepare("SELECT email FROM diva_enterprise_accounts WHERE LOWER(TRIM(email)) = ?").bind(email).first();
      if (user && env?.RESEND_API_KEY) {
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rec:" + email + ":" + code));
        const h = Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, "0")).join("");
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_otp_verifications (email TEXT PRIMARY KEY, otp_hash TEXT, payload_json TEXT, expires_at INTEGER)").run();
        await env.DB.prepare("INSERT OR REPLACE INTO diva_otp_verifications VALUES (?, ?, ?, ?)").bind("rec:" + email, h, "RECOVERY", Math.floor(Date.now()/1000) + 600).run();
        await fetch("https://resend.com", {
          method: "POST",
          headers: { "Authorization": "Bearer " + String(env.RESEND_API_KEY || "").trim(), "Content-Type": "application/json", "User-Agent": "DIVA-Core-Gateway/1.0" },
          body: JSON.stringify({
            from: "DIVA Security <concierge@diva-core.com>",
            to: [email],
            subject: "[" + code + "] DIVA Core Access Recovery Code",
            html: "<div dir=\"ltr\" style=\"font-family:'IBM Plex Sans Arabic',Inter,sans-serif;background:radial-gradient(ellipse 90% 45% at 50% 0%,rgba(45,74,62,0.45),transparent 65%),radial-gradient(circle at 50% 100%,rgba(217,83,30,0.28),transparent 60%),#050908;color:#A7F3D0;padding:32px 24px;border-radius:20px;border:1px solid rgba(217,83,30,0.42);border-top:2px solid #10B981;max-width:460px;margin:auto;\"><div style=\"text-align:center;margin-bottom:18px;\"><div style=\"font-size:32px;font-weight:800;letter-spacing:-1px;color:#F8FAFC;\">DIVA Core</div><div style=\"font-size:10px;letter-spacing:2.4px;color:#6EE7B7;margin-top:4px;\">SOVEREIGN EDGE CLOUD • ACCESS RECOVERY</div></div><div style=\"text-align:center;\"><span style=\"display:inline-block;background:rgba(14,23,20,0.92);border:1px solid rgba(16,185,129,0.34);border-radius:999px;padding:6px 16px;font-size:11px;letter-spacing:1.1px;color:#34D399;font-weight:700;margin:0 auto 22px;\">● DIVA CORE // ACCESS RECOVERY</span></div><p style=\"color:#6EE7B7;font-size:14px;text-align:center;line-height:1.7;margin:0 0 18px;\">Your enterprise recovery code to reset credentials and re-bind 2FA (valid for 10 minutes):</p><div style=\"font-size:34px;font-weight:800;letter-spacing:10px;color:#FF9E44;text-shadow:0 0 14px rgba(255,158,68,0.85),0 0 32px rgba(234,88,12,0.55);background:radial-gradient(ellipse at 50% 50%,rgba(234,88,12,0.16),#080D0B 75%);padding:18px 16px;border-radius:14px;text-align:center;margin:16px 0 22px;border:1.5px solid rgba(255,158,68,0.72);box-shadow:0 0 28px rgba(234,88,12,0.34),inset 0 0 18px rgba(251,146,60,0.14);\">" + code + "</div><p style=\"color:#059669;font-size:11px;text-align:center;margin:0;\">Sovereign Edge Cloud • Isolated Tenant Protection • Zero-Trust</p></div>"
          })
        });
      }
      return new Response(JSON.stringify({ success: Boolean(user), reason: !user ? "EMAIL_NOT_REGISTERED" : "DISPATCHED" }), { status: user ? 200 : 404, headers: { "Content-Type": "application/json" } });
    }
    if (new URL(req.url).pathname === "/api/auth/recover-confirm") {
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").trim();
      const newPw = String(body.newPassword || "");
      const row = await env.DB.prepare("SELECT * FROM diva_otp_verifications WHERE email = ?").bind("rec:" + email).first();
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rec:" + email + ":" + code));
      const h = Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, "0")).join("");
      if (!row || Number(row.expires_at) < Math.floor(Date.now()/1000) || h !== row.otp_hash || newPw.length < 8) {
        return new Response(JSON.stringify({ success: false }), { status: 400 });
      }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const sHex = Array.from(salt).map(x => x.toString(16).padStart(2, "0")).join("");
      const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(newPw), "PBKDF2", false, ["deriveBits"]);
      const d = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, k, 256);
      const pwHash = `pbkdf2_sha256$100000${sHex}${Array.from(new Uint8Array(d)).map(x => x.toString(16).padStart(2, "0")).join("")}`;
      const b32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
      const rnd = crypto.getRandomValues(new Uint8Array(20));
      let newTotpSecret = "";
      for (let i = 0; i < rnd.length; i++) newTotpSecret += b32[rnd[i] % 32];
      await env.DB.prepare("UPDATE diva_enterprise_accounts SET password_hash = ?, totp_secret = ? WHERE email = ?").bind(pwHash, newTotpSecret, email).run();
      await env.DB.prepare("DELETE FROM diva_otp_verifications WHERE email = ?").bind("rec:" + email).run();
      try { await env.DB.prepare("DELETE FROM diva_active_sessions WHERE email = ?").bind(email).run(); } catch {}
      return new Response(JSON.stringify({ success: true, totpSecret: newTotpSecret }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
  
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const totpCode = String(body.totpCode || "").trim();

    if (!email || !password) {
      return new Response(JSON.stringify({ success: false, error: "MISSING_CREDENTIALS" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    const user = await env.DB.prepare("SELECT * FROM diva_enterprise_accounts WHERE email = ?").bind(email).first();
    if (!user || !(await verifyPasswordPBKDF2(password, String(user.password_hash || "")))) {
      // تسجيل محاولة الدخول الفاشلة في رادار التهديدات RDR-11
      await env.DB.prepare("INSERT INTO cyber_threat_blocks (threat_type, source_path, blocked_at) VALUES (?, ?, datetime('now'))")
        .bind("RDR11_AUTH_FAILED", email.slice(0, 64))
        .run()
        .catch(() => {});
      return new Response(JSON.stringify({ success: false, error: "INVALID_CREDENTIALS" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    if (user.totp_secret && !(await verifyTOTP(String(user.totp_secret), totpCode))) {
      return new Response(JSON.stringify({ success: false, error: "INVALID_2FA_CODE" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    const sess = "sess_" + crypto.randomUUID().replace(/-/g, "");
      const activeTid = typeof user !== "undefined" && user ? user.tenant_id : tenantId;
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_active_sessions (sess_id TEXT PRIMARY KEY, tenant_id TEXT, expires_at INTEGER)").run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_active_sessions VALUES (?, ?, ?)").bind(sess, activeTid, Math.floor(Date.now()/1000)+86400).run();
    // تسجيل الدخول الناجح في سجل التدقيق الحي RDR-16
    await env.DB.prepare("INSERT INTO diva_audit_logs (id, event_type, created_at) VALUES (?, ?, datetime('now'))")
      .bind("log_" + Date.now(), "SWISS_2FA_LOGIN")
      .run()
      .catch(() => {});

    return new Response(JSON.stringify({ success: true, tenantId: user.tenant_id, orgName: user.org_name }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": `diva_session=${sess}|${user.tenant_id}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`
      }
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}

export function renderSwissLoginPage(req: Request): Response {
  const lang = new URL(req.url).searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const html = `<!DOCTYPE html><html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>DIVA Core • Sovereign Login</title>
  <link href="https://googleapis.com" rel="stylesheet"/>
  <style>*{box-sizing:border-box}input:-webkit-autofill,input:-webkit-autofill:hover,input:-webkit-autofill:focus{-webkit-text-fill-color:#F8FAFC;-webkit-box-shadow:0 0 0px 1000px #07090D inset;transition:background-color 5000s ease-in-out 0s;}@keyframes cPulse{0%,100%{opacity:1;box-shadow:0 0 8px #2DD4BF}50%{opacity:.45;box-shadow:0 0 2px #2DD4BF}}@keyframes barBreath{0%,100%{border-color:rgba(45,212,191,.2)}50%{border-color:rgba(45,212,191,.42)}}.live-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#2DD4BF;box-shadow:0 0 8px #2DD4BF;margin:0 7px;vertical-align:middle;animation:cPulse 3s ease-in-out infinite}body{margin:0;min-height:100vh;background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(45,212,191,0.12),transparent 60%),radial-gradient(circle at 50% 0%,#11151d,#050609 75%);color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 14px}.sh{width:100%;max-width:460px}.nav,.sw{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;border-radius:12px;margin-bottom:14px;font-size:12px}.nav{background:rgba(14,16,22,.9);border:1px solid rgba(255,255,255,.08)}.nav a{color:#94A3B8;text-decoration:none;font-weight:600}.sw{justify-content:center;text-align:center;font-size:11.5px;background:rgba(45,212,191,.06);border:1px solid rgba(45,212,191,.24);animation:barBreath 4.5s ease-in-out infinite;color:#CBD5E1;justify-content:center;gap:9px}.cr{width:22px;height:22px;border-radius:6px;background:rgba(45,212,191,0.14);border:1px solid rgba(45,212,191,0.35);color:#2DD4BF;display:inline-flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0}.cd{background:linear-gradient(165deg,rgba(19,23,32,.96),rgba(9,11,16,.99));border:1px solid rgba(45,212,191,.28);border-top:1px solid rgba(45,212,191,.55);border-radius:20px;padding:24px 20px;box-shadow:0 24px 60px rgba(0,0,0,.85),0 0 36px rgba(45,212,191,.12),inset 0 1px 0 rgba(255,255,255,.06)}h1{margin:0 0 6px;font-size:20px}.sub{margin:0 0 20px;font-size:12.5px;color:#94A3B8;line-height:1.55;text-align:center}.fl{margin-bottom:14px}label{display:flex;justify-content:space-between;font-size:12px;font-weight:600;color:#CBD5E1;margin-bottom:6px}.tp{font-family:inherit;font-size:10.5px;font-weight:600;color:#5EEAD4;background:rgba(45,212,191,0.08);border:1px solid rgba(45,212,191,0.24);padding:2px 9px;border-radius:999px;letter-spacing:0.3px}input{width:100%;padding:12px 14px;border-radius:11px;background:#08090D;border:1px solid rgba(255,255,255,.12);color:#F8FAFC;font-size:14px;font-family:inherit;outline:none}.btn{width:100%;padding:13px;border-radius:11px;border:none;cursor:pointer;background:linear-gradient(135deg,#2DD4BF,#14B8A6);color:#041014;box-shadow:0 6px 22px rgba(45,212,191,.24);transition:transform .18s,box-shadow .2s;font-weight:700;font-size:14px;font-family:inherit;margin-top:6px}.ft{margin-top:16px;text-align:center;font-size:12.5px;color:#94A3B8}.ft a{color:#2DD4BF;text-decoration:none;font-weight:700}.er{color:#F87171;font-size:12px;margin-top:8px;display:none}</style><style id="diva-3d-auth-theme">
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
  <div style="text-align:center;margin-bottom:20px;">
    <div style="font-size:64px;font-weight:800;letter-spacing:-1.8px;text-shadow:0 0 38px rgba(45,212,191,0.22);background:linear-gradient(135deg,#FFFFFF 0%,#CBD5E1 65%,#2DD4BF 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;line-height:1.15;">DIVA Core</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:13.5px;font-weight:600;letter-spacing:2.4px;color:#CBD5E1;margin-top:8px;text-transform:uppercase;">Sovereign Edge Cloud &amp; Enterprise Governance</div>
  </div><div class="nav"><span style="color:#2DD4BF;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;"><span class="live-dot"></span>DIVA CORE // AUTH GATE</span><a href="/login?lang=${isAr ? "en" : "ar"}">${isAr ? "English" : "العربية"}</a></div>
  <div class="sw"><span id="shield-emblem" class="cr" style="font-family:'JetBrains Mono',monospace;font-size:13px;">D</span><span>${isAr ? "عزل سحابي وتشفير متكامل لحماية بيانات المؤسسات" : "ISOLATED TENANT CLOUD • END-TO-END ENCRYPTION"}</span></div>
  <div class="cd"><h1>${isAr ? "تسجيل الدخول للمنشأة" : "Enterprise Sign In"}</h1><p class="sub">${isAr ? "أدخل البريد الإلكتروني وكلمة المرور ورمز المصادقة الثنائية المكون من 6 أرقام." : "Enter your email, password, and 6-digit Google Authenticator code."}</p>
  <div class="fl"><label><span>${isAr ? "البريد الإلكتروني المؤسسي" : "Email"}</span></label><input id="em" type="email" onblur="checkTenantPolicy()" dir="ltr" placeholder="name@company.com"/></div>
  <div class="fl"><label><span>${isAr ? "كلمة المرور" : "Password"}</span></label><div style="position:relative;"><input id="pw" type="password" dir="ltr" placeholder="••••••••" style="padding-left:14px;padding-right:58px;"/><button type="button" id="pw-toggle-btn" onclick="togglePw()" style="position:absolute;top:50%;right:10px;transform:translateY(-50%);background:rgba(45,212,191,0.08);border:1px solid rgba(45,212,191,0.28);border-radius:7px;color:#5EEAD4;letter-spacing:0.2px;cursor:pointer;font-size:10.5px;font-weight:600;padding:3px 8px;font-family:inherit;transition:all .2s;">${isAr ? "إظهار" : "Show"}</button></div></div>
  <div class="fl"><label><span>${isAr ? "رمز المصادقة الثنائية (6 أرقام)" : "Authenticator 6-Digit Code"}</span><span class="tp">TOTP 2FA</span></label><input id="t2" dir="ltr" maxlength="6" placeholder="000000" style="text-align:center;font-family:'JetBrains Mono',monospace;font-size:20px;letter-spacing:6px"/></div>
  <button class="btn" id="bl" onclick="doLogin()">${isAr ? "دخول آمن إلى مساحة العمل" : "Secure Sign In"}</button><div class="er" id="el"></div>
  <div id="forgot-help" style="text-align:center;margin-top:12px;font-size:11.5px;"><a href="javascript:void(0)" onclick="openRec()" style="color:#94A3B8;text-decoration:none;border-bottom:1px dashed rgba(148,163,184,0.4);padding-bottom:1px;">${isAr ? "نسيت كلمة المرور أو طلب مساعدة الدخول؟" : "Forgot password or need access recovery?"}</a></div><div class="ft">${isAr ? "ليس لديك حساب مؤسسي بعد؟" : "New to DIVA Core?"} <a href="/signup?lang=${lang}">${isAr ? "إنشاء حساب جديد" : "Create Account"}</a></div></div></div>
  <script>["fn","ln","org","em","pw","cpw","otp"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("input",()=>{el.style.border="1px solid rgba(255,255,255,.12)";el.style.boxShadow="none";});});function togglePw(){let show=false;["pw","cpw"].forEach(id=>{const el=document.getElementById(id);if(el){show=el.type==="password";el.type=show?"text":"password";}});const b=document.getElementById("pw-toggle-btn");if(b)b.textContent=show?(isAr?"إخفاء":"Hide"):(isAr?"إظهار":"Show");}function postJson(url, data) {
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
const isAr=${isAr};
async function checkTenantPolicy(){
  const em=(document.getElementById("em")?.value||"").trim();
  const b=document.getElementById("paid-badge");
  if(!em||!em.includes("@")||!b)return;
  try{
    const r=await fetch("/api/v1/security/tenant-policy?email="+encodeURIComponent(em));
    const d=await r.json();
    if(d.isPaidTenant){
      b.textContent=isAr?"🛡️ حساب مؤسسي مدفوع — محمي إلزامياً بالمصادقة الثنائية (2FA)":"🛡️ Paid Enterprise Account — Protected by Mandatory 2FA";
      b.style.display="block";
      const t2=document.getElementById("t2");
      if(t2){t2.style.border="1px solid rgba(16,185,129,.55)";t2.style.boxShadow="0 0 12px rgba(16,185,129,.2)";}
    }else{b.style.display="none";}
  }catch(_){}
}

async function doLogin(){
  const e=document.getElementById("el"),b=document.getElementById("bl");e.style.display="none";
  const body={email:document.getElementById("em").value.trim(),password:document.getElementById("pw").value,totpCode:document.getElementById("t2").value.trim()};
  b.disabled=true;
  try{
    const r=await fetch("/api/auth/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
    const d=await r.json();
    if(!r.ok||!d.success)throw new Error(d.error||"ERR");
    window.location.href="/?lang=${lang}";
  }catch(err){
    const sh=document.getElementById("shield-emblem");
    if(sh){sh.style.background="linear-gradient(135deg,#EF4444,#B91C1C)";sh.style.color="#FFF";sh.style.boxShadow="0 0 14px rgba(239,68,68,0.5)";}
    const targets=err.message==="INVALID_2FA_CODE"?["t2"]:["em","pw","t2"];
    e.textContent=err.message==="INVALID_2FA_CODE"?(isAr?"رمز المصادقة الثنائية (6 أرقام) غير صحيح — تحقق من تطبيق المصادقة.":"Invalid 6-digit 2FA code from your authenticator app."):(isAr?"تحقق من البريد الإلكتروني وكلمة المرور ورمز المصادقة (6 أرقام).":"Verify email, password, and 6-digit 2FA code.");
    e.style.display="block";
    targets.forEach(id=>{const el=document.getElementById(id);if(el){el.style.border="1px solid #EF4444";el.style.boxShadow="0 0 12px rgba(239,68,68,0.4)";}});
  }finally{b.disabled=false;}
}
function openRec(){document.getElementById("rec-modal").style.display="flex";document.getElementById("rec-em").value=document.getElementById("em").value;}
async function sendRec(btn){
  const em=document.getElementById("rec-em").value.trim();
  if(!em.includes("@"))return;
  if(btn){btn.disabled=true;btn.style.opacity="0.7";}
  const r=await fetch("/api/auth/recovery/send",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:em})});
  if(btn){btn.disabled=false;btn.style.opacity="1";}
  if(r.ok){
    document.getElementById("rec-s1").style.display="none";
    document.getElementById("rec-s2").style.display="block";
    document.getElementById("rec-sub").textContent=isAr?"تم إرسال رمز الاستعادة إلى بريدك الإلكتروني.":"Recovery code dispatched to your email.";
  }
}
async function confRec(){
  const em=document.getElementById("rec-em").value.trim(),code=document.getElementById("rec-cd").value.trim(),newPassword=document.getElementById("rec-npw").value;
  const r=await fetch("/api/auth/recovery/confirm",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:em,code,newPassword})});
  const d=await r.json();
  if(r.ok&&d.success){
    document.getElementById("rec-modal").style.display="none";
    document.getElementById("em").value=em;
    document.getElementById("pw").value=newPassword;
  }
}
</script><div id="rec-modal" style="display:none;position:fixed;inset:0;background:rgba(3,5,8,0.85);backdrop-filter:blur(8px);align-items:center;justify-content:center;padding:16px;z-index:99;">
    <div class="cd" style="width:100%;max-width:420px;position:relative;">
      <button onclick="document.getElementById('rec-modal').style.display='none'" style="position:absolute;top:14px;inset-inline-end:14px;background:none;border:none;color:#94A3B8;font-size:18px;cursor:pointer;">✕</button>
      <h1 style="font-size:18px;">${isAr ? "استعادة الوصول للمنشأة" : "Enterprise Access Recovery"}</h1>
      <p class="sub" id="rec-sub">${isAr ? "أدخل بريدك الإلكتروني المؤسسي لإرسال رمز الاستعادة المكون من 6 أرقام." : "Enter your email to receive a 6-digit recovery code."}</p>
      <div id="rec-s1"><div class="fl"><label><span>${isAr ? "البريد الإلكتروني" : "Email"}</span></label><input id="rec-em" type="email" dir="ltr" placeholder="name@company.com"/></div><button class="btn" onclick="sendRec(this)">${isAr ? "إرسال رمز الاستعادة" : "Send Recovery Code"}</button></div>
      <div id="rec-s2" style="display:none;"><div class="fl"><label><span>${isAr ? "رمز الاستعادة (6 أرقام)" : "6-Digit Code"}</span></label><input id="rec-cd" dir="ltr" maxlength="6" placeholder="000000" style="text-align:center;letter-spacing:6px;font-family:'JetBrains Mono',monospace;"/></div><div class="fl"><label><span>${isAr ? "كلمة المرور الجديدة" : "New Password"}</span></label><input id="rec-npw" type="password" dir="ltr" placeholder="••••••••"/></div><button class="btn" id="rec-b2" onclick="confRec()">${isAr ? "تحديث كلمة المرور وتجديد 2FA" : "Reset Password & Re-Bind 2FA"}</button><div id="rec-e2" style="color:#FCA5A5;font-size:12px;text-align:center;margin-top:8px;"></div></div>
    <div id="rec-s3" style="display:none;text-align:center;">
      <div style="color:#34D399;font-size:13px;font-weight:700;margin-bottom:8px;">${isAr ? "● تم استرداد الحساب وتجديد مفتاح المصادقة الثنائية" : "● Access Restored & 2FA Key Re-Issued"}</div>
      <p class="sub" style="margin-bottom:10px;">${isAr ? "امسح أو انسخ مفتاح TOTP الجديد في تطبيق المصادقة قبل تسجيل الدخول:" : "Save your new TOTP 2FA secret key in your authenticator app:"}</p>
      <div id="rec-totp" dir="ltr" style="font-family:monospace;font-size:15px;font-weight:800;letter-spacing:2px;color:#FF9E44;background:#080D0B;border:1px solid rgba(251,146,60,0.55);border-radius:12px;padding:12px;margin-bottom:14px;user-select:all;"></div>
      <button class="btn" onclick="finishRec()">${isAr ? "متابعة لتسجيل الدخول الآمن" : "Proceed to Secure Sign In"}</button>
    </div>
    </div>
  </div><script>
    function openRec(){document.getElementById("rec-modal").style.display="flex";document.getElementById("rec-em").value=document.getElementById("em").value;}
    async function sendRec(){
  const em = document.getElementById("rec-em").value.trim();
  const sub = document.getElementById("rec-sub");
  if(!em.includes("@")){ sub.style.color="#FCA5A5"; sub.textContent = isAr ? "يرجى إدخال بريد إلكتروني مؤسسي صحيح." : "Please enter a valid enterprise email."; return; }
  const btn = document.querySelector("#rec-s1 .btn");
  if(btn) btn.disabled = true;
  try {
    const r = await fetch("/api/auth/recover-request", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email:em}) });
    const d = await r.json();
    if(!r.ok || !d.success){ sub.style.color="#FCA5A5"; sub.textContent = d.reason === "EMAIL_NOT_REGISTERED" ? (isAr ? "هذا البريد غير مسجل في قاعدة المنشآت." : "This email is not registered.") : (isAr ? "تعذر إرسال رمز الاستعادة." : "Unable to dispatch recovery code."); return; }
    document.getElementById("rec-s1").style.display="none";
    document.getElementById("rec-s2").style.display="block";
    sub.style.color="#34D399";
    sub.textContent = isAr ? "تم إرسال رمز الاستعادة (6 أرقام) إلى بريدك الإلكتروني." : "Recovery code dispatched to your email.";
  } catch { sub.style.color="#FCA5A5"; sub.textContent = isAr ? "خطأ في الاتصال بالخادم." : "Network error."; }
  finally { if(btn) btn.disabled = false; }
}
async function confRec(){
  const em = document.getElementById("rec-em").value.trim();
  const code = document.getElementById("rec-cd").value.trim();
  const newPassword = document.getElementById("rec-npw").value;
  const errEl = document.getElementById("rec-e2");
  const btn = document.getElementById("rec-b2");
  if(errEl) errEl.textContent = "";
  if(code.length !== 6 || newPassword.length < 8){ if(errEl) errEl.textContent = isAr ? "أدخل الرمز (6 أرقام) وكلمة مرور من 8 أحرف على الأقل." : "Enter 6-digit code and 8+ char password."; return; }
  if(btn) btn.disabled = true;
  try {
    const r = await fetch("/api/auth/recover-confirm", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({email:em, code, newPassword}) });
    const d = await r.json();
    if(!r.ok || !d.success){ if(errEl) errEl.textContent = isAr ? "رمز الاستعادة غير صحيح أو منتهي الصلاحية." : "Invalid or expired recovery code."; return; }
    document.getElementById("rec-s2").style.display="none";
    document.getElementById("rec-s3").style.display="block";
    if(d.totpSecret) document.getElementById("rec-totp").textContent = d.totpSecret;
    document.getElementById("em").value = em;
    document.getElementById("pw").value = newPassword;
  } catch { if(errEl) errEl.textContent = isAr ? "خطأ في الاتصال بالخادم." : "Network error."; }
  finally { if(btn) btn.disabled = false; }
}
function finishRec(){
  document.getElementById("rec-modal").style.display="none";
  document.getElementById("rec-s1").style.display="block";
  document.getElementById("rec-s2").style.display="none";
  document.getElementById("rec-s3").style.display="none";
  document.getElementById("totp")?.focus();
}
  </script><style id="diva-unbox-scifi">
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
<style>.ft a{background:transparent !important;border:none !important;box-shadow:none !important;min-height:auto !important;padding:0 4px !important;color:#34D399 !important;font-weight:700 !important;}</style>
</body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
