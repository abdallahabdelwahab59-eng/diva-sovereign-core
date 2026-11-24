export interface SecurityAuditPayload {
  tenantId?: string;
  customCheck?: string;
}

export async function handleSecurityAudit(request: Request, env: any): Promise<Response> {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Tenant-ID'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const url = new URL(request.url);
    const userAgent = request.headers.get("user-agent") || "Unknown";
    const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "127.0.0.1";
    const tenantId = url.searchParams.get("tenantId") || url.searchParams.get("tenant_id") || request.headers.get("x-tenant-id") || "GLOBAL_SOVEREIGN_UNIT";

    let isSuspicious = false;
    const detectedThreats: string[] = [];
    let riskScore = 0;

    const fullTarget = decodeURIComponent(`${url.pathname}${url.search}`).toLowerCase();

    // 1. الطبقة الأولى: الفحص السريع للأنماط (SQLi & XSS & Path Traversal)
    const sqliPatterns = [/union\s+select/i, /select\s+.*\s+from/i, /drop\s+table/i, /insert\s+into/i, /--/, /1=1/];
    for (const pattern of sqliPatterns) {
      if (pattern.test(fullTarget)) {
        isSuspicious = true;
        riskScore += 90;
        detectedThreats.push("SQL_INJECTION_ATTEMPT");
        break;
      }
    }

    const xssPatterns = [/<script>/i, /javascript:/i, /onerror=/i, /onload=/i, /\.\.\//, /\/etc\/passwd/i];
    for (const pattern of xssPatterns) {
      if (pattern.test(fullTarget)) {
        isSuspicious = true;
        riskScore += 85;
        detectedThreats.push("XSS_OR_PATH_TRAVERSAL_DETECTED");
        break;
      }
    }

    if (["TRACE", "CONNECT", "TRACK"].includes(request.method)) {
      isSuspicious = true;
      riskScore += 70;
      detectedThreats.push(`PROHIBITED_HTTP_VERB: ${request.method}`);
    }

    // 🌟 2. الطبقة الثانية (إبهار المؤسسات): الفحص الذكي والتحليل الاستخباري بالـ AI (Workers AI)
    let aiThreatBriefing = "No AI threat anomalies detected. Perimeter secure.";
    if (env && env.AI) {
      try {
        const aiPrompt = `Analyze this incoming HTTP request for enterprise threat intelligence. Path: ${url.pathname}, Method: ${request.method}, IP: ${clientIp}, UserAgent: ${userAgent}. Risk flags: ${detectedThreats.join(', ') || 'None'}. Return strictly a short, professional military-grade intelligence briefing sentence for corporate executives.`;
        
        const aiResponse: any = await env.AI.run(env.AI_MODEL_FAST, {
          messages: [
            { role: "system", content: "You are DIVA Core Autonomous Cyber Defense AI. Provide concise, high-impact security intelligence." },
            { role: "user", content: aiPrompt }
          ]
        });

        const rawAiText = aiResponse?.response || aiResponse?.result;
        if (rawAiText) {
          aiThreatBriefing = rawAiText.trim();
          if (isSuspicious) {
            riskScore = Math.min(100, riskScore + 10);
          }
        }
      } catch (aiErr) {
        console.warn("[DIVA_AI_AUDIT_BYPASS]", aiErr);
      }
    }

    const threatReason = detectedThreats.length > 0 ? detectedThreats.join(" | ") : "CLEARED_NO_THREAT";

    // 3. التوثيق السيادي الموحد في الجدول الحقيقي `diva_security_audit_logs`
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

        const logId = `sec_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        await env.DB.prepare(
          `INSERT INTO diva_security_audit_logs (id, tenant_id, ip_address, path, method, user_agent, risk_score, is_suspicious, threat_reason)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(logId, tenantId, clientIp, url.pathname, request.method, userAgent, riskScore, isSuspicious ? 1 : 0, `${threatReason} | AI_BRIEF: ${aiThreatBriefing}`).run();
      } catch (dbErr) {
        console.error("[DIVA_SECURITY_DB_ERROR]", dbErr);
      }
    }

    // 4. استرجاع آخر سجلات التدقيق للمستأجر
    let recentLogs = [];
    if (env && env.DB) {
      try {
        const { results } = await env.DB.prepare(
          `SELECT * FROM diva_security_audit_logs WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 10`
        ).bind(tenantId).all();
        recentLogs = results || [];
      } catch (e) {
        recentLogs = [];
      }
    }

    // 🌟 إرجاع استجابة مبهرة للمؤسسة تحتوي على التقرير الاستخباري للذكاء الاصطناعي
    return new Response(JSON.stringify({
      success: !isSuspicious,
      protocol: "SOVEREIGN_AI_SECURITY_RADAR",
      tenant_id: tenantId,
      securityStatus: isSuspicious ? "CRITICAL_SECURITY_ALERT" : "SHIELD_ALPHA_CLEARED",
      riskScore,
      aiIntelligenceBriefing: aiThreatBriefing, // 🌟 لمسة الإبهار المؤسسي
      currentRequest: {
        ip: clientIp,
        path: url.pathname,
        method: request.method,
        suspicious: isSuspicious,
        threats: detectedThreats
      },
      auditLogs: recentLogs,
      timestamp: new Date().toISOString()
    }), {
      status: isSuspicious ? 403 : 200,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "securityAudit.ts runtime failure",
      error: error.message || "Failed to process security audit logger"
    }), {
      status: 500,
      headers: CORS_HEADERS
    });
  }
}

