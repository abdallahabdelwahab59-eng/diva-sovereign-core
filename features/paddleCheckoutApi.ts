export async function handlePaddleCheckoutSession(request: Request, env: any, cust: any): Promise<Response> {
  if (!cust) return Response.json({ success: false, error: "UNAUTHORIZED" }, { status: 401 });
  const body: any = await request.json().catch(() => ({}));
  const plan = String(body.plan || "GROWTH").toUpperCase();
  const product = String(body.product || "").trim();
  const amount = Number(body.amount || 0);
  const txId = "tx_" + crypto.randomUUID().slice(0, 10);

  await env.DB.prepare("INSERT INTO diva_billing_transactions (transaction_id, account_id, amount, currency, status, gateway_used, created_at) VALUES (?, ?, ?, 'USD', 'PENDING', 'PADDLE', datetime('now'))")
    .bind(txId, String(cust.tenant_id), amount).run().catch(() => {});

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
    return Response.json({ success: false, message: `Missing secret for plan [${plan}] (apiKey=${Boolean(apiKey)}, priceId=${Boolean(priceId)})` });
  }

  const base = paddleEnv === "sandbox" ? "https://paddle.com" : "https://paddle.com";
  const pRes = await fetch(`${base}/transactions`, {
    method: "POST",
    headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      items: [{ price_id: priceId, quantity: 1 }],
      customer: { email: cust.email },
      custom_data: { tenant_id: String(cust.tenant_id), plan, product, tx_id: txId }
    })
  });
  const pData: any = await pRes.json().catch(() => ({}));
  const paddleTxnId = pData?.data?.id || "";

  if (!pRes.ok || !paddleTxnId) {
    const errDetail = pData?.error?.detail || JSON.stringify(pData?.error || pData);
    return Response.json({ success: false, message: `Paddle API (${pRes.status}): ${errDetail}` });
  }

  return Response.json({ success: true, transactionId: paddleTxnId, paddleToken: clientToken, paddleEnv });
}
