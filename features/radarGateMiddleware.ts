// DIVA Core — Sovereign 18-Radar Ingress & Egress Gate (High-Scale Multi-Tenant)

const THREAT_SIGNATURES = [
  /(\%27)|(\')|(\-\-)|(\%23)|(#)/i,
  /\b(union\s+select|drop\s+table|insert\s+into|delete\s+from|xp_cmdshell)\b/i,
  /(<script|javascript:|onerror=|onload=)/i,
  /(\.\.\/|\.\.\\)/
];

const PUBLIC_SAFE_PATHS = new Set([
  "/",
  "/workspace",
  "/trust-center",
  "/sovereign-charter",
  "/api/health",
  "/api/v1/health",
  "/favicon.ico"
]);

export async function enforceRadarIngress(
  request: Request,
  env: any,
  ctx?: ExecutionContext
): Promise<Response | null> {
  const url = new URL(request.url);
  const path = url.pathname;

  // 0. استثناء مسارات OAuth Callback الرسمية فقط من فحص Query String (محمية بـ state مشفّر)
  const isOAuthCallback =
    path === "/api/auth/google/callback" ||
    path === "/api/auth/github/callback";

  // 1. فحص التهديدات وحقن الأكواد في الرابط والاستعلام (RDR-06 & RDR-11)
  let rawTarget = "";
  try {
    rawTarget = decodeURIComponent(isOAuthCallback ? url.pathname : url.pathname + url.search);
  } catch {
    rawTarget = isOAuthCallback ? url.pathname : url.pathname + url.search;
  }
  for (const sig of THREAT_SIGNATURES) {
    if (sig.test(rawTarget)) {
      if (env?.DB && ctx?.waitUntil) {
        ctx.waitUntil(
          env.DB.prepare(
            "INSERT INTO cyber_threat_blocks (threat_type, source_path, blocked_at) VALUES (?, ?, datetime('now'))"
          )
            .bind("RADAR_INGRESS_SIGNATURE", path.slice(0, 120))
            .run()
            .catch(() => {})
        );
      }
      return new Response(
        JSON.stringify({
          success: false,
          gate: "RDR-06_ZERO_TRUST_PERIMETER",
          error: "INGRESS_THREAT_BLOCKED"
        }),
        {
          status: 403,
          headers: {
            "Content-Type": "application/json",
            "X-DIVA-Radar-Gate": "BLOCKED-INGRESS"
          }
        }
      );
    }
  }

  // 2. السماح للمسارات العامة المعتمدة بالمرور السريع
  if (PUBLIC_SAFE_PATHS.has(path) || path.startsWith("/trust-center/")) {
    return null;
  }

  // 3. تسجيل نبضة استخدام خفيفة في الخلفية للرادارات النشطة دون تعطيل الطلب
  if (env?.DB && ctx?.waitUntil && path.startsWith("/api/")) {
    ctx.waitUntil(
      env.DB.prepare(
        "UPDATE radar_usage_stats SET hits = hits + 1 WHERE radar_code = 'RDR-14'"
      )
        .run()
        .catch(() => {})
    );
  }

  return null;
}

export function enforceRadarEgress(request: Request, response: Response): Response {
  const url = new URL(request.url);
  if (!response) return new Response(null, { status: 204 });
  const headers = new Headers(response.headers || {});

  headers.set("X-DIVA-Radar-Gate", "ENFORCED-18-NODES");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");

  // منع تخزين بيانات المستأجرين أو استجابات API الحساسة في الكاش الوسيط
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/workspace")) {
    headers.set("Cache-Control", "no-store, no-cache, must-revalidate, private");
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}
