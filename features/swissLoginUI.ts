import { sendDivaSecurityMail } from "./authNotification";

// DIVA Sovereign Core — Enterprise Authentication Gateway (/login)
// Architecture: Pure Monochrome Swiss Enterprise | PBKDF2-SHA256 | RFC-6238 TOTP | Single-Use Recovery Codes

async function verifyPasswordPBKDF2(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = parseInt(parts[1], 10);
  const saltHex = parts[2];
  const expectedHash = parts[3];
  const saltMatches = saltHex.match(/.{1,2}/g);
  if (!saltMatches) return false;
  const saltBytes = new Uint8Array(saltMatches.map((b) => parseInt(b, 16)));
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const derived = await crypto.subtle.deriveBits({ name: "PBKDF2", salt: saltBytes, iterations, hash: "SHA-256" }, keyMaterial, 256);
  const hashHex = Array.from(new Uint8Array(derived)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return hashHex === expectedHash;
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
    const pathname = new URL(req.url).pathname;

    if (pathname === "/api/auth/recover-request") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!email.includes("@")) return new Response(JSON.stringify({ success: false }), { status: 400 });
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_enterprise_accounts (id TEXT PRIMARY KEY, tenant_id TEXT, email TEXT UNIQUE, full_name TEXT, org_name TEXT, jurisdiction TEXT, password_hash TEXT, totp_secret TEXT, created_at TEXT DEFAULT (datetime('now')))").run();
      const user = await env.DB.prepare("SELECT email FROM diva_enterprise_accounts WHERE LOWER(TRIM(email)) = ?").bind(email).first();
      if (user) {
        const code = String(Math.floor(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000)));
        const exp = Math.floor(Date.now() / 1000) + 300;
        const raw = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rec:" + email + ":" + code));
        const otpHash = Array.from(new Uint8Array(raw)).map((x) => x.toString(16).padStart(2, "0")).join("");
        await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_otp_verifications (email TEXT PRIMARY KEY, otp_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, attempts INTEGER DEFAULT 0)").run();
        try { await env.DB.prepare("ALTER TABLE diva_otp_verifications ADD COLUMN attempts INTEGER DEFAULT 0").run(); } catch {}
        await env.DB.prepare("INSERT OR REPLACE INTO diva_otp_verifications (email, otp_hash, expires_at, attempts) VALUES (?, ?, ?, 0)").bind("rec:" + email, otpHash, exp).run();
        const mRes = await sendDivaSecurityMail(env, email, "OTP", code);
        if (!mRes.ok) return new Response(JSON.stringify({ success: false, reason: mRes.detail || "MAIL_FAILED" }), { status: 502, headers: { "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({ success: Boolean(user), reason: !user ? "EMAIL_NOT_REGISTERED" : "DISPATCHED" }), { status: user ? 200 : 404, headers: { "Content-Type": "application/json" } });
    }

    if (pathname === "/api/auth/recover-confirm") {
      const email = String(body.email || ").trim().toLowerCase();\n      const code = String(body.code || ").trim();
      const newPw = String(body.newPassword || "");
      const row = await env.DB.prepare("SELECT * FROM diva_otp_verifications WHERE email = ?").bind("rec:" + email).first();
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("rec:" + email + ":" + code));
      const h = Array.from(new Uint8Array(buf)).map((x) => x.toString(16).padStart(2, "0")).join("");
      if (!row || Number(row.expires_at) < Math.floor(Date.now() / 1000) || Number(row.attempts || 0) >= 5 || newPw.length < 8) {
        await env.DB.prepare("DELETE FROM diva_otp_verifications WHERE email = ?").bind("rec:" + email).run();
        return new Response(JSON.stringify({ success: false, reason: "OTP_LOCKED_OR_EXPIRED" }), { status: 400 });
      }
      if (h !== row.otp_hash) {
        const nextAttempts = Number(row.attempts || 0) + 1;
        if (nextAttempts >= 5) {
          await env.DB.prepare("DELETE FROM diva_otp_verifications WHERE email = ?").bind("rec:" + email).run();
        } else {
          await env.DB.prepare("UPDATE diva_otp_verifications SET attempts = ? WHERE email = ?").bind(nextAttempts, "rec:" + email).run();
        }
        return new Response(JSON.stringify({ success: false, reason: "INVALID_OTP" }), { status: 400 });
      }
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const sHex = Array.from(salt).map((x) => x.toString(16).padStart(2, "0")).join("");
      const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(newPw), "PBKDF2", false, ["deriveBits"]);
      const d = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, k, 256);
      const pwHash = `pbkdf2_sha256$100000$${sHex}$${Array.from(new Uint8Array(d)).map((x) => x.toString(16).padStart(2, "0")).join("")}`;
      const b32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
      const rnd = crypto.getRandomValues(new Uint8Array(20));
      let newTotpSecret = "";
      for (let i = 0; i < rnd.length; i++) newTotpSecret += b32[rnd[i] % 32];
      await env.DB.prepare("UPDATE diva_enterprise_accounts SET password_hash = ?, totp_secret = ? WHERE email = ?").bind(pwHash, newTotpSecret, email).run();
      await env.DB.prepare("DELETE FROM diva_otp_verifications WHERE email = ?").bind("rec:" + email).run();
      try { await env.DB.prepare("DELETE FROM diva_active_sessions WHERE email = ?").bind(email).run(); } catch {}
      try { await sendDivaSecurityMail(env, email, "SECURITY_ALERT", "RECOVERY_COMPLETED"); } catch {}
      return new Response(JSON.stringify({ success: true, totpSecret: newTotpSecret }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    const email = String(body.email || ").trim().toLowerCase();\n    const password = String(body.password || ");
    const totpCode = String(body.totpCode || "").trim();

    if (!email || !password) {
      return new Response(JSON.stringify({ success: false, error: "MISSING_CREDENTIALS" }), { status: 400, headers: { "Content-Type": "application/json" } });
    }

    const user = await env.DB.prepare("SELECT * FROM diva_enterprise_accounts WHERE email = ?").bind(email).first();
    if (!user || !(await verifyPasswordPBKDF2(password, String(user.password_hash || "")))) {
      await env.DB.prepare("INSERT INTO cyber_threat_blocks (threat_type, source_path, blocked_at) VALUES (?, ?, datetime('now'))")
        .bind("RDR11_AUTH_FAILED", email.slice(0, 64))
        .run()
        .catch(() => {});
      return new Response(JSON.stringify({ success: false, error: "INVALID_CREDENTIALS" }), { status: 401, headers: { "Content-Type": "application/json" } });
    }

    // Enforcement: Real TOTP verification (false && removed)
    if (user.totp_secret) {
      if (!totpCode) {
        return new Response(JSON.stringify({ success: false, require2FA: true, tenantId: user.tenant_id, error: "TOTP_REQUIRED" }), {
          status: 401,
          headers: { "Content-Type": "application/json" }
        });
      }
      if (!(await verifyTOTP(String(user.totp_secret), totpCode))) {
        return new Response(JSON.stringify({ success: false, error: "INVALID_2FA_CODE" }), {
          status: 401,
          headers: { "Content-Type": "application/json" }
        });
      }
    }

    const sess = "sess_" + crypto.randomUUID().replace(/-/g, ");\n    const activeTid = String(user.tenant_id || ");
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS diva_active_sessions (sess_id TEXT PRIMARY KEY, tenant_id TEXT, expires_at INTEGER)").run();
    await env.DB.prepare("INSERT OR REPLACE INTO diva_active_sessions VALUES (?, ?, ?)").bind(sess, activeTid, Math.floor(Date.now() / 1000) + 86400).run();
    await env.DB.prepare("INSERT INTO diva_audit_logs (id, event_type, created_at) VALUES (?, ?, datetime('now'))")
      .bind("log_" + Date.now(), "SWISS_2FA_LOGIN")
      .run()
      .catch(() => {});

    return new Response(JSON.stringify({ success: true, tenantId: activeTid, orgName: user.org_name }), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": `diva_session=${sess}|${activeTid}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=86400`
      }
    });
  } catch (e: any) {
    return new Response(JSON.stringify({ success: false, error: e.message }), { status: 500, headers: { "Content-Type": "application/json" } });
  }
}

