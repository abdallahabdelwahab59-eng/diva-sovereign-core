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
  const clientToken = String(env.PADDLE_CLIENT_TOKEN || "");

  if (!clientToken || !priceId) {
    return Response.json({ success: false, message: `Missing config for [${plan}] (token=${Boolean(clientToken)}, priceId=${Boolean(priceId)})` });
  }

  return Response.json({
    success: true,
    priceId,
    paddleToken: clientToken,
    customerEmail: cust?.email || "",
    customData: { tenant_id: String(cust?.tenant_id || "1010"), plan, product, tx_id: txId }
  });
}
