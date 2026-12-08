export async function handlePaddleCheckoutSession(request: Request, env: any, custArg: any): Promise<Response> {
  let cust = custArg;
  if (!cust) {
    const cookie = request.headers.get("Cookie") || "";
    const m = cookie.match(/diva_session=([^;]+)/);
    if (m && m[1]) {
      const row = await env.DB.prepare("SELECT c.* FROM diva_sessions s JOIN diva_customers c ON CAST(s.tenant_id AS INTEGER)=CAST(c.tenant_id AS INTEGER) WHERE s.token = ? LIMIT 1").bind(m[1]).first().catch(() => null);
      if (row) cust = row;
    }
  }
  const body: any = await request.json().catch(() => ({}));
  const plan = String(body.plan || "GROWTH").toUpperCase();
  const product = String(body.product || "").trim();
  const amount = Number(body.amount || 0);
  const txId = "tx_" + crypto.randomUUID().slice(0, 10);

  if (cust?.tenant_id) {
    await env.DB.prepare("INSERT INTO diva_billing_transactions (transaction_id, account_id, amount, currency, status, gateway_used, created_at) VALUES (?, ?, ?, 'USD', 'PENDING', 'PADDLE', datetime('now'))")
      .bind(txId, String(cust.tenant_id), amount).run().catch(() => {});
  }

  const priceMap: Record<string, string> = {
    DEVELOPER: String(env.PADDLE_PRICE_DEVELOPER || ""),
    GROWTH: String(env.PADDLE_PRICE_GROWTH || ""),
    BUSINESS: String(env.PADDLE_PRICE_BUSINESS || "")
  };
  const priceId = priceMap[plan] || "";
  const apiKey = String(env.PADDLE_API_KEY || "");
  const clientToken = String(env.PADDLE_CLIENT_TOKEN || "");
  const paddleEnv = String(env.PADDLE_ENV || "production");

  if (!apiKey || !priceId) {
    return Response.json({ success: false, message: `Missing secret for [${plan}] (apiKey=${Boolean(apiKey)}, priceId=${Boolean(priceId)})` });
  }

  const payload: any = {
    items: [{ price_id: priceId, quantity: 1 }],
    custom_data: { tenant_id: String(cust?.tenant_id || "1010"), plan, product, tx_id: txId }
  };
  if (cust?.email) payload.customer = { email: cust.email };

  const base = paddleEnv === "sandbox" ? "https://paddle.com" : "https://paddle.com";
  const pRes = await fetch(`${base}/transactions`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const pData: any = await pRes.json().catch(() => ({}));
  const paddleTxnId = pData?.data?.id || "";

  if (!pRes.ok || !paddleTxnId) {
    const errDetail = pData?.error?.detail || JSON.stringify(pData?.error || pData);
    return Response.json({ success: false, message: `Paddle API (${pRes.status}): ${errDetail}` });
  }

  return Response.json({ success: true, transactionId: paddleTxnId, paddleToken: clientToken, paddleEnv });
}
