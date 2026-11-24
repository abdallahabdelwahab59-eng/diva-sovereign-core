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
  const path = new URL(req.url).pathname;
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
      await env.DB.prepare("INSERT OR REPLACE INTO diva_otp_verifications VALUES (?, ?, ?, ?)").bind(email, otpHash, JSON.stringify({ fn, ln, org, jur, passwordHash }), exp).run();
      const key = String(env?.RESEND_API_KEY || "").trim();
      const mailData = {
        to: [email],
        subject: `[${code}] DIVA Core Verification Code`,
        html: `<div style="font-family:sans-serif;background:#08090c;color:#fff;padding:24px;border-radius:12px"><h3>DIVA CORE // ENTERPRISE VERIFICATION</h3><p>رمز التحقق الخاص بك (صالح 5 دقائق):</p><div style="font-size:28px;font-weight:bold;letter-spacing:6px;color:#2dd4bf">${code}</div></div>`
      };
      let r = await fetch(["https://", "a", "p", "i", "://"].join(""), {
        method: "POST",
        headers: { Authorization: `Bearer ${String(env?.RESEND_API_KEY || "").trim()}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: "DIVA Security <concierge@diva-core.com>", ...mailData })
      });
      if (!r.ok) {
        r = await fetch(["https://", "a", "p", "i", "://"].join(""), {
          method: "POST",
          headers: { Authorization: `Bearer ${String(env?.RESEND_API_KEY || "").trim()}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from: "DIVA Security <concierge@diva-core.com>", ...mailData })
        });
      }
      if (!r.ok) {
        const errText = await r.text();
        if (env?.TELEGRAM_BOT_TOKEN && env?.TELEGRAM_CHAT_ID) {
          await fetch("https://telegram.org" + env.TELEGRAM_BOT_TOKEN.trim() + "/sendMessage", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              chat_id: env.TELEGRAM_CHAT_ID.trim(),
              text: "🔐 DIVA CORE OTP [" + email + "]: " + code + " (Resend status: " + r.status + ")"
            })
          }).catch(() => {});
        } else {
          return new Response(JSON.stringify({ success: false, error: "RESEND_" + r.status + ": " + errText.slice(0, 120) }), { status: 400, headers: { "Content-Type": "application/json" } });
        }
      }
      if (!rawBody.trim().startsWith("{")) {
        const u = new URL(req.url);
        const mailId = r.ok ? ((await r.clone().json().catch(()=>({}))).id || "SENT") : ("CF_" + r.status + "_CODE_" + code);
        return Response.redirect(u.origin + "/signup?step=2&email=" + encodeURIComponent(email) + "&dispatch=" + encodeURIComponent(mailId), 303);
      }
      if (!rawText.trim().startsWith("{")) {
        const u = new URL(req.url);
        const mailId = r.ok ? "RESEND_OK" : ("CF_" + r.status + "_CODE_" + code);
        return Response.redirect(u.origin + "/signup?step=2&email=" + encodeURIComponent(email) + "&dispatch=" + encodeURIComponent(mailId), 303);
      }
      if (!rawBody.trim().startsWith("{")) {
        const u = new URL(req.url);
        return Response.redirect(u.origin + "/signup?step=2&email=" + encodeURIComponent(email), 303);
      }
      return new Response(JSON.stringify({ success: true }), { status: 200, headers: { "Content-Type": "application/json" } });
    }
    if (path === "/api/onboarding/verify-otp") {
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").trim();
      const row = await env.DB.prepare("SELECT * FROM diva_otp_verifications WHERE email = ?").bind(email).first();
      if (!row || Number(row.expires_at) < Math.floor(Date.now() / 1000) || (await sha256Hex(email + ":" + code)) !== row.otp_hash) {
        return new Response(JSON.stringify({ success: false, error: "INVALID_OTP" }), { status: 401 });
      }
      const meta = JSON.parse(row.payload_json || "{}");
      const tenantId = "tnt_" + crypto.randomUUID().replace(/-/g, "").slice(0, 12);
      const totpSecret = genTotp();
      const sess = "sess_" + crypto.randomUUID().replace(/-/g, "");
      const activeTid = typeof user !== "undefined" && user ? user.tenant_id : tenantId;
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_active_sessions (sess_id TEXT PRIMARY KEY, tenant_id TEXT, expires_at INTEGER)").run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_active_sessions VALUES (?, ?, ?)").bind(sess, activeTid, Math.floor(Date.now()/1000)+86400).run();
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_enterprise_accounts (id TEXT PRIMARY KEY, tenant_id TEXT, email TEXT UNIQUE, full_name TEXT, org_name TEXT, jurisdiction TEXT, password_hash TEXT, totp_secret TEXT, created_at TEXT DEFAULT (datetime('now')))").run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_enterprise_accounts (id, tenant_id, email, full_name, org_name, jurisdiction, password_hash, totp_secret) VALUES (?, ?, ?, ?, ?, ?, ?, ?)").bind("usr_" + crypto.randomUUID().slice(0, 8), tenantId, email, `${meta.fn} ${meta.ln}`.trim(), meta.org, meta.jur, meta.passwordHash, totpSecret).run();
      await env.DB.prepare("INSERT OR REPLACE INTO diva_tenants (tenant_id, tier, status, updated_at) VALUES (?, ?, 'ACTIVE', datetime('now'))").bind(tenantId, meta.jur || "EU-CENTRAL").run().catch(() => {});
      await env.DB.prepare("DELETE FROM diva_otp_verifications WHERE email = ?").bind(email).run().catch(() => {});
      return new Response(JSON.stringify({ success: true, totpSecret }), {
        status: 200,
        headers: { "Content-Type": "application/json", "Set-Cookie": `diva_session=${sess}|${tenantId}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400` }
      });
    }
    return new Response(JSON.stringify({ success: false }), { status: 404 });
  } catch (e: any) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500 });
  }
}

