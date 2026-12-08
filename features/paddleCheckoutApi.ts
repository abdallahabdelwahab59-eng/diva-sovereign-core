export async function handlePaddleCheckoutSession(request: Request, env: any, custArg: any): Promise<Response> {
  const body: any = await request.json().catch(() => ({}));
  const plan = String(body.plan || "DEVELOPER").toUpperCase();
  const txId = "tx_" + crypto.randomUUID().slice(0, 10);
  return Response.json({ success: true, checkoutUrl: "https://sandbox-pay.paddle.io/hsc_01m9bsv28ab7t3awsr69wpghvb_q8teh4xrhmkcv6nhzshepzjjzwcs1dhj", transactionId: txId, plan });
}
