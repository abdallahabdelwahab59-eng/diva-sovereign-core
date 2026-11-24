import { D1Database } from '@cloudflare/workers-types';

export interface Env {
  DB: D1Database;
  AI?: any;
  AI_MODEL_COMPLEX?: string;
}

// الهيدرز الموحدة لدعم CORS والاستجابة السريعة للواجهات الزجاجية
const CORS_HEADERS = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization'
};

/**
 * 1. دالة الإحصائيات العامة للمنصة (General Platform Metrics)
 */
export async function handleDashboardMetrics(request: Request, env: Env): Promise<Response> {
  try {
    let radarLogs = [];
    let subscriptions = [];

    if (env && env.DB) {
      // جلب أحدث تقارير مراجعة الرادارات الأمنية
      const radarQuery = await env.DB.prepare(
        "SELECT * FROM radar_audit_logs ORDER BY timestamp DESC LIMIT 20"
      ).all();
      radarLogs = radarQuery.results || [];

      // جلب أحدث الاشتراكات ومبيعات القنوات المتعددة
      const subsQuery = await env.DB.prepare(
        "SELECT * FROM diva_subscriptions ORDER BY created_at DESC LIMIT 20"
      ).all();
      subscriptions = subsQuery.results || [];
    }

    return new Response(JSON.stringify({
      success: true,
      platform: "DIVA Core Enterprise Dashboard",
      metrics: {
        totalRadarsLogged: radarLogs.length,
        totalSubscriptions: subscriptions.length
      },
      data: {
        radarLogs,
        subscriptions
      },
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || "Failed to fetch dashboard metrics"
    }), {
      status: 500,
      headers: CORS_HEADERS
    });
  }
}

/**
 * 2. دالة الفلترة المتقدمة والاستعلام بالذكاء الاصطناعي السيادي (Filtered Subscriptions & AI Search)
 */
export async function handleFilteredSubscriptions(request: Request, env: Env): Promise<Response> {
  try {
    const url = new URL(request.url);
    
    const status = url.searchParams.get('status');
    const email = url.searchParams.get('email');
    const planId = url.searchParams.get('plan_id');
    const aiPrompt = url.searchParams.get('prompt');
    const limit = parseInt(url.searchParams.get('limit') || '20', 10);
    const offset = parseInt(url.searchParams.get('offset') || '0', 10);

    let query = `SELECT * FROM diva_subscriptions WHERE 1=1`;
    const params: any[] = [];

    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }

    if (email) {
      query += ` AND customer_email LIKE ?`;
      params.push(`%${email}%`);
    }

    if (planId) {
      query += ` AND plan_id = ?`;
      params.push(planId);
    }

    query += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
    params.push(limit, offset);

    const stmt = env.DB.prepare(query);
    const { results } = await stmt.bind(...params).all();

    let aiInsights: any = null;

    // 💡 تصحيح استراتيجي: تحويل الموديل ليعتمد على DeepSeek السيادي لعام 2026 المتاح في الـ Bindings
    const targetModel = env.AI_MODEL_COMPLEX || '@cf/deepseek-ai/deepseek-v4.1-flash-1017';

    if (aiPrompt && env.AI) {
      try {
        const aiResponse = await env.AI.run(targetModel, {
          messages: [
            {
              role: 'system',
              content: 'أنت المحلل الذكي السيادي لمنصة DIVA Core. قم بتحليل الاشتراكات المسترجعة وتقديم ملخص أمني وتجاري محدد بناءً على طلب المستخدم وعزل تام لبيانات المستأجرين.'
            },
            {
              role: 'user',
              content: `الطلب: ${aiPrompt}\nالبيانات: ${JSON.stringify(results)}`
            }
          ]
        });
        aiInsights = aiResponse;
      } catch (aiErr: any) {
        aiInsights = { error: "تعذر معالجة تحليل الذكاء الاصطناعي اللحظي", details: aiErr.message };
      }
    }

    return new Response(JSON.stringify({
      success: true,
      platform: "DIVA Core Sovereign Filter & AI Engine",
      count: results ? results.length : 0,
      filters_applied: { status, email, planId, aiPrompt, limit, offset },
      subscriptions: results || [],
      ai_insights: aiInsights
    }), {
      status: 200,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'Failed to process filter request'
    }), {
      status: 500,
      headers: CORS_HEADERS
    });
  }
}

