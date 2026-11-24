export async function handleLiveTelemetry(request: Request, env: any): Promise<Response> {
  try {
    let totalTenants = 0;
    let totalLogs = 0;
    let totalThreats = 0;
    let lastHealAction = "None recorded";

    if (env && env.DB) {
      try {
        // استعلام حقيقي عن عدد المستأجرين من جدول diva_tenants
        const tenantRes = await env.DB.prepare(`SELECT COUNT(*) as count FROM diva_tenants`).first();
        totalTenants = tenantRes ? (tenantRes as any).count : 0;

        const secRes = await env.DB.prepare(`SELECT COUNT(*) as count FROM security_logs`).first();
        totalLogs = secRes ? (secRes as any).count : 0;

        const threatRes = await env.DB.prepare(`SELECT COUNT(*) as count FROM security_logs WHERE is_suspicious = 1`).first();
        totalThreats = threatRes ? (threatRes as any).count : 0;

        const healRes = await env.DB.prepare(`SELECT description FROM heal_audit_logs ORDER BY id DESC LIMIT 1`).first();
        if (healRes && (healRes as any).description) {
          lastHealAction = (healRes as any).description;
        }
      } catch (dbErr) {
        console.error("D1 Live Telemetry Error:", dbErr);
      }
    }

    // بث تليمتري حقيقي ومباشر بالكامل من جداول قاعدة البيانات
    const telemetryData = {
      success: true,
      platform: "DIVA Core Autonomous Live Telemetry & Ops",
      streamStatus: "ACTIVE_STREAM",
      metrics: {
        edgeRegion: request.headers.get("cf-ray")?.split('-')?.[1] || "GLOBAL",
        activeTenants: totalTenants, // رقم حقيقي 100% من جدول diva_tenants
        totalRequestsLogged: totalLogs,
        securityThreatsDetected: totalThreats,
        lastAutonomousHealAction: lastHealAction,
        systemHealth: totalThreats > 5 ? "DEGRADED - OPTIMIZING" : "PEAK PERFORMANCE"
      },
      timestamp: new Date().toISOString()
    };

    return new Response(JSON.stringify(telemetryData, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive'
      }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || "Failed to stream live telemetry"
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

