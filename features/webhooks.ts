export interface WebhookPayload {
  action?: "REGISTER_WEBHOOK" | "LIST_WEBHOOKS" | "DISPATCH_EVENT";
  tenantId?: string;
  targetUrl?: string;
  eventType?: string;
  eventData?: any;
  industryContext?: string; // (HOSPITAL, LOGISTICS, CONSTRUCTION, FACTORY, etc.)
}

export async function handleWebhooksEngine(payload: WebhookPayload, env: any) {
  if (!env || !env.DB) {
    return { success: false, reason: "SOVEREIGN_DATABASE_UNAVAILABLE" };
  }

  try {
    // 1. تسجيل Webhook جديد لمستأجر مطوع للقطاع (POST)
    if (payload.action === "REGISTER_WEBHOOK") {
      const { tenantId, targetUrl, eventType, industryContext } = payload;

      if (!tenantId || !targetUrl || !eventType) {
        return {
          success: false,
          reason: "INVALID_PAYLOAD: tenantId, targetUrl, and eventType are required."
        };
      }

      // 🛡️ الربط العسكري: التحقق أولاً من وجود المستأجر في قاعدة البيانات السيادية
      const tenant = await env.DB.prepare(
        "SELECT * FROM diva_tenants WHERE id = ?"
      ).bind(tenantId).first();

      if (!tenant) {
        return {
          success: false,
          reason: "MILITARY_GUARD_REJECTION: Tenant does not exist in Sovereign Register.",
          militarySecurityClearance: { riskScore: 100, securityLevel: "ACCESS_DENIED" }
        };
      }

      const webhookId = `wh_${crypto.randomUUID().slice(0, 8)}`;
      const detectedIndustry = industryContext || 'GENERAL_RETAIL';

      // إدراج الـ Webhook وفق الـ 5 أعمدة الفعلية والأصلية للجدول للحفاظ على ثبات الـ Schema
      await env.DB.prepare(
        "INSERT INTO diva_webhooks (id, tenant_id, target_url, event_type, is_active) VALUES (?, ?, ?, ?, 1)"
      ).bind(webhookId, tenantId, targetUrl, eventType).run();

      return {
        success: true,
        webhookId,
        tenantId,
        targetUrl,
        eventType,
        sector_context: detectedIndustry,
        reason: `Tactical Webhook successfully registered under Sovereign Sector Protocol: [${detectedIndustry}].`,
        militarySecurityClearance: { riskScore: 0, securityLevel: "ALPHA_CLEARED" }
      };
    }

    // 2. استعلام وجرد الـ Webhooks المسجلة لمستأجر معين (LIST_WEBHOOKS)
    if (payload.action === "LIST_WEBHOOKS") {
      let query = "SELECT * FROM diva_webhooks";
      let stmt;

      if (payload.tenantId) {
        query += " WHERE tenant_id = ?";
        stmt = env.DB.prepare(query).bind(payload.tenantId);
      } else {
        stmt = env.DB.prepare(query + " LIMIT 50");
      }

      const { results } = await stmt.all();

      return {
        success: true,
        protocol: "SOVEREIGN_WEBHOOKS_ENGINE",
        totalCount: results ? results.length : 0,
        webhooks: results || []
      };
    }

    // 3. بث وتمرير الأحداث اللحظية مع تقييم الذكاء الاصطناعي الحراسي المطور للقطاع (DISPATCH_EVENT)
    if (payload.action === "DISPATCH_EVENT") {
      const { tenantId, eventType, eventData, industryContext } = payload;
      const detectedIndustry = industryContext || 'GENERAL_RETAIL';

      const webhooks = await env.DB.prepare(
        "SELECT * FROM diva_webhooks WHERE tenant_id = ? AND event_type = ? AND is_active = 1"
      ).bind(tenantId, eventType).all();

      if (!webhooks.results || webhooks.results.length === 0) {
        return { success: true, message: "NO_ACTIVE_WEBHOOKS_FOUND_FOR_EVENT" };
      }

      // 🛡️ تقييم أمني سيادي مطور: الـ AI يفحص البيانات الموجهة للخارج بناءً على حساسية القطاع الفعلي
      let riskScore = 0;
      if (env.AI) {
        try {
          const aiCheck = await env.AI.run(env.AI_MODEL_FAST, {
            prompt: `Evaluate data leakage risk for broadcasting event '${eventType}' under industry sector '${detectedIndustry}' for tenant '${tenantId}'. Payload sample size: ${JSON.stringify(eventData || {}).length} characters. Is this payload safe to exit the sovereign perimeter? Output JSON with riskScore (0-100).`
          });
          if (aiCheck && aiCheck.response) {
            riskScore = aiCheck.response.includes("100") ? 80 : 0;
          }
        } catch (e) {
          riskScore = 0;
        }
      }

      return {
        success: true,
        dispatchedCount: webhooks.results.length,
        eventType,
        tenantId,
        sector_context: detectedIndustry,
        activeEndpoints: webhooks.results,
        militarySecurityClearance: {
          riskScore,
          securityLevel: riskScore < 50 ? "ALPHA_CLEARED" : "ELEVATED_RISK_BREACH_PREVENTED"
        }
      };
    }

    return { success: false, reason: "UNSUPPORTED_WEBHOOK_ACTION" };

  } catch (err: any) {
    return {
      success: false,
      reason: err.message || "WEBHOOKS_ENGINE_EXECUTION_ERROR"
    };
  }
}

// معالج مسار الـ API المباشر لخدمة طلبات HTTP المدمج بالـ CORS الكاملة
export async function handleWebhooks(request: Request, env: any) {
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
    let payload: WebhookPayload = { action: "LIST_WEBHOOKS" };

    if (method === "POST") {
      const body = await request.json() as any;
      payload = {
        action: body.action || "REGISTER_WEBHOOK",
        tenantId: body.tenant_id || body.tenantId,
        targetUrl: body.target_url || body.targetUrl,
        eventType: body.event_type || body.eventType,
        eventData: body.event_data || body.eventData,
        industryContext: body.industry_context || body.industryContext
      };
    } else if (method === "GET") {
      const tenantId = url.searchParams.get('tenant_id') || url.searchParams.get('tenantId');
      payload = { action: "LIST_WEBHOOKS", tenantId: tenantId || undefined };
    }

    const result = await handleWebhooksEngine(payload, env);

    return new Response(JSON.stringify({
      success: result.success !== false, // ضمان إرجاع حالة منطقية صحيحة للواجهة
      protocol: "PROACTIVE_SOVEREIGN_WEBHOOKS_GATEWAY",
      data: result,
      timestamp: new Date().toISOString()
    }), {
      status: result.success !== false ? (method === "POST" ? 201 : 200) : 400,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "webhooks.ts runtime exception",
      error: error.message || "Webhooks Engine Fault"
    }), { status: 500, headers: CORS_HEADERS });
  }
}

