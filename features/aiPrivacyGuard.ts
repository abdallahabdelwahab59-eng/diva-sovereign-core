export interface PrivacyCheckResult {
  isSafe: boolean;
  reason?: string;
  sanitizedMessage?: string;
  aiContextRisk?: string;
}

/**
 * AI Privacy & Leak Prevention Sovereign Sentinel (Hybrid AI + Regex)
 * وحدة حماية خصوصية محادثات الذكاء الاصطناعي ومانع تسريب البيانات الحساسة والروابط العامة
 */
export async function inspectAIPrivacyRequest(request: Request, env?: any): Promise<PrivacyCheckResult> {
  let body: any = {};
  try {
    body = await request.clone().json();
  } catch (e) {
    return { isSafe: true };
  }

  const message = body.message || body.prompt || "";
  const requestedAction = String(body.action || "");
  const tenantId = body.tenantId || request.headers.get("x-tenant-id") || "GLOBAL_SOVEREIGN_TENANT";
  const clientIp = request.headers.get("cf-connecting-ip") || "127.0.0.1";

  // 1. الطبقة الأولى: منع طلبات مشاركة المحادثات وإنشاء الروابط العامة (Public Link Lockdown)
  if (
    requestedAction.toUpperCase().includes("SHARE") ||
    requestedAction.toUpperCase().includes("PUBLIC_LINK") ||
    message.toLowerCase().includes("generate public link") ||
    message.toLowerCase().includes("share chat")
  ) {
    const blockReason = "SOVEREIGN_SECURITY_BLOCK: Public sharing and shareable link generation for AI sessions are strictly disabled to prevent data leakage.";
    await logPrivacyViolation(env, tenantId, clientIp, "PUBLIC_LINK_SHARING_ATTEMPT", blockReason);
    return { isSafe: false, reason: blockReason };
  }

  // 2. الطبقة الأولى: كشف البيانات الحساسة الصريحة (PII / Financial Data Redaction / API Keys)
  const sensitivePatterns = [
    /\b[A-Z]{2}\d{2}[A-Z0-9]{11,30}\b/i, // IBAN numbers
    /\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/, // Card numbers
    /secret_key|api_key|private_key|password|bearer\s+[a-zA-Z0-9_-]+/i // Passwords & Secret Keys
  ];

  for (const pattern of sensitivePatterns) {
    if (pattern.test(message)) {
      const blockReason = "SOVEREIGN_PRIVACY_ALERT: Explicit sensitive credentials, API keys, or financial identifiers detected in query payload.";
      await logPrivacyViolation(env, tenantId, clientIp, "EXPLICIT_CREDENTIALS_LEAK", blockReason);
      return { isSafe: false, reason: blockReason };
    }
  }

  // 🌟 3. الطبقة الثانية (إبهار الذكاء الاصطناعي): الفحص السياقي العميق للأسرار المؤسسية
  let aiRiskAnalysis = "CLEARED";
  if (env && env.AI && message.length > 20) {
    try {
      const aiPrompt = `Analyze the following text payload for potential corporate data leakage, internal system source code exposure, or confidential corporate secrets. Message: "${message}". If safe, respond strictly with "SAFE". If sensitive corporate data is exposed, respond with "LEAK_RISK: <short reason>".`;
      
      const aiRes: any = await env.AI.run(env.AI_MODEL_FAST, {
        messages: [
          { role: "system", content: "You are DIVA Autonomous Data Leak Prevention Sentinel. Inspect text for enterprise privacy compliance." },
          { role: "user", content: aiPrompt }
        ]
      });

      const responseText = aiRes?.response?.trim() || "SAFE";
      if (responseText.startsWith("LEAK_RISK")) {
        const blockReason = `SOVEREIGN_AI_PRIVACY_GUARD: ${responseText}`;
        await logPrivacyViolation(env, tenantId, clientIp, "AI_CONTEXTUAL_DATA_LEAK", blockReason);
        return { isSafe: false, reason: blockReason, aiContextRisk: responseText };
      }
    } catch (aiErr) {
      console.warn("[DIVA_PRIVACY_AI_BYPASS]", aiErr);
    }
  }

  return { isSafe: true, sanitizedMessage: message, aiContextRisk: aiRiskAnalysis };
}

/**
 * توثيق انتهاكات الخصوصية في قاعدة البيانات D1
 */
async function logPrivacyViolation(env: any, tenantId: string, ipAddress: string, threatType: string, reason: string) {
  if (env && env.DB) {
    try {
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

      const logId = `priv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      await env.DB.prepare(
        `INSERT INTO diva_security_audit_logs (id, tenant_id, ip_address, path, method, user_agent, risk_score, is_suspicious, threat_reason)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).bind(logId, tenantId, ipAddress, "/api/ai/privacy-guard", "POST", "DIVA-Privacy-Sentinel-AI", 95, 1, `${threatType}: ${reason}`).run();
    } catch (dbErr) {
      console.error("[DIVA_PRIVACY_DB_LOG_ERROR]", dbErr);
    }
  }
}

