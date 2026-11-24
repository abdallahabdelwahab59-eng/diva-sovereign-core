// =====================================================================
// === DIVA Sovereign Compliance Guard & Industry Gatekeeper         ===
// =====================================================================

import { recallKnowledge } from './selfEvolution';

export interface ProductCompliancePayload {
  tenantId?: string;
  userEmail: string;
  productTitle: string;
  productDescription: string;
  category?: string;
  industryContext?: string; // (HOSPITAL, LOGISTICS, CONSTRUCTION, FACTORY, etc.)
  metadata?: any;
}

export async function checkProductCompliance(
  payload: ProductCompliancePayload,
  env: any,
  clientIP: string = "Unknown"
): Promise<{ allowed: boolean; riskScore: number; reason: string; flags: string[] }> {
  
  const flags: string[] = [];
  let totalRiskScore = 0;
  const fullText = `${payload.productTitle || ''} ${payload.productDescription || ''}`.toLowerCase();
  let detectedIndustry = payload.industryContext || 'GENERAL_RETAIL';

  try {
    // 0. الاستعلام التلقائي عن القطاع من قاعدة البيانات إذا لم يتم إرساله وكان الـ tenantId متوفراً
    if (!payload.industryContext && payload.tenantId && env && env.DB) {
      try {
        const tenantSettings: any = await env.DB.prepare(
          `SELECT layout_config FROM diva_ui_settings WHERE tenant_id = ? LIMIT 1`
        ).bind(payload.tenantId).first();

        if (tenantSettings && tenantSettings.layout_config) {
          const config = JSON.parse(tenantSettings.layout_config);
          detectedIndustry = config.targetIndustry || 'GENERAL_RETAIL';
        }
      } catch (e) {
        // تجاهل الصامت والاعتماد على القيمة الافتراضية
      }
    }

    // =========================================================================
    // 🔒 الطبقة 0: حارس منع تسريب المفاتيح الحساسة (Exposed Secrets Guard)
    // =========================================================================
    const sensitiveTokensPattern = /(sk_live_|tok_usr_|cfat_|ghp_|eyJhbGciOi)[a-zA-Z0-9_\-]{16,}/;
    if (sensitiveTokensPattern.test(fullText)) {
      totalRiskScore += 100;
      flags.push("CRITICAL_SECURITY_BREACH: Exposed API Token/Key Detected in Payload");
    }

    // =========================================================================
    // الطبقة 0.5: الفحص المباشر السريع لقواعد شبكات الدفع (Visa/Mastercard Hardcoded AUP)
    // =========================================================================
    const prohibitedPatterns = [
      "hacked", "malware", "exploit", "stolen", "weapon", "drug", "piracy", "zero-day",
      "crack", "keygen", "ddos", "ransomware", "trojan", "botnet", "phishing"
    ];

    for (const pattern of prohibitedPatterns) {
      if (fullText.includes(pattern)) {
        totalRiskScore += 100;
        flags.push(`AUP_GLOBAL_VIOLATION: Detects Prohibited Category (${pattern})`);
      }
    }

    // =========================================================================
    // الطبقة الأولى: فحص القواعد الديناميكية من قاعدة بيانات D1 (مع حماية ضد غياب الجدول)
    // =========================================================================
    if (env && env.DB) {
      try {
        const rules: any = await env.DB.prepare(
          `SELECT keyword_pattern, risk_score, category FROM diva_compliance_rules WHERE is_blocked = 1`
        ).all().catch(() => ({ results: [] }));

        if (rules && rules.results) {
          for (const rule of rules.results) {
            if (rule.keyword_pattern && fullText.includes(rule.keyword_pattern.toLowerCase())) {
              totalRiskScore += rule.risk_score || 50;
              flags.push(`AUP_VIOLATION: ${rule.category || 'RESTRICTED'} (${rule.keyword_pattern})`);
            }
          }
        }
      } catch (dbErr) {
        console.error("[COMPLIANCE_DB_ERROR]", dbErr);
      }
    }

    // =========================================================================
    // الطبقة الثانية: الربط السحابي المباشر مع شبكات العقوبات الدولية (OpenSanctions / OFAC)
    // =========================================================================
    try {
      const searchTarget = encodeURIComponent(payload.productTitle || '');
      const sanctionsResponse = await fetch(`https://api.opensanctions.org/match/default?q=${searchTarget}`, {
        method: "GET",
        headers: { "Accept": "application/json" }
      });

      if (sanctionsResponse.ok) {
        const sanctionsData: any = await sanctionsResponse.json();
        if (sanctionsData && sanctionsData.responses && sanctionsData.responses.length > 0) {
          const matches = sanctionsData.responses[0].results || [];
          if (matches.length > 0 && matches[0].score > 0.8) {
            totalRiskScore += 100;
            flags.push(`SANCTIONS_MATCH: ${matches[0].caption || 'Unknown'} (Source: ${matches[0].schema || 'Sanctions'})`);
          }
        }
      }
    } catch (apiErr) {
      console.warn("[SANCTIONS_API_BYPASS_WARN] Check fallback activated", apiErr);
    }

    // =========================================================================
    // 🧠 الطبقة الثالثة: الفحص السياقي بالـ AI والمدعوم بالمفاتيح السيادية والذاكرة التكيفية
    // =========================================================================
    if (env && env.AI) {
      try {
        // 1. استرجاع التوجيه النشط الأخير من الذاكرة التكيفية (system_master_prompt_active)
        const masterPromptMemory = await recallKnowledge("system_master_prompt_active", env);
        
        // 2. استرجاع الذاكرة الخاصة بهذا القطاع تحديداً (SHADOW_MEMORY_*)
        const sectorMemoryKey = `SHADOW_MEMORY_${detectedIndustry.toUpperCase()}`;
        const sectorKnowledge = await recallKnowledge(sectorMemoryKey, env);

        const modelToUse = env.AI_MODEL_FAST || "@cf/qwen/qwen3.8-27b";

        // دمج المفاتيح السيادية تلقائياً في سياق النموذج ليتطور وينفذ التعليمات بذكاء
        const systemContent = `You are an international compliance & legal risk officer for payment gateways.
The current entity belongs to the [${detectedIndustry}] sector.
${sectorKnowledge ? `[Sector Shadow Memory Context]: ${sectorKnowledge}` : ''}
${masterPromptMemory ? `[Active Master Guidelines]: ${masterPromptMemory}` : ''}

Analyze the product details. Consider industry boundaries (e.g., medical devices are allowed for HOSPITALS but illegal if sold under RETAIL. Raw materials are allowed for CONSTRUCTION but restricted otherwise).
Respond strictly in valid JSON format: {"riskScore": number (0-100), "isViolation": boolean, "reason": "short sentence"}`;

        const aiAnalysis: any = await env.AI.run(modelToUse, {
          messages: [
            { role: "system", content: systemContent },
            {
              role: "user",
              content: `Industry: ${detectedIndustry}\nTitle: ${payload.productTitle}\nDescription: ${payload.productDescription}`
            }
          ]
        });

        const rawResponse = aiAnalysis?.response || aiAnalysis?.result || aiAnalysis?.choices?.[0]?.message?.content || "";
        const jsonMatch = typeof rawResponse === 'string' ? rawResponse.match(/\{[\s\S]*\}/) : null;
        if (jsonMatch) {
          const aiResult = JSON.parse(jsonMatch[0]);
          if (aiResult.isViolation || aiResult.riskScore > 50) {
            totalRiskScore += aiResult.riskScore || 60;
            flags.push(`AI_RISK_DETECTED: ${aiResult.reason || 'Contextual policy violation'}`);
          }
        }
      } catch (aiErr: any) {
        console.error("[COMPLIANCE_AI_ERROR]", aiErr.message);
      }
    }

    // =========================================================================
    // الطبقة الرابعة: اتخاذ القرار وتسجيل محاولة الانتهاك في D1 Audit Log
    // =========================================================================
    const isAllowed = totalRiskScore < 70; // حد المخاطرة القاطع (70%)
    const finalReason = flags.length > 0 ? flags.join(" | ") : "Product Approved - Fully Compliant";

    if (env && env.DB) {
      try {
        await env.DB.prepare(
          `INSERT INTO diva_compliance_logs (id, tenant_id, user_email, product_name, risk_score, status, reason, ip_address)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        ).bind(
          `cmp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          payload.tenantId || "global",
          payload.userEmail || "anonymous",
          payload.productTitle || "Untitled",
          totalRiskScore,
          isAllowed ? "PASSED" : "BLOCKED",
          finalReason,
          clientIP
        ).run().catch(() => {});
      } catch (logErr) {
        console.error("[COMPLIANCE_LOG_ERROR]", logErr);
      }
    }

    return {
      allowed: isAllowed,
      riskScore: totalRiskScore,
      reason: finalReason,
      flags: flags
    };

  } catch (err: any) {
    return {
      allowed: false,
      riskScore: 100,
      reason: `System Protection Override: ${err.message}`,
      flags: ["SYSTEM_ERROR"]
    };
  }
}

// Handler مخصص للمسار السريع عبر الـ API ومدمج بالـ CORS الكاملة للوحة التحكم
export async function handleComplianceEndpoint(request: Request, env: any): Promise<Response> {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const clientIP = request.headers.get("cf-connecting-ip") || "Unknown";
    const body: ProductCompliancePayload = await request.json();

    if (!body.productTitle || !body.userEmail) {
      return new Response(JSON.stringify({
        success: false,
        error: "Missing required fields: productTitle, userEmail"
      }), { status: 400, headers: CORS_HEADERS });
    }

    const result = await checkProductCompliance(body, env, clientIP);

    return new Response(JSON.stringify({
      success: true,
      protocol: "STRICT_SOVEREIGN_COMPLIANCE_GATEKEEPER",
      complianceResult: result,
      timestamp: new Date().toISOString()
    }), {
      status: result.allowed ? 200 : 403,
      headers: CORS_HEADERS
    });

  } catch (err: any) {
    return new Response(JSON.stringify({
      success: false,
      error: err.message || "Compliance Engine Failure"
    }), { status: 500, headers: CORS_HEADERS });
  }
}

