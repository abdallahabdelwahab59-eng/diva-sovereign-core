export async function handlePaddleCheckoutSession(request: Request, env: any, custArg: any): Promise<Response> {
  const body: any = await request.json().catch(() => ({}));
  const plan = String(body.plan || "DEVELOPER").toUpperCase();
  const priceId = String(env.PADDLE_PRICE_DEVELOPER || "pri_01m9brajcr31tkm0ch50614ez3");
  const apiKey = String(env.PADDLE_API_KEY || "");

  const pRes = await fetch("https://https://paddle.com", {
    method: "POST",
    headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json", "Accept": "application/json", "User-Agent": "DIVA-Core-Billing/1.0" },
    body: JSON.stringify({ items: [{ price_id: priceId, quantity: 1 }] })
  });
  const pData: any = await pRes.json().catch(() => ({}));
  const txnId = pData?.data?.id || "";
  if (!pRes.ok || !txnId) {
    return Response.json({ success: false, message: "Paddle Sandbox Error (" + pRes.status + "): " + JSON.stringify(pData?.error || pData) });
  }
  const checkoutUrl = "https://sandbox-pay.paddle.io/hsc_01m9bsv28ab7t3awsr69wpghvb_q8teh4xrhmkcv6nhzshepzjjzwcs1dhj" + "?transaction_id=" + txnId;
  return Response.json({ success: true, checkoutUrl, transactionId: txnId, plan });
}
