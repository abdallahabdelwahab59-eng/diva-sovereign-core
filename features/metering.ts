export async function handleMetering(request: Request, env: any) {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const url = new URL(request.url);
    const method = request.method;

    // 1. معالجة طلبات POST (تسجيل أو زيادة معدل الاستهلاك مع تقييم الذكاء الاصطناعي الحراسي للقطاع)
    if (method === 'POST') {
      const body = await request.json() as any;
      const tid = String(body?.tenant_id ?? "").trim();
      const resType = String(body?.resource_type ?? "").trim();
      const rawAmount = Number(body?.amount);
      const industry_context = body?.industry_context;

      if (!tid || !resType) {
        return new Response(JSON.stringify({
          success: false,
          error: 'tenant_id and resource_type are required.'
        }), { status: 400, headers: CORS_HEADERS });
      }

      const usageAmount = Number.isFinite(rawAmount) && rawAmount > 0 ? Math.min(rawAmount, 1000000) : 1;
      const meterId = `meter_${crypto.randomUUID().slice(0, 8)}`;
      const detectedIndustry = String(industry_context || 'GENERAL_RETAIL').trim() || 'GENERAL_RETAIL';

      // 🛡️ دمج نموذج الـ AI السيادي المحدث ليفحص الاستهلاك بناءً على طبيعة ونشاط المنشأة الفعلي
      let aiRiskScore = 0;
      let aiRecommendation = "NORMAL_USAGE";
      
      if (env.AI) {
        try {
          const aiResponse = await env.AI.run(env.AI_MODEL_FAST, {
            prompt: `Analyze industrial resource consumption telemetry. Sector: ${detectedIndustry}, Tenant: ${tid}, Resource: ${resType}, Amount Added: ${usageAmount}. Is this amount abnormally high, suspicious, or wasteful for this specific industry? Output JSON format with riskScore (0-100) and recommendation.`
          });
          
          if (aiResponse && aiResponse.response) {
            if (aiResponse.response.includes("100") || usageAmount > 10000) {
              aiRiskScore = 85;
              aiRecommendation = "FLAG_FOR_INDUSTRIAL_REVIEW";
            }
          }
        } catch (aiErr) {
          aiRiskScore = 0;
        }
      }

      // التحقق مما إذا كان السجل موجوداً للمستأجر لهذا المورد في قاعدة البيانات السحابية الحية
      const existing = await env.DB.prepare(
        'SELECT id, usage_count FROM diva_metering WHERE tenant_id = ? AND resource_type = ?'
      ).bind(tid, resType).first();

      if (existing) {
        // تحديث وزيادة عداد الاستهلاك الحقيقي داخل قاعدة البيانات
        await env.DB.prepare(
          'UPDATE diva_metering SET usage_count = usage_count + ? WHERE tenant_id = ? AND resource_type = ?'
        ).bind(usageAmount, tenant_id, resource_type).run();
      } else {
        // إنشاء سجل جديد للمقاييس بنفس الـ 5 أعمدة الأصلية لضمان ثبات الـ Schema
        await env.DB.prepare(
          'INSERT INTO diva_metering (id, tenant_id, resource_type, usage_count, reset_date) VALUES (?, ?, ?, ?, ?)'
        ).bind(meterId, tenant_id, resource_type, usageAmount, new Date().toISOString()).run();
      }

      return new Response(JSON.stringify({
        success: true,
        message: `Resource usage tracked successfully under Sovereign Military Protocol for Sector [${detectedIndustry}].`,
        data: { 
          tenant_id, 
          resource_type, 
          addedAmount: usageAmount,
          sector_context: detectedIndustry,
          aiSecurityAnalysis: {
            riskScore: aiRiskScore,
            recommendation: aiRecommendation
          }
        }
      }), { 
        status: 200, 
        headers: { 
          ...CORS_HEADERS,
          'X-Diva-Military-Guard': 'ACTIVE' 
        } 
      });
    }

    // 2. معالجة طلبات GET (استعلام عن استهلاك الموارد لمستأجر مدمج بالـ CORS)
    if (method === 'GET') {
      const tenantId = url.searchParams.get('tenant_id') || url.searchParams.get('tenantId');

      let query = 'SELECT * FROM diva_metering';
      let stmt;

      if (tenantId) {
        query += ' WHERE tenant_id = ?';
        stmt = env.DB.prepare(query).bind(tenantId);
      } else {
        stmt = env.DB.prepare(query + ' LIMIT 50');
      }

      const { results } = await stmt.all();

      return new Response(JSON.stringify({
        success: true,
        protocol: 'SOVEREIGN_METERING_ENGINE',
        platform: "DIVA Resource Metering Server",
        count: results ? results.length : 0,
        data: results || []
      }), { 
        status: 200, 
        headers: CORS_HEADERS 
      });
    }

    return new Response(JSON.stringify({
      success: false,
      error: 'Method not allowed'
    }), { 
      status: 405, 
      headers: CORS_HEADERS 
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "metering.ts runtime exception",
      error: error.message || 'Metering Engine Execution Fault'
    }), { 
      status: 500, 
      headers: CORS_HEADERS 
    });
  }
}

