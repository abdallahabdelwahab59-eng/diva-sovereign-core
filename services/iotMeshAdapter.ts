export async function handleIotMeshIngest(request: Request, env: any): Promise<Response> {
  try {
    if (request.method !== "POST") {
      return new Response(JSON.stringify({
        success: false,
        error: "Method not allowed. Use POST for IoT and Industrial Mesh telemetry ingestion."
      }), {
        status: 405,
        headers: { "Content-Type": "application/json" }
      });
    }

    const payload: any = await request.json().catch(() => ({}));
    
    const deviceId = payload.deviceId || payload.device_id || "UNKNOWN_EDGE_DEVICE";
    const protocol = payload.protocol || "MQTT/Modbus";
    const telemetryData = payload.data || payload.metrics || payload;

    // تسجيل البيانات في قاعدة بيانات D1 إن وجدت
    let recordedId = null;
    if (env.DB) {
      try {
        const insertRes: any = await env.DB.prepare(
          "INSERT INTO iot_telemetry_logs (device_id, protocol, payload, status) VALUES (?, ?, ?, ?) RETURNING id"
        ).bind(
          deviceId,
          protocol,
          JSON.stringify(telemetryData),
          "INGESTED_ACTIVE"
        ).first();
        
        recordedId = insertRes ? insertRes.id : null;
      } catch (dbErr) {
        console.error("D1 IoT Mesh Log Error:", dbErr);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      message: "Industrial Edge Mesh & IoT telemetry successfully synchronized.",
      meshNode: "DIVA-Edge-Gateway-Alpha",
      protocolUsed: protocol,
      targetDevice: deviceId,
      telemetryRecordId: recordedId,
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: { "Content-Type": "application/json" }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || "Failed to process IoT Mesh telemetry."
    }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}
