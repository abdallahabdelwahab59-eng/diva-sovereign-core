// =====================================================================
// === DIVA Core Edge Real-Time Diagnostics & Self-Healing Engine    ===
// =====================================================================

export class EdgeSelfHealer {
  /**
   * 🛠️ تشخيص حقيقي لسلامة قاعدة البيانات D1 وتنفيذ الإصلاح الذاتي الفوري عند الحاجة
   */
  static async runDiagnosticsAndHeal(env: any): Promise<{
    diagnosticStatus: string;
    actionsHealed: string[];
    healthScore: number;
    diagnosticsTelemetry: Record<string, any>;
  }> {
    const actionsHealed: string[] = [];
    let healthScore = 100;
    let dbLatencyMs = 0;
    let expiredSessionsCleaned = 0;
    let oldPingsCleaned = 0;

    if (!env || !env.DB) {
      return {
        diagnosticStatus: "CRITICAL_DB_BINDING_MISSING",
        actionsHealed: ["ALERT_DB_UNAVAILABLE"],
        healthScore: 20,
        diagnosticsTelemetry: { databaseConnected: false }
      };
    }

    const diagStart = performance.now();

    try {
      // 1. فحص نبض وسلامة قاعدة البيانات الفعلي
      await env.DB.prepare("SELECT 1 as heartbeat").first();
      dbLatencyMs = Math.round((performance.now() - diagStart) * 100) / 100;

      if (dbLatencyMs > 300) {
        healthScore -= 15;
        actionsHealed.push(`HIGH_DB_LATENCY_DETECTED_${dbLatencyMs}MS`);
      } else {
        actionsHealed.push(`DB_HEARTBEAT_VERIFIED_${dbLatencyMs}MS`);
      }

      // 2. علاج ذاتي فوري: حذف الجلسات المنتهية الصلاحية لتسريع الاستعلامات
      const now = Date.now();
      for (const table of ["sessions", "diva_sessions"]) {
        try {
          const cleanRes = await env.DB.prepare(
            `DELETE FROM ${table} WHERE expires_at < ?`
          ).bind(now).run();
          expiredSessionsCleaned += Number(cleanRes.meta?.changes || 0);
        } catch (e) {}
      }

      if (expiredSessionsCleaned > 0) {
        actionsHealed.push(`AUTO_PURGED_${expiredSessionsCleaned}_EXPIRED_SESSIONS`);
      } else {
        actionsHealed.push("SESSION_TABLES_CLEAN_OPTIMAL");
      }

      // 3. علاج ذاتي: تقليم نبضات الرادار المؤقتة الأقدم من 24 ساعة لمنع تضخم السجلات
      const oneDayAgo = now - (24 * 60 * 60 * 1000);
      try {
        const pingRes = await env.DB.prepare(
          "DELETE FROM system_incident_logs WHERE incident_type = 'RADAR_TELEMETRY_PING' AND created_at < ?"
        ).bind(oneDayAgo).run();
        oldPingsCleaned = Number(pingRes.meta?.changes || 0);
      } catch (e) {}

      if (oldPingsCleaned > 0) {
        actionsHealed.push(`TRIMMED_${oldPingsCleaned}_STALE_TELEMETRY_PINGS`);
      }

      // 4. تسجيل عملية التشخيص والإصلاح الحقيقية في الجدول الصحيح (system_incident_logs)
      await env.DB.prepare(
        "INSERT INTO system_incident_logs (incident_type, details, query_payload, created_at) VALUES (?, ?, ?, ?)"
      ).bind(
        "AUTONOMOUS_SELF_HEAL",
        `Self-Healer run completed (Score: ${healthScore}/100, Latency: ${dbLatencyMs}ms)`,
        JSON.stringify({ actionsHealed, expiredSessionsCleaned, oldPingsCleaned }),
        now
      ).run();

    } catch (e: any) {
      healthScore = 30;
      actionsHealed.push(`DB_DIAGNOSTIC_EXCEPTION: ${e.message}`);
    }

    return {
      diagnosticStatus: healthScore >= 80 ? "HEALTHY_AUTONOMOUS_VERIFIED" : "DEGRADED_RECOVERY_MODE",
      actionsHealed,
      healthScore,
      diagnosticsTelemetry: {
        databaseConnected: true,
        measuredHeartbeatMs: dbLatencyMs,
        reclaimedExpiredSessions: expiredSessionsCleaned,
        reclaimedTelemetryPings: oldPingsCleaned
      }
    };
  }

  /**
   * 🌐 نقطة نهاية API لمسار الإصلاح الذاتي الحقيقي على الحافة
   */
  static async handleHealerEndpoint(request: Request, env: any): Promise<Response> {
    const healingReport = await EdgeSelfHealer.runDiagnosticsAndHeal(env);

    const finalResponse = {
      success: healingReport.healthScore >= 50,
      healerEngine: "DIVA Sovereign Edge Real-Time Self-Healer",
      healingReport,
      timestamp: Date.now()
    };

    return new Response(JSON.stringify(finalResponse, null, 2), {
      status: healingReport.healthScore >= 50 ? 200 : 503,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Edge-Self-Healer": `Health-${healingReport.healthScore}`
      }
    });
  }
}

