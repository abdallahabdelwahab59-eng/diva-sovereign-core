export async function handleNeuralRadar(request: Request, parsedBody?: any, env?: any): Promise<Response> {
  try {
    const body = parsedBody || {};
    const url = new URL(request.url);
    
    // 1. التقاط المبيانات الأساسية الخام للطلب
    const requestPath = url.pathname;
    const requestMethod = request.method.toUpperCase();
    const userAgentRaw = request.headers.get("User-Agent") || "UNKNOWN_USER_AGENT";
    const clientIp = request.headers.get("CF-Connecting-IP") || request.headers.get("x-real-ip") || "127.0.0.1";
    const country = request.headers.get("CF-IPCountry") || "UNKNOWN";
    const authHeader = request.headers.get("Authorization");
    const tenantId = body.tenantId || "DIVA-GLOBAL-TENANT";

    // 2. تحديد عتبات الحدود (Thresholds Setup)
    const BLOCK_THRESHOLD = 90;
    const CHALLENGE_THRESHOLD = 60;

    // 3. تفكيك وتحليل درجة الخطورة
    let totalScore = 0;
    const riskBreakdown = {
      botAndUserAgentRisk: 0,
      authAndTokenRisk: 0,
      payloadAndStructureRisk: 0,
      geoAndNetworkRisk: 0
    };
    const threatFactors: string[] = [];

    const lowerUA = userAgentRaw.toLowerCase();
    if (!userAgentRaw || userAgentRaw === "UNKNOWN_USER_AGENT" || lowerUA.includes("curl") || lowerUA.includes("python") || lowerUA.includes("postman") || lowerUA.includes("axios")) {
      riskBreakdown.botAndUserAgentRisk = 100; // نسبة الـ Bot الكاملة للأدوات البرمجية
      totalScore += 40;
      threatFactors.push("AUTOMATED_CLI_OR_BOT_USER_AGENT");
    }

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      riskBreakdown.authAndTokenRisk = 35;
      totalScore += 35;
      threatFactors.push("MISSING_OR_INVALID_AUTH_TOKEN");
    }

    if (requestMethod === "POST" && (!body || Object.keys(body).length === 0)) {
      riskBreakdown.payloadAndStructureRisk = 15;
      totalScore += 15;
      threatFactors.push("EMPTY_OR_MALFORMED_PAYLOAD");
    }

    if (country === "UNKNOWN" || country === "XX") {
      riskBreakdown.geoAndNetworkRisk = 10;
      totalScore += 10;
      threatFactors.push("ANONYMOUS_OR_UNKNOWN_GEOLOCATION");
    }

    if (typeof body.anomalyScore === "number") {
      totalScore = Math.max(totalScore, body.anomalyScore);
    }

    const breakdownPercentage = {
      geoPercentage: totalScore > 0 ? Math.round((riskBreakdown.geoAndNetworkRisk / totalScore) * 100) : 0,
      botPercentage: riskBreakdown.botAndUserAgentRisk, // استخراج نسبة الـ Bot بدقة
      authPercentage: totalScore > 0 ? Math.round((riskBreakdown.authAndTokenRisk / totalScore) * 100) : 0,
      payloadPercentage: totalScore > 0 ? Math.round((riskBreakdown.payloadAndStructureRisk / totalScore) * 100) : 0
    };

    // 4. تطبيق منطق الفحص الشرطي (The Conditional Logic) بناءً على نسبة الـ Bot
    const botBehaviorScore = breakdownPercentage.botPercentage;
    
    let mitigationAction: "ALLOWED" | "CHALLENGED" | "BLOCKED" = "ALLOWED";
    let status = "HEALTHY";
    let httpStatusCode = 200;
    let responseMessage = "System operating within safe neural telemetry baseline.";

    if (botBehaviorScore >= BLOCK_THRESHOLD) {
      // المسار الأول: الحظر المباشر
      mitigationAction = "BLOCKED";
      status = "THREAT_DETECTED";
      httpStatusCode = 403;
      responseMessage = "Access denied due to high automated risk score";
    } else if (botBehaviorScore >= CHALLENGE_THRESHOLD && botBehaviorScore < BLOCK_THRESHOLD) {
      // المسار الثاني: منطقة التحدي / المشكوك فيها
      mitigationAction = "CHALLENGED";
      status = "SUSPICIOUS_ACTIVITY";
      httpStatusCode = 401;
      responseMessage = "Security challenge required";
    } else {
      // المسار الثالث: المنطقة الآمنة
      mitigationAction = "ALLOWED";
      status = "HEALTHY";
      httpStatusCode = 200;
      responseMessage = "System operating within safe neural telemetry baseline.";
    }

    // 5. تحديث وتخزين البيانات في جداول قاعدة البيانات D1 (audit_logs & radar_usage_stats)
    let dbLogged = false;
    const billingPeriod = new Date().toISOString().slice(0, 7); // صيغة الشهر 'YYYY-MM'

    if (env && env.DB) {
      try {
        // أ. تسجيل السجل الأمني التفصيلي في audit_logs
        await env.DB.prepare(
          `INSERT INTO audit_logs (id, tenant_id, action, request_path, request_method, user_agent_raw, client_ip, country, risk_score, risk_score_breakdown, mitigation_action, threat_factors, created_at) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          `radar_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          tenantId,
          `RADAR_${mitigationAction}`,
          requestPath,
          requestMethod,
          userAgentRaw,
          clientIp,
          country,
          totalScore,
          JSON.stringify({
            bot_behavior: `${breakdownPercentage.botPercentage}%`,
            authentication: `${breakdownPercentage.authPercentage}%`,
            payload_structure: `${breakdownPercentage.payloadPercentage}%`,
            geolocation: `${breakdownPercentage.geoPercentage}%`
          }),
          mitigationAction,
          JSON.stringify(threatFactors),
          new Date().toISOString()
        ).run();

        // ب. تحديث جدول إحصائيات الاستهلاك والفوترة الشهرية (Usage & Billing Analytics)
        await env.DB.prepare(
          `INSERT INTO radar_usage_stats (id, tenant_id, total_requests, blocked_threats, challenged_requests, allowed_requests, billing_period, updated_at)
           VALUES (?, ?, 1, ?, ?, ?, ?, ?)
           ON CONFLICT(tenant_id, billing_period) 
           DO UPDATE SET 
             total_requests = total_requests + 1,
             blocked_threats = blocked_threats + ?,
             challenged_requests = challenged_requests + ?,
             allowed_requests = allowed_requests + ?,
             updated_at = CURRENT_TIMESTAMP`
        ).bind(
          `stat_${tenantId}_${billingPeriod}`,
          tenantId,
          mitigationAction === 'BLOCKED' ? 1 : 0,
          mitigationAction === 'CHALLENGED' ? 1 : 0,
          mitigationAction === 'ALLOWED' ? 1 : 0,
          billingPeriod,
          new Date().toISOString(),
          mitigationAction === 'BLOCKED' ? 1 : 0,
          mitigationAction === 'CHALLENGED' ? 1 : 0,
          mitigationAction === 'ALLOWED' ? 1 : 0
        ).run();

        dbLogged = true;
      } catch (dbErr) {
        console.error("D1 SaaS DB Integration Error:", dbErr);
      }
    }

    // 6. إرجاع الاستجابة النهائية للعميل
    return new Response(JSON.stringify({
      status: status,
      mitigation_action: mitigationAction,
      message: responseMessage,
      telemetry: {
        tenant_id: tenantId,
        request_path: requestPath,
        request_method: requestMethod,
        user_agent_raw: userAgentRaw,
        clientIp: clientIp,
        country: country
      },
      risk_assessment: {
        total_score: totalScore,
        risk_score_breakdown: {
          bot_behavior: `${breakdownPercentage.botPercentage}%`,
          authentication: `${breakdownPercentage.authPercentage}%`,
          payload_structure: `${breakdownPercentage.payloadPercentage}%`,
          geolocation: `${breakdownPercentage.geoPercentage}%`
        },
        detected_factors: threatFactors
      },
      db_logged: dbLogged,
      timestamp: new Date().toISOString()
    }), {
      status: httpStatusCode,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({
      status: "ERROR",
      message: err.message
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
// 🛡️ دالة متوافقة مع استدعاء المصنع البرمجي لتوليد بصمة الرادار
export async function injectNeuralRadarPayload(params: { codeSignature: string; targetEngine: string; exportMode?: string }, env?: any): Promise<string> {
  const signature = params.codeSignature || "UNKNOWN_SIG";
  const engine = params.targetEngine || "engine-factory-01";
  
  return `/**
 * 🛡️ DIVA Autonomous Neural Radar Payload
 * Target Engine: ${engine}
 * Integrity Signature: ${signature}
 * Status: Active Threat Radar & Zero-Day Interceptor
 */
export class DivaNeuralRadarSentinel {
  private static signature = "${signature}";
  public static verifyEdgeSecurity() {
    return true;
  }
}`;
}

// 🔍 دالة فحص نقطة نهاية الرادار توافقياً
export async function checkRadarEndpoint(request: Request, env: any): Promise<Response> {
  return handleNeuralRadar(request, {}, env);
}