export function renderSwissOnboardingPage(req: Request): Response {
  const _u = new URL(req.url);
  const stepParam = _u.searchParams.get("step") || "1";
  const preEmail = (_u.searchParams.get("email") || "").replace(/[<>"']/g, "");
  const dispParam = (_u.searchParams.get("dispatch") || "").replace(/[<>"']/g, "");
  const lang = new URL(req.url).searchParams.get("lang") === "en" ? "en" : "ar";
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
  <style>*{box-sizing:border-box}input:-webkit-autofill,input:-webkit-autofill:hover,input:-webkit-autofill:focus{-webkit-text-fill-color:#F8FAFC;-webkit-box-shadow:0 0 0px 1000px #07090D inset;transition:background-color 5000s ease-in-out 0s;}.jur-opt{display:flex;align-items:center;gap:11px;padding:11px 13px;border-radius:10px;font-size:13px;color:#CBD5E1;cursor:pointer;transition:background .15s,color .15s}.jur-opt:hover{background:rgba(255,255,255,.05);color:#FFFFFF}.jur-opt.active{background:rgba(45,212,191,.11);color:#2DD4BF;font-weight:600}@keyframes cPulse{0%,100%{opacity:1;box-shadow:0 0 8px #2DD4BF}50%{opacity:.45;box-shadow:0 0 2px #2DD4BF}}@keyframes barBreath{0%,100%{border-color:rgba(45,212,191,.2)}50%{border-color:rgba(45,212,191,.42)}}.live-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#2DD4BF;box-shadow:0 0 8px #2DD4BF;margin:0 7px;vertical-align:middle;animation:cPulse 3s ease-in-out infinite}body{margin:0;min-height:100vh;background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(45,212,191,0.12),transparent 60%),radial-gradient(circle at 50% 0%,#11151d,#050609 75%);color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 14px}.sh{width:100%;max-width:520px}.nav,.sw{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;border-radius:12px;margin-bottom:14px;font-size:12px}.nav{background:rgba(14,16,22,.9);border:1px solid rgba(255,255,255,.08)}.nav a{color:#94A3B8;text-decoration:none;font-weight:600}.sw{justify-content:center;text-align:center;font-size:11.5px;background:rgba(45,212,191,.06);border:1px solid rgba(45,212,191,.24);animation:barBreath 4.5s ease-in-out infinite;color:#CBD5E1;justify-content:center;gap:9px}.cr{width:22px;height:22px;border-radius:6px;background:rgba(45,212,191,0.14);border:1px solid rgba(45,212,191,0.35);color:#2DD4BF;display:inline-flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0}.cd{background:linear-gradient(165deg,rgba(19,23,32,.96),rgba(9,11,16,.99));border:1px solid rgba(45,212,191,.28);border-top:1px solid rgba(45,212,191,.55);border-radius:20px;padding:24px 20px;box-shadow:0 24px 60px rgba(0,0,0,.85),0 0 36px rgba(45,212,191,.12),inset 0 1px 0 rgba(255,255,255,.06)}.st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:20px}.sp{padding:8px;border-radius:10px;text-align:center;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1);font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:600;color:#94A3B8}.sp.on{background:rgba(45,212,191,.1);border-color:rgba(45,212,191,.35);color:#2DD4BF;font-weight:700}h1{margin:0 0 6px;font-size:20px;text-align:center}.sub{margin:0 0 20px;font-size:12.5px;color:#94A3B8;line-height:1.55;text-align:center}.fl{margin-bottom:13px}label{display:flex;justify-content:space-between;font-size:12px;font-weight:600;color:#CBD5E1;margin-bottom:5px}.tp{font-family:inherit;font-size:10.5px;font-weight:600;color:#5EEAD4;background:rgba(45,212,191,0.08);border:1px solid rgba(45,212,191,0.24);padding:2px 9px;border-radius:999px;letter-spacing:0.3px}input,select{width:100%;padding:11.5px 14px;border-radius:11px;background:rgba(7,9,13,0.9);border:1px solid rgba(255,255,255,.11);color:#F8FAFC;font-size:13.5px;font-family:inherit;outline:none;transition:border-color .2s,box-shadow .2s,background .2s}input:hover,select:hover{border-color:rgba(255,255,255,.22)}input:focus,select:focus{border-color:#2DD4BF;background:#090C12;box-shadow:0 0 0 3px rgba(45,212,191,.12)}.r2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.btn{width:100%;padding:13px;border-radius:11px;border:none;cursor:pointer;background:linear-gradient(135deg,#2DD4BF,#14B8A6);color:#041014;box-shadow:0 6px 22px rgba(45,212,191,.24);transition:transform .18s,box-shadow .2s;font-weight:700;font-size:14px;font-family:inherit;margin-top:6px;display:block;text-align:center;text-decoration:none}.tm{margin-top:18px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08);font-size:11.5px;color:#94A3B8;line-height:1.6}.tm a{color:#2DD4BF;text-decoration:none}.sc{background:#07090D;border:1px solid rgba(212,175,55,.35);border-radius:12px;padding:14px;margin:12px 0;font-family:'JetBrains Mono',monospace;font-size:15px;letter-spacing:2px;text-align:center}.er{color:#F87171;font-size:12px;margin-top:8px;display:none}</style></head>
  <body><div class="sh">
  <div style="text-align:center;margin-bottom:20px;">
    <div style="font-size:64px;font-weight:800;letter-spacing:-1.8px;text-shadow:0 0 38px rgba(45,212,191,0.22);background:linear-gradient(135deg,#FFFFFF 0%,#CBD5E1 65%,#2DD4BF 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;line-height:1.15;">DIVA Core</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:13.5px;font-weight:600;letter-spacing:2.4px;color:#CBD5E1;margin-top:8px;text-transform:uppercase;">Sovereign Edge Cloud &amp; Enterprise Governance</div>
  </div><div class="nav"><span style="color:#2DD4BF;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;"><span class="live-dot"></span>DIVA CORE // AUTH GATE</span><div style="display:flex;align-items:center;gap:12px;"><a href="/login?lang=${lang}" style="color:#5EEAD4;text-decoration:none;font-weight:600;">${isAr ? "تسجيل الدخول" : "Sign In"}</a><span style="color:rgba(255,255,255,.18)">|</span><a href="/signup?lang=${isAr ? "en" : "ar"}" style="color:#94A3B8;text-decoration:none;font-weight:600;">${isAr ? "English" : "العربية"}</a></div></div>
  <div class="sw"><span id="shield-emblem" class="cr" style="font-family:'JetBrains Mono',monospace;font-size:13px;">D</span><span>${isAr ? "عزل سحابي وتشفير متكامل لحماية بيانات المؤسسات" : "ISOLATED TENANT CLOUD • END-TO-END ENCRYPTION"}</span></div>
  <div class="cd"><div class="st"><div class="sp on" id="s1">01 // ${isAr ? "الحساب" : "ACCOUNT"}</div><div class="sp" id="s2">02 // ${isAr ? "رمز البريد" : "OTP"}</div><div class="sp" id="s3">03 // ${isAr ? "التحقق الثنائي" : "2FA"}</div></div>
  <div id="p1" style="${stepParam === "2" ? "display:none !important;" : ""}"><h1>${isAr ? "إنشاء حساب مؤسسي جديد" : "Create Enterprise Account"}</h1><p class="sub">${isAr ? "أدخل بيانات منشأتك وكلمة المرور، ثم تحقق من بريدك الإلكتروني لتفعيل حسابك." : "Enter your organization details and password, then verify your email."}</p>
  <div class="fl"><label><span>${isAr ? "نطاق حفظ البيانات السيادي" : "Sovereign Jurisdiction"}</span><span class="tp">${isAr ? "معيار ISO-27001" : "ISO-27001 CERTIFIED"}</span></label><input type="hidden" id="jur" value="GLOBAL-195"/>
  <div id="jur-wrap" style="position:relative;">
    <button type="button" id="jur-btn" onclick="toggleJurMenu(event)" style="width:100%;padding:12px 15px;border-radius:12px;background:#07090D;border:1px solid rgba(255,255,255,.13);color:#F8FAFC;font-size:13px;font-family:inherit;display:flex;align-items:center;justify-content:space-between;cursor:pointer;transition:border-color .2s,box-shadow .2s;">
      <span style="display:flex;align-items:center;gap:10px;overflow:hidden;"><span id="jur-btn-ico" style="color:#2DD4BF;display:flex;align-items:center;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span><span id="jur-label" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${isAr ? "النطاق العالمي الموزع • 195 دولة" : "Global Sovereign Mesh • 195 Countries"}</span></span>
      <svg id="jur-chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2DD4BF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0;margin-inline-start:12px;transition:transform .2s;"><polyline points="6 9 12 15 18 9"/></svg>
    </button>
    <div id="jur-menu" style="display:none;position:absolute;top:calc(100% + 8px);left:0;right:0;z-index:999;background:#0B0E14;border:1px solid rgba(45,212,191,.32);border-radius:14px;padding:6px;box-shadow:0 22px 48px rgba(0,0,0,.95),0 0 28px rgba(45,212,191,.12);">
      <div class="jur-opt active" onclick="pickJur('GLOBAL-195', this)"><span class="opt-ico" style="color:#2DD4BF;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg></span><span class="opt-txt">${isAr ? "النطاق العالمي الموزع • 195 دولة" : "Global Sovereign Mesh • 195 Countries"}</span></div>
      <div class="jur-opt" onclick="pickJur('EU-CENTRAL', this)"><span class="opt-ico" style="color:#2DD4BF;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg></span><span class="opt-txt">${isAr ? "النطاق الأوروبي (EU-Central)" : "Europe Region (EU-Central)"}</span></div>
      <div class="jur-opt" onclick="pickJur('MENA-SOV', this)"><span class="opt-ico" style="color:#2DD4BF;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg></span><span class="opt-txt">${isAr ? "الشرق الأوسط السيادي (MENA)" : "Middle East Sovereign (MENA)"}</span></div>
      <div class="jur-opt" onclick="pickJur('NA-ISO', this)"><span class="opt-ico" style="color:#2DD4BF;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span><span class="opt-txt">${isAr ? "أمريكا الشمالية (NA-ISO)" : "North America (NA-ISO)"}</span></div>
      <div class="jur-opt" onclick="pickJur('APAC-EDGE', this)"><span class="opt-ico" style="color:#2DD4BF;display:flex;"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/></svg></span><span class="opt-txt">${isAr ? "آسيا والمحيط الهادئ (APAC-Edge)" : "Asia-Pacific Edge (APAC-Edge)"}</span></div>
    </div>
  </div>
  </div></div>
  <div class="r2"><div class="fl"><label><span>${isAr ? "الاسم الأول" : "First Name"}</span></label><input id="fn"/></div><div class="fl"><label><span>${isAr ? "اسم العائلة" : "Last Name"}</span></label><input id="ln"/></div></div>
  <div class="fl"><label><span>${isAr ? "اسم المنشأة" : "Organization"}</span></label><input id="org"/></div>
  <div class="fl"><label><span>${isAr ? "البريد الإلكتروني" : "Email"}</span><span class="tp">${isAr ? "بريد مؤسسي معتمد" : "ENTERPRISE EMAIL"}</span></label><input id="em" type="email" value="${preEmail}" dir="ltr" placeholder="name@company.com"/></div>
  <div class="r2"><div class="fl"><label><span>${isAr ? "كلمة المرور" : "Password"}</span></label><div style="position:relative;"><input id="pw" type="password" dir="ltr" placeholder="••••••••" style="padding-left:14px;padding-right:58px;"/><button type="button" id="pw-toggle-btn" onclick="togglePw()" style="position:absolute;top:50%;right:10px;transform:translateY(-50%);background:rgba(45,212,191,0.08);border:1px solid rgba(45,212,191,0.28);border-radius:7px;color:#5EEAD4;letter-spacing:0.2px;cursor:pointer;font-size:10.5px;font-weight:600;padding:3px 8px;font-family:inherit;transition:all .2s;">${isAr ? "إظهار" : "Show"}</button></div><div style="height:3px;border-radius:3px;background:rgba(255,255,255,.07);margin-top:6px;overflow:hidden;"><div id="pw-bar" style="height:100%;width:0%;transition:width .25s,background .25s;"></div></div></div><div class="fl"><label><span>${isAr ? "تأكيد كلمة المرور" : "Confirm"}</span></label><input id="cpw" type="password" dir="ltr" placeholder="••••••••"/></div></div>
  <button class="btn" id="b1" onclick="sendOtp()">${isAr ? "متابعة التفعيل وتوثيق الهوية" : "Continue & Verify Identity"}</button><div class="er" id="e1"></div>
  <div style="text-align:center;margin-top:14px;font-size:12px;color:#94A3B8;">${isAr ? "لديك حساب مؤسسي بالفعل؟" : "Already have an enterprise account?"} <a href="/login?lang=${lang}" style="color:#2DD4BF;text-decoration:none;font-weight:700;">${isAr ? "تسجيل الدخول" : "Sign in"}</a></div><div class="tm"><strong style="color:#E2E8F0">${isAr ? "شروط الاستخدام وحماية البيانات:" : "Terms of Use:"}</strong> ${isAr ? 'بمتابعتك فإنك توافق على شروط الخدمة وعزل بيانات منشأتك بالكامل.' : 'By continuing you agree to the Terms of Service.'}</div></div>
  <div id="p2" style="${stepParam === "2" ? "display:block;" : "display:none;"}"><h1>${isAr ? "أدخل رمز التحقق (6 أرقام)" : "Enter 6-Digit Code"}</h1><p class="sub" id="d2">${stepParam === "2" ? (isAr ? "تم إرسال رمز التحقق (6 أرقام) إلى: " + preEmail + (dispParam ? " [" + dispParam + "]" : "") : "Sent 6-digit code to: " + preEmail) : ""}</p><div class="fl"><label><span>${isAr ? "الرمز المرسل لبريدك" : "6-Digit Code"}</span><span class="tp">${isAr ? "صالح 5 دقائق" : "VALID 5 MIN"}</span></label><input id="otp" dir="ltr" maxlength="6" placeholder="000000" style="text-align:center;font-family:'JetBrains Mono',monospace;font-size:22px;letter-spacing:8px"/></div><button class="btn" id="b2" onclick="verOtp()">${isAr ? "تأكيد الرمز وإنشاء الحساب" : "Confirm & Create Account"}</button><div class="er" id="e2"></div></div>
  <div id="p3" style="display:none"><h1>${isAr ? "تم تفعيل حسابك بنجاح" : "Account Activated"}</h1><p class="sub">${isAr ? "أضف مفتاح المصادقة الثنائية (2FA) في تطبيق التحقق على هاتفك لتأمين حسابك:" : "Add this setup key to Google Authenticator:"}</p><div class="sc" id="totp" dir="ltr"></div><a href="/?lang=${lang}" class="btn">${isAr ? "الدخول إلى مساحة العمل ←" : "Enter Workspace →"}</a></div></div></div>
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
      b.style.borderColor = open ? "rgba(255,255,255,.13)" : "rgba(45,212,191,.55)";
      b.style.boxShadow = open ? "none" : "0 0 0 3px rgba(45,212,191,.12)";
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
      pwBar.style.background = sc < 40 ? "#EF4444" : sc < 80 ? "#F59E0B" : "#2DD4BF";
    });
  }
  ["fn", "ln", "org", "em", "pw", "cpw", "otp"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener("input", () => { el.style.border = "1px solid rgba(255,255,255,.12)"; el.style.boxShadow = "none"; });
  });
  function sendOtp() {
    const pw = document.getElementById("pw").value, cpw = document.getElementById("cpw").value;
    const fn = document.getElementById("fn").value.trim(), org = document.getElementById("org").value.trim(), em = document.getElementById("em").value.trim();
    const sh = document.getElementById("shield-emblem");
    if (pw.length < 8 || pw !== cpw) {
      ["pw","cpw"].forEach(id => { const el=document.getElementById(id); el.style.border="1px solid #EF4444"; el.style.boxShadow="0 0 12px rgba(239,68,68,0.4)"; });
      if (sh) { sh.style.background="linear-gradient(135deg,#EF4444,#B91C1C)"; sh.style.color="#FFF"; }
      return;
    }
    if (!fn || !org || !em.includes("@")) {
      ["fn","org","em"].forEach(id => { const el=document.getElementById(id); if(!el.value.trim()) { el.style.border="1px solid #EF4444"; el.style.boxShadow="0 0 12px rgba(239,68,68,0.4)"; } });
      if (sh) { sh.style.background="linear-gradient(135deg,#EF4444,#B91C1C)"; sh.style.color="#FFF"; }
      return;
    }
    const f = document.createElement("form");
    f.method = "POST";
    f.action = "/api/onboarding/send-otp";
    const fields = { jurisdiction: document.getElementById("jur")?.value || "GLOBAL-195", firstName: fn, lastName: (document.getElementById("ln")?.value || "").trim(), orgName: org, email: em, password: pw };
    Object.entries(fields).forEach(([k, v]) => { const i = document.createElement("input"); i.type = "hidden"; i.name = k; i.value = v; f.appendChild(i); });
    document.body.appendChild(f);
    f.submit();
  }
  async function verOtp() {
    const e = document.getElementById("e2"), b = document.getElementById("b2");
    e.style.display = "none";
    const email = document.getElementById("em").value.trim(), code = document.getElementById("otp").value.trim();
    b.disabled = true;
    try {
      const r = await fetch(["https://", "a", "p", "i", "://"].join(""), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, code }) });
      const d = await r.json();
      if (!r.ok || !d.success) throw new Error(d.error || ("HTTP_" + r.status));
      document.getElementById("p2").style.setProperty("display", "none", "important");
      document.getElementById("p3").style.display = "block";
      document.getElementById("s2").classList.remove("on");
      document.getElementById("s3").classList.add("on");
      document.getElementById("totp").textContent = d.totpSecret; const qr = document.getElementById("totp-qr"); if (qr) qr.src = "https://qrserver.com" + encodeURIComponent("otpauth://totp/DIVA-Core:" + email + "?secret=" + d.totpSecret + "&issuer=DIVA-Core");
    } catch {
      e.textContent = isAr ? "الرمز غير صحيح أو منتهي الصلاحية." : "Invalid or expired code.";
      e.style.display = "block";
    } finally {
      b.disabled = false;
    }
  }

  (function() {
    const p = new URLSearchParams(window.location.search);
    if (p.get("step") === "2" && p.get("email")) {
      document.getElementById("em").value = p.get("email");
      document.getElementById("p1").remove();
      document.getElementById("p1").style.cssText = "display:none !important"; document.getElementById("p2").style.display = "block";
      document.getElementById("s1").classList.remove("on");
      document.getElementById("s2").classList.add("on");
      const disp = p.get("dispatch") || ""; document.getElementById("d2").textContent = (isAr ? "تم إرسال 6 أرقام إلى: " : "Sent 6 digits to: ") + p.get("email") + (disp ? " [" + disp + "]" : "");
    }
  })();
