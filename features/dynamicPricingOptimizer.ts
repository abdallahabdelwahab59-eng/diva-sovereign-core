// =====================================================================
// === DIVA Sovereign Dynamic Pricing & Margin Optimizer Engine       ===
// =====================================================================

import { recallKnowledge } from './selfEvolution';

export interface PricingPayload {
  tenantId: string;
  baseCost: number;
  serviceType?: string;
  industryContext?: string; // سياق القطاع لتطبيق الذاكرة الظلية
}

export async function calculateDynamicMargin(payload: PricingPayload, env: any): Promise<{ success: boolean; finalPrice: number; marginMultiplier: number; totalTokens: number; message: string }> {
  try {
    if (!payload.tenantId || payload.baseCost === undefined) {
      return { success: false, finalPrice: 0, marginMultiplier: 1.20, totalTokens: 0, message: "Missing required parameters: tenantId or baseCost." };
    }

    // 1. استعلام استهلاك التوكنات التراكمي للمستأجر من جدول ai_queries_log في D1
    const usage: any = await env.DB.prepare(
      "SELECT SUM(tokens_used) as total_tokens FROM ai_queries_log WHERE tenant_id = ?"
    ).bind(payload.tenantId).first().catch(() => ({ total_tokens: 0 }));

    const totalTokens = usage?.total_tokens || 0;
        // إضافة تسعير مخصص للقطاعات السيادية والمصرفية عالية الأمان
    const sector = (payload.industryContext || '').toUpperCase();
    if (sector === 'BANKING' || sector === 'FINANCE') {
      marginMultiplier += 0.25; // إضافة 25% مقابل التشفير الكمي وعزل البنوك (CBE 38)
    } else if (sector === 'GOVERNMENT' || sector === 'DEFENSE') {
      marginMultiplier += 0.30; // إضافة 30% للبيئات السيادية المغلقة
    }

    // 2. تطبيق هامش تدرجي ذكي (Tiered Margin) بناءً على حجم الاستهلاك
    let marginMultiplier = 1.20; // هامش ربح أساسي 20% للعملاء العاديين
    if (totalTokens > 100000 && totalTokens <= 1000000) {
      marginMultiplier = 1.15; // خصم وتحفيز لكبار المستهلكين (15%)
    } else if (totalTokens > 1000000) {
      marginMultiplier = 1.10; // تسعير استراتيجي للمؤسسات الضخمة (10%)
    }

    // =========================================================================
    // 🧠 3. دمج المفاتيح السيادية والذاكرة التكيفية (التوجيه النشط + الذاكرة القطاعية)
    // =========================================================================
    if (env && env.DB) {
      try {
        const masterPromptMemory = await recallKnowledge("system_master_prompt_active", env);
        const sectorKey = `SHADOW_MEMORY_${(payload.industryContext || 'GENERAL_RETAIL').toUpperCase()}`;
        const sectorKnowledge = await recallKnowledge(sectorKey, env);

        // إذا توفرت الذاكرة السيادية، يمكننا استخدام الـ AI لضبط الهامش بذكاء إضافي أو توثيق السياسة
        if (env.AI && (masterPromptMemory || sectorKnowledge)) {
          const aiModel = env.AI_MODEL_FAST || "@cf/qwen/qwen3.8-27b";
          const aiCheck: any = await env.AI.run(aiModel, {
            messages: [
              { role: "system", content: `You are a financial pricing advisor for DIVA Core.\nMaster Guidelines: ${masterPromptMemory}\nSector Context: ${sectorKnowledge}` },
              { role: "user", content: `Service: ${payload.serviceType || 'GENERAL'}\nBase Cost: ${payload.baseCost}\nCalculated Multiplier: ${marginMultiplier}\nEvaluate if adjustment is needed and respond in JSON: {"adjustedMultiplier": number}` }
            ]
          });
          const rawResp = aiCheck?.response || aiCheck?.result || "";
          const match = typeof rawResp === 'string' ? rawResp.match(/\{[\s\S]*\}/) : null;
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (parsed.adjustedMultiplier && parsed.adjustedMultiplier >= 1.05 && parsed.adjustedMultiplier <= 1.50) {
              marginMultiplier = parsed.adjustedMultiplier; // اعتماد التعديل الذكي الناتج عن الذاكرة السيادية
            }
          }
        }
      } catch (memErr) {
        console.warn("[PRICING_MEMORY_INTEGRATION_WARN]", memErr);
      }
    }

    const finalPrice = Number((payload.baseCost * marginMultiplier).toFixed(4));

    return {
      success: true,
      finalPrice: finalPrice,
      marginMultiplier: marginMultiplier,
      totalTokens: totalTokens,
      message: "Dynamic pricing and margin successfully optimized by DIVA Sovereign Core using active evolutionary memory."
    };

  } catch (err: any) {
    const fallbackPrice = Number((payload.baseCost * 1.20).toFixed(4));
    return {
      success: false,
      finalPrice: fallbackPrice,
      marginMultiplier: 1.20,
      totalTokens: 0,
      message: `Pricing Engine Error, fallback applied: ${err.message}`
    };
  }
}

// Handler مخصص لتشغيل مسار التسعير الديناميكي عبر الـ API
export async function handleDynamicPricingEndpoint(request: Request, env: any): Promise<Response> {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed. Use POST." }), { status: 405, headers: CORS_HEADERS });
  }

  try {
    const body: PricingPayload = await request.json();
    const result = await calculateDynamicMargin(body, env);

    return new Response(JSON.stringify({
      success: result.success,
      engine: "DIVA Dynamic Pricing & Margin Optimizer Core",
      pricingResult: result,
      timestamp: new Date().toISOString()
    }), {
      status: result.success ? 200 : 400,
      headers: CORS_HEADERS
    });

  } catch (err: any) {
    return new Response(JSON.stringify({
      success: false,
      error: err.message || "Dynamic Pricing Endpoint Failure"
    }), { status: 500, headers: CORS_HEADERS });
  }
}

