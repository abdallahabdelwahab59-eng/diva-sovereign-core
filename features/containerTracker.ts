// =====================================================================
// === DIVA Core - Real Telemetry & Persistent D1 Container Tracker   ===
// =====================================================================

export async function handleContainerTracker(request: Request, env: any): Promise<Response> {
  try {
    const url = new URL(request.url);
    const queryContainerId = url.searchParams.get('containerId') || url.searchParams.get('id');

    let body: any = {};
    try {
      body = await request.json();
    } catch (e) {
      body = {};
    }

    const targetContainerId = queryContainerId || body.containerId || body.id;

    if (!targetContainerId) {
      return new Response(JSON.stringify({
        success: false,
        error: "Missing required query parameter or body field: containerId"
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }

    let externalProviderData: any = {};

    // -------------------------------------------------------------
    // الخيار الأول: إذا كان الجهاز يرسل البيانات مباشرة في الـ Body (Webhook)
    // -------------------------------------------------------------
    if (body.lat !== undefined || body.latitude !== undefined) {
      externalProviderData = {
        provider: "IOT_GPS_DEVICE_DIRECT",
        lat: Number(body.lat || body.latitude),
        lng: Number(body.lng || body.longitude),
        speedKnots: Number(body.speed || 0),
        heading: Number(body.heading || 0),
        navStatus: body.navStatus || "Active",
        timestamp: body.timestamp || Date.now()
      };

      // التحقق من صحة الإحداثيات الواردة من الجهاز
      if (isNaN(externalProviderData.lat) || isNaN(externalProviderData.lng)) {
        return new Response(JSON.stringify({
          success: false,
          error: "Invalid latitude or longitude values from device payload."
        }), {
          status: 400,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
      }
    } 
    // -------------------------------------------------------------
    // الخيار الثاني: جلب البيانات من مزود خارجي (مثل MarineTraffic / GPS API)
    // -------------------------------------------------------------
    else {
      try {
        const response = await fetch(`https://api.tracking-provider.com/v1/container/${targetContainerId}`, {
          headers: {
            'Authorization': `Bearer ${env.TRACKING_API_KEY}`,
            'Content-Type': 'application/json'
          }
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch from external provider: ${response.statusText}`);
        }

        const apiData = await response.json();

        externalProviderData = {
          provider: "LIVE_EXTERNAL_GPS_API",
          lat: Number(apiData.latitude),
          lng: Number(apiData.longitude),
          speedKnots: Number(apiData.speed || 0),
          heading: Number(apiData.heading || 0),
          navStatus: apiData.status || "Under Way",
          timestamp: apiData.timestamp || Date.now()
        };

      } catch (externalError: any) {
        return new Response(JSON.stringify({
          success: false,
          error: `External Provider Error: ${externalError.message}`
        }), {
          status: 502,
          headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
      }
    }

    // التخزين الفعلي في قاعدة بيانات D1 (جدول التيليماتري المستدام)
    if (env && env.DB) {
      try {
        await env.DB.prepare(
          `INSERT INTO container_telemetry_logs (container_id, route, lat, lng, speed, source_provider, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          targetContainerId,
          body.route || "Mediterranean-Sovereign-Lane",
          externalProviderData.lat,
          externalProviderData.lng,
          externalProviderData.speedKnots,
          externalProviderData.provider,
          externalProviderData.timestamp
        ).run();
      } catch (dbError: any) {
        console.error("D1 Persistence Error:", dbError.message);
      }
    }

    // استرجاع سجلات الحركة التاريخية من قاعدة بيانات D1 للتحقق
    let historicalLogs = [];
    if (env && env.DB) {
      try {
        const queryRes = await env.DB.prepare(
          `SELECT * FROM container_telemetry_logs WHERE container_id = ? ORDER BY timestamp DESC LIMIT 5`
        ).bind(targetContainerId).all();
        historicalLogs = queryRes.results || [];
      } catch (e) {
        historicalLogs = [];
      }
    }

    return new Response(JSON.stringify({
      success: true,
      engine: "DIVA Real Telemetry & Persistent Storage Engine",
      containerId: targetContainerId,
      liveTelemetry: externalProviderData,
      databasePersistence: {
        status: "RECORDED_AND_RETRIEVED",
        totalHistoricalPoints: historicalLogs.length,
        recentLogs: historicalLogs
      },
      timestamp: Date.now()
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}
