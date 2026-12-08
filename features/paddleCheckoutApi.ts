export async function handlePaddleCheckoutSession(request: Request, env: any, custArg: any): Promise<Response> {
  const body: any = await request.json().catch(() => ({}));
  const plan = String(body.plan || "GROWTH").toUpperCase();
  const amount = Number(body.amount || 0);
  const txId = "tx_" + crypto.randomUUID().slice(0, 10);

  const linkMap: Record<string, string> = {
    DEVELOPER: String(env.PADDLE_LINK_DEVELOPER || ""),
    GROWTH: String(env.PADDLE_LINK_GROWTH || ""),
    BUSINESS: String(env.PADDLE_LINK_BUSINESS || "")
  };
  const directUrl = linkMap[plan] || "";
  if (directUrl) {
    return Response.json({ success: true, checkoutUrl: directUrl, transactionId: txId });
  }
  return Response.json({
    success: false,
    message: `جلسة الفوترة جاهزة (${plan} - $${amount})؛ انسخ Payment Link من Paddle وأضفه في PADDLE_LINK_${plan} للفتح المباشر.`
  });
}
