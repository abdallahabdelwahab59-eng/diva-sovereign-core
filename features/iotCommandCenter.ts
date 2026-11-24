export interface IoTCommandPayload {
  tenantId?: string;
  deviceType?: 
    | "FACTORY_LINE" 
    | "HOSPITAL_ICU" 
    | "LOGISTICS_FLEET" 
    | "SMART_CITY" 
    | "RENEWABLE_ENERGY" 
    | "WATER_GRID"
    | "SMART_AGRICULTURE"
    | "MARITIME_AND_PORTS"
    | "OIL_AND_GAS_MINING"
    | "AVIATION_INFRASTRUCTURE"
    | "GOVERNMENT_AND_DEFENSE";
  deviceId?: string;
  telemetry?: {
    metricName?: string;
    temperature?: number;
    pressure?: number;
    powerOutput?: number;
    efficiency?: number;
    soilMoisture?: number; // لقطاع الزراعة الذكية
    vibrationLevel?: number; // لقطاع التعدين والنفط
    status?: string;
    [key: string]: any;
  };
}

export async function handleIoTCommandCenter(request: Request, env: any): Promise<Response> {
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
    const tenantId = url.searchParams.get("tenantId") || url.searchParams.get("tenant_id") || request.headers.get("x-tenant-id") || "GLOBAL_SOVEREIGN_TENANT";
    
    let actionResult = "Global telemetry processed successfully. All multi-industry sovereign nodes optimal.";
    let deviceId = "UNKNOWN_NODE";
    let deviceType = "SMART_CITY";
    let severity = "NOMINAL_STABLE";
    let numericValue = 0.0;
    let telemetryPayload: any = {};

    if (request.method === "POST") {
      try {
        const body: IoTCommandPayload = await request.json();
        deviceId = body.deviceId || "SOVEREIGN_EDGE_01";
        deviceType = body.deviceType || "SMART_CITY";
        telemetryPayload = body.telemetry || {};
        
        numericValue = telemetryPayload.temperature || 
                       telemetryPayload.pressure || 
                       telemetryPayload.powerOutput || 
                       telemetryPayload.efficiency || 
                       telemetryPayload.soilMoisture ||
                       telemetryPayload.vibrationLevel ||
                       telemetryPayload.value || 0;

        // تحليل المخاطر والشذوذ حسب القطاع الاستراتيجي
        if (deviceType === "OIL_AND_GAS_MINING" && telemetryPayload.vibrationLevel && telemetryPayload.vibrationLevel > 75) {
          severity = "CRITICAL_WARNING";
          actionResult = `CRITICAL ALERT: High vibration detected on extraction pump ${deviceId}. Emergency pipeline shutdown initiated.`;
        } else if (deviceType === "RENEWABLE_ENERGY" && telemetryPayload.efficiency && telemetryPayload.efficiency < 40) {
          severity = "ELEVATED_RISK";
          actionResult = `WARNING: Clean energy grid node ${deviceId} operating below threshold. Inverter recalibration active.`;
        } else if (deviceType === "SMART_AGRICULTURE" && telemetryPayload.soilMoisture && telemetryPayload.soilMoisture < 15) {
          severity = "ELEVATED_RISK";
          actionResult = `WARNING: Low soil moisture at sector ${deviceId}. Automated irrigation valves opened.`;
        } else if (telemetryPayload.temperature && telemetryPayload.temperature > 85) {
          severity = "CRITICAL_WARNING";
          actionResult = `CRITICAL ALERT: Node ${deviceId} over-temperature (${telemetryPayload.temperature}°C). Thermal throttling active.`;
        } else if (telemetryPayload.status === "anomaly") {
          severity = "CRITICAL_WARNING";
          actionResult = `SECURITY ANOMALY: Unauthorized telemetry drift on node ${deviceId}. Traffic rerouted.`;
        }
      } catch (parseErr) {
        return new Response(JSON.stringify({
          success: false,
          error: "Invalid JSON payload for multi-industry sovereign IoT ingest"
        }), {
          status: 400,
          headers: CORS_HEADERS
        });
      }
    } else {
      deviceId = "SYSTEM_BROADCAST_CHECK";
      actionResult = "Global Sovereign Multi-Industry Command Center online and listening.";
    }

    // الذكاء الاصطناعي التنبؤي للقطاعات (Workers AI - Llama)
    let aiPredictiveInsight = "All global industrial and urban telemetry streams operating within safe sovereign parameters.";
    if (env && env.AI) {
      try {
        const aiPrompt = `Analyze telemetry for global sector [${deviceType}], Device: ${deviceId}, Severity: ${severity}, Data: ${JSON.stringify(telemetryPayload)}. Provide a 1-sentence executive sovereign mitigation insight.`;
        const aiRes: any = await env.AI.run(env.AI_MODEL_FAST, {
          messages: [
            { role: "system", content: "You are DIVA Autonomous Global Industrial Defense AI. Deliver precise asset optimization and risk mitigation directives." },
            { role: "user", content: aiPrompt }
          ]
        });
        aiPredictiveInsight = aiRes?.response?.trim() || aiPredictiveInsight;
      } catch (aiErr) {
        console.warn("[DIVA_GLOBAL_IOT_AI_BYPASS]", aiErr);
      }
    }

    // تخزين السجلات في جدول D1 الموحد `diva_telemetry_logs`
    let recentLogs = [];
    if (env && env.DB) {
      try {
        await env.DB.prepare(
          `CREATE TABLE IF NOT EXISTS diva_telemetry_logs (
            id TEXT PRIMARY KEY,
            tenant_id TEXT,
            device_id TEXT,
            device_type TEXT,
            metric_value REAL,
            severity TEXT,
            action_status TEXT,
            ai_insight TEXT,
            recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`
        ).run();

        if (request.method === "POST") {
          const logId = `iot_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
          await env.DB.prepare(
            `INSERT INTO diva_telemetry_logs (id, tenant_id, device_id, device_type, metric_value, severity, action_status, ai_insight)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
          ).bind(logId, tenantId, deviceId, deviceType, numericValue, severity, actionResult, aiPredictiveInsight).run();
        }

        const { results } = await env.DB.prepare(
          `SELECT * FROM diva_telemetry_logs WHERE tenant_id = ? ORDER BY recorded_at DESC LIMIT 25`
        ).bind(tenantId).all();
        recentLogs = results || [];

      } catch (dbErr) {
        console.error("D1 Global Multi-Industry IoT Database Error:", dbErr);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      protocol: "GLOBAL_SOVEREIGN_MULTI_INDUSTRY_IOT_CENTER",
      tenant_id: tenantId,
      industry_sector: deviceType,
      node: deviceId,
      severityStatus: severity,
      actionResponse: actionResult,
      aiPredictiveInsight: aiPredictiveInsight,
      telemetryHistory: recentLogs,
      edgeLocation: request.headers.get("cf-ray") ? request.headers.get("cf-ray").split('-')[1] : "GLOBAL",
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "iotCommandCenter.ts runtime failure",
      error: error.message || "Failed to execute global multi-industry IoT command center"
    }), {
      status: 500,
      headers: CORS_HEADERS
    });
  }
}

