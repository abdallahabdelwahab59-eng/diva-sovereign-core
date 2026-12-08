const PLAN_QUOTAS: Record<string, number> = {
  DEVELOPER: 1000,
  GROWTH: 7500,
  BUSINESS: 35000,
  ENTERPRISE: 150000
};

async function verifyPaddleHmac(rawBody: string, sigHeader: string, secret: string): Promise<boolean> {
  if (!sigHeader || !secret) return false;
  const map: Record<string, string> = {};
  for (const part of sigHeader.split(";")) {
    const [k, v] = part.trim().split("=");
    if (k && v) map[k] = v;
  }
  if (!map.ts || !map.h1) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${map.ts}:${rawBody}`));
  const hex = Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("");
  return hex === map.h1;
}

export async function handlePaddleWebhook(request: Request, env: any): Promise<Response> {
  if (request.method !== "POST") return Response.json({ success: false, error: "METHOD_NOT_ALLOWED" }, { status: 405 });
  const rawBody = await request.text();
  const sigHeader = request.headers.get("Paddle-Signature") || "";
  const secret = String(env.PADDLE_WEBHOOK_SECRET || "");

  const isValid = await verifyPaddleHmac(rawBody, sigHeader, secret);
  if (!isValid) return Response.json({ success: false, error: "INVALID_PADDLE_SIGNATURE" }, { status: 401 });

  const event: any = JSON.parse(rawBody);
  const type = String(event?.event_type || "");
  if (type === "transaction.completed" || type === "subscription.activated" || type === "subscription.updated") {
    const custom = event?.data?.custom_data || {};
    const tenantId = custom.tenant_id;
    const plan = String(custom.plan || "GROWTH").toUpperCase();
    const txId = String(custom.tx_id || "");
    const quota = PLAN_QUOTAS[plan] || 7500;

    if (txId) {
      await env.DB.prepare("UPDATE diva_billing_transactions SET status = 'COMPLETED' WHERE transaction_id = ?").bind(txId).run().catch(() => {});
    }
    if (customerEmail && !tenantId) { await env.DB.prepare("UPDATE diva_customers SET plan = ? WHERE email = ?").bind(plan, customerEmail).run().catch(() => {}); }
    if (tenantId) {
      await env.DB.prepare("UPDATE diva_customers SET plan = ?, quota_limit = ?, status = 'ACTIVE' WHERE CAST(tenant_id AS INTEGER) = CAST(? AS INTEGER)").bind(plan, quota, tenantId).run();
    }
  }
  return Response.json({ success: true, event_processed: type });
}
