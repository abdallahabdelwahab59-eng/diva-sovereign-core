const PLAN_QUOTAS: Record<string, number> = {
  DEVELOPER: 250,
  GROWTH: 1000,
  BUSINESS: 2500,
  ENTERPRISE: 25000
};

function constantTimeEqual(a: string, b: string): boolean {
  const x = a.toLowerCase();
  const y = b.toLowerCase();
  if (x.length !== y.length || x.length === 0) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) {
    diff |= x.charCodeAt(i) ^ y.charCodeAt(i);
  }
  return diff === 0;
}

async function verifyPaddleHmac(rawBody: string, sigHeader: string, secret: string): Promise<boolean> {
  if (!sigHeader || !secret) return false;
  const map: Record<string, string> = {};
  for (const part of sigHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      if (k && v) map[k] = v;
    }
  }
  if (!map.ts || !map.h1) return false;

  const tsNum = Number(map.ts);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(tsNum) || Math.abs(nowSec - tsNum) > 300) {
    return false;
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(`${map.ts}:${rawBody}`)
  );
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return constantTimeEqual(hex, map.h1);
}

async function claimWebhookEvent(db: any, eventId: string, eventType: string): Promise<boolean> {
  if (!db || !eventId) return true;
  try {
    await db
      .prepare("CREATE TABLE IF NOT EXISTS webhook_processed_events (event_id TEXT PRIMARY KEY, event_type TEXT, processed_at INTEGER NOT NULL)")
      .run();
    const res = await db
      .prepare("INSERT OR IGNORE INTO webhook_processed_events (event_id, event_type, processed_at) VALUES (?, ?, ?)")
      .bind(eventId, eventType, Date.now())
      .run();
    const changes = Number(res?.meta?.changes ?? res?.changes ?? 0);
    return changes > 0;
  } catch {
    return true;
  }
}

export async function handlePaddleWebhook(request: Request, env: any): Promise<Response> {
  if (request.method !== "POST") {
    return Response.json({ success: false, error: "METHOD_NOT_ALLOWED" }, { status: 405 });
  }

  const rawBody = await request.text();
  if (!rawBody || rawBody.length > 1048576) {
    return Response.json({ success: false, error: "PAYLOAD_TOO_LARGE_OR_EMPTY" }, { status: 413 });
  }

  const sigHeader = request.headers.get("Paddle-Signature") || "";
  const secret = String(env?.PADDLE_WEBHOOK_SECRET || "");

  const isValid = await verifyPaddleHmac(rawBody, sigHeader, secret);
  if (!isValid) {
    return Response.json({ success: false, error: "INVALID_PADDLE_SIGNATURE" }, { status: 401 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return Response.json({ success: false, error: "INVALID_JSON_PAYLOAD" }, { status: 400 });
  }

  const type = String(event?.event_type || "");
  const eventId = String(event?.event_id || event?.id || "").trim();

  if (eventId && env?.DB) {
    const isFirstTime = await claimWebhookEvent(env.DB, eventId, type);
    if (!isFirstTime) {
      return Response.json({ success: true, deduplicated: true, event_id: eventId, event_processed: type });
    }
  }

  if (type === "transaction.completed" || type === "subscription.activated" || type === "subscription.updated") {
    const custom = event?.data?.custom_data || {};
    const tenantId = String(custom.tenant_id ?? "").trim();
    const customerEmail = String(event?.data?.customer?.email || custom.email || "").trim().toLowerCase();
    const plan = String(custom.plan || "GROWTH").toUpperCase();
    const txId = String(custom.tx_id || event?.data?.id || "").trim();
    const quota = PLAN_QUOTAS[plan] || 250;

    if (txId && env?.DB) {
      await env.DB
        .prepare("UPDATE diva_billing_transactions SET status = 'COMPLETED' WHERE transaction_id = ? AND status != 'COMPLETED'")
        .bind(txId)
        .run()
        .catch(() => {});
    }

    if (customerEmail && !tenantId && env?.DB) {
      await env.DB
        .prepare("UPDATE diva_customers SET plan = ? WHERE LOWER(email) = ?")
        .bind(plan, customerEmail)
        .run()
        .catch(() => {});
    }

    if (tenantId && env?.DB) {
      await env.DB
        .prepare("UPDATE diva_customers SET plan = ?, quota_limit = ?, status = 'ACTIVE' WHERE tenant_id = ?")
        .bind(plan, quota, tenantId)
        .run()
        .catch(() => {});
    }
  }

  return Response.json({ success: true, deduplicated: false, event_processed: type });
}
