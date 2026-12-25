const ALLOWED_PLANS = new Set(["DEVELOPER", "PRO", "GROWTH", "ENTERPRISE"]);
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;
const ipBuckets = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const entry = ipBuckets.get(ip);

  if (!entry || now >= entry.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  }

  entry.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

export async function handlePaddleCheckoutSession(request: Request, env: any, custArg: any): Promise<Response> {
  const clientIp = request.headers.get("cf-connecting-ip") || request.headers.get("x-forwarded-for") || "unknown";
  const rl = checkRateLimit(clientIp);
  if (!rl.allowed) {
    return Response.json(
      { success: false, error: "RATE_LIMIT_EXCEEDED" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  const body: any = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || !body.plan) {
    return Response.json({ success: false, error: "MISSING_PLAN" }, { status: 400 });
  }

  const plan = String(body.plan).trim().toUpperCase();
  if (!ALLOWED_PLANS.has(plan)) {
    return Response.json({ success: false, error: "INVALID_PLAN" }, { status: 400 });
  }

  const apiKey = String(env?.PADDLE_API_KEY || "");
  const priceId = String(env?.["PADDLE_PRICE_" + plan] || env?.PADDLE_DEFAULT_PRICE_ID || "");
  const paddleEnv = String(env?.PADDLE_ENV || "production").toLowerCase();
  const apiBase = paddleEnv === "sandbox" ? "https://sandbox-api.paddle.com" : "https://api.paddle.com";

  if (!apiKey || !priceId) {
    return Response.json(
      { success: false, error: "BILLING_NOT_CONFIGURED", missing: [!apiKey ? "PADDLE_API_KEY" : null, !priceId ? `PADDLE_PRICE_${plan}` : null].filter(Boolean) },
      { status: 500 }
    );
  }

  const res = await fetch(`${apiBase}/transactions`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      items: [{ price_id: priceId, quantity: 1 }],
      custom_data: { plan },
    }),
  });

  const data: any = await res.json().catch(() => null);
  const checkoutUrl = data?.data?.checkout?.url || "";
  const transactionId = data?.data?.id || "";

  if (!res.ok || !transactionId) {
    return Response.json(
      { success: false, error: "PADDLE_SESSION_FAILED", detail: data?.error?.detail || "Unable to create live checkout session" },
      { status: 502 }
    );
  }

  return Response.json({
    success: true,
    checkoutUrl,
    transactionId,
    plan,
    paddleEnv,
  });
}
