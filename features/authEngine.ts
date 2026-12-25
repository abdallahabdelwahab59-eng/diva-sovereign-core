// ── Sovereign Cryptographic Primitives (256-bit CSPRNG) ──
function secureToken(prefix: string = "tok"): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${prefix}_${hex}`;
}

function secureId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID()}`;
}

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function hashPasswordPBKDF2(
  password: string,
  existingSalt?: Uint8Array,
  iterations: number = 100000
): Promise<string> {
  const salt = existingSalt || crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
  const derivedBits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: salt as BufferSource, iterations, hash: "SHA-256" },
    keyMaterial,
    256
  );
  return `pbkdf2$${iterations}$${toHex(salt)}$${toHex(new Uint8Array(derivedBits))}`;
}

async function verifyPassword(
  password: string,
  storedHash: string
): Promise<{ valid: boolean; needsUpgrade: boolean }> {
  if (!storedHash) return { valid: false, needsUpgrade: false };
  if (storedHash.startsWith("pbkdf2$")) {
    const parts = storedHash.split("$");
    if (parts.length !== 4) return { valid: false, needsUpgrade: false };
    const iterations = parseInt(parts[1], 10);
    const salt = fromHex(parts[2]);
    const computed = await hashPasswordPBKDF2(password, salt, iterations);
    return { valid: timingSafeEqual(computed, storedHash), needsUpgrade: false };
  }
  // Legacy SHA-256 fallback (auto-upgrade on next login)
  const legacyHash = await hashString(password);
  return { valid: timingSafeEqual(legacyHash, storedHash), needsUpgrade: true };
}

function getCookieValue(request: Request, name: string): string {
  const cookieHeader = request.headers.get("Cookie") || "";
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : "";
}

function isValidTenantId(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const v = value.trim();
  return v.length > 0 && v !== "default" && v !== "GLOBAL_SOVEREIGN_TENANT";
}

export interface AuthPayload {
  email?: string;
  password?: string;
  tenantId?: string;
  tenant_id?: string;
  action:
    | "REGISTER"
    | "LOGIN"
    | "VERIFY_TOKEN"
    | "LOGOUT"
    | "GITHUB_START"
    | "GITHUB_CALLBACK"
    | "GOOGLE_START"
    | "GOOGLE_CALLBACK"
    | "EMAIL_START"
    | "PASSKEY_OPTIONS"
    | string;
  token?: string;
  preferredLanguage?: string;
  code?: string;
  state?: string;
  redirectTo?: string;
}

const CORS_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "https://diva-core.com",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Tenant-ID, X-Client-IP"
};

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string, limit: number = 40, windowMs: number = 60000): boolean {
  const now = Date.now();
  if (rateLimitMap.size > 5000) {
    for (const [k, v] of rateLimitMap.entries()) {
      if (now > v.resetAt) rateLimitMap.delete(k);
    }
  }
  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count += 1;
  return true;
}

