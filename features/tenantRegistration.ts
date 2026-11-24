// === DIVA Sovereign Tenant Registration & Automated Onboarding Engine ===

export async function handleTenantRegistration(request: Request, env: any): Promise<Response> {
  const startTime = Date.now();

  try {
    // 1. التحقق من طريقة الطلب
    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Method not allowed. Use POST.' 
      }), { 
        status: 405, 
        headers: { 'Content-Type': 'application/json' } 
      });
    }

    // 2. قراءة واستخراج البيانات من الطلب بأمان
    const body = await request.json() as { tenant_name?: string; email?: string };
    const tenant_name = body?.tenant_name?.trim();
    const email = body?.email?.trim();

    if (!tenant_name || !email) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: 'Validation Error: tenant_name and email are required.' 
      }), { 
        status: 400, 
        headers: { 'Content-Type': 'application/json' } 
      });
    }

    // 3. التأكد ذاتياً من إنشاء الجداول المطلوبة لمنع أي خطأ
    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS tenants (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          company_name TEXT NOT NULL,
          email TEXT,
          status TEXT NOT NULL,
          created_at TEXT NOT NULL
      );
    `).run();

    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS api_keys (
          id TEXT PRIMARY KEY,
          tenant_id TEXT NOT NULL,
          key_hash TEXT NOT NULL,
          name TEXT
      );
    `).run();

    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS diva_market_ledger (
          asset_id INTEGER PRIMARY KEY AUTOINCREMENT,
          tenant_id TEXT NOT NULL,
          asset_name TEXT NOT NULL,
          marketing_title TEXT NOT NULL,
          category TEXT,
          metadata TEXT,
          created_at INTEGER NOT NULL
      );
    `).run();

    // 4. التحقق الذكي من تكرار البريد الإلكتروني أو اسم الشركة مسبقاً
    const existingTenant = await env.DB.prepare(
      `SELECT id, company_name, email FROM tenants WHERE email = ? OR company_name = ?`
    ).bind(email, tenant_name).first();

    if (existingTenant) {
      return new Response(JSON.stringify({
        success: false,
        error: 'Registration Conflict: Company name or email already registered in DIVA system.',
        existingData: {
          company_name: existingTenant.company_name,
          email: existingTenant.email
        }
      }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 5. توليد مفتاح API سيادي فريد وآمن
    const apiKey = `diva_live_${crypto.randomUUID().replace(/-/g, '')}`;

    // 6. إدراج المستأجر الجديد في جدول الـ tenants
    const insertTenant = await env.DB.prepare(
      `INSERT INTO tenants (company_name, email, status, created_at) VALUES (?, ?, 'active', DATETIME('now'))`
    ).bind(tenant_name, email).run();

    const tenantId = insertTenant.meta.last_row_id;
    const tenantStringId = String(tenantId);

    // 7. إضافة مفتاح الـ API المرتبط بالـ tenant_id الصحيح
    await env.DB.prepare(
      `INSERT INTO api_keys (id, tenant_id, key_hash, name) VALUES (?, ?, ?, ?)`
    ).bind(`key_${crypto.randomUUID().slice(0, 8)}`, tenantStringId, apiKey, 'Default Sovereign Key').run();

    // 8. تسجيل أول أصل افتراضي للمستأجر الجديد في السجل الإمبراطوري الموحد
    await env.DB.prepare(
      `INSERT INTO diva_market_ledger (tenant_id, asset_name, marketing_title, category, created_at) VALUES (?, ?, ?, ?, ?)`
    ).bind(
      tenantStringId, 
      `${tenant_name.replace(/\s+/g, '_')}_Core`, 
      `منصة ${tenant_name} الرقمية السيادية`, 
      'SaaS Core Engine', 
      Date.now()
    ).run();

    // 9. إرجاع الاستجابة الناجحة الفورية للإمبراطورية
    return new Response(JSON.stringify({
      success: true,
      message: 'Tenant registered successfully with isolated assets and duplicate protection',
      data: {
        tenant_id: tenantId,
        company_name: tenant_name,
        email: email,
        api_key: apiKey,
        onboardingStatus: "COMPLETED",
        executionTimeMs: Date.now() - startTime
      }
    }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      productionSafe: true,
      error: error.message || 'Internal Server Error during onboarding'
    }), { 
      status: 500, 
      headers: { 'Content-Type': 'application/json' } 
    });
  }
}

