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
  <style>*{box-sizing:border-box}body{margin:0;min-height:100vh;background:radial-gradient(ellipse 80% 50% at 50% -10%,rgba(45,212,191,0.12),transparent 60%),radial-gradient(circle at 50% 0%,#11151d,#050609 75%);color:#F8FAFC;font-family:'IBM Plex Sans Arabic','Inter',sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px 14px}.sh{width:100%;max-width:460px}.nav,.sw{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:12px;margin-bottom:14px;font-size:12px}.nav{background:rgba(14,16,22,.9);border:1px solid rgba(255,255,255,.08)}.nav a{color:#94A3B8;text-decoration:none;font-weight:600}.sw{background:rgba(45,212,191,.06);border:1px solid rgba(45,212,191,.22);color:#CBD5E1;justify-content:flex-start;gap:10px}.cr{width:22px;height:22px;border-radius:6px;background:rgba(45,212,191,0.14);border:1px solid rgba(45,212,191,0.35);color:#2DD4BF;display:inline-flex;align-items:center;justify-content:center;font-weight:900;flex-shrink:0}.cd{background:linear-gradient(165deg,rgba(16,18,24,.95),rgba(9,10,14,.98));border:1px solid rgba(255,255,255,.1);border-top:1px solid rgba(45,212,191,.38);border-radius:20px;backdrop-filter:blur(16px);padding:24px 20px;box-shadow:0 20px 50px rgba(0,0,0,.75)}h1{margin:0 0 6px;font-size:20px}.sub{margin:0 0 18px;font-size:12.5px;color:#94A3B8}.fl{margin-bottom:14px}label{display:flex;justify-content:space-between;font-size:12px;font-weight:600;color:#CBD5E1;margin-bottom:6px}.tp{font-family:inherit;font-size:10.5px;font-weight:600;color:#5EEAD4;background:rgba(45,212,191,0.08);border:1px solid rgba(45,212,191,0.24);padding:2px 9px;border-radius:999px;letter-spacing:0.3px}input{width:100%;padding:12px 14px;border-radius:11px;background:#08090D;border:1px solid rgba(255,255,255,.12);color:#F8FAFC;font-size:14px;font-family:inherit;outline:none}.btn{width:100%;padding:13px;border-radius:11px;border:none;cursor:pointer;background:linear-gradient(135deg,#2DD4BF,#14B8A6);color:#041014;font-weight:700;font-size:14px;font-family:inherit;margin-top:6px}.ft{margin-top:16px;text-align:center;font-size:12.5px;color:#94A3B8}.ft a{color:#2DD4BF;text-decoration:none;font-weight:700}.er{color:#F87171;font-size:12px;margin-top:8px;display:none}</style></head>
  <body><div class="sh">
  <div style="text-align:center;margin-bottom:20px;">
    <div style="font-size:64px;font-weight:800;letter-spacing:-1.8px;text-shadow:0 0 38px rgba(45,212,191,0.22);background:linear-gradient(135deg,#FFFFFF 0%,#CBD5E1 65%,#2DD4BF 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;line-height:1.15;">DIVA Core</div>
    <div style="font-family:'JetBrains Mono',monospace;font-size:13.5px;font-weight:600;letter-spacing:2.4px;color:#CBD5E1;margin-top:8px;text-transform:uppercase;">Sovereign Edge Cloud &amp; Enterprise Governance</div>
  </div><div class="nav"><span style="color:#2DD4BF;font-family:'JetBrains Mono',monospace;font-size:11px;font-weight:700;">DIVA CORE // AUTH GATE</span><a href="/login?lang=${isAr ? "en" : "ar"}">${isAr ? "English" : "العربية"}</a></div>
  <div class="sw"><span id="shield-emblem" class="cr" style="font-family:'JetBrains Mono',monospace;font-size:13px;">D</span><span>${isAr ? "بوابة الدخول السيادية • محمية برادارات RDR-06 & RDR-11" : "SOVEREIGN LOGIN GATE • PROTECTED BY RDR-06 & RDR-11"}</span></div>
  <div class="cd"><h1>${isAr ? "تسجيل الدخول للمنشأة" : "Enterprise Sign In"}</h1><p class="sub">${isAr ? "أدخل البريد الإلكتروني وكلمة المرور ورمز Google Authenticator المكون من 6 أرقام." : "Enter your email, password, and 6-digit Google Authenticator code."}</p>
  <div class="fl"><label><span>${isAr ? "البريد الإلكتروني المؤسسي" : "Email"}</span></label><input id="em" type="email" dir="ltr" placeholder="name@company.com"/></div>
  <div class="fl"><label><span>${isAr ? "كلمة المرور" : "Password"}</span></label><div style="position:relative;"><input id="pw" type="password" dir="ltr" placeholder="••••••••" style="padding-inline-end:38px;"/><button type="button" onclick="togglePw()" onmouseover="this.style.color='#2DD4BF'" onmouseout="this.style.color='#64748B'" style="position:absolute;top:50%;inset-inline-end:11px;transform:translateY(-50%);background:none;border:none;color:#64748B;cursor:pointer;display:flex;align-items:center;padding:2px;transition:color .2s;"><svg id="eye-ico" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg></button></div></div>
  <div class="fl"><label><span>${isAr ? "رمز Google Authenticator (6 أرقام)" : "Authenticator 6-Digit Code"}</span><span class="tp">${isAr ? "مصادقة ثنائية 2FA" : "TOTP 2FA"}</span></label><input id="t2" dir="ltr" maxlength="6" placeholder="000000" style="text-align:center;font-family:'JetBrains Mono',monospace;font-size:20px;letter-spacing:6px"/></div>
  <button class="btn" id="bl" onclick="doLogin()">${isAr ? "دخول آمن إلى مساحة العمل" : "Secure Sign In"}</button><div class="er" id="el"></div>
  <div class="ft">${isAr ? "ليس لديك حساب مؤسسي بعد؟" : "New to DIVA Core?"} <a href="/signup?lang=${lang}">${isAr ? "إنشاء حساب جديد" : "Create Account"}</a></div></div></div>
  <script>["fn","ln","org","em","pw","cpw","otp"].forEach(id=>{const el=document.getElementById(id);if(el)el.addEventListener("input",()=>{el.style.border="1px solid rgba(255,255,255,.12)";el.style.boxShadow="none";});});function togglePw(){const el=document.getElementById("pw");if(!el)return;const show=el.type==="password";el.type=show?"text":"password";const ic=document.getElementById("eye-ico");if(ic)ic.innerHTML=show?'<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>':'<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>';}const isAr=${isAr};async function doLogin(){const e=document.getElementById("el"),b=document.getElementById("bl");e.style.display="none";const body={email:document.getElementById("em").value.trim(),password:document.getElementById("pw").value,totpCode:document.getElementById("t2").value.trim()};b.disabled=true;try{const r=await fetch("/api/auth/swiss-login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok||!d.success)throw new Error(d.error||"ERR");window.location.href="/?lang=${lang}";}catch(err){e.textContent=err.message==="INVALID_2FA_CODE"?(isAr?"رمز Google Authenticator غير صحيح.":"Invalid 2FA code."):(isAr?"البريد الإلكتروني أو كلمة المرور غير صحيحة.":"Invalid email or password.");e.style.display="block";}finally{b.disabled=false;}}</script></body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