function safeJsonForScript(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

async function hashString(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Single Source of Truth (SSoT) Tenant Resolver
 * يضمن أن tenant_id متطابق 100% بين diva_customers و diva_users و diva_active_sessions
 * ويرفض تماماً القيم اليتيمة مثل "default" أو "GLOBAL_SOVEREIGN_TENANT".
 */
async function resolveOrEnsureTenantId(
  env: any,
  email: string,
  fallbackTenant: string,
  orgName?: string
): Promise<string> {
  const normalizedEmail = email.toLowerCase().trim();
  try {
    // 1. الأولوية لجدول diva_customers (SSoT للباقات والجلسات)
    const cust: any = await env.DB.prepare(
      `SELECT tenant_id FROM diva_customers WHERE lower(email) = ? LIMIT 1`
    ).bind(normalizedEmail).first();
    if (isValidTenantId(cust?.tenant_id)) return cust.tenant_id.trim();

    // 2. إن لم يوجد في diva_customers، نأخذ الموجود في diva_users بشرط ألا يكون default
    const usr: any = await env.DB.prepare(
      `SELECT tenant_id FROM diva_users WHERE lower(email) = ? LIMIT 1`
    ).bind(normalizedEmail).first();
    if (isValidTenantId(usr?.tenant_id)) {
      const existingTenant = usr.tenant_id.trim();
      const now = Math.floor(Date.now() / 1000);
      await env.DB.prepare(
        `INSERT OR IGNORE INTO diva_customers (tenant_id, email, org_name, password_hash, plan, quota_limit, quota_used, created_at)
         VALUES (?, ?, ?, ?, 'TRIAL', 1000, 0, ?)`
      ).bind(
        existingTenant,
        normalizedEmail,
        orgName || normalizedEmail.split("@")[0] || "DIVA User",
        "oauth_managed",
        now
      ).run().catch(() => {});
      return existingTenant;
    }
  } catch (err) {
    console.warn("[SSOT_TENANT_LOOKUP_WARN]", err);
  }

  // 3. مستخدم جديد تماماً أو حساب قديم كان مربوطاً بـ default: توليد معرّف فريد
  const finalTenant = isValidTenantId(fallbackTenant)
    ? fallbackTenant.trim()
    : "tnt_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);

  try {
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(
      `INSERT OR IGNORE INTO diva_customers (tenant_id, email, org_name, password_hash, plan, quota_limit, quota_used, created_at)
       VALUES (?, ?, ?, ?, 'TRIAL', 1000, 0, ?)`
    ).bind(
      finalTenant,
      normalizedEmail,
      orgName || normalizedEmail.split("@")[0] || "DIVA User",
      "oauth_managed",
      now
    ).run();
  } catch (_e) {}

  return finalTenant;
}

async function ensureCoreTables(env: any) {
  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS diva_users (
      id TEXT PRIMARY KEY,
      tenant_id TEXT,
      email TEXT UNIQUE,
      password_hash TEXT,
      role TEXT,
      license_tier TEXT,
      status TEXT,
      preferred_language TEXT DEFAULT 'ar',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();

  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS diva_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      token_hash TEXT,
      device_info TEXT,
      ip_address TEXT,
      expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();

  await env.DB.prepare(
    `CREATE TABLE IF NOT EXISTS diva_oauth_states (
      state TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      tenant_id TEXT,
      redirect_to TEXT,
      expires_at DATETIME NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  ).run();
}

async function logSecurityEvent(
  env: any,
  tenantId: string,
  eventType: string,
  details: string,
  ip: string,
  riskScore: number = 0
) {
  try {
    if (env && env.DB) {
      await env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS diva_security_audit_logs (
          id TEXT PRIMARY KEY,
          tenant_id TEXT,
          ip_address TEXT,
          path TEXT,
          method TEXT,
          user_agent TEXT,
          risk_score INTEGER,
          is_suspicious INTEGER,
          threat_reason TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )`
      ).run();

      const logId = secureId("auth");
      await env.DB.prepare(
        `INSERT INTO diva_security_audit_logs (id, tenant_id, ip_address, path, method, user_agent, risk_score, is_suspicious, threat_reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(
        logId,
        tenantId,
        ip,
        "/api/auth",
        "POST",
        "DIVA-ZeroTrust-Auth",
        riskScore,
        riskScore > 75 ? 1 : 0,
        `${eventType}: ${details}`
      ).run();
    }
  } catch (err) {
    console.warn("[AUTH_AUDIT_LOG_WARN] Failed to write audit log:", err);
  }
}

export async function handleAuthEngine(
  payload: AuthPayload,
  env: any,
  clientIP: string = "Unknown",
  userAgent: string = "Unknown"
): Promise<{
  success: boolean;
  token?: string;
  role?: string;
  licenseTier?: string;
  reason: string;
  aiRiskAnalysis?: any;
  session?: any;
  redirectUrl?: string;
  redirectTo?: string;
  redirectHtml?: string;
  state?: string;
  challengeId?: string;
  nextStep?: string;
  publicKey?: any;
}> {
  if (!env || !env.DB) {
    return { success: false, reason: "Database binding missing (env.DB)" };
  }

  const normalizedAction = String(payload?.action || "").trim().toUpperCase();
  const rawTenantParam = payload.tenantId || payload.tenant_id || "";
  const assignedTenant = isValidTenantId(rawTenantParam) ? rawTenantParam.trim() : "";

  try {
    // 1. GITHUB OAUTH START
    if (normalizedAction === "GITHUB_START") {
      const clientId = env.GITHUB_CLIENT_ID;
      if (!clientId) {
        return { success: false, reason: "GITHUB_CLIENT_ID is not configured on worker." };
      }
      await ensureCoreTables(env);

      const redirectUri = env.GITHUB_REDIRECT_URI || "https://diva-core.com/api/auth/github/callback";
      const state = `st_${Date.now()}_${crypto.randomUUID().replace(/-/g, "")}`;
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      const rawRedirect =
        typeof payload.redirectTo === "string" && payload.redirectTo.startsWith("/")
          ? payload.redirectTo
          : "/workspace";

      await env.DB.prepare(
        `INSERT INTO diva_oauth_states (state, provider, tenant_id, redirect_to, expires_at) VALUES (?, ?, ?, ?, ?)`
      ).bind(state, "github", assignedTenant || null, rawRedirect, expiresAt).run();

      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: redirectUri,
        scope: "read:user user:email",
        state
      });

      return {
        success: true,
        redirectUrl: `https://github.com/login/oauth/authorize?${params.toString()}`,
        state,
        reason: "GitHub OAuth authorization URL generated."
      };
    }

    // 2. REGISTER
    if (normalizedAction === "REGISTER") {
      if (!payload.email || !payload.password) {
        return { success: false, reason: "Email and password are required for registration" };
      }
      await ensureCoreTables(env);

      const normalizedEmail = payload.email.toLowerCase().trim();
      const existing: any = await env.DB.prepare(
        `SELECT id FROM diva_users WHERE lower(email) = ? LIMIT 1`
      ).bind(normalizedEmail).first();
      if (existing) {
        return { success: false, reason: "Account already exists. Please sign in instead." };
      }

      const userId = secureId("usr");
      const regTenant = await resolveOrEnsureTenantId(env, normalizedEmail, assignedTenant);
      const passwordHash = await hashPasswordPBKDF2(payload.password);
      const lang = payload.preferredLanguage || "ar";

      await env.DB.prepare(
        `INSERT INTO diva_users (id, tenant_id, email, password_hash, role, license_tier, status, preferred_language)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(userId, regTenant, normalizedEmail, passwordHash, "USER", "FREE", "ACTIVE", lang).run();

      await logSecurityEvent(env, regTenant, "USER_REGISTERED", `Registered email: ${normalizedEmail}`, clientIP, 0);

      return {
        success: true,
        role: "USER",
        licenseTier: "FREE",
        reason: "User registered successfully."
      };
    }

    // 3. LOGIN
    if (normalizedAction === "LOGIN") {
      if (!payload.email || !payload.password) {
        return { success: false, reason: "Email and password are required for login" };
      }
      await ensureCoreTables(env);

      const normalizedEmail = payload.email.toLowerCase().trim();
      const user: any = await env.DB.prepare(
        `SELECT * FROM diva_users WHERE lower(email) = ? LIMIT 1`
      ).bind(normalizedEmail).first();

      const pwCheck = user
        ? await verifyPassword(payload.password, user.password_hash)
        : { valid: false, needsUpgrade: false };

      if (!user || !pwCheck.valid) {
        await logSecurityEvent(env, assignedTenant || "UNAUTHENTICATED", "LOGIN_FAILED", `Invalid attempt for email: ${normalizedEmail}`, clientIP, 80);
        return { success: false, reason: "Invalid email or password" };
      }

      if (pwCheck.needsUpgrade) {
        const upgradedHash = await hashPasswordPBKDF2(payload.password);
        await env.DB.prepare(`UPDATE diva_users SET password_hash = ? WHERE id = ?`).bind(upgradedHash, user.id).run();
      }

      if (user.status !== "ACTIVE") {
        return { success: false, reason: "Account is suspended or pending compliance approval." };
      }

      let aiAnalysisResult = {
        riskScore: 5,
        notes: "Zero-Trust Perimeter Clear. Nominal login pattern.",
        threatCategory: "SAFE"
      };
      if (env.AI && env.AI_MODEL_FAST) {
        try {
          const aiPrompt = `Analyze login security metadata for enterprise platform access. User Email: ${normalizedEmail}, IP: ${clientIP}, UserAgent: ${userAgent}, Role: ${user.role}. Return strictly a JSON object: {"riskScore": number (0-100), "threatCategory": "SAFE"|"SUSPICIOUS"|"CRITICAL", "notes": "short executive sentence"}`;
          const aiRes: any = await env.AI.run(env.AI_MODEL_FAST, {
            messages: [
              { role: "system", content: "You are DIVA Sovereign Zero-Trust AI Security Sentinel." },
              { role: "user", content: aiPrompt }
            ]
          });
          const rawText = aiRes?.response || aiRes?.result || "";
          const match = rawText.match(/\{[\s\S]*\}/);
          if (match) {
            aiAnalysisResult = JSON.parse(match[0]);
          }
        } catch (aiErr) {
          console.warn("[AUTH_AI_BYPASS]", aiErr);
        }
      }

      if (aiAnalysisResult.riskScore > 85) {
        await logSecurityEvent(
          env,
          user.tenant_id || "UNRESOLVED",
          "LOGIN_BLOCKED_AI",
          `Blocked by AI Risk Score: ${aiAnalysisResult.riskScore}`,
          clientIP,
          aiAnalysisResult.riskScore
        );
        return {
          success: false,
          reason: `Access denied by Sovereign AI Defense: ${aiAnalysisResult.notes}`,
          aiRiskAnalysis: aiAnalysisResult
        };
      }

      const canonicalTenantId = await resolveOrEnsureTenantId(env, normalizedEmail, user.tenant_id || assignedTenant);
      if (user.tenant_id !== canonicalTenantId) {
        await env.DB.prepare(`UPDATE diva_users SET tenant_id = ? WHERE id = ?`).bind(canonicalTenantId, user.id).run().catch(() => {});
      }

      const rawToken = secureToken("tok");
      const tokenHash = await hashString(rawToken);
      const sessionId = secureId("ses");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      await env.DB.prepare(
        `INSERT INTO diva_sessions (id, user_id, token_hash, device_info, ip_address, expires_at) VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(sessionId, user.id, tokenHash, userAgent, clientIP, expiresAt).run();

      await logSecurityEvent(env, canonicalTenantId, "LOGIN_SUCCESS", `Issued session for user: ${user.id}`, clientIP, aiAnalysisResult.riskScore);

      return {
        success: true,
        token: rawToken,
        role: user.role,
        licenseTier: user.license_tier,
        reason: "Login authorized. Sovereign Zero-Trust session token issued.",
        aiRiskAnalysis: aiAnalysisResult,
        session: {
          userId: user.id,
          tenantId: canonicalTenantId,
          email: user.email,
          role: user.role,
          licenseTier: user.license_tier,
          language: user.preferred_language || "ar"
        }
      };
    }

    // 4. VERIFY_TOKEN
    if (normalizedAction === "VERIFY_TOKEN" && payload.token) {
      const tokenHash = await hashString(payload.token);
      const session: any = await env.DB.prepare(
        `SELECT s.*, u.tenant_id, u.email, u.role, u.license_tier, u.status, u.preferred_language
         FROM diva_sessions s
         JOIN diva_users u ON s.user_id = u.id
         WHERE s.token_hash = ? AND s.expires_at > datetime('now')`
      ).bind(tokenHash).first();

      if (!session || session.status !== "ACTIVE") {
        return { success: false, reason: "Invalid or expired session token" };
      }

      return {
        success: true,
        role: session.role,
        licenseTier: session.license_tier,
        reason: "Sovereign session token is active and valid.",
        session: {
          userId: session.user_id,
          tenantId: session.tenant_id,
          email: session.email,
          role: session.role,
          licenseTier: session.license_tier,
          language: session.preferred_language || "ar"
        }
      };
    }

    // 5. LOGOUT
    if (normalizedAction === "LOGOUT" && payload.token) {
      const tokenHash = await hashString(payload.token);
      await env.DB.prepare(`DELETE FROM diva_sessions WHERE token_hash = ?`).bind(tokenHash).run();
      await logSecurityEvent(env, assignedTenant || "SESSION_LOGOUT", "LOGOUT_SUCCESS", "Session token revoked.", clientIP, 0);
      return {
        success: true,
        reason: "Session successfully revoked. Sovereign logout complete."
      };
    }

    // 6. GOOGLE OAUTH START
    if (normalizedAction === "GOOGLE_START") {
      const clientId = env.GOOGLE_CLIENT_ID;
      if (!clientId) {
        return { success: false, reason: "GOOGLE_CLIENT_ID is not configured on worker." };
      }
      await ensureCoreTables(env);

      const redirectUri = env.GOOGLE_REDIRECT_URI || "https://diva-core.com/api/auth/google/callback";
      const state = `st_${Date.now()}_${crypto.randomUUID().replace(/-/g, "")}`;
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
      const rawRedirect =
        typeof payload.redirectTo === "string" && payload.redirectTo.startsWith("/")
          ? payload.redirectTo
          : "/workspace";

      await env.DB.prepare(
        `INSERT INTO diva_oauth_states (state, provider, tenant_id, redirect_to, expires_at) VALUES (?, ?, ?, ?, ?)`
      ).bind(state, "google", assignedTenant || null, rawRedirect, expiresAt).run();

      const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
      authUrl.searchParams.set("client_id", clientId);
      authUrl.searchParams.set("redirect_uri", redirectUri);
      authUrl.searchParams.set("response_type", "code");
      authUrl.searchParams.set("scope", "openid email profile");
      authUrl.searchParams.set("state", state);
      authUrl.searchParams.set("access_type", "online");
      authUrl.searchParams.set("prompt", "select_account");

      return {
        success: true,
        redirectUrl: authUrl.toString(),
        state,
        reason: "Google OAuth authorization URL generated."
      };
    }

    // 7. GOOGLE OAUTH CALLBACK
    if (normalizedAction === "GOOGLE_CALLBACK") {
      if (!payload.code || !payload.state) {
        return { success: false, reason: "Missing OAuth code or state parameter." };
      }
      if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
        return { success: false, reason: "Google OAuth secrets are missing in worker env." };
      }
      await ensureCoreTables(env);

      const stateRow: any = await env.DB.prepare(
        `SELECT * FROM diva_oauth_states WHERE state = ? AND provider = ?`
      ).bind(payload.state, "google").first();

      if (!stateRow) {
        await logSecurityEvent(env, "OAUTH_GUARD", "GOOGLE_INVALID_STATE", "Invalid or already used OAuth state", clientIP, 65);
        return { success: false, reason: "Invalid or already used OAuth state." };
      }

      await env.DB.prepare(`DELETE FROM diva_oauth_states WHERE state = ?`).bind(payload.state).run();

      if (new Date(stateRow.expires_at).getTime() < Date.now()) {
        return { success: false, reason: "OAuth state expired. Please retry login." };
      }

      const redirectUri = env.GOOGLE_REDIRECT_URI || "https://diva-core.com/api/auth/google/callback";
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code: payload.code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: "authorization_code"
        })
      });

      const tokenJson: any = await tokenRes.json().catch(() => ({}));
      if (!tokenRes.ok || !tokenJson.access_token) {
        return { success: false, reason: tokenJson.error_description || "Failed to exchange Google OAuth code." };
      }

      const userInfoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
        headers: { Authorization: `Bearer ${tokenJson.access_token}` }
      });
      const googleUser: any = await userInfoRes.json().catch(() => ({}));
      const email = (googleUser.email || "").toLowerCase().trim();

      if (!userInfoRes.ok || !email || googleUser.email_verified === false) {
        return { success: false, reason: "Google account email is missing or unverified." };
      }

      const canonicalTenant = await resolveOrEnsureTenantId(
        env,
        email,
        stateRow.tenant_id || assignedTenant,
        googleUser.name
      );

      let user: any = await env.DB.prepare(
        `SELECT * FROM diva_users WHERE lower(email) = ? LIMIT 1`
      ).bind(email).first();

      if (!user) {
        const userId = secureId("usr");
        const randomSecretHash = await hashString(`google_oauth:${googleUser.sub || email}:${Date.now()}`);
        await env.DB.prepare(
          `INSERT INTO diva_users (id, tenant_id, email, password_hash, role, license_tier, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(userId, canonicalTenant, email, randomSecretHash, "USER", "FREE", "ACTIVE").run();

        user = await env.DB.prepare(`SELECT * FROM diva_users WHERE id = ?`).bind(userId).first();
        await logSecurityEvent(env, canonicalTenant, "GOOGLE_USER_REGISTERED", `Registered via Google OAuth: ${email}`, clientIP, 0);
      } else if (user.tenant_id !== canonicalTenant) {
        await env.DB.prepare(`UPDATE diva_users SET tenant_id = ? WHERE id = ?`).bind(canonicalTenant, user.id).run().catch(() => {});
        user.tenant_id = canonicalTenant;
      }

      if (user.status && user.status !== "ACTIVE") {
        return { success: false, reason: "Account is suspended or pending compliance approval." };
      }

      const rawToken = secureToken("tok");
      const tokenHash = await hashString(rawToken);
      const sessionId = secureId("ses");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      await env.DB.prepare(
        `INSERT INTO diva_sessions (id, user_id, token_hash, device_info, ip_address, expires_at) VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(sessionId, user.id, tokenHash, userAgent, clientIP, expiresAt).run();

      await logSecurityEvent(env, canonicalTenant, "GOOGLE_LOGIN_SUCCESS", `Google OAuth session issued for: ${email}`, clientIP, 0);

      const rawDest =
        typeof stateRow.redirect_to === "string" && stateRow.redirect_to.startsWith("/")
          ? stateRow.redirect_to
          : "/workspace";
      const dest = safeJsonForScript(rawDest);
      const tokJson = safeJsonForScript(rawToken);
      const redirectHtml = `<!doctype html><html><head><meta charset="utf-8"><title>DIVA Core</title></head><body style="background:#050507;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100dvh;margin:0"><script>try{sessionStorage.setItem("diva_token",${tokJson});}catch(e){}location.replace(${dest});</script>Signing in...</body></html>`;

      return {
        success: true,
        token: rawToken,
        role: user.role,
        licenseTier: user.license_tier,
        redirectTo: rawDest,
        redirectHtml,
        reason: "Login authorized via Google OAuth.",
        session: {
          userId: user.id,
          tenantId: canonicalTenant,
          email: user.email,
          role: user.role,
          licenseTier: user.license_tier,
          language: user.preferred_language || "ar"
        }
      };
    }

    // 8. GITHUB OAUTH CALLBACK
    if (normalizedAction === "GITHUB_CALLBACK") {
      if (!payload.code || !payload.state) {
        return { success: false, reason: "Missing GitHub OAuth code or state parameter." };
      }
      if (!env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET) {
        return { success: false, reason: "GitHub OAuth secrets are missing in worker env." };
      }
      await ensureCoreTables(env);

      const stateRow: any = await env.DB.prepare(
        `SELECT * FROM diva_oauth_states WHERE state = ? AND provider = ?`
      ).bind(payload.state, "github").first();

      if (!stateRow) {
        await logSecurityEvent(env, "OAUTH_GUARD", "GITHUB_INVALID_STATE", "Invalid or already used OAuth state", clientIP, 65);
        return { success: false, reason: "Invalid or already used OAuth state." };
      }

      await env.DB.prepare(`DELETE FROM diva_oauth_states WHERE state = ?`).bind(payload.state).run();

      if (new Date(stateRow.expires_at).getTime() < Date.now()) {
        return { success: false, reason: "OAuth state expired. Please retry login." };
      }

      const redirectUri = env.GITHUB_REDIRECT_URI || "https://diva-core.com/api/auth/github/callback";
      const tokenRes = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json"
        },
        body: new URLSearchParams({
          client_id: env.GITHUB_CLIENT_ID,
          client_secret: env.GITHUB_CLIENT_SECRET,
          code: payload.code,
          redirect_uri: redirectUri
        })
      });

      const tokenJson: any = await tokenRes.json().catch(() => ({}));
      if (!tokenRes.ok || !tokenJson.access_token) {
        return { success: false, reason: tokenJson.error_description || "Failed to exchange GitHub OAuth code." };
      }

      const ghHeaders: Record<string, string> = {
        Authorization: `Bearer ${tokenJson.access_token}`,
        "User-Agent": "DIVA-Core",
        Accept: "application/vnd.github+json"
      };

      const userInfoRes = await fetch("https://api.github.com/user", { headers: ghHeaders });
      const ghUser: any = await userInfoRes.json().catch(() => ({}));
      let email = (ghUser.email || "").toLowerCase().trim();

      if (!email) {
        const emailsRes = await fetch("https://api.github.com/user/emails", { headers: ghHeaders });
        const emailsList: any = await emailsRes.json().catch(() => []);
        if (Array.isArray(emailsList)) {
          const primaryVerified = emailsList.find((e: any) => e && e.primary && e.verified && e.email);
          const anyVerified = emailsList.find((e: any) => e && e.verified && e.email);
          email = ((primaryVerified || anyVerified || {}).email || "").toLowerCase().trim();
        }
      }

      if (!userInfoRes.ok || !email) {
        return { success: false, reason: "GitHub account verified email is missing." };
      }

      const canonicalTenant = await resolveOrEnsureTenantId(
        env,
        email,
        stateRow.tenant_id || assignedTenant,
        ghUser.name || ghUser.login
      );

      let user: any = await env.DB.prepare(
        `SELECT * FROM diva_users WHERE lower(email) = ? LIMIT 1`
      ).bind(email).first();

      if (!user) {
        const userId = secureId("usr");
        const randomSecretHash = await hashString(`github_oauth:${ghUser.id || email}:${Date.now()}`);
        await env.DB.prepare(
          `INSERT INTO diva_users (id, tenant_id, email, password_hash, role, license_tier, status)
           VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(userId, canonicalTenant, email, randomSecretHash, "USER", "FREE", "ACTIVE").run();

        user = await env.DB.prepare(`SELECT * FROM diva_users WHERE id = ?`).bind(userId).first();
        await logSecurityEvent(env, canonicalTenant, "GITHUB_USER_REGISTERED", `Registered via GitHub OAuth: ${email}`, clientIP, 0);
      } else if (user.tenant_id !== canonicalTenant) {
        await env.DB.prepare(`UPDATE diva_users SET tenant_id = ? WHERE id = ?`).bind(canonicalTenant, user.id).run().catch(() => {});
        user.tenant_id = canonicalTenant;
      }

      if (user.status && user.status !== "ACTIVE") {
        return { success: false, reason: "Account is suspended or pending compliance approval." };
      }

      const rawToken = secureToken("tok");
      const tokenHash = await hashString(rawToken);
      const sessionId = secureId("ses");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      await env.DB.prepare(
        `INSERT INTO diva_sessions (id, user_id, token_hash, device_info, ip_address, expires_at) VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(sessionId, user.id, tokenHash, userAgent, clientIP, expiresAt).run();

      await logSecurityEvent(env, canonicalTenant, "GITHUB_LOGIN_SUCCESS", `GitHub OAuth session issued for: ${email}`, clientIP, 0);

      const rawDest =
        typeof stateRow.redirect_to === "string" && stateRow.redirect_to.startsWith("/")
          ? stateRow.redirect_to
          : "/workspace";
      const dest = safeJsonForScript(rawDest);
      const tokJson = safeJsonForScript(rawToken);
      const redirectHtml = `<!doctype html><html><head><meta charset="utf-8"><title>DIVA Core</title></head><body style="background:#050507;color:#fff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100dvh;margin:0"><script>try{sessionStorage.setItem("diva_token",${tokJson});}catch(e){}location.replace(${dest});</script>Signing in...</body></html>`;

      return {
        success: true,
        token: rawToken,
        role: user.role,
        licenseTier: user.license_tier,
        redirectTo: rawDest,
        redirectHtml,
        reason: "Login authorized via GitHub OAuth.",
        session: {
          userId: user.id,
          tenantId: canonicalTenant,
          email: user.email,
          role: user.role,
          licenseTier: user.license_tier,
          language: user.preferred_language || "ar"
        }
      };
    }

    // 9. EMAIL_START
    if (normalizedAction === "EMAIL_START") {
      if (!payload.email) {
        return { success: false, reason: "Email address is required." };
      }
      if (payload.password) {
        return await handleAuthEngine({ ...payload, action: "LOGIN" }, env, clientIP, userAgent);
      }
      return {
        success: true,
        challengeId: secureId("chl"),
        nextStep: "PASSWORD_OR_OTP",
        reason: "Email authentication initialized."
      };
    }

    // 10. PASSKEY_OPTIONS
    if (normalizedAction === "PASSKEY_OPTIONS") {
      const challengeBytes = new Uint8Array(32);
      crypto.getRandomValues(challengeBytes);
      const challenge = btoa(String.fromCharCode(...challengeBytes))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
      return {
        success: true,
        publicKey: {
          challenge,
          rpId: "diva-core.com",
          timeout: 60000,
          userVerification: "preferred"
        },
        reason: "WebAuthn passkey options generated."
      };
    }

    return { success: false, reason: "Invalid authentication action specified." };
  } catch (err: any) {
    return { success: false, reason: `Auth Engine Runtime Error: ${err.message}` };
  }
}

