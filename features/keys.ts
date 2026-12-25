export async function handleApiKeys(request: Request, env: any): Promise<Response> {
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
    
    // 1. توليد وإضافة مفتاح API جديد مخصص ومطوع للقطاع (POST)
    if (request.method === 'POST') {
      const body = await request.json() as {
        action?: string;
        key_id?: number | string;
        id?: number | string;
        tenant_id?: string;
        scopes?: string;
        expires_at?: string;
        industry_context?: string;
        key_label?: string;
      };
      const action = String(body.action || 'create').trim().toLowerCase();
      const targetKeyId = body.key_id ?? body.id;
      const tenant_id = String(body.tenant_id || '').trim();

      if (action === 'revoke') {
        if (!targetKeyId && !tenant_id) {
          return new Response(JSON.stringify({ success: false, error: 'key_id or tenant_id is required for revoke' }), {
            status: 400,
            headers: CORS_HEADERS
          });
        }
        await env.DB.prepare('ALTER TABLE api_keys_management ADD COLUMN revoked_at TEXT').run().catch(() => {});
        const nowIso = new Date().toISOString();
        let res: any;
        if (targetKeyId && tenant_id) {
          res = await env.DB.prepare(
            'UPDATE api_keys_management SET status = ''revoked'', revoked_at = ? WHERE id = ? AND tenant_id = ? AND status = ''active'''
          ).bind(nowIso, targetKeyId, tenant_id).run();
        } else if (targetKeyId) {
          res = await env.DB.prepare(
            'UPDATE api_keys_management SET status = ''revoked'', revoked_at = ? WHERE id = ? AND status = ''active'''
          ).bind(nowIso, targetKeyId).run();
        } else {
          res = await env.DB.prepare(
            'UPDATE api_keys_management SET status = ''revoked'', revoked_at = ? WHERE tenant_id = ? AND status = ''active'''
          ).bind(nowIso, tenant_id).run();
        }
        const activeRow: any = tenant_id
          ? await env.DB.prepare('SELECT COUNT(*) AS cnt FROM api_keys_management WHERE tenant_id = ? AND status = ''active''').bind(tenant_id).first().catch(() => null)
          : null;
        return new Response(JSON.stringify({
          success: true,
          action: 'revoke',
          revoked_changes: res?.meta?.changes ?? 0,
          active_keys_count: activeRow ? Number(activeRow.cnt || 0) : null
        }), { status: 200, headers: CORS_HEADERS });
      }

      if (action === 'rotate') {
        if (!tenant_id) {
          return new Response(JSON.stringify({ success: false, error: 'tenant_id is required for rotate' }), {
            status: 400,
            headers: CORS_HEADERS
          });
        }
        await env.DB.prepare('ALTER TABLE api_keys_management ADD COLUMN rotated_at TEXT').run().catch(() => {});
        const nowIso = new Date().toISOString();
        const rotRes: any = await env.DB.prepare(
          'UPDATE api_keys_management SET status = ''rotated'', rotated_at = ? WHERE tenant_id = ? AND status = ''active'''
        ).bind(nowIso, tenant_id).run();

        const rawApiKey = `diva_live_${crypto.randomUUID().replace(/-/g, '')}`;
        const detectedIndustry = body.industry_context || 'GENERAL_RETAIL';
        const label = body.key_label || `Sovereign_Key_${detectedIndustry}`;
        const keyScopes = body.scopes || `all_access_${detectedIndustry}`;
        const keyExpires = body.expires_at || null;

        await env.DB.prepare(
          'INSERT INTO api_keys_management (tenant_id, api_key_hash, scopes, status, expires_at) VALUES (?, ?, ?, ''active'', ?)'
        ).bind(tenant_id, rawApiKey, keyScopes, keyExpires).run();

        const activeRow: any = await env.DB.prepare(
          'SELECT COUNT(*) AS cnt FROM api_keys_management WHERE tenant_id = ? AND status = ''active''
        ).bind(tenant_id).first().catch(() => null);

        return new Response(JSON.stringify({
          success: true,
          action: 'rotate',
          rotated_previous_keys: rotRes?.meta?.changes ?? 0,
          active_keys_count: activeRow ? Number(activeRow.cnt || 0) : 1,
          data: {
            tenant_id,
            api_key: rawApiKey,
            key_purpose_label: label,
            scopes: keyScopes,
            status: 'active',
            expires_at: keyExpires
          }
        }), { status: 201, headers: CORS_HEADERS });
      }

      const { scopes, expires_at, industry_context, key_label } = body;

      if (!tenant_id) {
        return new Response(JSON.stringify({ success: false, error: 'tenant_id is required' }), { status: 400, headers: CORS_HEADERS });
      }

      const rawApiKey = `diva_live_${crypto.randomUUID().replace(/-/g, '')}`;
      const detectedIndustry = industry_context || 'GENERAL_RETAIL';
      const label = key_label || `Sovereign_Key_[${detectedIndustry}]`;
      
      // مطاطية الصلاحيات: دمج نوع القطاع مع الصلاحية تلقائياً للأمان السيادي
      const keyScopes = scopes || `all_access_${detectedIndustry}`;
      const keyExpires = expires_at || null;

      // حفظ المفتاح في جدولك الحقيقي api_keys_management بنفس الـ 5 حقول الأصلية لضمان الاستقرار
      await env.DB.prepare(
        `INSERT INTO api_keys_management (tenant_id, api_key_hash, scopes, status, expires_at) VALUES (?, ?, ?, 'active', ?)`
      ).bind(tenant_id, rawApiKey, keyScopes, keyExpires).run();

      return new Response(JSON.stringify({
        success: true,
        message: `Sovereign API Key generated successfully in diva-db-new for sector [${detectedIndustry}]`,
        data: {
          tenant_id,
          api_key: rawApiKey, // يُعرض مرة واحدة فقط للأمان القصوى عند التوليد
          key_purpose_label: label,
          scopes: keyScopes,
          status: 'active',
          expires_at: keyExpires
        }
      }), {
        status: 201,
        headers: CORS_HEADERS
      });
    }

    // 2. استعراض وجرد مفاتيح الـ API المدمج بالـ CORS (GET)
    if (request.method === 'GET') {
      const tenantId = url.searchParams.get('tenant_id');
      
      let query = `SELECT id, tenant_id, scopes, status, expires_at FROM api_keys_management`;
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
        platform: "DIVA API Keys Ledger Server",
        count: results ? results.length : 0,
        data: results // يعرض البيانات التنظيمية فقط دون كشف الـ Hash السري للأمان
      }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    return new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), { status: 405, headers: CORS_HEADERS });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "keys.ts runtime crash",
      error: error.message || 'Internal Server Error'
    }), { status: 500, headers: CORS_HEADERS });
  }
}