export function renderSwissLoginPage(req: Request): Response {
  const lang = new URL(req.url).searchParams.get("lang") === "en" ? "en" : "ar";
  const isAr = lang === "ar";
  const isSignup = new URL(req.url).pathname === "/signup";
  const html = `<!DOCTYPE html>
<html lang="${lang}" dir="${isAr ? "rtl" : "ltr"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <title>DIVA Sovereign Core • Access Gateway</title>
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100dvh;
      overflow: hidden;
      overscroll-behavior: none;
      background-color: #050505;
      background-image:
        radial-gradient(circle at 50% 42%, rgba(255,255,255,0.09) 0%, rgba(0,0,0,0) 58%),
        radial-gradient(rgba(255,255,255,0.18) 1.1px, transparent 1.1px);
      background-size: 100% 100%, 24px 24px;
      color: #f4f4f5;
      font-family: -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 16px;
      -webkit-font-smoothing: antialiased;
    }
    .vault-wrap {
      width: 100%;
      max-width: 400px;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .vault-card {
      width: 100%;
      background: #0a0a0a;
      border: 1px solid rgba(255,255,255,0.12);
      border-radius: 16px;
      padding: 32px 26px;
      box-shadow: 0 28px 64px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.06);
    }
    .logo-ring {
      width: 60px;
      height: 60px;
      margin: 0 auto 18px;
      border-radius: 50%;
      background: radial-gradient(circle at 30% 30%, #1c1c1f, #09090b);
      border: 1px solid rgba(255,255,255,0.22);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 0 24px rgba(255,255,255,0.08);
    }
    .brand-title {
      text-align: center;
      font-size: 20px;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #ffffff;
      margin: 0;
    }
    .brand-sub {
      text-align: center;
      font-size: 11px;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #71717a;
      margin: 6px 0 24px;
    }
    .sso-btn {
      width: 100%;
      padding: 11px 14px;
      margin-bottom: 10px;
      border-radius: 10px;
      background: #111113;
      border: 1px solid #27272a;
      color: #f4f4f5;
      font-size: 13px;
      font-weight: 500;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      cursor: pointer;
      text-decoration: none;
      transition: border-color 0.15s, background 0.15s;
    }
    .sso-btn:hover { background: #18181b; border-color: #3f3f46; }
    .divider {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 18px 0;
      color: #52525b;
      font-size: 10.5px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
    }
    .divider::before, .divider::after {
      content: "";
      flex: 1;
      height: 1px;
      background: #27272a;
    }
    .field { margin-bottom: 14px; }
    .field label {
      display: block;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #a1a1aa;
      margin-bottom: 6px;
    }
    .input {
      width: 100%;
      padding: 11px 13px;
      border-radius: 10px;
      background: #050505;
      border: 1px solid #27272a;
      color: #ffffff;
      font-size: 14px;
      outline: none;
      transition: border-color 0.15s;
    }
    .input:focus { border-color: #a1a1aa; }
    .btn-primary {
      width: 100%;
      margin-top: 8px;
      padding: 12px 16px;
      border-radius: 10px;
      border: none;
      background: #ffffff;
      color: #000000;
      font-size: 13.5px;
      font-weight: 700;
      cursor: pointer;
      transition: opacity 0.15s;
    }
    .btn-primary:hover { opacity: 0.9; }
    .btn-primary:disabled { opacity: 0.45; cursor: not-allowed; }
    .totp-grid {
      display: grid;
      grid-template-columns: repeat(6, 1fr);
      gap: 8px;
      margin: 20px 0 18px;
      direction: ltr;
    }
    .totp-box {
      width: 100%;
      height: 50px;
      text-align: center;
      font-size: 20px;
      font-weight: 700;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      background: #050505;
      border: 1px solid #27272a;
      border-radius: 10px;
      color: #ffffff;
      outline: none;
    }
    .totp-box:focus { border-color: #ffffff; }
    .icon-badge {
      width: 34px;
      height: 34px;
      margin: 12px auto 10px;
      border-radius: 8px;
      background: #141416;
      border: 1px solid #27272a;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #e4e4e7;
    }
    .helper-desc {
      text-align: center;
      font-size: 12.5px;
      color: #a1a1aa;
      line-height: 1.5;
      margin: 0 0 16px;
    }
    .err-msg {
      display: none;
      margin-top: 12px;
      padding: 10px 12px;
      border-radius: 8px;
      background: rgba(239,68,68,0.1);
      border: 1px solid rgba(239,68,68,0.3);
      color: #fca5a5;
      font-size: 12px;
      text-align: center;
    }
    .links-row {
      text-align: center;
      margin-top: 16px;
      font-size: 12px;
      color: #71717a;
    }
    .links-row a {
      color: #d4d4d8;
      text-decoration: none;
      cursor: pointer;
    }
    .links-row a:hover { color: #ffffff; text-decoration: underline; }
    .trust-footer {
      margin-top: 18px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10.5px;
      letter-spacing: 0.08em;
      color: #52525b;
      text-align: center;
    }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div class="vault-wrap">
    <div class="vault-card">
      <div class="logo-ring">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
          <path d="M12 3L21 20H16.5L12 11.2L7.5 20H3L12 3Z" fill="#FFFFFF"/>
          <path d="M12 14.5L14.6 19.5H9.4L12 14.5Z" fill="#71717a"/>
        </svg>
      </div>

      <!-- STATE 1: LOGIN -->
      <div id="view-login">
        <h1 class="brand-title">DIVA Sovereign Core</h1>
        <p class="brand-sub">${isAr ? "بوابة الدخول الآمنة" : "SOVEREIGN ACCESS GATEWAY"}</p>

        <a class="sso-btn" href="/api/auth/oauth/github">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 012.9-.39c.98 0 1.98.13 2.9.39 2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.8-.01 3.18 0 .31.21.68.8.56A11.51 11.51 0 0023.5 12C23.5 5.65 18.35.5 12 .5z"/></svg>
          <span>${isAr ? "المتابعة عبر GitHub" : "Continue with GitHub"}</span>
        </a>
        <a class="sso-btn" href="/api/auth/oauth/google">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="#fff"><path d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81z"/></svg>
          <span>${isAr ? "المتابعة عبر Google" : "Continue with Google"}</span>
        </a>

        <div class="divider">${isAr ? "أو عبر البريد الإلكتروني" : "or continue with email"}</div>

        <div class="field">
          <label for="em">${isAr ? "البريد الإلكتروني" : "Email Address"}</label>
          <input id="em" class="input" type="email" dir="ltr" placeholder="name@company.com" autocomplete="email" />
        </div>
        <div class="field">
          <label for="pw">${isAr ? "كلمة المرور" : "Password"}</label>
          <input id="pw" class="input" type="password" dir="ltr" placeholder="••••••••" autocomplete="current-password" />
        </div>

        <button class="btn-primary" id="btn-login" onclick="submitLogin()">${isAr ? "تسجيل الدخول" : "Sign in to Vault"}</button>
        <div class="err-msg" id="err-login"></div>

        <div class="links-row">
          <a onclick="switchState('SIGNUP')">${isAr ? "إنشاء حساب جديد" : "Request Access"}</a>
          &nbsp;·&nbsp;
          <a href="/login?lang=${isAr ? "en" : "ar"}">${isAr ? "EN" : "AR"}</a>
        </div>
      </div>

      <!-- STATE 2: TOTP_CHALLENGE -->
      <div id="view-totp" class="hidden">
        <h1 class="brand-title">${isAr ? "المصادقة الثنائية" : "Two-Factor<br/>Authentication"}</h1>
        <div class="icon-badge">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
        </div>
        <p class="helper-desc">${isAr ? "أدخل رمز التحقق المكون من 6 أرقام من تطبيق المصادقة." : "Enter the 6-digit verification code from your authenticator app."}</p>

        <div class="totp-grid" id="totp-grid">
          <input class="totp-box" maxlength="1" inputmode="numeric" />
          <input class="totp-box" maxlength="1" inputmode="numeric" />
          <input class="totp-box" maxlength="1" inputmode="numeric" />
          <input class="totp-box" maxlength="1" inputmode="numeric" />
          <input class="totp-box" maxlength="1" inputmode="numeric" />
          <input class="totp-box" maxlength="1" inputmode="numeric" />
        </div>

        <button class="btn-primary" id="btn-totp" onclick="submitTotp()">${isAr ? "تحقق ودخول" : "Verify &amp; Unlock Vault"}</button>
        <div class="err-msg" id="err-totp"></div>

        <div class="links-row">
          <a onclick="switchState('RECOVERY_CHALLENGE')">${isAr ? "استخدام رمز استرداد (XXXX-XXXX-XXXX)" : "Use a recovery code (XXXX-XXXX-XXXX)"}</a>
          <br/><br/>
          <a onclick="switchState('LOGIN')">${isAr ? "→ العودة لتسجيل الدخول" : "&larr; Back to sign in"}</a>
        </div>
      </div>

      <!-- STATE 3: RECOVERY_CHALLENGE -->
      <div id="view-recovery" class="hidden">
        <h1 class="brand-title">${isAr ? "التحقق برمز الاسترداد" : "Recovery Code<br/>Verification"}</h1>
        <div class="icon-badge">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
        </div>
        <p class="helper-desc">${isAr ? "أدخل أحد رموز الاسترداد الاحتياطية (يُستخدم مرة واحدة فقط)." : "Enter one of your single-use 12-character emergency recovery codes."}</p>

        <div class="field">
          <label for="rec-code">${isAr ? "رمز الاسترداد" : "Recovery Code"}</label>
          <input id="rec-code" class="input" type="text" dir="ltr" maxlength="14" placeholder="XXXX-XXXX-XXXX" style="text-align:center;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:0.12em;text-transform:uppercase;" />
        </div>

        <button class="btn-primary" id="btn-rec" onclick="submitRecovery()">${isAr ? "تأكيد رمز الاسترداد" : "Verify Recovery Code"}</button>
        <div class="err-msg" id="err-rec"></div>

        <div class="links-row">
          <a onclick="switchState('TOTP_CHALLENGE')">${isAr ? "→ استخدام رمز تطبيق المصادقة" : "&larr; Use authenticator app code"}</a>
          <br/><br/>
          <a onclick="switchState('LOGIN')">${isAr ? "العودة لتسجيل الدخول" : "Back to sign in"}</a>
        </div>
      </div>

      <!-- STATE 4: SIGNUP -->
      <div id="view-signup" class="hidden">
        <h1 class="brand-title">${isAr ? "إنشاء حساب مؤسسي" : "Create Account"}</h1>
        <p class="brand-sub">${isAr ? "طلب وصول إلى منصة DIVA" : "REQUEST VAULT ACCESS"}</p>

        <div class="field">
          <label for="su-em">${isAr ? "البريد الإلكتروني" : "Email Address"}</label>
          <input id="su-em" class="input" type="email" dir="ltr" placeholder="name@company.com" autocomplete="email" />
        </div>
        <div class="field">
          <label for="su-pw">${isAr ? "كلمة المرور" : "Password"}</label>
          <input id="su-pw" class="input" type="password" dir="ltr" placeholder="••••••••" autocomplete="new-password" />
        </div>
        <div class="field">
          <label for="su-org">${isAr ? "اسم المؤسسة (اختياري)" : "Organization (optional)"}</label>
          <input id="su-org" class="input" type="text" placeholder="${isAr ? "شركتك أو فريقك" : "Company or team"}" />
        </div>

        <button class="btn-primary" id="btn-signup" onclick="submitSignup()">${isAr ? "إنشاء الحساب" : "Create Account"}</button>
        <div class="err-msg" id="err-signup"></div>

        <div class="links-row">
          <a onclick="switchState('LOGIN')">${isAr ? "لديك حساب؟ تسجيل الدخول" : "Already have an account? Sign in"}</a>
          &nbsp;·&nbsp;
          <a href="/signup?lang=${isAr ? "en" : "ar"}">${isAr ? "EN" : "AR"}</a>
        </div>
      </div>
    </div>

    <div class="trust-footer">TLS 1.3 &nbsp;·&nbsp; Ed25519 Sealed &nbsp;·&nbsp; Zero-Trust 2FA</div>
  </div>

  <script>
    const LANG = "${lang}";
    const IS_AR = ${isAr ? "true" : "false"};
    let activeEmail = "";
    let activePassword = "";
    let activeTenantId = "";

    function switchState(state) {
      document.getElementById("view-login").classList.toggle("hidden", state !== "LOGIN");
      document.getElementById("view-totp").classList.toggle("hidden", state !== "TOTP_CHALLENGE");
      document.getElementById("view-recovery").classList.toggle("hidden", state !== "RECOVERY_CHALLENGE");
      const su = document.getElementById("view-signup"); if (su) su.classList.toggle("hidden", state !== "SIGNUP");
      ["err-login", "err-totp", "err-rec", "err-signup"].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = "none";
      });
      if (state === "TOTP_CHALLENGE") {
        const first = document.querySelector(".totp-box");
        if (first) first.focus();
      }
      if (state === "RECOVERY_CHALLENGE") {
        const rc = document.getElementById("rec-code");
        if (rc) rc.focus();
      }
    }

    function showErr(id, msg) {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = msg;
      el.style.display = "block";
    }

    const boxes = Array.from(document.querySelectorAll(".totp-box"));
    boxes.forEach((box, idx) => {
      box.addEventListener("input", () => {
        box.value = box.value.replace(/[^0-9]/g, "");
        if (box.value && idx < boxes.length - 1) boxes[idx + 1].focus();
      });
      box.addEventListener("keydown", (e) => {
        if (e.key === "Backspace" && !box.value && idx > 0) boxes[idx - 1].focus();
      });
      box.addEventListener("paste", (e) => {
        e.preventDefault();
        const paste = (e.clipboardData.getData("text") || "").replace(/[^0-9]/g, "").slice(0, 6);
        paste.split("").forEach((ch, i) => { if (boxes[i]) boxes[i].value = ch; });
        if (boxes[Math.min(paste.length, 5)]) boxes[Math.min(paste.length, 5)].focus();
      });
    });

    async function submitLogin() {
      activeEmail = document.getElementById("em").value.trim();
      activePassword = document.getElementById("pw").value;
      const btn = document.getElementById("btn-login");
      if (!activeEmail || !activePassword) {
        showErr("err-login", IS_AR ? "أدخل البريد الإلكتروني وكلمة المرور." : "Enter email and password.");
        return;
      }
      btn.disabled = true;
      try {
        const r = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: activeEmail, password: activePassword })
        });
        const d = await r.json();
        if (d.require2FA || d.error === "TOTP_REQUIRED") {
          activeTenantId = d.tenantId || "";
          switchState("TOTP_CHALLENGE");
          return;
        }
        if (!r.ok || !d.success) throw new Error(d.error || "INVALID_CREDENTIALS");
        window.location.href = "/?lang=" + LANG;
      } catch (e) {
        showErr("err-login", IS_AR ? "البريد الإلكتروني أو كلمة المرور غير صحيحة." : "Invalid email or password.");
      } finally {
        btn.disabled = false;
      }
    }

    async function submitTotp() {
      const code = boxes.map(b => b.value).join("");
      const btn = document.getElementById("btn-totp");
      if (code.length !== 6) {
        showErr("err-totp", IS_AR ? "أدخل الأرقام الستة كاملة." : "Enter all 6 digits.");
        return;
      }
      btn.disabled = true;
      try {
        const r = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: activeEmail, password: activePassword, totpCode: code })
        });
        const d = await r.json();
        if (!r.ok || !d.success) throw new Error(d.error || "INVALID_2FA_CODE");
        window.location.href = "/?lang=" + LANG;
      } catch (e) {
        showErr("err-totp", IS_AR ? "رمز التحقق (6 أرقام) غير صحيح." : "Invalid 6-digit authenticator code.");
      } finally {
        btn.disabled = false;
      }
    }

    async function submitRecovery() {
      const code = document.getElementById("rec-code").value.trim().toUpperCase();
      const btn = document.getElementById("btn-rec");
      if (!code || code.length < 12) {
        showErr("err-rec", IS_AR ? "أدخل رمز استرداد صحيح بصيغة XXXX-XXXX-XXXX." : "Enter a valid XXXX-XXXX-XXXX code.");
        return;
      }
      btn.disabled = true;
      try {
        const r = await fetch("/api/auth/recovery-codes/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: activeEmail, tenantId: activeTenantId, code })
        });
        const d = await r.json();
        if (!r.ok || !d.success) throw new Error(d.error || "INVALID_OR_USED_CODE");
        window.location.href = "/?lang=" + LANG;
      } catch (e) {
        showErr("err-rec", IS_AR ? "رمز الاسترداد غير صحيح أو مُستخدم مسبقاً." : "Invalid or already used recovery code.");
      } finally {
        btn.disabled = false;
      }
    }

    async function submitSignup() {
      const email = document.getElementById("su-em").value.trim();
      const password = document.getElementById("su-pw").value;
      const orgName = (document.getElementById("su-org").value || "").trim();
      const btn = document.getElementById("btn-signup");
      if (!email || password.length < 8) {
        showErr("err-signup", IS_AR ? "أدخل بريداً صحيحاً وكلمة مرور من 8 أحرف على الأقل." : "Enter a valid email and 8+ character password.");
        return;
      }
      btn.disabled = true;
      try {
        const r = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password, orgName })
        });
        const d = await r.json();
        if (!r.ok || !d.success) throw new Error(d.error || "SIGNUP_FAILED");
        activeEmail = email;
        activePassword = password;
        switchState("LOGIN");
      } catch (e) {
        showErr("err-signup", IS_AR ? "تعذر إنشاء الحساب. تأكد من أن البريد غير مسجل مسبقاً." : "Unable to create account. Email may already be registered.");
      } finally {
        btn.disabled = false;
      }
    }
    if (${isSignup ? "true" : "false"}) switchState("SIGNUP");
  </script>
</body>
</html>`;
  return new Response(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
  });
}
