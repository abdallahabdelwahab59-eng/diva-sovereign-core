// =====================================================================
// === DIVA Core Unified Sovereign Edge Matrix & Real-Time Telemetry ===
// =====================================================================

export class SovereignMatrix {
  /**
   * 🌐 مركز القياس الفعلي ومراقبة سلامة النواة وقاعدة البيانات على الحافة
   */
  static async handleMatrixEndpoint(request: Request, env: any): Promise<Response> {
    const requestStart = performance.now();

    // 1. استخراج بيانات عقدة الخادم الحقيقية من شبكة Cloudflare
    const cf = (request as any).cf || {};
    const edgeColo = cf.colo || "LOCAL-DEV";
    const edgeCountry = cf.country || "UNKNOWN";
    const cfRay = request.headers.get("cf-ray") || `local-${Date.now()}`;

    // 2. فحص حقيقي لقاعدة البيانات D1 وقياس زمن الاستجابة الفعلي
    let dbStatus = "DISCONNECTED";
    let actualTablesCount = 0;
    let totalIncidents24h = 0;
    let dbQueryLatencyMs = 0;
    let dbErrorDetail: string | null = null;

    if (env && env.DB) {
      const dbStart = performance.now();
      try {
        // استعلام متزامن (Batch) لجلب عدد الجداول الفعلي وعدد السجلات في آخر 24 ساعة
        const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
        const batchResults = await env.DB.batch([
          env.DB.prepare("SELECT COUNT(*) as count FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"),
          env.DB.prepare("SELECT COUNT(*) as count FROM system_incident_logs WHERE created_at > ?").bind(oneDayAgo)
        ]);

        dbQueryLatencyMs = Math.round((performance.now() - dbStart) * 100) / 100;
        actualTablesCount = Number((batchResults[0]?.results?.[0] as any)?.count ?? 0);
        totalIncidents24h = Number((batchResults[1]?.results?.[0] as any)?.count ?? 0);
        dbStatus = "CONNECTED_VERIFIED";
      } catch (e: any) {
        dbQueryLatencyMs = Math.round((performance.now() - dbStart) * 100) / 100;
        dbStatus = "DATABASE_FAULT";
        dbErrorDetail = e.message;
      }
    }

    // 3. تقييم الحالة التشغيلية الحقيقية بناءً على القياسات الفعلية
    const isHealthy = dbStatus === "CONNECTED_VERIFIED" && dbQueryLatencyMs < 500;
    const totalExecutionMs = Math.round((performance.now() - requestStart) * 100) / 100;

    const unifiedReport = {
      success: isHealthy,
      sovereignCore: "DIVA Edge Real-Time Telemetry Matrix",
      operationalState: isHealthy ? "NOMINAL_VERIFIED" : "DEGRADED_CHECK_REQUIRED",
      edgeInfrastructure: {
        dataCenterColo: edgeColo,
        regionCountry: edgeCountry,
        traceRayId: cfRay,
        protocol: request.headers.get("x-forwarded-proto") || "https"
      },
      databaseTelemetry: {
        engineStatus: dbStatus,
        actualSchemaTables: actualTablesCount,
        incidentsLast24h: totalIncidents24h,
        dbRoundtripLatencyMs: dbQueryLatencyMs,
        ...(dbErrorDetail ? { error: dbErrorDetail } : {})
      },
      executionMetrics: {
        totalHandlerTimeMs: totalExecutionMs,
        memoryState: "ISOLATE_ACTIVE"
      },
      timestamp: Date.now()
    };

    return new Response(JSON.stringify(unifiedReport, null, 2), {
      status: isHealthy ? 200 : 503,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store, no-cache, must-revalidate",
        "X-Sovereign-Matrix": isHealthy ? "Verified-Live" : "Degraded",
        "X-DB-Latency-Ms": String(dbQueryLatencyMs)
      }
    });
  }
}

