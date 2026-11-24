export async function handleAuditLogs(request: Request, env: any): Promise<Response> {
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
    
    // 1. تسجيل حدث جديد في سجل العمليات مطوع للقطاع (POST)
    if (request.method === 'POST') {
      const body = await request.json() as { 
        tenant_id: string; 
        status?: string;
        industry_context?: string; // (HOSPITAL, LOGISTICS, CONSTRUCTION, FACTORY)
        action_details?: string;   // تفاصيل الحركة البشرية (مثل: موافقة صرف إسمنت، دخول مريض طوارئ)
      };
      const { tenant_id, status, industry_context, action_details } = body;

      if (!tenant_id) {
        return new Response(JSON.stringify({ success: false, error: 'tenant_id is required' }), { status: 400, headers: CORS_HEADERS });
      }

      const auditId = `audit_${crypto.randomUUID().slice(0, 8)}`;
      const detectedIndustry = industry_context || 'GENERAL_RETAIL';
      const detailPayload = action_details || 'Sovereign Automated Matrix Event';
      
      // مطاطية السجل: دمج قطاع الشركة وتفاصيل الحركة داخل وسم الحالة الأصلي لحفظ نقاء البنية التحتية
      const auditStatus = status || `[${detectedIndustry}]_SUCCESS_${detailPayload.replace(/ /g, '_')}`;

      // حقن السجل في جدولك الحقيقي local_diva_audit بنفس الـ 4 أعمدة الأصلية لضمان الثبات المطلق
      await env.DB.prepare(
        `INSERT INTO local_diva_audit (id, tenant_id, status, created_at) VALUES (?, ?, ?, DATETIME('now'))`
      ).bind(auditId, tenant_id, auditStatus).run();

      return new Response(JSON.stringify({
        success: true,
        message: `Audit log recorded successfully for Domain Sector: [${detectedIndustry}]`,
        data: {
          id: auditId,
          tenant_id,
          status: auditStatus,
          sector: detectedIndustry
        }
      }), {
        status: 201,
        headers: CORS_HEADERS
      });
    }

    // 2. استعراض وجرد سجلات العمليات المدمج بالـ CORS (GET)
    if (request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant_id');
      
      let query = `SELECT * FROM local_diva_audit`;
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
        platform: "DIVA Security Audit Ledger Server",
        count: results ? results.length : 0,
        data: results
      }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    return new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), { status: 405, headers: CORS_HEADERS });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "audit.ts runtime crash",
      error: error.message || 'Internal Server Error'
    }), { status: 500, headers: CORS_HEADERS });
  }
}

