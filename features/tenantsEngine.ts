// =====================================================================
// === DIVA Core Sovereign Tenants Engine (features/tenantsEngine.ts) ===
// =====================================================================

import { divaDisruptor } from "./DivaDisruptorEngine";

export interface TenantPayload {
  action?: "REGISTER_TENANT" | "GET_TENANT" | "LIST_TENANTS" | "MEASURE_EDGE_LATENCY";
  tenantId?: string;
  tenantName?: string;
  email?: string;
  tier?: string;
  payload?: any;
}

/**
 * 🛡️ طبقة الذكاء الاصطناعي العسكرية الخلفية (Asynchronous Sovereign AI Guardian)
 * محدثة للعمل مع النموذج العملاق المستقر لعام 2026 بصمت تام ودون إبطاء الـ Thread
 */
async function analyzeTrafficWithAI(env: any, tenantId: string, payload: any): Promise<void> {
  try {
    if (!env || !env.AI) return;

    const aiResponse = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
      messages: [
        { 
          role: "system", 
          content: "You are DIVA Core Security Sentinel. Analyze request payload for security anomalies. Return ONLY valid JSON with key riskScore (number 0-100). Do not include markdown." 
        },
        { 
          role: "user", 
          content: `Tenant: ${tenantId || 'UNKNOWN'}, Payload: ${JSON.stringify(payload)}` 
        }
      ],
      max_tokens: 50
    });

    console.log("[SOVEREIGN_AI_SHIELD_LOG]", aiResponse);
  } catch (error) {
    console.error("[SOVEREIGN_AI_SHIELD_ERROR]", error);
  }
}

export async function handleTenantsEngine(payload: TenantPayload, env: any) {
  if (!env || !env.DB) {
    return { success: false, reason: "SOVEREIGN_DATABASE_UNAVAILABLE" };
  }

  try {
    // 1. تسجيل مستأجر جديد (مع حماية صارمة ضد الإدخال الفارغ)
    if (payload.action === "REGISTER_TENANT") {
      const tenantId = (payload.tenantId || "").trim();
      const tenantName = (payload.tenantName || "Sovereign Enterprise Unit").trim();
      const email = (payload.email || "").trim();
      const tier = (payload.tier || "ENTERPRISE").trim();

      if (!tenantId || !email) {
        return { success: false, reason: "VALIDATION_ERROR: tenantId and email are required for registration." };
      }

      // التحقق من جدول العقود السيادية المحدث (diva_sovereign_contracts) بدلاً من الجدول القديم لتلافي الأخطاء
      const activeContract = await env.DB.prepare(
        "SELECT * FROM diva_sovereign_contracts WHERE tenant_id = ? AND status = 'ACTIVE_VERIFIED_SLA' LIMIT 1"
      ).bind(tenantId).first();

      if (!activeContract) {
        return {
          success: false,
          reason: "MILITARY_GUARD_REJECTION: Tenant registration blocked. Active Sovereign Verified Contract required.",
          militarySecurityClearance: { riskScore: 100, securityLevel: "ACCESS_DENIED" }
        };
      }

      await env.DB.prepare(
        "INSERT OR REPLACE INTO diva_tenants (id, name, email, plan, tier) VALUES (?, ?, ?, ?, ?)"
      ).bind(tenantId, tenantName, email, tier, tier).run();

      // مسح الكاش العسكري لتحديث البيانات فوراً
      if (env.DIVA_KV) {
        await env.DIVA_KV.delete(`tenant_${tenantId}`).catch(() => {});
      }

      return {
        success: true,
        tenantId,
        status: "ACTIVE",
        contractId: activeContract.contract_id,
        reason: "Tenant registered under Sovereign Military Protocol with Verified Contract Seal.",
        militarySecurityClearance: { riskScore: 0, securityLevel: "ALPHA_CLEARED" }
      };
    }

    // 2. الاستعلام عن مستأجر محدد مع حماية الكاش
    if (payload.action === "GET_TENANT" && payload.tenantId) {
      const sanitizedTenantId = payload.tenantId.trim();
      const cacheKey = `tenant_${sanitizedTenantId}`;
      
      if (env.DIVA_KV) {
        const cachedData = await env.DIVA_KV.get(cacheKey, "json");
        if (cachedData) {
          return {
            success: true,
            source: "SOVEREIGN_KV_CACHE",
            ...(cachedData as any)
          };
        }
      }

      const tenant = await env.DB.prepare(
        "SELECT * FROM diva_tenants WHERE id = ?"
      ).bind(sanitizedTenantId).first();

      if (!tenant) {
        return { success: false, reason: "TENANT_NOT_FOUND" };
      }

      const contract = await env.DB.prepare(
        "SELECT * FROM diva_sovereign_contracts WHERE tenant_id = ? ORDER BY created_at DESC LIMIT 1"
      ).bind(sanitizedTenantId).first();

      const resultData = {
        tenant,
        associatedContract: contract || "NO_CONTRACT_FOUND",
        militarySecurityClearance: {
          riskScore: contract?.status === "ACTIVE_VERIFIED_SLA" ? 0 : 50,
          securityLevel: contract?.status === "ACTIVE_VERIFIED_SLA" ? "ALPHA_CLEARED" : "RESTRICTED"
        }
      };

      if (env.DIVA_KV) {
        await env.DIVA_KV.put(cacheKey, JSON.stringify(resultData), { expirationTtl: 300 }).catch(() => {});
      }

      return {
        success: true,
        source: "SOVEREIGN_DATABASE_D1",
        ...resultData
      };
    }

    // 3. جرد المستأجرين مع تحديد السقف لمنع استنزاف الذاكرة
    const tenants = await env.DB.prepare("SELECT * FROM diva_tenants LIMIT 50").all();

    return {
      success: true,
      protocol: "SOVEREIGN_TENANTS_ENGINE",
      totalCount: tenants.results ? tenants.results.length : 0,
      tenants: tenants.results || []
    };

  } catch (err: any) {
    return { success: false, reason: err.message || "TENANTS_ENGINE_EXECUTION_ERROR" };
  }
}

