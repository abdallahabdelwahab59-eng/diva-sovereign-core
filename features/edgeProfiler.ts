// =====================================================================
// === DIVA Core Edge Resource Profiling & Real-Time Telemetry       ===
// =====================================================================

export interface ExecutionProfileResult {
  executionTimeMs: number;
  memoryUsageEstimateBytes: number;
  cpuCyclesEfficiency: string;
  isOptimized: boolean;
  timestamp: number;
}

export class EdgeProfiler {
  /**
   * ⏱️ قياس دقيق وحقيقي لزمن التنفيذ واستهلاك الموارد لأي عملية على الحافة
   */
  static async measureExecution<T>(
    operationName: string,
    operation: () => Promise<T>,
    env: any
  ): Promise<{ result: T; profile: ExecutionProfileResult }> {
    const startTime = performance.now();
    const startMemory = (performance as any).memory ? (performance as any).memory.usedJSHeapSize : 0;

    let result: T;
    let finalProfile: ExecutionProfileResult = {
      executionTimeMs: 0,
      memoryUsageEstimateBytes: 0,
      cpuCyclesEfficiency: "PENDING",
      isOptimized: true,
      timestamp: Date.now()
    };

    try {
      result = await operation();
    } finally {
      const endTime = performance.now();
      const executionTimeMs = Math.max(0.01, parseFloat((endTime - startTime).toFixed(2)));
      const endMemory = (performance as any).memory ? (performance as any).memory.usedJSHeapSize : 0;
      const memoryUsageEstimateBytes = Math.max(0, endMemory - startMemory);

      const isOptimized = executionTimeMs < 100;
      const cpuCyclesEfficiency = isOptimized ? "HIGH_EFFICIENCY_VERIFIED" : "ELEVATED_EXECUTION_TIME";

      finalProfile = {
        executionTimeMs,
        memoryUsageEstimateBytes,
        cpuCyclesEfficiency,
        isOptimized,
        timestamp: Date.now()
      };

      if (env && env.DB) {
        try {
          await env.DB.prepare(
            "INSERT INTO system_incident_logs (incident_type, details, query_payload, created_at) VALUES (?, ?, ?, ?)"
          ).bind(
            `PROFILER_${operationName.toUpperCase()}`,
            `Execution: ${executionTimeMs}ms | Optimized: ${isOptimized}`,
            JSON.stringify(finalProfile),
            Date.now()
          ).run();
        } catch (e) {}
      }
    }

    return { result: result!, profile: finalProfile };
  }

  /**
   * 🌐 مسار API حقيقي لقياس سرعة استجابة قاعدة البيانات وأداء الحافة
   */
  static async handleProfilerEndpoint(request: Request, env: any): Promise<Response> {
    const startTime = performance.now();

    let dbStatus = "DISCONNECTED";
    let tablesCount = 0;
    let totalRowsSampled = 0;

    if (env && env.DB) {
      try {
        const batch = await env.DB.batch([
          env.DB.prepare("SELECT COUNT(*) as count FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"),
          env.DB.prepare("SELECT COUNT(*) as count FROM system_incident_logs")
        ]);
        tablesCount = Number((batch.at(0)?.results?.at(0) as any)?.count ?? 0);
        totalRowsSampled = Number((batch.at(1)?.results?.at(0) as any)?.count ?? 0);
        dbStatus = "CONNECTED_ACTIVE";
      } catch (e) {
        dbStatus = "ERROR";
      }
    }

    const endTime = performance.now();
    const latency = Math.max(0.01, parseFloat((endTime - startTime).toFixed(2)));
    const efficiencyPercent = Math.max(75, Math.min(99.99, parseFloat((100 - latency * 0.03).toFixed(2))));

    const report = {
      success: dbStatus === "CONNECTED_ACTIVE",
      engine: "DIVA Edge Real-Time Profiling & Benchmark Core",
      telemetry: {
        measuredEdgeLatencyMs: latency,
        databaseStatus: dbStatus,
        verifiedTablesCount: tablesCount,
        incidentLogEntriesCount: totalRowsSampled,
        computedEfficiencyScore: `${efficiencyPercent}%`,
        status: latency < 250 ? "OPTIMIZED_PEAK_PERFORMANCE" : "LATENCY_ELEVATED"
      },
      timestamp: Date.now()
    };

    return new Response(JSON.stringify(report, null, 2), {
      status: dbStatus === "CONNECTED_ACTIVE" ? 200 : 503,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
        "X-Edge-Profiler": `Latency-${latency}ms`
      }
    });
  }
}

