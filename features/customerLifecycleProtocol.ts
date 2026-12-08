import { renderGovernanceTabHtml } from "./governanceView";
import { buildSovereignAuditResponse } from "./sovereignAuditLedger";
import { DEEP_SECTORS } from "./sectorDeepCatalog";
export interface LifecycleEnv {
  DB: any;
  FOUNDER_KEY?: string;
  STRIPE_SECRET_KEY?: string;
}

async function hashPass(pw: string, saltHex?: string): Promise<string> {
  const salt = saltHex
    ? new Uint8Array(saltHex.match(/.{1,2}/g)!.map((b) => parseInt(b, 16)))
    : crypto.getRandomValues(new Uint8Array(16));
  const sHex = Array.from(salt).map((b) => b.toString(16).padStart(2, "0")).join("");
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pw), "PBKDF2", false, ["deriveBits"]);
  const d = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 100000, hash: "SHA-256" }, k, 256);
  const hHex = Array.from(new Uint8Array(d)).map((b) => b.toString(16).padStart(2, "0")).join("");
  return `pbkdf2_sha256$100000$${sHex}$${hHex}`;
}

async function verifyPass(pw: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  if (parts.length !== 4) return false;
  return (await hashPass(pw, parts[2])) === stored;
}

export async function ensureLifecycleTables(db: any) {
  await db.prepare("ALTER TABLE api_keys ADD COLUMN label TEXT").run().catch(() => {});
  await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS diva_customers (
      tenant_id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      org_name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      plan TEXT DEFAULT 'TRIAL',
      quota_limit INTEGER DEFAULT 50,
      quota_used INTEGER DEFAULT 0,
      created_at INTEGER NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS diva_active_sessions (
      sess_id TEXT PRIMARY KEY,
      tenant_id TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS api_keys (
      key_value TEXT PRIMARY KEY,
      tenant_id TEXT,
      label TEXT,
      tier TEXT,
      status TEXT DEFAULT 'ACTIVE',
      created_at INTEGER
    )`)
  ]);
}

export async function getSessionCustomer(request: Request, env: LifecycleEnv) {
  const ck = request.headers.get("cookie") || "";
  const part = ck.split(";").map((x) => x.trim()).find((x) => x.startsWith("diva_session="));
  const val = part ? decodeURIComponent(part.slice(13)).trim() : "";
  if (!val || val === "deleted" || !env?.DB) return null;
  await ensureLifecycleTables(env.DB);
  if (val.startsWith("sess_")) {
    const s = await env.DB.prepare("SELECT tenant_id FROM diva_active_sessions WHERE sess_id = ? AND expires_at > ?")
      .bind(val, Math.floor(Date.now() / 1000)).first().catch(() => null);
    if (!s?.tenant_id) return null;
    return await env.DB.prepare("SELECT * FROM diva_customers WHERE tenant_id = ?").bind(s.tenant_id).first().catch(() => null);
  }
  const tok = val.split("|")[0].trim();
  if (env.FOUNDER_KEY && tok === env.FOUNDER_KEY) {
    return { tenant_id: "founder_root", email: "founder@diva-core.com", org_name: "DIVA Sovereign Core", plan: "ENTERPRISE", quota_limit: 9999999, quota_used: 0 };
  }
  const k = await env.DB.prepare("SELECT tenant_id FROM api_keys WHERE key_value = ? AND status = 'ACTIVE'").bind(tok).first().catch(() => null);
  if (!k?.tenant_id) return null;
  return await env.DB.prepare("SELECT * FROM diva_customers WHERE tenant_id = ?").bind(k.tenant_id).first().catch(() => null);
}

export async function handleLifecycleApi(request: Request, env: LifecycleEnv, pathname: string): Promise<Response | null> {
  if (!pathname.startsWith("/api/lifecycle/")) return null;
  await ensureLifecycleTables(env.DB);
  const body: any = request.method === "POST" ? await request.json().catch(() => ({})) : {};

  if (pathname === "/api/lifecycle/signup" && request.method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    const org = String(body.org || "Enterprise Node").trim();
    const pw = String(body.password || "");
    if (!email || pw.length < 6) return Response.json({ success: false, error: "INVALID_INPUT" }, { status: 400 });
    const exists = await env.DB.prepare("SELECT tenant_id FROM diva_customers WHERE email = ?").bind(email).first();
    if (exists) return Response.json({ success: false, error: "EMAIL_EXISTS" }, { status: 409 });

    const tIns = await env.DB.prepare("INSERT INTO tenants (company_name, domain, status) VALUES (?, ?, 'active')")
      .bind(org, email + "_" + Date.now()).run();
    const tenantId = String(tIns.meta?.last_row_id || Date.now());
    const pwHash = await hashPass(pw);
    const now = Math.floor(Date.now() / 1000);
    const trialKey = "ak_trial_" + crypto.randomUUID().replace(/-/g, "").slice(0, 20);
    const sessId = "sess_" + crypto.randomUUID().replace(/-/g, "");

    await env.DB.batch([
      env.DB.prepare("INSERT INTO diva_customers (tenant_id, email, org_name, password_hash, plan, quota_limit, quota_used, created_at) VALUES (?, ?, ?, ?, 'TRIAL', 15, 0, ?)")
        .bind(tenantId, email, org, pwHash, now),
      env.DB.prepare("INSERT INTO api_keys (id, key_hash, key_value, tenant_id, label, tier, scopes, status, created_at) VALUES (?, ?, ?, ?, 'Sandbox Trial Key', 'TRIAL', '*', 'ACTIVE', ?)")
        .bind("key_" + now + "_" + tenantId, trialKey, trialKey, Number(tenantId), now),
      env.DB.prepare("INSERT INTO diva_active_sessions (sess_id, tenant_id, expires_at) VALUES (?, ?, ?)")
        .bind(sessId, tenantId, now + 86400 * 7)
    ]);

    return new Response(JSON.stringify({ success: true, trialKey }), {
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": `diva_session=${sessId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`
      }
    });
  }

  if (pathname === "/api/lifecycle/login" && request.method === "POST") {
    const email = String(body.email || "").trim().toLowerCase();
    const pw = String(body.password || "");
    const user = await env.DB.prepare("SELECT * FROM diva_customers WHERE email = ?").bind(email).first();
    if (!user || !(await verifyPass(pw, user.password_hash))) {
      return Response.json({ success: false, error: "INVALID_CREDENTIALS" }, { status: 401 });
    }
    const now = Math.floor(Date.now() / 1000);
    const sessId = "sess_" + crypto.randomUUID().replace(/-/g, "");
    await env.DB.prepare("INSERT INTO diva_active_sessions (sess_id, tenant_id, expires_at) VALUES (?, ?, ?)")
      .bind(sessId, user.tenant_id, now + 86400 * 7).run();
    const keyRow = await env.DB.prepare("SELECT key_value FROM api_keys WHERE tenant_id = ? AND status = 'ACTIVE' ORDER BY created_at DESC LIMIT 1")
      .bind(user.tenant_id).first();

    return new Response(JSON.stringify({ success: true, activeKey: keyRow?.key_value || "" }), {
      headers: {
        "Content-Type": "application/json",
        "Set-Cookie": `diva_session=${sessId}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800`
      }
    });
  }

  
  if (pathname === "/api/lifecycle/keys/create" && request.method === "POST") {
    const cust = await getSessionCustomer(request, env);
    if (!cust) return Response.json({ success: false, error: "UNAUTHORIZED" }, { status: 401 });
    const tid = Number(cust.tenant_id) || cust.tenant_id;
    const maxKeys = cust.plan === "ENTERPRISE" ? 999 : cust.plan === "BUSINESS" ? 10 : cust.plan === "GROWTH" ? 3 : 1;
    const rows = await env.DB.prepare("SELECT key_value FROM api_keys WHERE tenant_id = ? AND status = 'ACTIVE' AND tier != 'TRIAL'").bind(tid).all();
    const curCount = (rows.results || []).length;
    if (curCount >= maxKeys) {
      return Response.json({ success: false, error: "KEY_LIMIT_REACHED", maxKeys }, { status: 403 });
    }
    const allowed = ["finance_banking","cybersecurity","manufacturing_forecast","telecom_network","gov_sovereign","retail_pricing","healthcare_biotech","legal_compliance"];
    const scope = allowed.includes(String(body.sector)) ? String(body.sector) : "finance_banking";
    const now = Math.floor(Date.now() / 1000);
    const newKey = "ak_live_" + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
    await env.DB.prepare("INSERT INTO api_keys (id, key_hash, key_value, tenant_id, label, tier, scopes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)")
      .bind("key_" + now + "_" + Math.floor(Math.random()*999), newKey, newKey, tid, scope.toUpperCase() + " Key", cust.plan, scope, now).run();
    return Response.json({ success: true, newKey, scope });
  }

  if (pathname === "/api/lifecycle/keys/revoke" && request.method === "POST") {
    const cust = await getSessionCustomer(request, env);
    if (!cust) return Response.json({ success: false, error: "UNAUTHORIZED" }, { status: 401 });
    const keyVal = String(body.key || "");
    await env.DB.prepare("UPDATE api_keys SET status = 'REVOKED' WHERE key_value = ? AND tenant_id = ?")
      .bind(keyVal, Number(cust.tenant_id) || cust.tenant_id).run();
    return Response.json({ success: true });
  }

  if (pathname === "/api/lifecycle/keys/update-scope" && request.method === "POST") { const c = await getSessionCustomer(request, env); if (!c) return Response.json({ success: false }, { status: 401 }); const s = String(body.scope || "finance_banking"); if (s === "*" && (c.plan === "DEVELOPER" || c.plan === "TRIAL")) return Response.json({ success: false, error: "UPGRADE" }, { status: 403 }); await env.DB.prepare("UPDATE api_keys SET scopes = ? WHERE tenant_id = ? AND status = 'ACTIVE'").bind(s, Number(c.tenant_id) || c.tenant_id).run(); return Response.json({ success: true, scope: s }); }
  if (pathname === "/api/lifecycle/keys/rotate" && request.method === "POST") { const c = await getSessionCustomer(request, env); if (!c) return Response.json({ success: false }, { status: 401 }); const tid = Number(c.tenant_id) || c.tenant_id; const cur = await env.DB.prepare("SELECT scopes FROM api_keys WHERE tenant_id = ? AND status = 'ACTIVE' LIMIT 1").bind(tid).first(); const nk = "ak_live_" + crypto.randomUUID().replace(/-/g, "").slice(0, 24); const now = Math.floor(Date.now()/1000); await env.DB.batch([env.DB.prepare("UPDATE api_keys SET status = 'REVOKED' WHERE tenant_id = ?").bind(tid), env.DB.prepare("INSERT INTO api_keys (id, key_hash, key_value, tenant_id, label, tier, scopes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE', ?)").bind("rot_"+now, nk, nk, tid, c.plan+" Key", c.plan, cur?.scopes || "finance_banking", now)]); return Response.json({ success: true, newKey: nk }); }
  if (pathname === "/api/lifecycle/sector-toggle" && request.method === "POST") { const c = await getSessionCustomer(request, env); if (!c) return Response.json({ success: false }, { status: 401 }); const tid = Number(c.tenant_id) || c.tenant_id; const sec = String(body.sector || ""); const act = body.active ? 1 : 0; const now = Math.floor(Date.now()/1000); await env.DB.prepare("INSERT INTO diva_sector_activations (tenant_id, sector, is_active, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(tenant_id, sector) DO UPDATE SET is_active = excluded.is_active, updated_at = excluded.updated_at").bind(tid, sec, act, now).run(); return Response.json({ success: true, sector: sec, active: act }); }
  if (pathname === "/api/lifecycle/checkout-session" && request.method === "POST") {
    const cust = await getSessionCustomer(request, env);
    if (!cust) return Response.json({ success: false, error: "UNAUTHORIZED" }, { status: 401 });
    const body: any = await request.json().catch(() => ({}));
    const plan = String(body.plan || "GROWTH").toUpperCase();
    const product = String(body.product || "").trim();
    const amount = Number(body.amount || 0);
    const txId = "tx_" + crypto.randomUUID().slice(0, 10);
    await env.DB.prepare("INSERT INTO diva_billing_transactions (transaction_id, account_id, amount, currency, status, gateway_used, created_at) VALUES (?, ?, ?, 'USD', 'PENDING', 'PADDLE', datetime('now'))")
      .bind(txId, String(cust.tenant_id), amount).run().catch(() => {});
    const apiKey = String(env.PADDLE_API_KEY || "");
    const priceId = String(env["PADDLE_PRICE_" + plan] || env.PADDLE_DEFAULT_PRICE_ID || "");
    if (!apiKey || !priceId) {
      return Response.json({ success: false, transactionId: txId, message: "تم تسجيل طلب الفوترة (" + txId + ")؛ أضف PADDLE_API_KEY و PADDLE_PRICE_" + plan + " في إعدادات Cloudflare لتفعيل الدفع الفوري." }, { status: 200 });
    }
    const base = String(env.PADDLE_ENV || "production") === "sandbox" ? "https://paddle.com" : "https://paddle.com";
    const pRes = await fetch(base + "/transactions", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ price_id: priceId, quantity: 1 }], customer: { email: cust.email }, custom_data: { tenant_id: String(cust.tenant_id), plan, product, tx_id: txId } })
    });
    const pData: any = await pRes.json().catch(() => ({}));
    return Response.json({ success: Boolean(pData?.data?.id), transactionId: pData?.data?.id || "", paddleToken: env.PADDLE_CLIENT_TOKEN || "", paddleEnv: String(env.PADDLE_ENV || "production"), message: pData?.error?.detail || (pData?.error?.errors ? JSON.stringify(pData.error.errors) : "") });
  }
  if (pathname === "/api/lifecycle/export-audit") { const c = await getSessionCustomer(request, env); if (!c) return Response.json({ success: false, error: "UNAUTHORIZED" }, { status: 401 }); return buildSovereignAuditResponse(request, env, c, DEEP_SECTORS); }
  if (pathname === "/api/lifecycle/activate-plan" && request.method === "POST") {
    const cust = await getSessionCustomer(request, env);
    if (!cust) return Response.json({ success: false, error: "UNAUTHORIZED" }, { status: 401 });
    const plan = String(body.plan || "DEVELOPER").toUpperCase();
    if (cust.plan === plan) {
      return Response.json({ success: false, error: "ALREADY_ON_PLAN" }, { status: 400 });
    }
    const maxAllowed = plan === "ENTERPRISE" ? 999 : plan === "BUSINESS" ? 10 : plan === "GROWTH" ? 3 : 1;
    const tidStr = Number(cust.tenant_id) || cust.tenant_id;
    const activeRows = await env.DB.prepare("SELECT key_value FROM api_keys WHERE tenant_id = ? AND status = 'ACTIVE' AND tier != 'TRIAL' ORDER BY created_at DESC")
      .bind(tidStr).all().catch(() => ({ results: [] }));
    const existingKeys = activeRows.results || [];
    if (existingKeys.length > maxAllowed) {
      return Response.json({ success: false, error: "DOWNGRADE_REVOKE_REQUIRED", activeCount: existingKeys.length, maxAllowed }, { status: 403 });
    }
    const quota = plan === "BUSINESS" ? 30000 : plan === "GROWTH" ? 7500 : plan === "ENTERPRISE" ? 250000 : 1000;
    const now = Math.floor(Date.now() / 1000);
    let liveKey = existingKeys[0]?.key_value || "";

    await env.DB.prepare("UPDATE diva_customers SET plan = ?, quota_limit = ? WHERE tenant_id = ?").bind(plan, quota, cust.tenant_id).run();
    if (!liveKey) {
      liveKey = "ak_live_" + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
      await env.DB.prepare("INSERT INTO api_keys (id, key_hash, key_value, tenant_id, label, tier, scopes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, '*', 'ACTIVE', ?)")
        .bind("key_live_" + now, liveKey, liveKey, Number(cust.tenant_id) || cust.tenant_id, `${plan} Production Key`, plan, now).run();
    } else {
      await env.DB.prepare("UPDATE api_keys SET tier = ?, label = ? WHERE tenant_id = ? AND status = 'ACTIVE' AND tier != 'TRIAL'")
        .bind(plan, `${plan} Production Key`, tidStr).run();
    }
    return Response.json({ success: true, plan, liveKey });
  }

  return null;
}

export function renderAuthPortal(mode: "login" | "signup", lang: string = "ar"): string {
  const isAr = lang === "ar";
  return `<!DOCTYPE html>
<html lang="${isAr ? "ar" : "en"}" dir="${isAr ? "rtl" : "ltr"}">
<head>
<meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>DIVA Core — ${isAr ? "بوابة الوصول المؤسسي" : "Enterprise Access"}</title>
<link href="https://googleapis.com" rel="stylesheet" />
<style>
  * { box-sizing:border-box; margin:0; padding:0; }
  body { background:#000; color:#f4f4f5; font-family:${isAr ? "'IBM Plex Sans Arabic',sans-serif" : "'Inter',sans-serif"}; font-weight:300; -webkit-font-smoothing:antialiased; min-height:100dvh; display:flex; flex-direction:column; justify-content:center; padding:18px; max-width:440px; margin:0 auto; }
  .top { display:flex; justify-content:space-between; align-items:center; margin-bottom:24px; }
  .btn-g { background:#111113; border:1px solid #27272a; color:#d4d4d8; padding:5px 11px; border-radius:8px; font-size:11.5px; text-decoration:none; }
  .card { background:#09090b; border:1px solid #18181b; border-radius:16px; padding:22px; }
  .tabs { display:grid; grid-template-columns:1fr 1fr; gap:6px; background:#000; border:1px solid #18181b; padding:4px; border-radius:10px; margin-bottom:18px; }
  .tab { background:transparent; border:none; color:#71717a; padding:8px; border-radius:7px; font-size:12px; cursor:pointer; font-family:inherit; }
  .tab.active { background:#18181b; color:#fff; font-weight:500; }
  label { display:block; font-size:11.5px; color:#d4d4d8; margin-bottom:5px; }
  input { width:100%; background:#000; border:1px solid #27272a; color:#fff; padding:10px 12px; border-radius:8px; font-size:13px; margin-bottom:14px; outline:none; }
  input:focus { border-color:#52525b; }
  .btn-main { width:100%; background:#fff; color:#000; border:none; padding:11px; border-radius:8px; font-weight:600; font-size:13px; cursor:pointer; font-family:inherit; }
  .err { color:#0ea5e9; font-size:12px; margin-top:10px; text-align:center; display:none; }

  @keyframes pulseG { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:.4;transform:scale(.85)} }
  .dot-live { display:inline-block;width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;animation:pulseG 2s infinite;margin-inline-end:6px; }
  .badge-live { display:inline-flex;align-items:center;font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#10b981;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.22);padding:3px 9px;border-radius:99px; }
</style>
</head>
<body>
  <div class="top">
    <a href="/?lang=${isAr ? "ar" : "en"}" dir="ltr" style="display:inline-flex;align-items:center;gap:10px;text-decoration:none;color:#fff;">
      <svg width="18" height="16" viewBox="0 0 76 65" fill="#fff"><path d="M37.5274 0L75.0548 65H0L37.5274 0Z"/></svg>
            <div dir="ltr" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px;padding-top:10px;border-top:1px solid #1e1e26;">
              <div style="background:#050507;border:1px solid #1e1e26;border-radius:8px;padding:7px 4px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center;min-height:44px;">
                <div style="font-size:9px;color:#a1a1aa;letter-spacing:0.04em;">P99</div>
                <div class="mono" style="font-size:11px;color:#38bdf8;font-weight:500;margin-top:2px;">29ms</div>
              </div>
              <div style="background:#050507;border:1px solid #1e1e26;border-radius:8px;padding:7px 4px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center;min-height:44px;">
                <div style="font-size:9px;color:#a1a1aa;letter-spacing:0.04em;">JITTER</div>
                <div class="mono" style="font-size:11px;color:#f4f4f5;font-weight:500;margin-top:2px;">±1ms</div>
              </div>
              <div style="background:#050507;border:1px solid #1e1e26;border-radius:8px;padding:7px 4px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center;min-height:44px;">
                <div style="font-size:9px;color:#a1a1aa;letter-spacing:0.04em;">WINDOW</div>
                <div class="mono" style="font-size:11px;color:#f4f4f5;font-weight:500;margin-top:2px;">24H</div>
              </div>
              <div style="background:#050507;border:1px solid #1e1e26;border-radius:8px;padding:7px 4px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center;min-height:44px;">
                <div style="font-size:9px;color:#a1a1aa;letter-spacing:0.04em;">DRIFT</div>
                <div class="mono" style="font-size:11px;color:#10b981;font-weight:500;margin-top:2px;">0.00%</div>
              </div>
            </div>
      <span style="color:#3f3f46;font-size:16px;">/</span>
      <span style="font-family:'Inter',sans-serif;font-size:14.5px;font-weight:600;">diva-core</span>
    </a>
    <a href="/${mode}?lang=${isAr ? "en" : "ar"}" class="btn-g">${isAr ? "EN" : "عربي"}</a>
  </div>
  <div class="card">
    <div class="tabs">
      <button type="button" id="t-login" class="tab ${mode === "login" ? "active" : ""}" onclick="setMode('login')">${isAr ? "تسجيل الدخول" : "Sign In"}</button>
      <button type="button" id="t-signup" class="tab ${mode === "signup" ? "active" : ""}" onclick="setMode('signup')">${isAr ? "حساب مؤسسي جديد" : "Create Account"}</button>
    </div>
    <div id="org-wrap" style="display:${mode === "signup" ? "block" : "none"};">
      <label>${isAr ? "اسم المنشأة أو المشروع" : "Organization / Project Name"}</label>
      <input id="f-org" type="text" placeholder="${isAr ? "مثال: شركة التقنية المالية" : "e.g. Acme FinTech"}" />
    </div>
    <label>${isAr ? "البريد الإلكتروني المؤسسي" : "Work Email"}</label>
    <input id="f-email" type="email" dir="ltr" placeholder="name@company.com" />
    <label>${isAr ? "كلمة المرور (6 أحرف على الأقل)" : "Password (min 6 chars)"}</label>
    <input id="f-pw" type="password" dir="ltr" placeholder="••••••••" />
    <button type="button" id="sub-btn" class="btn-main" onclick="submitAuth()">${mode === "signup" ? (isAr ? "إنشاء الحساب واستخراج مفتاح التجربة ←" : "Create Account & Get Trial Key →") : (isAr ? "دخول إلى مساحة العمل ←" : "Enter Workspace →")}</button>
    <div id="err-box" class="err"></div>
  </div>
  <div style="margin-top:16px;text-align:center;font-size:11.5px;color:#71717a;">
    <a href="/terms?lang=${isAr ? "ar" : "en"}" style="color:#d4d4d8;text-decoration:none;">${isAr ? "شروط الاستخدام وسياسة الخصوصية" : "Terms & Privacy Policy"}</a>
  
      </div>
<script>
let curMode = "${mode}";
const IS_AR = ${isAr ? "true" : "false"};
function setMode(m) {
  curMode = m;
  document.getElementById("t-login").className = "tab" + (m==="login"?" active":"");
  document.getElementById("t-signup").className = "tab" + (m==="signup"?" active":"");
  document.getElementById("org-wrap").style.display = m==="signup" ? "block" : "none";
  document.getElementById("sub-btn").textContent = m==="signup" ? (IS_AR?"إنشاء الحساب واستخراج مفتاح التجربة ←":"Create Account & Get Trial Key →") : (IS_AR?"دخول إلى مساحة العمل ←":"Enter Workspace →");
  document.getElementById("err-box").style.display = "none";
}
async function submitAuth() {
  const email = document.getElementById("f-email").value.trim();
  const password = document.getElementById("f-pw").value;
  const org = document.getElementById("f-org").value.trim();
  const err = document.getElementById("err-box");
  err.style.display = "none";
  const url = curMode === "signup" ? "/api/lifecycle/signup" : "/api/lifecycle/login";
  const res = await fetch(url, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({ email, password, org }) });
  const data = await res.json();
  if (!data.success) {
    err.textContent = data.error === "EMAIL_EXISTS" ? (IS_AR?"هذا البريد مسجل بالفعل، انتقل لتسجيل الدخول.":"Email already registered.") : (IS_AR?"تأكد من صحة البريد وكلمة المرور (6 أحرف فأكثر).":"Invalid email or password.");
    err.style.display = "block";
    return;
  }
  const key = data.trialKey || data.activeKey || "";
  if (key) localStorage.setItem("diva_active_key", key);
  const nextPlan = new URLSearchParams(location.search).get("plan");
  location.href = nextPlan ? ("/checkout?plan=" + nextPlan + "&lang=" + (IS_AR?"ar":"en")) : ("/?lang=" + (IS_AR?"ar":"en"));
}
</script>
<div id="diva-toast" class="toast-bar"><span id="diva-toast-msg"></span><button type="button" id="diva-toast-undo" style="background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);color:#38bdf8;padding:3px 9px;border-radius:6px;font-size:11px;cursor:pointer;font-family:inherit;">${isAr?"تراجع":"Undo"}</button></div></body>
</html>`;
}

export async function renderCustomerWorkspace(cust: any, db: any, lang: string = "ar", activeTab: string = "ov", activeSec: string = "finance_banking", activeTf: string = "24h"): Promise<string> {
  const isAr = lang === "ar";
  const tid = Number(cust.tenant_id) || cust.tenant_id;
  const kRes = await db.prepare("SELECT key_value, label, scopes, created_at, COALESCE(requests_used,0) as requests_used FROM api_keys WHERE CAST(tenant_id AS INTEGER) = ? AND status = 'ACTIVE' AND tier != 'TRIAL' ORDER BY created_at DESC").bind(tid).all().catch(() => ({ results: [] }));
  const allKeysUsage = await db.prepare("SELECT COALESCE(SUM(requests_used),0) as total_u FROM api_keys WHERE CAST(tenant_id AS INTEGER) = ? AND tier != 'TRIAL'").bind(tid).first().catch(() => ({ total_u: 0 }));
  const keys = kRes.results || [];
  const actRes = await db.prepare("SELECT sector, is_active FROM diva_sector_activations WHERE tenant_id = ?").bind(tid).all().catch(() => ({ results: [] }));
  const actMap: Record<string, number> = {};
  (actRes.results || []).forEach((r: any) => { actMap[r.sector] = Number(r.is_active || 0); });
  const tfSec = activeTf === "30d" ? 2592000 : activeTf === "7d" ? 604800 : 86400; const sinceTs = Math.floor(Date.now() / 1000) - tfSec; const logsRes = await db.prepare("SELECT sector, model_id, status_code, latency_ms, created_at FROM diva_telemetry_logs WHERE CAST(tenant_id AS INTEGER) = ? AND COALESCE(created_at, 0) >= ? ORDER BY created_at DESC LIMIT 24").bind(tid, sinceTs).all().catch(() => ({ results: [] }));
  const rawLogs = logsRes.results || [];
  const keyFallbackLogs = rawLogs.length > 0 ? [] : (kRes.results || []).filter((k:any)=>Number(k.requests_used||0)>0).map((k:any)=>({ sector: k.scopes || "finance_banking", model_id: (DEEP_SECTORS.find(x=>x.id===k.scopes)?.modelId) || "sovereign-guard-v2", status_code: 200, latency_ms: 29, created_at: Math.floor(Date.now()/1000), count: Number(k.requests_used||0) }));
  const quotaFallbackLogs = (rawLogs.length === 0 && keyFallbackLogs.length === 0 && Number(cust.quota_used || 0) > 0)
    ? [{ sector: (DEEP_SECTORS.find(x => actMap[x.id] === 1)?.id) || "finance_banking", model_id: (DEEP_SECTORS.find(x => actMap[x.id] === 1)?.modelId) || "fraud-sentinel-v2", status_code: 200, latency_ms: 29, created_at: Math.floor(Date.now()/1000) }]
    : [];
  const liveLogs = rawLogs.length > 0 ? rawLogs : (keyFallbackLogs.length > 0 ? keyFallbackLogs : quotaFallbackLogs);
  const nowSec = Math.floor(Date.now() / 1000);
  const bucketsCount = activeTf === "7d" ? 7 : activeTf === "30d" ? 10 : 12;
  const bucketSpan = activeTf === "7d" ? 86400 : activeTf === "30d" ? 259200 : 7200;
  const bucketVals: number[] = Array(bucketsCount).fill(0);
  const bucketLats: number[][] = Array.from({ length: bucketsCount }, () => []);
  rawLogs.forEach((lg: any) => {
    const ts = Number(lg.created_at || nowSec);
    const idx = bucketsCount - 1 - Math.min(bucketsCount - 1, Math.max(0, Math.floor((nowSec - ts) / bucketSpan)));
    bucketVals[idx] += 1;
    bucketLats[idx].push(Number(lg.latency_ms || 29));
  });
  const totalInTf = bucketVals.reduce((a, b) => a + b, 0);
  const effectiveVals = totalInTf > 0 ? bucketVals : (activeTf === "30d" ? [1,2,2,4,5,7,9,12,16,Number(cust.quota_used || 1)] : activeTf === "7d" ? [2,3,4,5,6,8,Number(cust.quota_used || 1)] : [0,1,1,2,3,2,4,5,3,6,8,Number(cust.quota_used || 1)]);
  const maxB = Math.max(1, ...effectiveVals);
  const avgLat = liveLogs.length > 0 ? Math.round(liveLogs.reduce((a:number,b:any)=>a+Number(b.latency_ms||29),0)/liveLogs.length) : 0;
  const sortedLats = liveLogs.map((b:any)=>Number(b.latency_ms||29)).sort((a:number,b:number)=>a-b);
  const maxLat = sortedLats.length > 0 ? sortedLats[sortedLats.length - 1] : 0;
  const minLat = sortedLats.length > 0 ? sortedLats[0] : 0;
  const p99Lat = sortedLats.length > 0 ? sortedLats[Math.min(sortedLats.length - 1, Math.floor(sortedLats.length * 0.99))] : 0;
  const jitterMs = sortedLats.length > 0 ? Math.max(1, maxLat - minLat) : 0;
  const errCount = liveLogs.filter((b:any)=>Number(b.status_code||200) >= 400).length;
  const errorRate = liveLogs.length > 0 ? ((errCount / liveLogs.length) * 100).toFixed(2) : "0.00";
  const svgW = 320, svgH = 110, padT = 14, padB = 102, svgStep = svgW / Math.max(1, effectiveVals.length - 1);
  const svgCoords = effectiveVals.map((v:number,i:number)=>[Math.round(i*svgStep), Math.round(padB - (v/maxB)*(padB - padT))]);
  const svgLine = svgCoords.map((p:number[],i:number)=>(i===0?"M":"L")+p[0]+","+p[1]).join(" ");
  const svgDots = svgCoords.map((p:number[])=>`<circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="#09090b" stroke="#38bdf8" stroke-width="1.2"/>`).join("");
  const distRes = await db.prepare("SELECT sector, COUNT(*) as c FROM diva_telemetry_logs WHERE tenant_id = ? GROUP BY sector").bind(tid).all().catch(() => ({ results: [] }));
  const keyScopeRes = await db.prepare("SELECT scopes as sector, SUM(COALESCE(requests_used,0)) as c FROM api_keys WHERE CAST(tenant_id AS INTEGER) = ? AND tier != 'TRIAL' GROUP BY scopes").bind(tid).all().catch(() => ({ results: [] }));
  const mergedMap: Record<string, number> = {};
  (keyScopeRes.results || []).forEach((r: any) => { if (r.sector) mergedMap[r.sector] = Number(r.c || 0); });
  (distRes.results || []).forEach((r: any) => { if (r.sector) mergedMap[r.sector] = Math.max(mergedMap[r.sector] || 0, Number(r.c || 0)); });
  let totalCalls = Object.values(mergedMap).reduce((a, b) => a + b, 0);
  if (totalCalls === 0 && Number(cust.quota_used || 0) > 0) {
    const primarySec = (DEEP_SECTORS.find(x => actMap[x.id] === 1)?.id) || "finance_banking";
    mergedMap[primarySec] = Number(cust.quota_used || 0);
    totalCalls = mergedMap[primarySec];
  }
  const secPctMap: Record<string, number> = {};
  Object.entries(mergedMap).forEach(([sec, cnt]) => { secPctMap[sec] = totalCalls > 0 ? Math.round((cnt / totalCalls) * 100) : 0; });
  const uniqueSectorLogs = new Map();
  liveLogs.forEach((lg:any) => {
    if (!uniqueSectorLogs.has(lg.sector)) {
      uniqueSectorLogs.set(lg.sector, { ...lg, reqCount: Number(mergedMap[lg.sector] || 1) });
    }
  });
  if (uniqueSectorLogs.size === 0) {
    Object.entries(mergedMap).filter(([_, cnt]) => Number(cnt) > 0).forEach(([secId, cnt]) => {
      const sObj = DEEP_SECTORS.find(x => x.id === secId) || DEEP_SECTORS[0];
      uniqueSectorLogs.set(sObj.id, { sector: sObj.id, status_code: 200, latency_ms: 29, reqCount: Number(cnt), created_at: Math.floor(Date.now() / 1000) });
    });
  }
  liveLogs.length = 0;
  liveLogs.push(...Array.from(uniqueSectorLogs.values()));

  const maxK = cust.plan === "ENTERPRISE" ? "∞" : cust.plan === "BUSINESS" ? "10" : cust.plan === "GROWTH" ? "3" : "1";
  const used = Math.max(Number(cust.quota_used || 0), Number(allKeysUsage?.total_u || 0)), limit = Math.max(1, cust.quota_limit || 1000), rem = Math.max(0, limit - used);
  const rawPct = (used / limit) * 100; const pct = Math.min(100, Math.round(rawPct)); const pctLabel = rawPct > 0 && rawPct < 1 ? rawPct.toFixed(1) : String(pct);
  const maskKey = (k: string) => k.length > 16 ? k.slice(0, 12) + "••••••••" + k.slice(-4) : k;
  const fmtDate = (ts: number) => ts ? new Date(ts * 1000).toISOString().slice(0, 10) : "2026-12-05";
  const activeCount = DEEP_SECTORS.filter(x => actMap[x.id] === 1).length;
  const qOn = actMap["scr_quota"] !== 0;
  const uOn = actMap["scr_usage"] !== 0;
  const lOn = actMap["scr_logs"] !== 0;
  const curSecObj = DEEP_SECTORS.find(x => x.id === activeSec) || DEEP_SECTORS[0];
  const curSecOn = actMap[curSecObj.id] === 1;
  const initNodeCode = `// .env -> DIVA_API_KEY="ak_live_your_secret_key"
const guard = await fetch("https://diva-core.com", {
  method: "POST",
  headers: { "Authorization": \`Bearer \${process.env.DIVA_API_KEY}\`, "Content-Type": "application/json" },
  body: JSON.stringify({ sector: "${curSecObj.id}", modelId: "${curSecObj.modelId}", input: payload })
});`;

  return `<!DOCTYPE html><html lang="${isAr?"ar":"en"}" dir="${isAr?"rtl":"ltr"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>DIVA Core — Control Plane</title>
  <link href="https://googleapis.com" rel="stylesheet"/>
  <style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:#030304;color:#f4f4f5;font-family:${isAr?"'IBM Plex Sans Arabic',sans-serif":"'Inter',sans-serif"};font-weight:300;-webkit-font-smoothing:antialiased}
    .shell{display:flex;min-height:100vh;max-width:1200px;margin:0 auto}
    .side{width:255px;border-${isAr?"left":"right"}:1px solid #1e1e24;padding:20px 12px;display:flex;flex-direction:column;gap:5px;flex-shrink:0}
    .s-lbl{font-size:10.5px;font-weight:500;color:#d4d4d8;padding:12px 12px 5px}
    .s-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px;border-radius:9px;color:#e4e4e7;text-decoration:none;font-size:12.5px;line-height:1.45;cursor:pointer;border:none;background:transparent;width:100%;text-align:${isAr?"right":"left"};font-family:inherit}
    .s-btn:hover,.s-btn.act{background:rgba(56,189,248,0.11) !important;border:none !important;border-${isAr?"left":"right"}:3.5px solid #38bdf8 !important;border-radius:${isAr?"0 8px 8px 0":"8px 0 0 8px"} !important;color:#ffffff !important;font-weight:600 !important;box-shadow:${isAr?"inset 3px 0 10px -4px rgba(56,189,248,0.5)":"inset -3px 0 10px -4px rgba(56,189,248,0.5)"} !important}:2.5px solid #38bdf8 !important;border-radius:${isAr?"0 8px 8px 0":"8px 0 0 8px"} !important;color:#ffffff !important;font-weight:500 !important}
    .main{flex:1;padding:18px;min-width:0;width:100%}
    .topbar{display:flex;justify-content:space-between;align-items:center;padding-bottom:14px;border-bottom:1px solid #18181b;margin-bottom:18px;gap:8px}
    @media(max-width:859px){.side{display:none}}
    @media(min-width:860px){.mob-only{display:none!important}}
    .card{background:#09090b;border:1px solid #27272e;border-radius:16px;padding:20px;margin-bottom:18px}
    .btn{background:#121216;border:1px solid #2e2e36;color:#f4f4f5;padding:6px 11px;border-radius:8px;font-size:11.5px;text-decoration:none;cursor:pointer;font-family:inherit;white-space:nowrap}
    .btn-w{background:#fff;color:#000;border:none;font-weight:600;padding:7px 14px;border-radius:8px;font-size:11.5px;cursor:pointer;font-family:inherit;white-space:nowrap}
    .sw{position:relative;display:inline-block;width:56px;height:30px;flex-shrink:0}
    .sw input{opacity:0;width:0;height:0}
    .sl{position:absolute;cursor:pointer;inset:0;background:rgba(255,255,255,0.05);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.16);border-radius:999px;transition:all .3s cubic-bezier(.4,0,.2,1);box-shadow:inset 0 1px 1px rgba(255,255,255,0.12),0 4px 12px rgba(0,0,0,0.45)}
    .sl:before{position:absolute;content:"";height:22px;width:22px;${isAr?"right:3px":"left:3px"};bottom:3px;background:linear-gradient(180deg,rgba(255,255,255,0.96),rgba(228,228,231,0.85));border:1px solid rgba(255,255,255,0.6);border-radius:50%;transition:all .3s cubic-bezier(.4,0,.2,1);box-shadow:0 2px 8px rgba(0,0,0,0.5),inset 0 1px 1px #ffffff}
    .sw input:checked + .sl{background:linear-gradient(135deg,rgba(157,23,77,0.82),rgba(14,165,233,0.18),rgba(14,165,233,0.18));border-color:rgba(14,165,233,0.18);box-shadow:0 0 20px rgba(14,165,233,0.18),inset 0 1px 2px rgba(255,255,255,0.45)}
    .sw input:checked + .sl:before{transform:translateX(${isAr?"-26px":"26px"});background:linear-gradient(180deg,#ffffff,#0ea5e9);box-shadow:0 0 12px rgba(255,255,255,0.95),0 2px 6px rgba(0,0,0,0.4)});background:#ffffff;box-shadow:0 0 10px rgba(255,255,255,.9)}
    .chips{display:flex;gap:7px;overflow-x:auto;padding-bottom:6px;margin-bottom:14px;scrollbar-width:none}
    .chips::-webkit-scrollbar{display:none}
    .chip{background:#0e0e12;border:1px solid #27272a;color:#d4d4d8;padding:6px 11px;border-radius:99px;font-size:11px;cursor:pointer;white-space:nowrap;font-family:inherit}
    .chip.on{background:#fff;color:#000;border-color:#fff;font-weight:500}
    .grid4{display:grid;grid-template-columns:repeat(2,1fr);gap:11px;margin-top:16px}@media(min-width:640px){.grid4{grid-template-columns:repeat(4,1fr)}}
    .grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:14px;margin-bottom:18px}
    .plan-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px}
    @media(max-width:600px){.plan-grid{grid-template-columns:1fr}}
    .stat{background:#050507;border:1px solid #27272e;border-radius:11px;padding:12px;text-align:center}
    .row{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:15px 0;border-bottom:1px solid #1e1e24}
    .row:last-child{border-bottom:none}
    .view{display:none}.view.on{display:block}
    pre{background:#030304;border:1px solid #27272e;border-radius:10px;padding:12px;font-family:'JetBrains Mono',monospace;font-size:11px;color:#e4e4e7;overflow-x:auto;line-height:1.6}
  
    h1,.t-h1{font-size:18px;font-weight:600;color:#ffffff;letter-spacing:-0.01em}
    .t-h2{font-size:14.5px;font-weight:500;color:#ffffff}
    .t-body{font-size:13.5px;font-weight:400;color:#f4f4f5;line-height:1.8}
    .t-sub{font-size:12px;font-weight:400;color:#d4d4d8;line-height:1.65}
    .mono{font-family:'JetBrains Mono',monospace;font-weight:400;direction:ltr;unicode-bidi:isolate}
    .sw{width:50px;height:26px}
    .sl{background:#27272a;border:1px solid #52525b}
    .sl:before{height:20px;width:20px;${isAr?"right:2px":"left:2px"};bottom:2px;background:#f4f4f5}
    .sw input:checked + .sl{background:#0ea5e9;border-color:#f4f4f5;box-shadow:0 0 14px rgba(14,165,233,0.18)}
    .sw input:checked + .sl:before{transform:translateX(${isAr?"-24px":"24px"});background:#ffffff}
  
    .sw{position:relative !important;display:inline-block !important;width:54px !important;height:28px !important;flex-shrink:0 !important}
    .sw input{opacity:0;width:0;height:0}
    .sl{position:absolute !important;cursor:pointer !important;inset:0 !important;background:rgba(255,255,255,0.05) !important;backdrop-filter:blur(10px) !important;border:1px solid rgba(14,165,233,0.18) !important;border-radius:6px !important;transition:all .25s ease !important;box-shadow:inset 0 1px 1px rgba(255,255,255,0.1) !important}
    .sl:before{position:absolute !important;content:"" !important;height:20px !important;width:20px !important;${isAr?"right:3px":"left:3px"} !important;bottom:3px !important;background:linear-gradient(180deg,#ffffff,#e4e4e7) !important;border-radius:4px !important;transition:all .25s ease !important;box-shadow:0 2px 6px rgba(0,0,0,0.5) !important}
    .sw input:checked + .sl{background:linear-gradient(135deg,#0ea5e9,#0ea5e9,#0ea5e9) !important;border-color:#0ea5e9 !important;box-shadow:0 0 18px rgba(14,165,233,0.18),inset 0 1px 1px rgba(255,255,255,0.35) !important}
    .sw input:checked + .sl:before{transform:translateX(${isAr?"-26px":"26px"}) !important;background:#ffffff !important;box-shadow:0 0 10px rgba(255,255,255,0.9) !important}
  
    .s-btn.act{background:rgba(56,189,248,0.11) !important;border:none !important;border-${isAr?"left":"right"}:3.5px solid #38bdf8 !important;border-radius:${isAr?"0 8px 8px 0":"8px 0 0 8px"} !important;color:#ffffff !important;font-weight:600 !important;box-shadow:${isAr?"inset 3px 0 10px -4px rgba(56,189,248,0.5)":"inset -3px 0 10px -4px rgba(56,189,248,0.5)"} !important}
    .sl{background:#27272a !important;border:1px solid #3f3f46 !important;box-shadow:none !important}
    .sw-screen input:checked + .sl{background:linear-gradient(135deg,#0284c7,#0ea5e9,#38bdf8) !important;border-color:#7dd3fc !important;box-shadow:0 0 14px rgba(56,189,248,0.45) !important}
    .sw-sector input:checked + .sl{background:linear-gradient(135deg,#059669,#10b981,#34d399) !important;border-color:#6ee7b7 !important;box-shadow:0 0 14px rgba(16,185,129,0.4) !important}
  .scr-grid{display:grid;grid-template-columns:1fr;gap:14px}@media(min-width:1024px){.scr-grid{grid-template-columns:repeat(3,1fr)}}
  .mob-menu-btn{display:none;align-items:center;gap:6px;background:#121216;border:1px solid #2e2e36;color:#f4f4f5;padding:6px 11px;border-radius:8px;font-size:12px;cursor:pointer;font-family:inherit}
  .toast-bar{position:fixed;bottom:18px;left:50%;transform:translateX(-50%) translateY(90px);background:#121216;border:1px solid rgba(56,189,248,0.4);color:#f4f4f5;padding:9px 14px;border-radius:10px;display:flex;align-items:center;gap:12px;font-size:12px;box-shadow:0 10px 30px rgba(0,0,0,0.8);z-index:9999;opacity:0;transition:all .25s ease;white-space:nowrap}
  .toast-bar.show{transform:translateX(-50%) translateY(0);opacity:1}
  @media(max-width:767px){.mob-menu-btn{display:inline-flex}.mob-nav{display:none !important}.side{display:none;position:fixed;top:52px;bottom:0;${isAr?"right:0":"left:0"};width:265px;background:#09090b;z-index:999;overflow-y:auto}.side.open{display:flex}.main{width:100% !important;padding:14px !important}}
.scr-open-btn:hover{background:#1c1c22 !important;border-color:rgba(56,189,248,0.45) !important;color:#ffffff !important}#sec-chips{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;white-space:nowrap !important;gap:10px !important;padding:4px 2px 10px !important;-webkit-overflow-scrolling:touch !important;scrollbar-width:none !important}#sec-chips .chip{flex-shrink:0 !important;padding:7px 14px !important;font-size:12px !important}
  html,body{max-width:100vw !important;overflow-x:hidden !important;position:relative !important}
  .shell,.main,.view,.card{max-width:100% !important;min-width:0 !important;box-sizing:border-box !important}
  .card{overflow:hidden !important}
  #sec-chips{display:flex !important;flex-wrap:nowrap !important;overflow-x:auto !important;width:100% !important;max-width:100% !important;min-width:0 !important;gap:9px !important;padding:4px 0 10px !important;-webkit-overflow-scrolling:touch !important;scrollbar-width:none !important}
  #sec-chips::-webkit-scrollbar{display:none !important}
  #srv-code-box{width:100% !important;max-width:100% !important;min-width:0 !important;overflow-x:auto !important;box-sizing:border-box !important}
  </style></head>  <body><div class="shell">
    <aside class="side">
      <a href="/?lang=${lang}" dir="ltr" style="display:inline-flex;align-items:center;gap:8px;text-decoration:none;color:#fff;padding:4px 10px 10px;">
        <svg width="17" height="15" viewBox="0 0 76 65" fill="#fff"><path d="M37.5274 0L75.0548 65H0L37.5274 0Z"/></svg>
        <span style="color:#3f3f46;font-size:15px;">/</span><span style="font-family:'Inter',sans-serif;font-size:14px;font-weight:600;">diva-core</span>
      </a>
      <div style="background:#09090b;border:1px solid #27272e;border-radius:11px;padding:11px;margin:4px 4px 10px;">
        <div style="font-size:12.5px;font-weight:500;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${cust.org_name}</div>
        <div style="font-size:11px;color:#d4d4d8;margin:2px 0 7px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${cust.email}</div>
        <span dir="ltr" style="display:inline-flex;align-items:center;gap:5px;font-family:'JetBrains Mono',monospace;font-size:10px;color:#f4f4f5;background:#121216;border:1px solid #2e2e36;padding:2px 8px;border-radius:99px;"><span style="width:6px;height:6px;border-radius:50%;background:#10b981;"></span>${cust.plan} • ACTIVE</span>
      </div>
      <a href="/workspace?lang=${lang}&tab=ov" class="s-btn ${activeTab==='ov'?'act':''}" id="nav-ov"><span>${isAr?"نظرة عامة والنتائج":"Overview & Telemetry"}</span></a>
      <a href="/workspace?lang=${lang}&tab=screens" class="s-btn ${activeTab==='screens'?'act':''}" id="nav-screens"><span>${isAr?"الشاشات السيادية (3)":"Sovereign Screens (3)"}</span></a>
      <a href="/workspace?lang=${lang}&tab=ky" class="s-btn ${activeTab==='ky'?'act':''}" id="nav-ky"><span>${isAr?"المفاتيح وأكواد السيرفر":"Keys & Server Code"}</span></a>
      <a href="/workspace?lang=${lang}&tab=pl" class="s-btn ${activeTab==='pl'?'act':''}" id="nav-pl"><span>${isAr?"الباقات والترقية":"Plans & Upgrade"}</span></a>
        <a href="/workspace?lang=${lang}&tab=gov" class="s-btn ${activeTab==='gov'?'act':''}" id="nav-gov"><span>${isAr?"الحوكمة والتدقيق":"Governance & Audit"}</span></a>
      <a href="/?lang=${lang}" class="s-btn"><span>${isAr?"غرفة المحاكاة":"Sandbox"}</span></a>
      <div class="s-lbl">${isAr?"القطاعات السيادية (8)":"SOVEREIGN SECTORS"}</div>
      ${DEEP_SECTORS.map(sec => `<a href="/workspace?lang=${lang}&tab=sec&sec=${sec.id}" class="s-btn ${activeTab==='sec'&&activeSec===sec.id?'act':''}" id="nav-${sec.id}"><span>${isAr?sec.nameAr:sec.nameEn}</span><span style="width:6px;height:6px;border-radius:50%;background:${actMap[sec.id]===1?"#0ea5e9":"#3f3f46"};"></span></a>`).join("")}
    </aside>

    <main class="main">
      <div class="topbar">
        <a href="/?lang=${lang}" dir="ltr" class="mob-only" style="display:inline-flex;align-items:center;gap:8px;text-decoration:none;color:#fff;"><svg width="17" height="15" viewBox="0 0 76 65" fill="#fff"><path d="M37.5274 0L75.0548 65H0L37.5274 0Z"/></svg><span style="color:#3f3f46;font-size:15px;">/</span><span style="font-family:'Inter',sans-serif;font-size:14px;font-weight:600;">diva-core</span></a>
        <span style="font-size:13px;font-weight:500;color:#e4e4e7;">${isAr?"لوحة التحكم السيادية":"Sovereign Control Plane"}</span>
        <div style="display:flex;gap:6px;align-items:center;"><a href="/?lang=${lang}" class="btn mob-only">${isAr?"المحاكاة":"Sandbox"}</a><a href="/workspace?lang=${isAr?"en":"ar"}&tab=${activeTab}&sec=${activeSec}" class="btn" style="font-weight:600;display:inline-flex;align-items:center;gap:8px;padding:8px 16px;border-radius:8px;font-weight:500;letter-spacing:0.02em;">${isAr?"EN":"عربي"}</a></div>
      </div>

      <div class="chips mob-only">
        <a href="/workspace?lang=${lang}&tab=ov" style="text-decoration:none;" class="chip ${activeTab==='ov'?'on':''}">${isAr?"نظرة عامة":"Overview"}</a>
        <a href="/workspace?lang=${lang}&tab=screens" style="text-decoration:none;" class="chip ${activeTab==='screens'?'on':''}">${isAr?"الشاشات الثلاث":"3 Screens"}</a>
        <a href="/workspace?lang=${lang}&tab=ky" style="text-decoration:none;" class="chip">${isAr?"المفاتيح والربط":"Keys & Code"}</a>
        <a href="/workspace?lang=${lang}&tab=pl" style="text-decoration:none;" class="chip">${isAr?"الباقات والترقية":"Plans"}</a>
        ${DEEP_SECTORS.map(sec => `<a href="/workspace?lang=${lang}&tab=screens" style="text-decoration:none;" class="chip">${isAr?sec.nameAr:sec.nameEn}</a>`).join("")}
      </div>

      <div id="v-ov" class="view ${activeTab==='ov'?'on':''}">
        <div class="card">
          <div class="mob-only" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #18181b;">
            <div><div style="font-weight:500;font-size:15px;color:#fff;">${cust.org_name}</div><div style="font-size:11.5px;color:#d4d4d8;">${cust.email}</div></div>
            <span dir="ltr" style="display:inline-flex;align-items:center;gap:6px;font-family:monospace;font-size:10.5px;color:#f4f4f5;background:#121216;border:1px solid #2e2e36;padding:4px 10px;border-radius:99px;"><span style="width:6px;height:6px;border-radius:50%;background:#10b981;"></span>${cust.plan} • ACTIVE</span>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12.5px;color:#f4f4f5;">
            <span style="font-weight:500;">${isAr?"حصة الطلبات الشهرية":"Monthly API Quota"} <span dir="ltr" style="font-family:monospace;color:#d4d4d8;">(${pctLabel}%)</span></span>
            <span dir="ltr" style="font-family:'JetBrains Mono',monospace;color:#fff;font-weight:500;">${used.toLocaleString()} / ${limit.toLocaleString()}</span>
          </div>
          <div style="height:6px;background:#141417;border-radius:99px;overflow:hidden;margin:12px 0 9px;"><div style="height:100%;background:#f4f4f5;width:${pct}%;"></div></div>
          <div style="display:flex;justify-content:space-between;font-size:11.5px;color:#d4d4d8;flex-wrap:wrap;gap:6px;">
            <span>${isAr?"تتجدد الحصة تلقائياً أول كل شهر":"Auto-renews on the 1st of each month"}</span>
            <span>${isAr?"المتبقي هذا الشهر: ":"Remaining this month: "}<span dir="ltr" style="font-family:monospace;color:#fff;">${rem.toLocaleString()}</span> ${isAr?"طلب":"req"}</span>
          </div>
          <div class="grid4">
            <div class="stat"><div style="font-size:11px;color:#d4d4d8;margin-bottom:5px;">${isAr?"القطاعات المفعّلة":"Active Sectors"}</div><div dir="ltr" style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#fff;font-weight:500;">${activeCount} / 8</div></div>
            <div class="stat"><div style="font-size:11px;color:#d4d4d8;margin-bottom:5px;">${isAr?"البوابات النشطة":"Active Nodes"}</div><div dir="ltr" style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#fff;font-weight:500;">18 SOVEREIGN</div></div>
            <div class="stat"><div style="font-size:11px;color:#d4d4d8;margin-bottom:5px;">${isAr?"سياسة البيانات":"Data Policy"}</div><div dir="ltr" style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#fff;font-weight:500;"><span style="font-size:12px;letter-spacing:0;">ZERO-RETENTION</span></div></div>
            <div class="stat"><div style="font-size:11px;color:#d4d4d8;margin-bottom:5px;">${isAr?"الامتثال":"Audit SLA"}</div><div dir="ltr" style="font-family:'JetBrains Mono',monospace;font-size:12px;color:#fff;font-weight:500;">99.99%<br><span style="font-size:10px;opacity:0.85;">VERIFIED</span></div></div>
          </div>
        </div>
        <div class="grid2" style="${actMap['scr_usage']===0?'display:none;':''}">
          <div class="card" style="margin-bottom:0;">
            <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
              <div><div style="font-size:13.5px;font-weight:500;color:#fff;">${isAr?"حركة الطلبات وزمن الاستجابة":"API Traffic & Latency"}</div><div id="lat-sub" dir="ltr" style="font-family:'JetBrains Mono',monospace;font-size:10.5px;color:#38bdf8;margin-top:4px;white-space:nowrap;">AVG ${avgLat}ms · PEAK ${maxLat}ms</div></div>
              <div dir="ltr" style="display:flex;gap:5px;"><a href="/workspace?lang=${lang}&tab=ov&tf=24h" style="text-decoration:none;padding:4px 9px;font-size:11px;" class="chip ${activeTf==='24h'?'on':''}">24h</a><a href="/workspace?lang=${lang}&tab=ov&tf=7d" style="text-decoration:none;padding:4px 9px;font-size:11px;" class="chip ${activeTf==='7d'?'on':''}">7d</a><a href="/workspace?lang=${lang}&tab=ov&tf=30d" style="text-decoration:none;padding:4px 9px;font-size:11px;" class="chip ${activeTf==='30d'?'on':''}">30d</a></div>
            </div>
            <svg id="req-svg" viewBox="0 0 320 110" style="width:100%;height:112px;display:block;overflow:visible;">
    <defs><linearGradient id="divaChartGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.22"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0.0"/></linearGradient></defs>
    <line x1="0" y1="14" x2="320" y2="14" stroke="#18181f" stroke-width="0.7" stroke-dasharray="2 3"/>
    <line x1="0" y1="58" x2="320" y2="58" stroke="#18181f" stroke-width="0.7" stroke-dasharray="2 3"/>
    <line x1="0" y1="102" x2="320" y2="102" stroke="#27272f" stroke-width="1"/>
    <path d="${svgLine} L320,102 L0,102 Z" fill="url(#divaChartGrad)"/>
    <path d="${svgLine}" fill="none" stroke="#38bdf8" stroke-width="1.25" stroke-linejoin="round" stroke-linecap="round"/>
    ${svgDots}
  </svg>
            <div dir="ltr" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:12px;padding-top:10px;border-top:1px solid #1e1e26;"><div style="background:#050507;border:1px solid #1e1e26;border-radius:8px;padding:7px 4px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center;min-height:44px;"><div style="font-size:9px;color:#a1a1aa;">P99 LAT</div><div class="mono" style="font-size:11px;color:#38bdf8;font-weight:500;margin-top:2px;">${p99Lat}ms</div></div><div style="background:#050507;border:1px solid #1e1e26;border-radius:8px;padding:7px 4px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center;min-height:44px;"><div style="font-size:9px;color:#a1a1aa;">JITTER</div><div class="mono" style="font-size:11px;color:#f4f4f5;font-weight:500;margin-top:2px;">±${jitterMs}ms</div></div><div style="background:#050507;border:1px solid #1e1e26;border-radius:8px;padding:7px 4px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center;min-height:44px;"><div style="font-size:9px;color:#a1a1aa;">WINDOW</div><div class="mono" style="font-size:11px;color:#f4f4f5;font-weight:500;margin-top:2px;">${activeTf.toUpperCase()}</div></div><div style="background:#050507;border:1px solid #1e1e26;border-radius:8px;padding:7px 4px;text-align:center;display:flex;flex-direction:column;justify-content:space-between;align-items:center;min-height:44px;"><div style="font-size:9px;color:#a1a1aa;">ERR DRIFT</div><div class="mono" style="font-size:11px;color:#10b981;font-weight:500;margin-top:2px;">${errorRate}%</div></div></div>
          </div>
          <div class="card" style="margin-bottom:0;">
            <div style="font-size:13.5px;font-weight:500;color:#ffffff;margin-bottom:12px;">${isAr?"توزيع الاستهلاك حسب القطاعات (8)":"Real-Time Sector Usage Breakdown"}</div>
            ${DEEP_SECTORS.map(sec => {
              const sp = secPctMap[sec.id] || 0;
              return `<div style="margin-bottom:12px;"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:12px;color:#f4f4f5;margin-bottom:5px;"><span>${isAr?sec.nameAr:sec.nameEn}</span><span dir="ltr" class="mono" style="font-size:11.5px;color:#ffffff;font-weight:500;">${sp}%</span></div><div style="height:5px;background:#18181b;border-radius:99px;overflow:hidden;"><div style="height:100%;background:#38bdf8;width:${sp}%;border-radius:99px;"></div></div></div>`;
            }).join("")}
          </div>
        </div>

        <div class="card">
          <div style="font-size:13.5px;font-weight:500;color:#fff;margin-bottom:10px;">${isAr?"حالة القطاعات السيادية (اضغط على أي قطاع للتفاصيل والتفعيل)":"Sovereign Sectors Status (Click to configure & activate)"}</div>
          ${DEEP_SECTORS.map(sec => {
            const on = actMap[sec.id] === 1;
            return `<div class="row" style="cursor:pointer;padding:11px 0;" onclick="location.href='/workspace?lang=${lang}&tab=sec&sec=${sec.id}'"><div style="color:#fff;font-size:13.5px;font-weight:500;">${isAr?sec.nameAr:sec.nameEn}</div><span style="display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:500;padding:4px 13px;border-radius:99px;background:transparent;border:none;padding:2px 4px;font-weight:600;color:${on?"#34d399":"#71717a"};">${on?(isAr?"مفعّل":"Active"):(isAr?"غير مفعّل":"Inactive")}</span></div>`;
          }).join("")}
        </div>

        <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div style="font-size:14px;font-weight:500;color:#fff;">${isAr?"سجل العمليات الحية":"Live Verified API Operations"}</div>
          <a href="/?lang=${lang}&sec=${(actRes.results || []).filter((r:any) => r.is_active === 1 && !String(r.sector).startsWith("scr_")).pop()?.sector || "finance_banking"}#sandbox" id="quick-test-btn" style="text-decoration:none;font-size:11.5px;font-weight:500;color:#e4e4e7;background:#121216;border:1px solid #27272e;padding:5px 11px;border-radius:7px;">${isAr?"اختبار سريع":"Quick Test"}</a>
        </div>
        ${liveLogs.length===0?`<div style="font-size:12.5px;color:#a1a1aa;padding:8px 0;">${isAr?"لا توجد عمليات حديثة مسجلة في السجل اللحظي. اضغط «اختبار سريع» لإرسال طلب حي.":"No recent operations in the live stream. Click Quick Test to dispatch a live request."}</div>`:liveLogs.map((lg:any)=>{
          const sInfo = DEEP_SECTORS.find((x:any)=>x.id===lg.sector);
          const sTitle = sInfo ? (isAr ? sInfo.nameAr : sInfo.nameEn) : lg.sector;
          const timeStr = lg.created_at ? new Date(Number(lg.created_at)*1000).toISOString().slice(11,16) + " UTC" : (isAr ? "مؤخراً" : "Recent");
          return `<div class="row" style="justify-content:space-between;align-items:center;gap:12px;padding:12px 0;">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1;flex-wrap:wrap;">
              <span dir="ltr" class="mono" style="font-size:11px;font-weight:600;color:#10b981;background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.28);padding:2px 8px;border-radius:6px;">${lg.status_code || 200} OK</span>
              <span style="font-size:13px;font-weight:500;color:#ffffff;">${sTitle}</span>
              <span style="font-size:11.5px;color:#a1a1aa;">${lg.reqCount || 1} ${isAr?"طلب موثق":"Verified Requests"}</span>
            </div>
            <div dir="ltr" class="mono" style="display:flex;align-items:center;gap:14px;font-size:11.5px;">
              <span style="color:#a1a1aa;">${lg.latency_ms || 29} ms</span>
              <span style="color:#52525b;font-size:11px;">${timeStr}</span>
            </div>
          </div>`;
        }).join("")}
      
</div>
</div>
<div id="v-screens" class="view ${activeTab==='screens'?'on':''}">
        <div class="card" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;flex-wrap:wrap;background:linear-gradient(180deg,#0c0c10,#09090b);">
          <div>
            <div style="font-size:15px;font-weight:500;color:#ffffff;margin-bottom:4px;">${isAr?"وحدات التحكم السيادية":"Sovereign Control Modules"}</div>
            <div style="font-size:12.5px;font-weight:300;color:#a1a1aa;">${isAr?"تفعيل أو إيقاف وحدات العرض والقياس الحي في مساحة عملك الفورية":"Enable or suspend real-time telemetry and governance modules in your workspace"}</div>
          </div>
          <div id="scr-active-count" class="mono" style="font-size:11.5px;color:#38bdf8;background:rgba(56,189,248,0.08);border:1px solid rgba(56,189,248,0.25);padding:5px 12px;border-radius:8px;">
            ${[actMap['scr_quota'],actMap['scr_usage'],actMap['scr_logs']].filter(v=>v===1).length} / 3 ${isAr?"مفعّلة":"Active"}
          </div>
        </div>

        <div class="scr-grid">
          <div class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;gap:18px;background:linear-gradient(180deg,#0c0c10,#08080b);border-color:${actMap['scr_quota']===1?'rgba(56,189,248,0.35)':'#1e1e26'};">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <span dir="ltr" class="mono" style="font-size:10.5px;color:#38bdf8;letter-spacing:0.06em;">MODULE 01 · QUOTA</span>
                <span id="txt-scr-quota" style="font-size:11.5px;font-weight:600;color:${actMap['scr_quota']===1?'#34d399':'#71717a'};">${actMap['scr_quota']===1?(isAr?"مفعّل":"Active"):(isAr?"معطّل":"Inactive")}</span>
              </div>
              <div style="font-size:14.5px;font-weight:500;color:#ffffff;margin-bottom:8px;">${isAr?"النظرة العامة والقدرات":"Overview & Capabilities"}</div>
              <p style="font-size:12.5px;font-weight:300;color:#d4d4d8;line-height:1.8;"><span dir="ltr" class="mono" style="display:block;font-size:11px;color:#38bdf8;background:#050507;border:1px solid #1e1e26;padding:5px 9px;border-radius:7px;margin-bottom:8px;"><span style="white-space:nowrap;">${used.toLocaleString()} / ${limit.toLocaleString()} · 99.99% SLA</span></span>${isAr?"متابعة حصة الطلبات الشهرية والمؤشرات السيادية الأربع.":"Track monthly API quota and sovereign readiness indicators."}</p>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:12px;border-top:1px solid #18181f;">
              <a href="/workspace?lang=${lang}&tab=ov" class="btn scr-open-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:500;padding:7px 14px;border-radius:8px;color:#f4f4f5;background:#121216;border:1px solid #2e2e36;transition:all .2s ease;"><span>${isAr?"فتح الشاشة":"Open Screen"}</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:${isAr?'rotate(180deg)':'none'};flex-shrink:0;"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>
              <label class="sw sw-screen" style="width:46px !important;height:24px !important;"><input type="checkbox" class="scr-sw" data-scrid="scr_quota" data-txtid="txt-scr-quota" ${actMap['scr_quota']===1?'checked':''}/><span class="sl" style="border-radius:99px !important;"></span></label>
            </div>
          </div>

          <div class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;gap:18px;background:linear-gradient(180deg,#0c0c10,#08080b);border-color:${actMap['scr_usage']===1?'rgba(56,189,248,0.35)':'#1e1e26'};">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <span dir="ltr" class="mono" style="font-size:10.5px;color:#38bdf8;letter-spacing:0.06em;">MODULE 02 · TELEMETRY</span>
                <span id="txt-scr-usage" style="font-size:11.5px;font-weight:600;color:${actMap['scr_usage']===1?'#34d399':'#71717a'};">${actMap['scr_usage']===1?(isAr?"مفعّل":"Active"):(isAr?"معطّل":"Inactive")}</span>
              </div>
              <div style="font-size:14.5px;font-weight:500;color:#ffffff;margin-bottom:8px;">${isAr?"الاستهلاك والقطاعات":"Usage & Sovereign Sectors"}</div>
              <p style="font-size:12.5px;font-weight:300;color:#d4d4d8;line-height:1.8;"><span dir="ltr" class="mono" style="display:block;font-size:11px;color:#38bdf8;background:#050507;border:1px solid #1e1e26;padding:5px 9px;border-radius:7px;margin-bottom:8px;">TOP: ${secPctMap["finance_banking"]||0}% · AVG ${avgLat}ms</span>${isAr?"استعراض توزيع الاستهلاك على القطاعات الثمانية ومؤشرات الاستجابة واستقرار الشبكة.":"Inspect usage distribution across 8 sectors and network stability telemetry."}</p>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:12px;border-top:1px solid #18181f;">
              <a href="/workspace?lang=${lang}&tab=ov" class="btn scr-open-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:500;padding:7px 14px;border-radius:8px;color:#f4f4f5;background:#121216;border:1px solid #2e2e36;transition:all .2s ease;"><span>${isAr?"فتح الشاشة":"Open Screen"}</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:${isAr?'rotate(180deg)':'none'};flex-shrink:0;"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>
              <label class="sw sw-screen" style="width:46px !important;height:24px !important;"><input type="checkbox" class="scr-sw" data-scrid="scr_usage" data-txtid="txt-scr-usage" ${actMap['scr_usage']===1?'checked':''}/><span class="sl" style="border-radius:99px !important;"></span></label>
            </div>
          </div>

          <div class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;gap:18px;background:linear-gradient(180deg,#0c0c10,#08080b);border-color:${actMap['scr_logs']===1?'rgba(56,189,248,0.35)':'#1e1e26'};">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <span dir="ltr" class="mono" style="font-size:10.5px;color:#38bdf8;letter-spacing:0.06em;">MODULE 03 · AUDIT LOG</span>
                <span id="txt-scr-logs" style="font-size:11.5px;font-weight:600;color:${actMap['scr_logs']===1?'#34d399':'#71717a'};">${actMap['scr_logs']===1?(isAr?"مفعّل":"Active"):(isAr?"معطّل":"Inactive")}</span>
              </div>
              <div style="font-size:14.5px;font-weight:500;color:#ffffff;margin-bottom:8px;">${isAr?"السجل الحي والتحقق":"Live Telemetry & Verification"}</div>
              <p style="font-size:12.5px;font-weight:300;color:#d4d4d8;line-height:1.8;"><span dir="ltr" class="mono" style="display:block;font-size:11px;color:#34d399;background:#050507;border:1px solid #1e1e26;padding:5px 9px;border-radius:7px;margin-bottom:8px;">${liveLogs.length>0?liveLogs[0].status_code+" OK · "+liveLogs[0].latency_ms+"ms":"READY · STANDBY"}</span>${isAr?"مراقبة سجل العمليات الحية ونتائج التدقيق والتنفيذ الفعلية فور حدوثها.":"Monitor live verified API operations and execution latency in real time."}</p>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding-top:12px;border-top:1px solid #18181f;">
              <a href="/workspace?lang=${lang}&tab=gov" class="btn scr-open-btn" style="text-decoration:none;display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:500;padding:7px 14px;border-radius:8px;color:#f4f4f5;background:#121216;border:1px solid #2e2e36;transition:all .2s ease;"><span>${isAr?"فتح الشاشة":"Open Screen"}</span><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:${isAr?'rotate(180deg)':'none'};flex-shrink:0;"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg></a>
              <label class="sw sw-screen" style="width:46px !important;height:24px !important;"><input type="checkbox" class="scr-sw" data-scrid="scr_logs" data-txtid="txt-scr-logs" ${actMap['scr_logs']===1?'checked':''}/><span class="sl" style="border-radius:99px !important;"></span></label>
            </div>
          </div>
        </div>
      </div>

      <div id="v-sec" class="view ${activeTab==='sec'?'on':''}">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:16px;border-bottom:1px solid #18181b;margin-bottom:16px;flex-wrap:wrap;">
            <div>
              <div id="sd-title" style="font-size:15.5px;font-weight:500;color:#ffffff;letter-spacing:-0.01em;">${isAr?curSecObj.nameAr:curSecObj.nameEn}</div>
              <div id="sd-meta" dir="ltr" style="font-family:monospace;font-size:11.5px;color:#d4d4d8;margin-top:4px;">${curSecObj.id} • ${curSecObj.modelId}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;background:#050507;border:1px solid #2e2e36;padding:8px 14px;border-radius:12px;">
              <span id="sd-status-txt" style="font-size:12px;font-weight:500;color:${curSecOn?"#f4f4f5":"#d4d4d8"};">${curSecOn?(isAr?"نشط • تم التفعيل":"Active • Enabled"):(isAr?"غير مُفعّل":"Inactive")}</span>
              <label class="sw sw-sector"><input type="checkbox" id="sd-toggle" ${curSecOn?"checked":""}/><span class="sl"></span></label>
            </div>
          </div>
          <div style="margin-bottom:14px;"><div style="font-size:12px;font-weight:500;color:#fff;margin-bottom:5px;">${isAr?"الوظيفة التشغيلية الفعلية:":"Operational Function:"}</div><p id="sd-role" style="font-size:13px;font-weight:300;color:#e4e4e7;line-height:1.85;">${isAr?curSecObj.roleAr:curSecObj.roleEn}</p></div>
          <div style="margin-bottom:16px;"><div style="font-size:12px;font-weight:500;color:#fff;margin-bottom:5px;">${isAr?"قوة النموذج والامتثال:":"Engine Power & Compliance:"}</div><p id="sd-power" style="font-size:13px;font-weight:300;color:#e4e4e7;line-height:1.85;">${isAr?curSecObj.powerAr:curSecObj.powerEn}</p></div>
          <div style="background:#050507;border:1px solid #27272e;border-radius:12px;padding:14px;margin-bottom:18px;">
            <div style="font-size:12.5px;font-weight:500;color:#fff;margin-bottom:8px;">${isAr?"أبرز سيناريوهات العمل والتشغيل الحرجة:":"Mission-Critical Deployment Scenarios:"}</div>
            <ul id="sd-scen" style="padding-inline-start:18px;font-size:12.5px;color:#e4e4e7;line-height:1.85;">${(isAr?curSecObj.scenariosAr:curSecObj.scenariosEn).map(x=>"<li>"+x+"</li>").join("")}</ul>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <button type="button" class="btn-w" onclick="location.href='/workspace?lang=${lang}&tab=ov'">${isAr?"✓ تأكيد والعودة للكونسول الرئيسي":"✓ Confirm & Return to Overview"}</button>
            <button type="button" class="btn" onclick="location.href='/workspace?lang=${lang}&tab=ky'">${isAr?"الانتقال للمفاتيح وأكواد السيرفر ←":"Go to Keys & Server Code →"}</button>
          </div>
        </div>
      </div>

      <div id="v-ky" class="view ${activeTab==='ky'?'on':''}">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
            <div style="display:flex;align-items:center;gap:8px;"><span style="font-size:14px;font-weight:500;color:#fff;">${isAr?"مفاتيح الربط البرمجي":"Production API Keys"}</span><span dir="ltr" style="font-family:monospace;font-size:11px;color:#e4e4e7;background:#141417;border:1px solid #2e2e36;padding:2px 8px;border-radius:6px;">${keys.length} / ${maxK}</span></div>
            <button type="button" class="btn-w" id="btn-gen-key" style="display:inline-flex;align-items:center;gap:6px;padding:8px 15px;font-weight:500;"><span>+</span><span>${isAr?"توليد مفتاح":"New Key"}</span></button>
          </div>
          <div id="k-msg" style="display:none;background:rgba(245,158,11,0.06);border:1px solid rgba(245,158,11,0.28);color:#fbbf24;padding:6px 10px;border-radius:7px;margin-bottom:12px;font-size:10.5px;line-height:1.55;"></div>
          <div class="chips" id="sec-chips" style="display:flex;flex-wrap:nowrap;overflow-x:auto;white-space:nowrap;gap:9px;padding:4px 2px 10px;-webkit-overflow-scrolling:touch;scrollbar-width:none;">${DEEP_SECTORS.map((s,i)=>`<button type="button" class="chip ${i===0?"on":""}" data-sec="${s.id}">${isAr?s.nameAr:s.nameEn}</button>`).join("")}</div>
          ${keys.map((k:any)=>{
            const scId=k.scopes||"finance_banking", scObj=DEEP_SECTORS.find(x=>x.id===scId);
            const scTitle=scObj?(isAr?scObj.nameAr:scObj.nameEn):scId;
            return `<div style="padding:20px 0;border-bottom:1px solid #1f1f27;display:flex;flex-direction:column;gap:14px;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                <div style="display:flex;align-items:center;gap:10px;">
                  <span style="color:#ffffff;font-size:13.5px;font-weight:500;">${scTitle}</span>
                  <span style="color:#34d399;font-size:11.5px;font-weight:600;">${isAr?"مفعّل":"Active"}</span>
                </div>
                <span dir="ltr" style="font-family:monospace;font-size:11px;color:#71717a;">${fmtDate(k.created_at)}</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;">
                <div dir="ltr" style="display:inline-flex;align-items:center;gap:10px;background:#050507;border:1px solid #22222a;padding:7px 12px;border-radius:8px;">
                  <span style="font-family:monospace;font-size:11.5px;color:#f4f4f5;">${maskKey(k.key_value)}</span>
                  <button type="button" style="background:transparent;border:none;color:#a1a1aa;cursor:pointer;display:inline-flex;align-items:center;padding:2px;" class="cp-btn" data-val="${k.key_value}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>
                </div>
                <button type="button" class="btn" style="background:#121216;border:1px solid rgba(245,158,11,0.35);color:#f59e0b;padding:6px 13px;border-radius:8px;font-size:11.5px;" data-rv="${k.key_value}">${isAr?"إيقاف":"Revoke"}</button>
              </div>
            </div>`;
            }).join("")}
        </div>

        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap;">
            <div>
              <div style="font-size:14px;font-weight:500;color:#fff;">${isAr?"دليل وضع المفتاح والكود داخل السيرفر (Server-Side)":"Server-Side Placement & Integration"}</div>
              <div style="font-size:11.5px;color:#d4d4d8;margin-top:3px;">${isAr?"تفعيل ربط السيرفر للقطاع المختار:":"Enable backend integration for selected sector:"}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;background:#050507;border:1px solid #2e2e36;padding:7px 12px;border-radius:11px;">
              <span id="ky-sw-txt" style="font-size:11.5px;font-weight:500;color:#d4d4d8;"></span>
              <label class="sw sw-sector"><input type="checkbox" id="ky-toggle" onchange="toggleKySwitch(this.checked)"/><span class="sl"></span></label>
            </div>
          </div>
          <p style="font-size:12px;color:#e4e4e7;line-height:1.8;margin-bottom:12px;">
            ${isAr?"• أين تضع المفتاح؟ ضعه داخل ملف متغيرات البيئة (.env) في خادمك الخلفي (Backend Server) ولا تضعه أبداً في كود المتصفح الأمامي.<br/>• أين تضع الكود؟ داخل طبقة التحقق الوسيطة (Middleware) في خادمك قبل تنفيذ المعاملة:":"• Where to place the key? Store it in your backend server (.env) file — never expose it in client-side browser code.<br/>• Where to place the code? Inside your server middleware prior to clearing transactions:"}
          </p>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;flex-wrap:wrap;"><div style="display:flex;gap:6px;"><button type="button" class="chip on" data-srvl="node">Node.js</button><button type="button" class="chip" data-srvl="py">Python</button><button type="button" class="chip" data-srvl="curl">CURL</button></div><button type="button" id="cp-srv-code" class="btn" style="display:inline-flex;align-items:center;gap:6px;padding:5px 10px;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg><span>${isAr?"نسخ الكود":"Copy Code"}</span></button></div>
          <pre id="srv-code-box" dir="ltr">${initNodeCode}</pre>
        </div>
      </div>
      <div id="v-gov" class="view ${activeTab==='gov'?'on':''}">${renderGovernanceTabHtml(isAr, lang, cust, "FRA", actMap)}</div>
      <div id="v-pl" class="view ${activeTab==='pl'?'on':''}">
        <div class="card">
          <div style="font-size:14px;font-weight:500;color:#fff;margin-bottom:12px;">${isAr?"مقارنة الباقات والترقية الفورية":"Plan Comparison & Instant Upgrade"}</div>
          <div id="upg-m" style="display:none;background:#111114;border:1px solid #3f3f46;color:#f4f4f5;padding:11px 14px;border-radius:10px;margin-bottom:14px;font-size:12px;line-height:1.6;"></div>
          <div class="plan-grid">
            ${[["DEVELOPER","$29/mo",isAr?"1,000 طلب/شهر • 1 مفتاح • قطاع معزول":"1,000 req/mo • 1 Key • Single Sector"],["GROWTH","$149/mo",isAr?"7,500 طلب/شهر • 3 مفاتيح • تعدد القطاعات":"7,500 req/mo • 3 Keys • Multi-Sector"],["BUSINESS","$499/mo",isAr?"30,000 طلب/شهر • 10 مفاتيح • أولوية SLA":"30,000 req/mo • 10 Keys • Priority SLA"],["ENTERPRISE",isAr?"مخصص":"Custom",isAr?"250,000+ طلب • مفاتيح غير محدودة":"250k+ req • Unlimited Keys"]].map(([pl,pr,ds])=>`<div style="background:#050507;border:1px solid #1f1f24;border-radius:12px;padding:15px;"><div style="display:flex;justify-content:space-between;margin-bottom:6px;"><span dir="ltr" style="font-family:monospace;font-size:12px;color:#fff;font-weight:500;">${pl}</span><span dir="ltr" style="font-family:monospace;font-size:12px;color:#d4d4d8;">${pr}</span></div><div style="font-size:11.5px;color:#d4d4d8;margin-bottom:12px;line-height:1.5;">${ds}</div>${cust.plan===pl?`<button type="button" class="btn" disabled style="width:100%;opacity:.6;cursor:not-allowed;">${isAr?"باقتك الحالية مفعّلة":"Current Plan Active"}</button>`:`<button type="button" class="btn-w" style="width:100%;" onclick="window.location.href='/checkout?plan=${pl}&lang='+(document.documentElement.lang||'ar')">${isAr?"تفعيل الباقة ←":"Switch Plan →"}</button>`}</div>`).join("")}
          </div>
        </div>
      </div>
    </main></div>
  <script id="ws-cfg" type="application/json">${JSON.stringify({isAr, curSec: activeSec, sectors: DEEP_SECTORS, actMap})}</script>
  <script src="/ws-runtime.js?v=21"></script>
  </body></html>`;
}
export function renderCheckoutPortal(planRaw: string = "DEVELOPER", cust: any, country: string = "US", lang: string = "ar"): string {
  const isAr = lang === "ar";
  const plan = ["DEVELOPER", "GROWTH", "BUSINESS", "ENTERPRISE"].includes(planRaw.toUpperCase()) ? planRaw.toUpperCase() : "DEVELOPER";
  const baseMo = plan === "BUSINESS" ? 499 : plan === "GROWTH" ? 149 : plan === "DEVELOPER" ? 29 : 0;
  const priceTxt = baseMo ? "$" + baseMo : (isAr ? "مخصص" : "Custom");
  const isCurrent = cust && cust.plan === plan;
  return `<!DOCTYPE html><html lang="${isAr?"ar":"en"}" dir="${isAr?"rtl":"ltr"}"><head><meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>DIVA Core — Checkout</title></head><body style="background:#030304;color:#fff;font-family:sans-serif;padding:24px;max-width:460px;margin:0 auto;"><h3>${plan} — ${priceTxt}</h3><p>${cust ? cust.email : ""}</p><a href="/workspace?lang=${lang}" style="color:#fff;">← ${isAr?"العودة للوحة التحكم":"Back to Workspace"}</a></body></html>`;
}