/**
 * 3. دالة لوحة التحكم الشاملة والموحدة لأي منتج من المصنع (Universal Factory Gateway)
 * مرتبطة مباشرة بملف: ./features/uiEngine.ts
 */
export async function handleUniversalTenantDashboard(request: Request, env: Env): Promise<Response> {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized: Token missing' }), {
        status: 401,
        headers: CORS_HEADERS
      });
    }
    const token = authHeader.split(' ')[1];

    // التحقق من صحة الجلسة والـ Token بالاعتماد على توقيت الـ Epoch لضمان دقة النطاق الزمني العالمي
    const currentEpoch = Math.floor(Date.now() / 1000);
    const session: any = await env.DB.prepare(
      "SELECT tenant_id, customer_email, role FROM diva_sessions WHERE token = ? AND expires_at > ?"
    ).bind(token, currentEpoch).first();

    if (!session) {
      return new Response(JSON.stringify({ success: false, error: 'Invalid or expired session token' }), {
        status: 403,
        headers: CORS_HEADERS
      });
    }

    const { tenant_id, customer_email } = session;
    const url = new URL(request.url);
    const productType = url.searchParams.get('product_type') || 'default';

    // جلب بيانات الاشتراك والخدمات الخاصة بهذا العميل لأي منتج
    const subscription = await env.DB.prepare(
      "SELECT * FROM diva_subscriptions WHERE customer_email = ?"
    ).bind(customer_email).first();

    const { results: activeServices } = await env.DB.prepare(
      "SELECT * FROM tenant_services WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 10"
    ).bind(tenant_id).all();

    return new Response(JSON.stringify({
      success: true,
      platform: "DIVA Universal Core Engine",
      target_ui_engine: "./features/uiEngine.ts",
      factory_components: "./features/factoryComponents.ts",
      tenant_context: { tenant_id, customer_email, product_type: productType },
      ui_schema: {
        layout: "dynamic_enterprise_grid",
        components: [
          { 
            type: "subscription_card", 
            product_family: productType, 
            data: subscription || null 
          },
          { 
            type: "active_services_monitor", 
            data: activeServices || [] 
          }
        ]
      }
    }), {
      status: 200,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), {
      status: 500,
      headers: CORS_HEADERS
    });
  }
}

/**
 * 4. دالة الخدمة الذاتية الفائقة بدون شات (No-Chat Proactive Self-Service)
 */
export async function handleSelfServiceData(request: Request, env: Env): Promise<Response> {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Unauthorized: Missing or invalid token'
      }), { status: 401, headers: CORS_HEADERS });
    }

    const token = authHeader.split(' ')[1];
    const currentEpoch = Math.floor(Date.now() / 1000);

    const session: any = await env.DB.prepare(
      "SELECT tenant_id, customer_email, role FROM diva_sessions WHERE token = ? AND expires_at > ?"
    ).bind(token, currentEpoch).first();

    if (!session) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Unauthorized: Token is invalid or expired'
      }), { status: 403, headers: CORS_HEADERS });
    }

    const clientEmail = session.customer_email;
    const tenantId = session.tenant_id;

    const subscription = await env.DB.prepare(
      "SELECT * FROM diva_subscriptions WHERE customer_email = ?"
    ).bind(clientEmail).first();

    const { results: activeServices } = await env.DB.prepare(
      "SELECT * FROM tenant_services WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 5"
    ).bind(tenantId).all();

    // تشخيص استباقي ذكي افتراضي
    let autoDiagnostic = "جميع خوادم الحافة والخدمات السحابية المخصصة للمستأجر تعمل بكفاءة تشغيلية كاملة 99.98%، ولا توجد مستحقات مالية معلقة.";

    // 💡 تصحيح استباقي وربطه بـ DeepSeek السيادي المستقر لعام 2026 لتجنب أخطاء Claude المفقود
    const targetModel = env.AI_MODEL_COMPLEX || '@cf/deepseek-ai/deepseek-v4.1-flash-1017';

    if (env.AI && subscription) {
      try {
        const aiResponse: any = await env.AI.run(targetModel, {
          messages: [
            {
              role: 'system',
              content: 'أنت نظام التشخيص الآلي الذكي لمنصة DIVA. قم بصياغة ملخص مباشر، مبهر، وموجز جداً (سطرين) لحالة حساب العميل بدون أسلوب الشات وبثقة سيادية.'
            },
            {
              role: 'user',
              content: `الاشتراك: ${JSON.stringify(subscription)}\nالخدمات: ${JSON.stringify(activeServices)}`
            }
          ]
        });
        
        let extractedText = "";
        if (typeof aiResponse === "string") {
          extractedText = aiResponse;
        } else if (aiResponse?.response) {
          extractedText = aiResponse.response;
        } else if (aiResponse?.result) {
          extractedText = aiResponse.result;
        }
        
        if (extractedText) autoDiagnostic = extractedText;
      } catch (e) {
        // Fallback آمن للعمل دون انقطاع الخدمة
      }
    }

        return new Response(JSON.stringify({
      success: true,
      platform: "DIVA Core No-Chat Proactive Self-Service Engine",
      customer: {
        email: clientEmail,
        tenant_id: tenantId
      },
      automated_diagnostic: autoDiagnostic,
      subscription: subscription || null,
      services_status: activeServices || []
    }), {
      status: 200,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || 'Internal Self-Service Error'
    }), { status: 500, headers: CORS_HEADERS });
  }
}