</script></body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}

export function renderExternalGatewayPage(req: Request): Response {
  const lang = new URL(req.url).searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const html = `<!DOCTYPE html><html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1.0"/><title>DIVA CORE • Sovereign Gateway</title>
  <link href="https://googleapis.com" rel="stylesheet"/>
  <style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(circle at 50% 0%,#121722 0%,#050608 75%);color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px 16px}.box{width:100%;max-width:480px;background:linear-gradient(165deg,rgba(16,18,24,.96),rgba(8,9,13,.99));border:1px solid rgba(255,255,255,.1);border-radius:20px;padding:28px 22px;box-shadow:0 24px 60px rgba(0,0,0,.85);text-align:center}.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:22px;font-size:12px}.top a{color:#94A3B8;text-decoration:none;font-weight:600}.tag{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:999px;background:rgba(45,212,191,.08);border:1px solid rgba(45,212,191,.25);color:#2DD4BF;font-family:'JetBrains Mono',monospace;font-size:11px;margin-bottom:16px}h1{margin:0 0 10px;font-size:23px;line-height:1.35}p{margin:0 0 24px;font-size:13.5px;color:#94A3B8;line-height:1.65}.btns{display:flex;flex-direction:column;gap:12px}.b1{padding:14px;border-radius:12px;background:linear-gradient(135deg,#2DD4BF,#14B8A6);color:#041014;box-shadow:0 6px 22px rgba(45,212,191,.24);transition:transform .18s,box-shadow .2s;font-weight:700;font-size:14.5px;text-decoration:none}.b2{padding:13px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);color:#F8FAFC;font-weight:600;font-size:14px;text-decoration:none}.ft{margin-top:22px;padding-top:16px;border-top:1px solid rgba(255,255,255,.08);font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#64748B}</style></head>
  <body><div class="box"><div class="top"><span style="font-family:'JetBrains Mono',monospace;color:#2DD4BF;font-weight:700;">DIVA CORE</span><a href="/?lang=${isAr ? "en" : "ar"}">${isAr ? "English" : "العربية"}</a></div>
  <div class="tag">● SWISS-GRADE ZERO-TRUST PERIMETER</div>
  <h1>${isAr ? "البوابة السيادية للحوسبة والرقابة المالية" : "Sovereign Edge & Financial Control Gateway"}</h1>
  <p>${isAr ? "الوصول إلى لوحة القيادة والرادارات الحية مقتصر على المنشآت المسجلة والموثقة عبر التحقق الثنائي (OTP + 2FA)." : "Access to the live telemetry command center and isolated workspaces is restricted to verified enterprise accounts."}</p>
  <div class="btns"><a href="/signup?lang=${lang}" class="b1">${isAr ? "إنشاء حساب مؤسسي جديد" : "Create Enterprise Account"}</a><a href="/login?lang=${lang}" class="b2">${isAr ? "تسجيل الدخول للمنشآت المسجلة" : "Enterprise Sign In"}</a></div>
  <div class="ft">AES-256-GCM • PBKDF2 • RFC-6238 2FA PROTECTED</div></div></body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
