export async function handleTokenManager(request: Request, env: any): Promise<Response> {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-User-ID'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const userId = request.headers.get("X-User-ID") || request.headers.get("Authorization") || "ANONYMOUS_SOVEREIGN_USER";
    let requestedTokens = 500;

    if (request.method === "POST") {
      const body: any = await request.json().catch(() => ({}));
      if (body.max_tokens || body.tokens) {
        requestedTokens = Number(body.max_tokens || body.tokens);
      }
    }

    if (env && env.DB) {
      await env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS user_token_ledger (
           user_id TEXT PRIMARY KEY,
           tokens_consumed_total INTEGER DEFAULT 0,
           updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
         )`
      ).run();

      await env.DB.prepare(
        `INSERT INTO user_token_ledger (user_id, tokens_consumed_total) 
         VALUES (?, ?)
         ON CONFLICT(user_id) DO UPDATE SET 
         tokens_consumed_total = tokens_consumed_total + excluded.tokens_consumed_total,
         updated_at = CURRENT_TIMESTAMP`
      ).bind(userId, requestedTokens).run();
    }

    return new Response(JSON.stringify({
      success: true,
      protocol: "DIVA_TOKEN_QUOTA_MANAGER_ELITE",
      userId,
      allocatedTokens: requestedTokens,
      status: "GRANTED",
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || "Failed to process token quota"
    }), {
      status: 500,
      headers: CORS_HEADERS
    });
  }
}

