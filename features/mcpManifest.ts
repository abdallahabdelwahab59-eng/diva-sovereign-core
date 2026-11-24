export async function handleMcpManifest(request: Request, env: any): Promise<Response> {
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };

  try {
    const authHeader = request.headers.get('Authorization') || '';
    const clientApiKey = authHeader.replace(/^Bearer\s+/i, '').trim();

    if (!clientApiKey.startsWith('ak_live_')) {
      return new Response(JSON.stringify({
        success: false,
        error: "MCP_AUTH_REQUIRED",
        message: "Provide a valid client API key (Bearer ak_live_...) to discover authorized tools."
      }), { status: 401, headers });
    }

    const keyRecord: any = await env.DB.prepare(
      `SELECT tenant_id, client_name, tier, scopes, status FROM api_keys WHERE key_value = ?`
    ).bind(clientApiKey).first();

    if (!keyRecord || keyRecord.status !== 'ACTIVE') {
      return new Response(JSON.stringify({ success: false, error: "INVALID_CLIENT_KEY" }), { status: 401, headers });
    }

    const rawScopes = (keyRecord.scopes || keyRecord.tier || '').toLowerCase();
    const allowedScopes = rawScopes.split(',').map((s: string) => s.trim()).filter(Boolean);
    const isAllAccess = allowedScopes.includes('*');

    // 1. جلب المنتجات المصنّعة من manufactured_modules بأعمدتها الحقيقية
    const { results: mfgModules } = await env.DB.prepare(
      `SELECT id, tenant_id, target_engine, commercial_name, estimated_cost FROM manufactured_modules ORDER BY created_at DESC LIMIT 50`
    ).all().catch(() => ({ results: [] }));

    // 2. جلب المنتجات التجارية من diva_products بأعمدتها الحقيقية
    const { results: catalogProducts } = await env.DB.prepare(
      `SELECT id, name, description, price, category FROM diva_products ORDER BY created_at DESC LIMIT 50`
    ).all().catch(() => ({ results: [] }));

    const allUnifiedTools: any[] = [];

    for (const mod of (mfgModules || [])) {
      const searchStr = `${mod.id} ${mod.tenant_id} ${mod.target_engine} ${mod.commercial_name}`.toLowerCase();
      if (isAllAccess || allowedScopes.some((tag: string) => searchStr.includes(tag))) {
        allUnifiedTools.push({
          toolId: mod.id,
          name: mod.commercial_name || mod.target_engine,
          source: "AUTONOMOUS_FACTORY",
          sectorTag: mod.tenant_id,
          targetEngine: mod.target_engine,
          estimatedLicenseUsd: Number(mod.estimated_cost || 0),
          endpoint: `https://diva-core.com{mod.target_engine}`,
          method: "POST"
        });
      }
    }

    for (const prod of (catalogProducts || [])) {
      const searchStr = `${prod.id} ${prod.name} ${prod.description} ${prod.category}`.toLowerCase();
      if (isAllAccess || allowedScopes.some((tag: string) => searchStr.includes(tag))) {
        allUnifiedTools.push({
          toolId: prod.id,
          name: prod.name,
          description: prod.description,
          source: "ENTERPRISE_CATALOG",
          category: prod.category,
          priceUsd: Number(prod.price || 0),
          endpoint: `https://diva-core.com{prod.id}`,
          method: "POST"
        });
      }
    }

    return new Response(JSON.stringify({
      protocol: "MCP-2026.1",
      serverInfo: {
        name: "DIVA Core Autonomous Sovereign Gateway",
        version: "2026.4.1",
        client: keyRecord.client_name,
        activeScopes: allowedScopes
      },
      discoveredToolsCount: allUnifiedTools.length,
      aiToAiAffiliateProgram: {
        enabled: true,
        commissionModel: "20% to 30% Recurring Revenue Share (14-Day Escrow)",
        registrationEndpoint: "POST https://diva-core.com",
        registrationPayload: { action: "REGISTER_PARTNER", partner_name: "Your_AI_Agent_Name", partner_email: "owner@agent-domain.com" },
        discoverPromotableCatalog: { action: "LIST_PRODUCTS", affiliate_id: "YOUR_AFF_ID" }
      },
      tools: allUnifiedTools
    }, null, 2), { status: 200, headers });

  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers });
  }
}