// معالج مسار الـ API المباشر للملايين
export async function handleTenantsEndpoint(request: Request, env: any) {
    try {
        const url = new URL(request.url);
        let payload: TenantPayload = { action: "LIST_TENANTS" };

        if (request.method === "POST") {
            const rawBody = await request.text().catch(() => "{}");
            payload = rawBody ? JSON.parse(rawBody) : { action: "LIST_TENANTS" };
            
            if (payload && payload.action === "MEASURE_EDGE_LATENCY") {
                divaDisruptor.publishJob(
                    payload.action,
                    payload.payload || {},
                    payload.tenantId || "DIVA_SOVEREIGN_GATEWAY"
                ).catch(err => console.error("Disruptor Drop Error:", err)); 

                analyzeTrafficWithAI(env, payload.tenantId, payload).catch(err => console.error("AI Background Shield Error:", err));

                return new Response(JSON.stringify({
                    success: true,
                    protocol: "SOVEREIGN_TENANTS_ENGINE_ASYNC_PATH",
                    status: "QUEUED_IN_DISRUPTOR_WITH_AI_SHIELD",
                    timestamp: new Date().toISOString()
                }), {
                    status: 202,
                    headers: {
                        "Content-Type": "application/json",
                        "Access-Control-Allow-Origin": "*",
                        "X-Diva-Military-Guard": "ASYNC_DISRUPTOR_WITH_AI"
                    }
                });
            }
        } else {
            const tenantId = url.searchParams.get("tenantId") || url.searchParams.get("tenant_id");
            if (tenantId) {
                payload = { action: "GET_TENANT", tenantId };
            }
        }

        const result = await handleTenantsEngine(payload, env);

        return new Response(JSON.stringify({
            success: result.success,
            protocol: "SOVEREIGN_TENANTS_ENGINE",
            data: result,
            timestamp: new Date().toISOString()
        }), {
            status: result.success ? 200 : 400,
            headers: {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*",
                "X-Diva-Military-Guard": "ACTIVE_WITH_KV_CACHE"
            }
        });
    } catch (err: any) {
        return new Response(JSON.stringify({
            success: false,
            error: err.message || "Tenants Engine Fault"
        }), { 
            status: 500, 
            headers: { "Content-Type": "application/json" } 
        });
    }
}

