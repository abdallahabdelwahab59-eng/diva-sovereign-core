import { createSovereignContract } from './contractsEngine';
export async function handleSelfServeTrial(request: Request, env: any): Promise<Response> {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  };

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });

  if (request.method !== 'POST') {
    const pilotContract = await createSovereignContract(env, { clientEmail: workEmail, companyName, track: 'PILOT_EVALUATION_14D', amountUsd: 0 }).catch(() => null);
    return new Response(JSON.stringify({
      legalEvaluationAgreement: pilotContract ? { contractId: pilotContract.contractId, termsUrl: pilotContract.portalUrl } : undefined,
      success: false,
      error: "METHOD_NOT_ALLOWED",
      usage: "Send POST with { company_name, work_email, sector }"
    }), { status: 405, headers });
  }

  try {
    const body: any = await request.json().catch(() => ({}));
    const companyName = (body.company_name || '').trim();
    const workEmail = (body.work_email || '').trim().toLowerCase();
    const sector = (body.sector || 'fintech,logistics').trim().toLowerCase();
    const refAff = (body.affiliate_id || '').trim();

    if (!companyName || !workEmail || !workEmail.includes('@')) {
      return new Response(JSON.stringify({
        success: false,
        error: "INVALID_INPUT",
        message: "company_name and valid work_email are required."
      }), { status: 400, headers });
    }

    // 1. تسجيل الشركة تلقائياً في جدول tenants (أو جلبها إن كانت مسجلة)
    await env.DB.prepare(
      `INSERT OR IGNORE INTO tenants (name, domain, plan_tier, status) VALUES (?, ?, 'PILOT_14_DAYS', 'ACTIVE')`
    ).bind(companyName, workEmail).run().catch(() => null);

    const tenantRow: any = await env.DB.prepare(
      `SELECT id FROM tenants WHERE domain = ? OR name = ? LIMIT 1`
    ).bind(workEmail, companyName).first().catch(() => null);

    const tenantId = tenantRow?.id || 1;

    // 2. منع استغلال التجربة: التحقق إذا كان لنفس الشركة مفتاح تجريبي نشط بالفعل
    const existingKey: any = await env.DB.prepare(
      `SELECT scopes, quota_limit, expires_at FROM api_keys WHERE client_name = ? AND status = 'ACTIVE' LIMIT 1`
    ).bind(refAff ? `${companyName} (${workEmail}) [REF:${refAff}]` : `${companyName} (${workEmail})`).first().catch(() => null);

    if (existingKey) {
      return new Response(JSON.stringify({
        success: true,
        status: "EXISTING_ACTIVE_TRIAL",
        company: companyName,
        message: "An active trial already exists for this account. The API key was issued earlier and cannot be shown again. Contact support to rotate it.",
        scopes: existingKey.scopes,
        quotaLimit: existingKey.quota_limit,
        mcpDiscoveryEndpoint: "https://diva-core.com"
      }, null, 2), { status: 200, headers });
    }

    // 3. توليد مفتاح تجريبي جديد تلقائياً لمدة 14 يوماً وبحد 5000 طلب
    const randomHex = Array.from(crypto.getRandomValues(new Uint8Array(12)))
      .map(b => b.toString(16).padStart(2, '0')).join('');
    const newApiKey = `ak_live_${tenantId}_${randomHex}`;
    const newKeyHash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(newApiKey)))).map(b => b.toString(16).padStart(2, "0")).join("");
    const nowEpoch = Math.floor(Date.now() / 1000);
    const expiresAt = nowEpoch + (14 * 24 * 60 * 60);

    // تنظيف الصلاحيات ومنع النجمة (*) في الباقة التجريبية المجانية للأمان
    const safeScopes = sector === '*' ? 'fintech,logistics' : sector;

    await env.DB.prepare(
      `INSERT INTO api_keys (key_value, key_hash, tenant_id, client_name, tier, scopes, status, quota_limit, requests_used, created_at, expires_at)
       VALUES (?, ?, ?, ?, 'PILOT_14_DAYS', ?, 'ACTIVE', 5000, 0, ?, ?)`
    ).bind(newApiKey, newKeyHash, tenantId, `${companyName} (${workEmail})`, safeScopes, nowEpoch, expiresAt).run();

    return new Response(JSON.stringify({
      success: true,
      status: "TRIAL_PROVISIONED_AUTOMATICALLY",
      company: companyName,
      apiKey: newApiKey,
      authorizedScopes: safeScopes,
      quotaLimit: 5000,
      validDays: 14,
      quickStart: {
        discoverTools: `curl -s -H "Authorization: Bearer ${newApiKey}" https://diva-core.com`,
        testLiveEndpoint: `curl -s -H "Authorization: Bearer ${newApiKey}" https://diva-core.com`
      }
    }, null, 2), { status: 201, headers });

  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers });
  }
}