export async function verifyTenantToken(request: Request, env: any) {
  const authHeader = request.headers.get("Authorization");
  let token = "";

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
  } else {
    token = getCookieValue(request, "diva_token") || getCookieValue(request, "diva_session");
  }

  if (!token) {
    return { success: false, status: 401, error: "Unauthorized: Missing Bearer authorization token" };
  }

  const result = await handleAuthEngine({ action: "VERIFY_TOKEN", token }, env);

  if (!result.success || !result.session) {
    return { success: false, status: 403, error: result.reason || "Invalid or expired session token" };
  }

  return {
    success: true,
    session: {
      tenant_id: result.session.tenantId,
      customer_email: result.session.email,
      role: result.session.role,
      license_tier: result.session.licenseTier,
      lang: result.session.language
    }
  };
}

export async function handleAuthEndpoint(request: Request, env: any): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const clientIP = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "127.0.0.1";
    const userAgent = request.headers.get("user-agent") || "Unknown";

    const url = new URL(request.url);
    const pathname = url.pathname.toLowerCase().replace(/\/+$/, "");
    const isOAuthCb =
      pathname.endsWith("/api/auth/google/callback") ||
      pathname.endsWith("/api/auth/github/callback");

    if (!isOAuthCb && !checkRateLimit(clientIP, 40, 60000)) {
      return new Response(
        JSON.stringify({
          success: false,
          protocol: "SOVEREIGN_AUTH_GUARD",
          error: "Too Many Requests - Sovereign rate limit exceeded. Please wait 60 seconds."
        }),
        { status: 429, headers: CORS_HEADERS }
      );
    }

    let rawBody: Record<string, any> = {};
    if (request.method !== "GET" && request.method !== "HEAD") {
      const rawText = await request.text();
      if (rawText && rawText.trim().length > 0) {
        try {
          rawBody = JSON.parse(rawText);
        } catch {
          return new Response(
            JSON.stringify({
              success: false,
              protocol: "SOVEREIGN_AUTH_GUARD",
              error: "Invalid JSON payload."
            }),
            { status: 400, headers: CORS_HEADERS }
          );
        }
      }
    }

    const body: any = {
      ...Object.fromEntries(url.searchParams.entries()),
      ...rawBody
    };

    if (!body.action) {
      if (pathname.endsWith("/api/auth/google/start")) body.action = "GOOGLE_START";
      else if (pathname.endsWith("/api/auth/google/callback")) body.action = "GOOGLE_CALLBACK";
      else if (pathname.endsWith("/api/auth/github/start")) body.action = "GITHUB_START";
      else if (pathname.endsWith("/api/auth/github/callback")) body.action = "GITHUB_CALLBACK";
      else if (pathname.endsWith("/api/auth/passkey/options")) body.action = "PASSKEY_OPTIONS";
      else if (pathname.endsWith("/api/auth/email/start")) body.action = "EMAIL_START";
      else if (pathname.endsWith("/api/auth/login")) body.action = "LOGIN";
      else if (pathname.endsWith("/api/auth/register")) body.action = "REGISTER";
    }

    if (String(body.action || "").toUpperCase() === "VERIFY_TOKEN") {
      const authHeader = request.headers.get("Authorization");
      const cookieTok = getCookieValue(request, "diva_token") || getCookieValue(request, "diva_session");
      if ((!authHeader || !authHeader.startsWith("Bearer ")) && !body.token && cookieTok) {
        body.token = cookieTok;
      }
      if ((!authHeader || !authHeader.startsWith("Bearer ")) && !body.token) {
        return new Response(
          JSON.stringify({
            success: false,
            protocol: "SOVEREIGN_AUTH_GUARD",
            error: "Unauthorized - Missing Bearer token for protected verification"
          }),
          { status: 401, headers: CORS_HEADERS }
        );
      }
    }

    const result: any = await handleAuthEngine(body, env, clientIP, userAgent);

    // 1. OAuth Start redirect (GET)
    if (result?.redirectUrl && request.method === "GET") {
      const h = new Headers();
      h.set("Location", result.redirectUrl);
      h.set("Cache-Control", "no-store");
      return new Response(null, { status: 302, headers: h });
    }

    // 2. OAuth Callback failure -> redirect cleanly to /login instead of raw JSON
    if (isOAuthCb && !result?.success) {
      const errMsg = encodeURIComponent(result?.reason || "OAuth authentication failed");
      const h = new Headers();
      h.set("Location", `https://diva-core.com/login?error=${errMsg}`);
      h.set("Cache-Control", "no-store");
      return new Response(null, { status: 302, headers: h });
    }

    // 3. OAuth Callback / Session issuance redirect (302 + diva_session + diva_token)
    if (result?.redirectTo && result?.token && result?.success) {
      let wsSessVal = result.token;
      try {
        if (env?.DB) {
          const email = String(result?.session?.email || "").trim().toLowerCase();
          const now = Math.floor(Date.now() / 1000);
          const tenantId = await resolveOrEnsureTenantId(
            env,
            email,
            String(result?.session?.tenantId || "").trim()
          );

          if (isValidTenantId(tenantId)) {
            const sessId = "sess_" + crypto.randomUUID().replace(/-/g, "");
            await env.DB.prepare(
              `INSERT INTO diva_active_sessions (sess_id, tenant_id, expires_at) VALUES (?, ?, ?)`
            ).bind(sessId, tenantId, now + 86400 * 7).run().catch(() => {});
            wsSessVal = sessId;
          }
        }
      } catch (_e) {}

      const h = new Headers();
      h.set("Location", result.redirectTo);
      h.set("Cache-Control", "no-store");
      h.append(
        "Set-Cookie",
        `diva_session=${encodeURIComponent(wsSessVal)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`
      );
      h.append(
        "Set-Cookie",
        `diva_token=${encodeURIComponent(result.token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`
      );
      return new Response(null, { status: 302, headers: h });
    }

    // 4. Standard JSON response (with Set-Cookie on LOGIN success)
    const responseHeaders = new Headers(CORS_HEADERS);
    if (result?.success && result?.token && String(body.action || "").toUpperCase() === "LOGIN") {
      try {
        const tenantId = String(result?.session?.tenantId || "").trim();
        let wsSessVal = result.token;
        if (env?.DB && isValidTenantId(tenantId)) {
          const now = Math.floor(Date.now() / 1000);
          const sessId = "sess_" + crypto.randomUUID().replace(/-/g, "");
          await env.DB.prepare(
            `INSERT INTO diva_active_sessions (sess_id, tenant_id, expires_at) VALUES (?, ?, ?)`
          ).bind(sessId, tenantId, now + 86400 * 7).run().catch(() => {});
          wsSessVal = sessId;
        }
        responseHeaders.append(
          "Set-Cookie",
          `diva_session=${encodeURIComponent(wsSessVal)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`
        );
        responseHeaders.append(
          "Set-Cookie",
          `diva_token=${encodeURIComponent(result.token)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`
        );
      } catch (_e) {}
    }

    return new Response(
      JSON.stringify({
        success: result.success,
        protocol: "SOVEREIGN_AUTH_GUARD",
        data: result,
        timestamp: new Date().toISOString()
      }),
      {
        status: result.success ? 200 : 401,
        headers: responseHeaders
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        success: false,
        error_origin: "authEngine.ts endpoint error",
        error: err.message || "Auth Endpoint Failure"
      }),
      {
        status: 500,
        headers: CORS_HEADERS
      }
    );
  }
}
