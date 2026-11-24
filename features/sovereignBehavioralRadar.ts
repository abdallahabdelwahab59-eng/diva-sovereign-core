// =====================================================================
// === DIVA Core Sovereign Behavioral Radar & Real-Time Telemetry    ===
// =====================================================================

export class SovereignBehavioralRadar {
  /**
   * 📡 تحليل السلوك اللحظي ومعدل التكرار (Rate Velocity) وبصمة الاتصال الحقيقية
   */
  static async scanBehavioralPattern(request: Request, env?: any): Promise<{
    status: string;
    anomalyScore: number;
    requestVelocity1Min: number;
    riskFactors: string[];
    networkFingerprint: Record<string, any>;
    actionRecommended: string;
  }> {
    const url = new URL(request.url);
    const cf = (request as any).cf || {};
    const clientIP = request.headers.get("cf-connecting-ip") || "0.0.0.0";
    const userAgent = request.headers.get("user-agent") || "";
    const acceptLang = request.headers.get("accept-language") || "";
    const acceptHeader = request.headers.get("accept") || "";

    let anomalyScore = Number(cf.threatScore ?? 0);
    const riskFactors: string[] = [];
    let requestVelocity1Min = 1;

    // 1. فحص بصمة المتصفح والاتصال (Browser & Protocol Fingerprinting)
    if (!acceptLang) {
      anomalyScore += 20;
      riskFactors.push("MISSING_ACCEPT_LANGUAGE_HEADER");
    }
    if (!acceptHeader || acceptHeader === "*/*") {
      anomalyScore += 15;
      riskFactors.push("GENERIC_AUTOMATED_ACCEPT_HEADER");
    }
    if (url.search.length > 180) {
      anomalyScore += 25;
      riskFactors.push("ABNORMAL_QUERY_LENGTH");
    }
    if (cf.httpProtocol && cf.httpProtocol !== "HTTP/2" && cf.httpProtocol !== "HTTP/3") {
      anomalyScore += 15;
      riskFactors.push(`LEGACY_PROTOCOL_${cf.httpProtocol}`);
    }

    // 2. قياس سرعة وتكرار الطلبات الحقيقي من قاعدة البيانات خلال آخر 60 ثانية
    if (env && env.DB) {
      try {
        const oneMinuteAgo = Date.now() - 60000;
        const ipHash = clientIP.replace(/\.\d+$/, ".x");
        const countRes = await env.DB.prepare(
          "SELECT COUNT(*) as hits FROM system_incident_logs WHERE incident_type = 'RADAR_TELEMETRY_PING' AND details LIKE ? AND created_at > ?"
        ).bind(`%${ipHash}%`, oneMinuteAgo).first();

        requestVelocity1Min = Number((countRes as any)?.hits ?? 0) + 1;

        // تسجيل النبضة الحالية لحساب السرعة بدقة
        await env.DB.prepare(
          "INSERT INTO system_incident_logs (incident_type, details, query_payload, created_at) VALUES (?, ?, ?, ?)"
        ).bind(
          "RADAR_TELEMETRY_PING",
          `Client ${ipHash} (${cf.country || "XX"}) velocity: ${requestVelocity1Min}/min`,
          JSON.stringify({ path: url.pathname, proto: cf.httpProtocol }),
          Date.now()
        ).run();

        if (requestVelocity1Min > 15) {
          anomalyScore += 45;
          riskFactors.push(`HIGH_REQUEST_VELOCITY_${requestVelocity1Min}_PER_MIN`);
        }
      } catch (e) {}
    }

    anomalyScore = Math.min(anomalyScore, 100);

    let status = "BEHAVIOR_NORMAL_STABLE";
    let actionRecommended = "ALLOW_AND_MONITOR";

    if (anomalyScore >= 70) {
      status = "CRITICAL_ANOMALY_DETECTED";
      actionRecommended = "ISOLATE_AND_THROTTLE_CLIENT";
    } else if (anomalyScore >= 35) {
      status = "ELEVATED_AUTOMATION_RISK";
      actionRecommended = "ENHANCED_CHALLENGE_MONITORING";
    }

    return {
      status,
      anomalyScore,
      requestVelocity1Min,
      riskFactors,
      networkFingerprint: {
        ipMasked: clientIP.replace(/\.\d+$/, ".***"),
        country: cf.country || "UNKNOWN",
        city: cf.city || "UNKNOWN",
        asn: cf.asn || "UNKNOWN",
        httpProtocol: cf.httpProtocol || "HTTP/2",
        tlsCipher: cf.tlsCipher || "AEAD-AES128-GCM-SHA256"
      },
      actionRecommended
    };
  }

  /**
   * 🌐 نقطة نهاية API لرادار السلوك الحقيقي على الحافة
   */
  static async handleRadarEndpoint(request: Request, env: any): Promise<Response> {
    const radarAnalysis = await SovereignBehavioralRadar.scanBehavioralPattern(request, env);

    const radarReport = {
      success: true,
      radarEngine: "DIVA Sovereign Real-Time Behavioral Radar",
      surveillanceStatus: "ACTIVE_REALTIME_INSPECTION",
      analysis: radarAnalysis,
      timestamp: Date.now()
    };

    return new Response(JSON.stringify(radarReport, null, 2), {
      status: radarAnalysis.anomalyScore >= 70 ? 429 : 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Sovereign-Behavioral-Radar": `Score-${radarAnalysis.anomalyScore}`
      }
    });
  }
}

