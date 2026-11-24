export async function handleSubscriptions(request: Request, env: any): Promise<Response> {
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

    // 1. جلب حالة اشتراك المستأجر الحالي مدمج بدعم الـ CORS (GET)
    if (method === 'GET') {
      const tenantId = url.searchParams.get('tenant_id');
      if (!tenantId) {
        return new Response(JSON.stringify({ success: false, error: "Missing tenant_id parameter" }), {
          status: 400,
          headers: CORS_HEADERS
        });
      }

      let tenantData = null;
      if (env.DB) {
        const dbResult = await env.DB.prepare(
          "SELECT * FROM diva_tenants WHERE tenant_id = ?"
        ).bind(tenantId).first();
        tenantData = dbResult;
      }

      // قراءة قطاع المنشأة التلقائي لتطويع الاستجابة
      const uiSettings = env.DB ? await env.DB.prepare("SELECT layout_config FROM diva_ui_settings WHERE tenant_id = ?").bind(tenantId).first() : null;
      const layoutConfig = uiSettings ? JSON.parse((uiSettings as any).layout_config || "{}") : {};
      const currentIndustry = layoutConfig.targetIndustry || "GENERAL_RETAIL";

      return new Response(JSON.stringify({
        success: true,
        platform: "DIVA Subscription Matrix Server",
        tenant: tenantData || { tenant_id: tenantId, tier: "FREE", status: "ACTIVE" },
        sector_bound: currentIndustry,
        timestamp: new Date().toISOString()
      }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    // 2. تحديث أو إنشاء باقة اشتراك جديدة مخصصة ومطوعة للقطاع الصناعي أو الطبي (POST)
    if (method === 'POST') {
      const body: any = await request.json();
      const { tenant_id, tier, stripe_customer_id, industry_context } = body;

      if (!tenant_id || !tier) {
        return new Response(JSON.stringify({ success: false, error: "Missing tenant_id or tier" }), {
          status: 400,
          headers: CORS_HEADERS
        });
      }

      const targetIndustry = industry_context || "GENERAL_RETAIL";

      if (env.DB) {
        // الحفاظ الكامل على نفس جملة الـ SQL الأصلية المعتمدة على الـ 4 أعمدة لجدول diva_tenants لمنع الأخطاء
        await env.DB.prepare(
          `INSERT INTO diva_tenants (tenant_id, tier, stripe_customer_id, updated_at) 
           VALUES (?, ?, ?, ?) 
           ON CONFLICT(tenant_id) DO UPDATE SET tier = ?, stripe_customer_id = ?, updated_at = ?`
        ).bind(
          tenant_id, tier, stripe_customer_id || null, new Date().toISOString(),
          tier, stripe_customer_id || null, new Date().toISOString()
        ).run();

        // ⚡ أتمتة الإحلال والتجديد: تحديث ميزات ومكونات القطاع تلقائياً داخل جدول الـ UISettings عند الترقية
        try {
          await env.DB.prepare(
            `UPDATE diva_ui_settings SET 
             theme = ?, 
             layout_config = JSON_SET(layout_config, '$.targetIndustry', ?, '$.activeTier', ?),
             features_enabled = JSON_SET(features_enabled, '$.ai_agent_unlocked', 1)
             WHERE tenant_id = ?`
          ).bind(
            targetIndustry === "HOSPITAL" ? "medical-clean-blue" : "industrial-dark-amber",
            targetIndustry,
            tier,
            tenant_id
          ).run();
        } catch (uiErr) {
          // التجاوز الآمن في حال عدم وجود سجل تهيئة مسبق للواجهة
        }
      }

      return new Response(JSON.stringify({
        success: true,
        message: `Tenant [${tenant_id}] successfully provisioned and upgraded to [${tier}]`,
        tier: tier,
        industry_context: targetIndustry,
        ecosystem_status: "SOVEREIGN_MESH_INITIALIZED"
      }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    return new Response(JSON.stringify({ success: false, error: "Method not allowed" }), {
      status: 405,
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
 * دالة الحراسة والتحقق السيادي اللحظي من حالة المنشأة لمنع التلاعب
 */
export async function checkTenantStatus(tenantId: string, env: any): Promise<boolean> {
  try {
    if (!env.DB || !tenantId) return true;
    
    const tenant = await env.DB.prepare(
      "SELECT status FROM diva_tenants WHERE tenant_id = ?"
    ).bind(tenantId).first();

    if (tenant && (tenant as any).status === 'SUSPENDED') {
      return false;
    }
    return true;
  } catch (error) {
    console.error("Tenant status check error:", error);
    return true;
  }
}

