// =====================================================================
// === DIVA Core Sovereign Steel-Hardened WAF & Security Shield      ===
// =====================================================================

export class SovereignShield {
  /**
   * 🛡️ فحص أمني حقيقي متعدد الطبقات (WAF) للروابط والترويسات ودرجة تهديد Cloudflare
   */
  static async validateAndShieldRequest(request: Request, env?: any): Promise<{
    shielded: boolean;
    blocked: boolean;
    threatLevel: string;
    threatScore: number;
    matchedRules: string[];
    actionTaken: string;
    clientTelemetry: Record<string, any>;
  }> {
    const url = new URL(request.url);
    const fullTarget = decodeURIComponent(url.pathname + url.search).toLowerCase();
    const userAgent = (request.headers.get("user-agent") || "").toLowerCase();
    const clientIP = request.headers.get("cf-connecting-ip") || "0.0.0.0";
    const cf = (request as any).cf || {};

    const cfThreatScore = Number(cf.threatScore ?? 0);
    const matchedRules: string[] = [];
    let calculatedRisk = cfThreatScore;

    // 1. كشف أدوات الفحص والاختراق الآلية (Scanner & Exploit Tools)
    const maliciousAgents = ["sqlmap", "nikto", "nmap", "masscan", "acunetix", "nessus", "dirbuster", "gobuster", "wpscan", "nuclei", "zgrab"];
    if (!userAgent || userAgent.length < 8 || maliciousAgents.some(tool => userAgent.includes(tool))) {
      matchedRules.push("MALICIOUS_OR_EMPTY_USER_AGENT");
      calculatedRisk += 60;
    }

    // 2. كشف محاولات حقن قواعد البيانات (SQL Injection Patterns)
    const sqliPatterns = [
      /(\bunion\b.*\bselect\b)/i,
      /(\bselect\b.*\bfrom\b.*\binformation_schema\b)/i,
      /(\bdrop\b\s+\btable\b)/i,
      /('|\")\s*(or|and)\s*('|\")?\d+('|\")?\s*=\s*('|\")?\d+/i,
      /(sleep\(\d+\)|benchmark\(|waitfor\s+delay)/i
    ];
    if (sqliPatterns.some(rx => rx.test(fullTarget))) {
      matchedRules.push("SQL_INJECTION_ATTEMPT");
      calculatedRisk += 85;
    }

    // 3. كشف محاولات اختراق المسارات والملفات الحساسة (Path Traversal & Sensitive Files)
    const traversalPatterns = [
      /\.\.\//,
      /\/etc\/passwd/,
      /\/\.env/,
      /\/\.git\//,
      /\/wp-admin/,
      /\/phpmyadmin/
    ];
    if (traversalPatterns.some(rx => rx.test(fullTarget))) {
      matchedRules.push("PATH_TRAVERSAL_OR_SENSITIVE_FILE_PROBE");
      calculatedRisk += 75;
    }

    // 4. كشف محاولات حقن الأكواد الخبيثة (XSS)
    const xssPatterns = [/<script\b[^>]*>/i, /javascript:/i, /onerror\s*=/i, /onload\s*=/i];
    if (xssPatterns.some(rx => rx.test(fullTarget))) {
      matchedRules.push("XSS_PAYLOAD_DETECTED");
      calculatedRisk += 70;
    }

    // 5. تقييم مستوى الخطر النهائي واتخاذ قرار الحظر الفعلي
    const isBlocked = calculatedRisk >= 50 || matchedRules.length > 0;
    let threatLevel = "LOW_VERIFIED_CLEAN";
    if (calculatedRisk >= 75) threatLevel = "CRITICAL_ATTACK_BLOCKED";
    else if (calculatedRisk >= 50) threatLevel = "HIGH_THREAT_BLOCKED";
    else if (calculatedRisk >= 20) threatLevel = "MODERATE_MONITORED";

    // 6. تسجيل الهجمات الحقيقية المحظورة في قاعدة البيانات D1 للملاحقة الأمنية
    if (isBlocked && env && env.DB) {
      try {
        await env.DB.prepare(
          "INSERT INTO system_incident_logs (incident_type, details, query_payload, created_at) VALUES (?, ?, ?, ?)"
        ).bind(
          "WAF_SHIELD_BLOCK",
          `Blocked ${threatLevel} from IP ${clientIP} (${cf.country || "XX"})`,
          JSON.stringify({ path: url.pathname, rules: matchedRules, risk: calculatedRisk, ua: userAgent.slice(0, 100) }),
          Date.now()
        ).run();
      } catch (e) {}
    }

    return {
      shielded: true,
      blocked: isBlocked,
      threatLevel,
      threatScore: Math.min(calculatedRisk, 100),
      matchedRules,
      actionTaken: isBlocked ? "HTTP_403_CONNECTION_TERMINATED" : "VERIFIED_PASS_TO_EDGE",
      clientTelemetry: {
        ipMasked: clientIP.replace(/\.\d+$/, ".***"),
        country: cf.country || "UNKNOWN",
        asn: cf.asn || "UNKNOWN",
        tlsVersion: cf.tlsVersion || "UNKNOWN"
      }
    };
  }

  /**
   * 🌐 نقطة نهاية فحص الدرع الأمني وحظر التهديدات الفعلية
   */
  static async handleShieldEndpoint(request: Request, env: any): Promise<Response> {
    const shieldEvaluation = await SovereignShield.validateAndShieldRequest(request, env);

    const shieldReport = {
      success: !shieldEvaluation.blocked,
      steelCore: "DIVA Sovereign Real-Time WAF Shield",
      evaluation: shieldEvaluation,
      securityProtocol: "ACTIVE_WAF_ENFORCEMENT",
      timestamp: Date.now()
    };

    // إرجاع 403 Forbidden حقيقي عند اكتشاف هجوم، و 200 OK للطلبات السليمة
    return new Response(JSON.stringify(shieldReport, null, 2), {
      status: shieldEvaluation.blocked ? 403 : 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "X-Sovereign-Steel-Shield": shieldEvaluation.blocked ? "BLOCKED-403" : "VERIFIED-200"
      }
    });
  }
}