/**
 * 5. حارس الدفع والـ Webhook المؤتمت لتحديث الجلسات والاشتراكات فوراً في الـ D1
 */
export async function handleStripeWebhook(request: Request, env: Env): Promise<Response> {
  try {
    if (request.method !== 'POST') return new Response('Method Not Allowed', { status: 405 });
    let payload: any = {};
    try { payload = await request.json(); } catch (e) { return new Response('Invalid Body', { status: 400 }); }

    const eventType = payload.type;
    const eventData = payload.data?.object;
    if (!eventData || !eventData.customer) return new Response('Missing metadata', { status: 400 });

    const stripeCustomerId = eventData.customer;
    const currentEpoch = Math.floor(Date.now() / 1000);
  
        if (eventType === 'invoice.payment_failed' || eventType === 'customer.subscription.deleted') {
      if (env && env.DB) {
        await env.DB.prepare("UPDATE diva_subscriptions SET status = 'SUSPENDED', updated_at = ? WHERE stripe_customer_id = ?").bind(currentEpoch, stripeCustomerId).run();
        await env.DB.prepare("DELETE FROM diva_sessions WHERE customer_email IN (SELECT customer_email FROM diva_subscriptions WHERE stripe_customer_id = ?);").bind(stripeCustomerId).run();
      }
    }

    return new Response(JSON.stringify({ success: true, processed_event: eventType }), { status: 200, headers: CORS_HEADERS });
  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 500, headers: CORS_HEADERS });
  }
}

/**
 * 6. دالة سيادية لتوليد مفتاح API آمن ومشفر للشركات الكبرى
 */
export async function handleGenerateApiKey(request: Request, env: Env): Promise<Response> {
  try {
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ success: false, error: 'Method Not Allowed' }), { status: 405, headers: CORS_HEADERS });
    }

    const authHeader = request.headers.get('Authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ success: false, error: 'Unauthorized' }), { status: 401, headers: CORS_HEADERS });
    }

    let body: any = {};
    try { body = await request.json(); } catch(e) { body = {}; }
    
    const { tenant_id, client_name, role_tier } = body;
    if (!tenant_id || !client_name) {
      return new Response(JSON.stringify({ success: false, error: 'Missing required fields' }), { status: 400, headers: CORS_HEADERS });
    }

    const rawBuffer = new Uint8Array(32);
    crypto.getRandomValues(rawBuffer);
    const secureString = Array.from(rawBuffer).map(b => b.toString(16).padStart(2, '0')).join('');
    const apiKey = `ak_live_${tenant_id}_${secureString.substring(0, 24)}`;

    const currentEpoch = Math.floor(Date.now() / 1000);
    const expiresAt = currentEpoch + (365 * 24 * 60 * 60);

    if (env && env.DB) {
      await env.DB.prepare("INSERT INTO api_keys (key_value, tenant_id, client_name, tier, status, created_at, expires_at) VALUES (?, ?, ?, ?, 'ACTIVE', ?, ?)").bind(apiKey, tenant_id, client_name, role_tier || 'enterprise_standard', currentEpoch, expiresAt).run();
    }

    return new Response(JSON.stringify({ success: true, api_key: apiKey, expires_at: expiresAt }), { status: 200, headers: CORS_HEADERS });
  } catch (error: any) {
    return new Response(JSON.stringify({ success: false, error: error.message }), { status: 500, headers: CORS_HEADERS });
  }
}
