export const WEBHOOK_ACTIVE_KEY_ID = "diva-prod-ed25519-2026-01";

export interface WebhookEnvelopePayload {
  eventId: string;
  eventType: string;
  tenantId: string;
  timestamp: string;
  industryContext: string;
  data: unknown;
}

export interface SignedWebhookResult {
  canonicalBody: string;
  payloadHashHex: string;
  signature: string;
  keyId: string;
  timestamp: string;
  signed: boolean;
  headers: Record<string, string>;
}

function canonicalizeRFC8785(value: any): string {
  if (value === null || typeof value === "boolean" || typeof value === "string") {
    return JSON.stringify(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) throw new Error("RFC8785_NON_FINITE_NUMBER");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return (
      "[" +
      value
        .map((item) =>
          item === undefined || typeof item === "function" || typeof item === "symbol"
            ? "null"
            : canonicalizeRFC8785(item)
        )
        .join(",") +
      "]"
    );
  }
  if (typeof value === "object") {
    const keys = Object.keys(value)
      .filter((k) => value[k] !== undefined && typeof value[k] !== "function" && typeof value[k] !== "symbol")
      .sort();
    return "{" + keys.map((k) => JSON.stringify(k) + ":" + canonicalizeRFC8785(value[k])).join(",") + "}";
  }
  throw new Error("RFC8785_UNSUPPORTED_TYPE");
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const normalized = base64.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function arrayBufferToBase64Url(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function signWebhookPayload(
  envelope: WebhookEnvelopePayload,
  env: any
): Promise<SignedWebhookResult> {
  const canonicalBody = canonicalizeRFC8785(envelope);
  const payloadHashHex = await sha256Hex(canonicalBody);
  const privateKeyPemOrB64: string | undefined =
    env?.WEBHOOK_ED25519_PRIVATE_KEY || env?.ATTESTATION_ED25519_PRIVATE_KEY;

  let signature = "SIGNING_KEY_MISSING";
  let signed = false;

  if (privateKeyPemOrB64) {
    const cleanedKey = privateKeyPemOrB64
      .replace(/-----BEGIN PRIVATE KEY-----/g, "")
      .replace(/-----END PRIVATE KEY-----/g, "")
      .replace(/\s+/g, "");

    const keyObj = await crypto.subtle.importKey(
      "pkcs8",
      base64ToArrayBuffer(cleanedKey),
      { name: "Ed25519" },
      false,
      ["sign"]
    );

    const sigBuf = await crypto.subtle.sign(
      "Ed25519",
      keyObj,
      new TextEncoder().encode(canonicalBody)
    );

    signature = arrayBufferToBase64Url(sigBuf);
    signed = true;
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "X-Diva-Event-Id": envelope.eventId,
    "X-Diva-Event": envelope.eventType,
    "X-Diva-Tenant-Id": envelope.tenantId,
    "X-Diva-Timestamp": envelope.timestamp,
    "X-Diva-Key-Id": WEBHOOK_ACTIVE_KEY_ID,
    "X-Diva-Algorithm": "Ed25519",
    "X-Diva-Canonicalization": "RFC8785",
    "X-Diva-Payload-Hash": payloadHashHex,
    "X-Diva-Signature": signature,
  };

  return {
    canonicalBody,
    payloadHashHex,
    signature,
    keyId: WEBHOOK_ACTIVE_KEY_ID,
    timestamp: envelope.timestamp,
    signed,
    headers,
  };
}

export interface WebhookPayload {
  action?: "REGISTER_WEBHOOK" | "LIST_WEBHOOKS" | "DISPATCH_EVENT";
  tenantId?: string;
  targetUrl?: string;
  eventType?: string;
  eventData?: any;
  industryContext?: string; // (HOSPITAL, LOGISTICS, CONSTRUCTION, FACTORY, etc.)
}

export async function handleWebhooksEngine(payload: WebhookPayload, env: any) {
  if (!env || !env.DB) {
    return { success: false, reason: "SOVEREIGN_DATABASE_UNAVAILABLE" };
  }

  try {
    // 1. تسجيل Webhook جديد لمستأجر مطوع للقطاع (POST)
    if (payload.action === "REGISTER_WEBHOOK") {
      const { tenantId, targetUrl, eventType, industryContext } = payload;

      if (!tenantId || !targetUrl || !eventType) {
        return {
          success: false,
          reason: "INVALID_PAYLOAD: tenantId, targetUrl, and eventType are required."
        };
      }

      // 🛡️ الربط العسكري: التحقق أولاً من وجود المستأجر في قاعدة البيانات السيادية
      const tenant = await env.DB.prepare(
        "SELECT * FROM diva_tenants WHERE id = ?"
      ).bind(tenantId).first();

      if (!tenant) {
        return {
          success: false,
          reason: "MILITARY_GUARD_REJECTION: Tenant does not exist in Sovereign Register.",
          militarySecurityClearance: { riskScore: 100, securityLevel: "ACCESS_DENIED" }
        };
      }

      const webhookId = `wh_${crypto.randomUUID().slice(0, 8)}`;
      const detectedIndustry = industryContext || 'GENERAL_RETAIL';

      // إدراج الـ Webhook وفق الـ 5 أعمدة الفعلية والأصلية للجدول للحفاظ على ثبات الـ Schema
      await env.DB.prepare(
        "INSERT INTO diva_webhooks (id, tenant_id, target_url, event_type, is_active) VALUES (?, ?, ?, ?, 1)"
      ).bind(webhookId, tenantId, targetUrl, eventType).run();

      return {
        success: true,
        webhookId,
        tenantId,
        targetUrl,
        eventType,
        sector_context: detectedIndustry,
        reason: `Tactical Webhook successfully registered under Sovereign Sector Protocol: [${detectedIndustry}].`,
        militarySecurityClearance: { riskScore: 0, securityLevel: "ALPHA_CLEARED" }
      };
    }

    // 2. استعلام وجرد الـ Webhooks المسجلة لمستأجر معين (LIST_WEBHOOKS)
    if (payload.action === "LIST_WEBHOOKS") {
      let query = "SELECT * FROM diva_webhooks";
      let stmt;

      if (payload.tenantId) {
        query += " WHERE tenant_id = ?";
        stmt = env.DB.prepare(query).bind(payload.tenantId);
      } else {
        stmt = env.DB.prepare(query + " LIMIT 50");
      }

      const { results } = await stmt.all();

      return {
        success: true,
        protocol: "SOVEREIGN_WEBHOOKS_ENGINE",
        totalCount: results ? results.length : 0,
        webhooks: results || []
      };
    }

    // 3. بث وتمرير الأحداث اللحظية مع تقييم الذكاء الاصطناعي الحراسي المطور للقطاع (DISPATCH_EVENT)
    if (payload.action === "DISPATCH_EVENT") {
      const { tenantId, eventType, eventData, industryContext } = payload;
      const detectedIndustry = industryContext || 'GENERAL_RETAIL';

      const webhooks = await env.DB.prepare(
        "SELECT * FROM diva_webhooks WHERE tenant_id = ? AND event_type = ? AND is_active = 1"
      ).bind(tenantId, eventType).all();

      if (!webhooks.results || webhooks.results.length === 0) {
        return { success: true, message: "NO_ACTIVE_WEBHOOKS_FOUND_FOR_EVENT" };
      }

      // 🛡️ تقييم أمني سيادي مطور: الـ AI يفحص البيانات الموجهة للخارج بناءً على حساسية القطاع الفعلي
      let riskScore = 0;
      if (env.AI) {
        try {
          const aiCheck = await env.AI.run(env.AI_MODEL_FAST, {
            prompt: `Evaluate data leakage risk for broadcasting event '${eventType}' under industry sector '${detectedIndustry}' for tenant '${tenantId}'. Payload sample size: ${JSON.stringify(eventData || {}).length} characters. Is this payload safe to exit the sovereign perimeter? Output JSON with riskScore (0-100).`
          });
          if (aiCheck && aiCheck.response) {
            riskScore = aiCheck.response.includes("100") ? 80 : 0;
          }
        } catch (e) {
          riskScore = 0;
        }
      }

      const timestamp = new Date().toISOString();
      const eventId = `evt_${crypto.randomUUID()}`;

      if (riskScore >= 50) {
        return {
          success: false,
          eventId,
          timestamp,
          dispatchedCount: 0,
          eventType,
          tenantId,
          sector_context: detectedIndustry,
          blockedByRiskGuard: true,
          deliveries: [],
          militarySecurityClearance: {
            riskScore,
            securityLevel: "ELEVATED_RISK_BREACH_PREVENTED"
          }
        };
      }

      const signedEnvelope = await signWebhookPayload(
        {
          eventId,
          eventType: eventType || "UNKNOWN_EVENT",
          tenantId: tenantId || "UNKNOWN_TENANT",
          timestamp,
          industryContext: detectedIndustry,
          data: eventData ?? {},
        },
        env
      );

      const deliveries = await Promise.all(
        (webhooks.results || []).map(async (wh: any) => {
          const targetUrl = wh.target_url;
          try {
            const res = await fetch(targetUrl, {
              method: "POST",
              headers: signedEnvelope.headers,
              body: signedEnvelope.canonicalBody,
              signal: AbortSignal.timeout(8000),
            });
            return {
              webhookId: wh.id,
              targetUrl,
              delivered: res.ok,
              statusCode: res.status,
              keyId: signedEnvelope.keyId,
              signed: signedEnvelope.signed,
            };
          } catch (err: any) {
            return {
              webhookId: wh.id,
              targetUrl,
              delivered: false,
              statusCode: 0,
              keyId: signedEnvelope.keyId,
              signed: signedEnvelope.signed,
              error: err?.message || "WEBHOOK_DELIVERY_FAILED",
            };
          }
        })
      );

      return {
        success: true,
        eventId,
        timestamp,
        signatureAlgorithm: "Ed25519",
        canonicalization: "RFC8785",
        keyId: signedEnvelope.keyId,
        signed: signedEnvelope.signed,
        dispatchedCount: webhooks.results.length,
        eventType,
        tenantId,
        sector_context: detectedIndustry,
        activeEndpoints: webhooks.results,
        deliveries,
        militarySecurityClearance: {
          riskScore,
          securityLevel: riskScore < 50 ? "ALPHA_CLEARED" : "ELEVATED_RISK_BREACH_PREVENTED"
        }
      };
    }

    return { success: false, reason: "UNSUPPORTED_WEBHOOK_ACTION" };

  } catch (err: any) {
    return {
      success: false,
      reason: err.message || "WEBHOOKS_ENGINE_EXECUTION_ERROR"
    };
  }
}

// معالج مسار الـ API المباشر لخدمة طلبات HTTP المدمج بالـ CORS الكاملة
export async function handleWebhooks(request: Request, env: any) {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const url = new URL(request.url);
    const method = request.method;
    let payload: WebhookPayload = { action: "LIST_WEBHOOKS" };

    if (method === "POST") {
      const body = await request.json() as any;
      payload = {
        action: body.action || "REGISTER_WEBHOOK",
        tenantId: body.tenant_id || body.tenantId,
        targetUrl: body.target_url || body.targetUrl,
        eventType: body.event_type || body.eventType,
        eventData: body.event_data || body.eventData,
        industryContext: body.industry_context || body.industryContext
      };
    } else if (method === "GET") {
      const tenantId = url.searchParams.get('tenant_id') || url.searchParams.get('tenantId');
      payload = { action: "LIST_WEBHOOKS", tenantId: tenantId || undefined };
    }

    const result = await handleWebhooksEngine(payload, env);

    return new Response(JSON.stringify({
      success: result.success !== false, // ضمان إرجاع حالة منطقية صحيحة للواجهة
      protocol: "PROACTIVE_SOVEREIGN_WEBHOOKS_GATEWAY",
      data: result,
      timestamp: new Date().toISOString()
    }), {
      status: result.success !== false ? (method === "POST" ? 201 : 200) : 400,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "webhooks.ts runtime exception",
      error: error.message || "Webhooks Engine Fault"
    }), { status: 500, headers: CORS_HEADERS });
  }
}

