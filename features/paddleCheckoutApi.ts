export async function handlePaddleCheckoutSession(request: Request, env: any, custArg: any): Promise<Response> {
  const body: any = await request.json().catch(() => ({}));
  const plan = String(body.plan || "DEVELOPER").toUpperCase();
  const txId = "tx_" + crypto.randomUUID().slice(0, 10);

  const host = "https://paddle.io";
  const hsc = "hsc_01m9bsv28ab7t3awsr69wpghvb_q8teh4xrhmkcv6nhzshepzjjzwcs1dhj";
  const priceId = String(env.PADDLE_PRICE_DEVELOPER || "pri_01m9brajcr31tkm0ch50614ez3");
  const checkoutUrl = `${host}${hsc}?price_id=${priceId}`;

  return Response.json({ success: true, checkoutUrl, transactionId: txId, plan });
}
