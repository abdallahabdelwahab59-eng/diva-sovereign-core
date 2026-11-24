export interface AuthPayload {
  email?: string;
  password?: string;
  tenantId?: string;
  action: "REGISTER" | "LOGIN" | "VERIFY_TOKEN" | "LOGOUT";
  token?: string;
  preferredLanguage?: string;
}

// 🌐 ترويسات CORS الموحدة لكافة الاستجابات
const CORS_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Tenant-ID, X-Client-IP"
};

// 🛡️ ذاكرة التحكم في معدل الطلبات للحد من هجمات القوة الغاشمة (Brute-Force Protection)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string, limit: number = 10, windowMs: number = 60000): boolean {
  const now = Date.now();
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

// 🔐 دالة التشفير السيادي للكلمات والمرور والتوكنات (SHA-256 Web Crypto API)
async function hashString(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

// 📜 دالة تسجيل أحداث الأمان في جدول D1 الموحد `diva_security_audit_logs`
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

      const logId = `auth_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      await env.DB.prepare(
        `INSERT INTO diva_security_audit_logs (id, tenant_id, ip_address, path, method, user_agent, risk_score, is_suspicious, threat_reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(logId, tenantId, ip, "/api/auth", "POST", "DIVA-ZeroTrust-Auth", riskScore, riskScore > 75 ? 1 : 0, `${eventType}: ${details}`).run();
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
  session?: any 
}> {
  
  if (!env || !env.DB) {
    return { success: false, reason: "Database binding missing (env.DB)" };
  }

  const tenantId = payload.tenantId || "GLOBAL_SOVEREIGN_TENANT";

  try {
    // -------------------------------------------------------------------------
    // 1. عملية التسجيل السيادي (REGISTER)
    // -------------------------------------------------------------------------
    if (payload.action === "REGISTER") {
      if (!payload.email || !payload.password) {
        return { success: false, reason: "Email and password are required for registration" };
      }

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

      const userId = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const assignedTenant = payload.tenantId || `tenant_${Math.random().toString(36).substring(2, 7)}`;
      const passwordHash = await hashString(payload.password);
      const lang = payload.preferredLanguage || "ar";

      await env.DB.prepare(
        `INSERT INTO diva_users (id, tenant_id, email, password_hash, role, license_tier, status, preferred_language) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(userId, assignedTenant, payload.email, passwordHash, "ENTERPRISE_ADMIN", "ENTERPRISE", "ACTIVE", lang).run();

      await logSecurityEvent(env, assignedTenant, "USER_REGISTERED", `Registered email: ${payload.email}`, clientIP, 0);

      return {
        success: true,
        role: "ENTERPRISE_ADMIN",
        licenseTier: "ENTERPRISE",
        reason: "Sovereign user registered successfully with Enterprise privileges."
      };
    }

    // -------------------------------------------------------------------------
    // 2. عملية تسجيل الدخول المحصنة بالذكاء الاصطناعي (LOGIN)
    // -------------------------------------------------------------------------
    if (payload.action === "LOGIN") {
      if (!payload.email || !payload.password) {
        return { success: false, reason: "Email and password are required for login" };
      }

      const passwordHash = await hashString(payload.password);
      
      const user: any = await env.DB.prepare(
        `SELECT * FROM diva_users WHERE email = ? AND password_hash = ?`
      ).bind(payload.email, passwordHash).first();

      if (!user) {
        await logSecurityEvent(env, tenantId, "LOGIN_FAILED", `Invalid attempt for email: ${payload.email}`, clientIP, 80);
        return { success: false, reason: "Invalid email or password" };
      }

      if (user.status !== "ACTIVE") {
        return { success: false, reason: "Account is suspended or pending compliance approval." };
      }

      // 🌟 فحص أمني استخباري عالي المستوى بالذكاء الاصطناعي (Workers AI - Llama 3.1)
      let aiAnalysisResult = { riskScore: 5, notes: "Zero-Trust Perimeter Clear. Nominal login pattern.", threatCategory: "SAFE" };
      if (env.AI) {
        try {
          const aiPrompt = `Analyze login security metadata for enterprise platform access. User Email: ${payload.email}, IP: ${clientIP}, UserAgent: ${userAgent}, Role: ${user.role}. Return strictly a JSON object: {"riskScore": number (0-100), "threatCategory": "SAFE"|"SUSPICIOUS"|"CRITICAL", "notes": "short executive sentence"}`;
          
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
        await logSecurityEvent(env, user.tenant_id, "LOGIN_BLOCKED_AI", `Blocked by AI Risk Score: ${aiAnalysisResult.riskScore}`, clientIP, aiAnalysisResult.riskScore);
        return { 
          success: false, 
          reason: `Access denied by Sovereign AI Defense: ${aiAnalysisResult.notes}`, 
          aiRiskAnalysis: aiAnalysisResult 
        };
      }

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

      const rawToken = `tok_${user.id}_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
      const tokenHash = await hashString(rawToken);
      const sessionId = `ses_${Date.now()}`;
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

      await env.DB.prepare(
        `INSERT INTO diva_sessions (id, user_id, token_hash, device_info, ip_address, expires_at) VALUES (?, ?, ?, ?, ?, ?)`
      ).bind(sessionId, user.id, tokenHash, userAgent, clientIP, expiresAt).run();

      await logSecurityEvent(env, user.tenant_id, "LOGIN_SUCCESS", `Issued session for user: ${user.id}`, clientIP, aiAnalysisResult.riskScore);

      return {
        success: true,
        token: rawToken,
        role: user.role,
        licenseTier: user.license_tier,
        reason: "Login authorized. Sovereign Zero-Trust session token issued.",
        aiRiskAnalysis: aiAnalysisResult,
        session: {
          userId: user.id,
          tenantId: user.tenant_id,
          email: user.email,
          role: user.role,
          licenseTier: user.license_tier,
          language: user.preferred_language || "ar"
        }
      };
    }

    // -------------------------------------------------------------------------
    // 3. التحقق اللحظي من الجلسات والتوكنات (VERIFY_TOKEN)
    // -------------------------------------------------------------------------
    if (payload.action === "VERIFY_TOKEN" && payload.token) {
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

    // -------------------------------------------------------------------------
    // 4. إبطال الجلسة وتمرير تسجيل الخروج (LOGOUT)
    // -------------------------------------------------------------------------
    if (payload.action === "LOGOUT" && payload.token) {
      const tokenHash = await hashString(payload.token);
      await env.DB.prepare(
        `DELETE FROM diva_sessions WHERE token_hash = ?`
      ).bind(tokenHash).run();

      await logSecurityEvent(env, tenantId, "LOGOUT_SUCCESS", "Session token revoked.", clientIP, 0);

      return {
        success: true,
        reason: "Session successfully revoked. Sovereign logout complete."
      };
    }

    return { success: false, reason: "Invalid authentication action specified." };

  } catch (err: any) {
    return { success: false, reason: `Auth Engine Runtime Error: ${err.message}` };
  }
}

/**
 * 🛠️ دالة هيلبر سريعة وموحدة تستدعيها جميع خدمات المنظومة (dashboardApi, iotCommandCenter, compliance, etc.)
 * للتحقق اللحظي من التوكن واستخراج هوية المستأجر ولغته ورتبته المؤسسية.
 */
export async function verifyTenantToken(request: Request, env: any) {
  const authHeader = request.headers.get("Authorization");
  let token = "";

  if (authHeader && authHeader.startsWith("Bearer ")) {
    token = authHeader.split(" ")[1];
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

// 🌐 نقطة البوابة السريعة المستقلة (Endpoint Router Handler)
export async function handleAuthEndpoint(request: Request, env: any): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const clientIP = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "127.0.0.1";
    const userAgent = request.headers.get("user-agent") || "Unknown";

    // 1. تطبيق فحص معدل الطلبات لحماية السيرفر من هجمات الإغراق
    if (!checkRateLimit(clientIP, 10, 60000)) {
      return new Response(JSON.stringify({
        success: false,
        protocol: "SOVEREIGN_AUTH_GUARD",
        error: "Too Many Requests - Sovereign rate limit exceeded. Please wait 60 seconds."
      }), {
        status: 429,
        headers: CORS_HEADERS
      });
    }

    const body: AuthPayload = await request.json();

    // 2. التحقق التلقائي للمسارات المحمية
    if (body.action === "VERIFY_TOKEN") {
      const authHeader = request.headers.get("Authorization");
      if ((!authHeader || !authHeader.startsWith("Bearer ")) && !body.token) {
        return new Response(JSON.stringify({
          success: false,
          protocol: "SOVEREIGN_AUTH_GUARD",
          error: "Unauthorized - Missing Bearer token for protected verification"
        }), {
          status: 401,
          headers: CORS_HEADERS
        });
      }
    }

    const result = await handleAuthEngine(body, env, clientIP, userAgent);

    return new Response(JSON.stringify({
      success: result.success,
      protocol: "SOVEREIGN_AUTH_GUARD",
      data: result,
      timestamp: new Date().toISOString()
    }), {
      status: result.success ? 200 : 401,
      headers: CORS_HEADERS
    });

  } catch (err: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "authEngine.ts endpoint error",
      error: err.message || "Auth Endpoint Failure"
    }), { 
      status: 500, 
      headers: CORS_HEADERS
    });
  }
}

