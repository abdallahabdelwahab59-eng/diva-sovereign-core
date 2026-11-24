import { logAction } from './auditHelper';

export async function handleProjects(request: Request, env: any): Promise<Response> {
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

    // 1. إنشاء فرع أو مشروع جديد مطوعّ لأي قطاع في العالم (POST)
    if (request.method === 'POST') {
      const body = await request.json() as { 
        project_name?: string; 
        tenant_id?: string; 
        status?: string;
        industry_context?: string; // (HOSPITAL, LOGISTICS, CONSTRUCTION, FACTORY)
        allocated_budget?: number; // ميزانية المشروع المحددة
        project_meta?: any;        // لحفظ (عدد الأطباء بالقسم، حمولة خط الشحن، مواصفات الموقع)
      };
      
      const { project_name, tenant_id, status, industry_context, allocated_budget, project_meta } = body;

      if (!project_name || !tenant_id) {
        return new Response(JSON.stringify({
          success: false,
          error: 'project_name and tenant_id are required'
        }), { status: 400, headers: CORS_HEADERS });
      }

      const projectId = `proj_${crypto.randomUUID().slice(0, 8)}`;
      const projectStatus = status || 'active';
      const detectedIndustry = industry_context || 'GENERAL_RETAIL';

      // حقن البيانات في الجدول السحابي الحقيقي diva_projects
      await env.DB.prepare(
        `INSERT INTO diva_projects (id, project_name, tenant_id, status) VALUES (?, ?, ?, ?)`
      ).bind(projectId, project_name, tenant_id, projectStatus).run();

      // تفعيل سجل المراجعة السيادي للأمان الرقمي لحماية حركات المؤسسة
      await logAction(env, tenant_id, `PROJECT_CREATED_[${detectedIndustry}]`);

      // تجهيز بيانات مخصصة للـ Webhook لتغذية الأنظمة الخارجية بنوع النشاط الجديد
      const enrichmentPayload = {
        id: projectId,
        project_name,
        industry: detectedIndustry,
        budget: allocated_budget || 0,
        meta: project_meta || {}
      };

      try {
        await triggerWebhooks(env, tenant_id, 'project_created', enrichmentPayload);
      } catch (e) {
        console.error('Webhook execution failed:', e);
      }

      return new Response(JSON.stringify({
        success: true,
        message: `Project created successfully under Sovereign Domain Sector: [${detectedIndustry}]`,
        data: enrichmentPayload,
        status: projectStatus
      }), {
        status: 201,
        headers: CORS_HEADERS
      });
    }

    // 2. استعراض وجرد الفروع والمشاريع المدمج بالـ CORS (GET)
    if (request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant_id');

      let query = `SELECT * FROM diva_projects`;
      let stmt;

      if (tenantId) {
        query += ` WHERE tenant_id = ?`;
        stmt = env.DB.prepare(query).bind(tenantId);
      } else {
        stmt = env.DB.prepare(query);
      }

      const { results } = await stmt.all();

      return new Response(JSON.stringify({
        success: true,
        platform: "DIVA Projects Ledger Server",
        count: results ? results.length : 0,
        data: results
      }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    return new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), {
      status: 405,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "projects.ts runtime crash",
      error: error.message || 'Internal Server Error'
    }), { status: 500, headers: CORS_HEADERS });
  }
}

// 🔔 دالة المساعدة المحدثة لإرسال الإشعارات اللحظية
async function triggerWebhooks(env: any, tenantId: string, eventType: string, payload: any) {
  try {
    const { results } = await env.DB.prepare(
      `SELECT target_url FROM diva_webhooks WHERE tenant_id = ? AND event_type = ? AND is_active = 1`
    ).bind(tenantId, eventType).all();

    for (const row of results as any[]) {
      try {
        const response = await fetch(row.target_url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event: eventType,
            timestamp: new Date().toISOString(),
            data: payload
          })
        });
        console.log(`Webhook sent to ${row.target_url}, status:`, response.status);
      } catch (fetchErr) {
        console.error('Fetch Webhook Error:', fetchErr);
      }
    }
  } catch (error) {
    console.error('Trigger Webhooks Error:', error);
  }
}

