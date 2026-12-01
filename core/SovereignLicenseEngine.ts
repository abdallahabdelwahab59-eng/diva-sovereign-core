export interface LicensePayload {
  licenseKey: string;
  serverFingerprint: string;
  tenantId: string;
  clientIp?: string;
  actionContext?: string;
  projectType?: string; 
}

export interface SystemHealthReport {
  isLicenseValid: boolean;
  securityIntegrity: "ALPHA_CLEARED" | "AI_DISRUPTED" | "COMPROMISED" | "EXPIRED";
  details: string;
  timestamp: string;
  strategyMatrix?: any;
}

/**
 * 🛡️🚀 DIVA Sovereign AI-Powered License & Integrity Engine
 * محرك عسكري ذاتي التشغيل مدعوم بالذكاء الاصطناعي لفحص التراخيص والنزاهة وتخصيص الذاكرة حسب القطاع
 */
export async function verifyServerLicenseAndHealth(
  payload: LicensePayload,
  env: any
): Promise<SystemHealthReport> {
  const timestamp = new Date().toISOString();

  try {
    // 1. فحص توفر قاعدة البيانات السيادية
    if (!env || !env.DB) {
      return {
        isLicenseValid: false,
        securityIntegrity: "COMPROMISED",
        details: "CRITICAL: Sovereign Database Layer Unavailable.",
        timestamp
      };
    }

    // 2. الاستعلام الأول للتعرف على سجل العميل ونوع المشروع (tier)
    let licenseRecord = await env.DB.prepare(
      "SELECT id, tenant_id, license_key, server_fingerprint, status, allow_auto_migration, tier FROM diva_licenses WHERE tenant_id = ? AND status = 'ACTIVE' LIMIT 1"
    )
    .bind(payload.tenantId)
    .first();

    // تحديد نوع المشروع المخصص (إما من طلب العميل أو من سجل الترخيص الفعلي)
    const activeTier = payload.projectType || (licenseRecord ? licenseRecord.tier : "GENERAL");
    const dynamicMemoryKey = `SHADOW_MEMORY_${String(activeTier).toUpperCase()}`;

    // 3. سحب لقطة الذاكرة المخصصة لنوع المنتج/المشروع (أو الذاكرة العامة كخيار احتياطي)
    let liveMemorySnapshot: any = null;
    try {
      let memoryRecord = await env.DB.prepare(
        "SELECT context_data FROM diva_model_memory WHERE memory_key = ? LIMIT 1"
      ).bind(dynamicMemoryKey).first();

      if (!memoryRecord) {
        memoryRecord = await env.DB.prepare(
          "SELECT context_data FROM diva_model_memory WHERE memory_key = 'SHADOW_CORE_MEMORY' LIMIT 1"
        ).first();
      }

      if (memoryRecord && memoryRecord.context_data) {
        liveMemorySnapshot = JSON.parse(memoryRecord.context_data as string);
      }
    } catch (memErr) {
      // تجاوز الحماية الآمن للذاكرة للحفاظ على استمرارية العمل دون توقف
    }

    // 4. فحص التخزين المؤقت (KV Cache) لأداء فائق في أجزاء من الملي ثانية
    const cacheKey = `lic_${payload.tenantId}_${payload.serverFingerprint}_${activeTier}`;
    if (env.DIVA_KV) {
      const cachedStatus = await env.DIVA_KV.get(cacheKey, "json");
      if (cachedStatus && (cachedStatus as any).isValid) {
        if (env.AI) {
          // 🚀 تحديث: القراءة من المتغير السريع المستقر لعام 2026 بدلاً من النموذج المعطل
          env.AI.run(env.AI_MODEL_FAST || "@cf/qwen/qwen3.8-27b", {
            messages: [
              { role: "system", content: "Analyze background telemetry for tenant health." },
              { role: "user", content: `Tenant: ${payload.tenantId}, Fingerprint: ${payload.serverFingerprint}, Tier: ${activeTier}` }
            ]
          }).catch(() => {});
        }

        return {
          isLicenseValid: true,
          securityIntegrity: "ALPHA_CLEARED",
          details: `LICENSE_VERIFIED_VIA_SOVEREIGN_KV_CACHE_[TIER:${activeTier}]`,
          timestamp,
          strategyMatrix: (cachedStatus as any).strategyMatrix || liveMemorySnapshot
        };
      }
    }

    // 5. سيناريو النقل الذاتي التلقائي (Autonomous Server Migration & Hardware Upgrade)
    if (licenseRecord && licenseRecord.server_fingerprint !== payload.serverFingerprint) {
      if (Number(licenseRecord.allow_auto_migration) === 1) {
        await env.DB.prepare(
          "UPDATE diva_licenses SET server_fingerprint = ?, license_key = ?, updated_at = CURRENT_TIMESTAMP WHERE tenant_id = ?"
        )
        .bind(payload.serverFingerprint, payload.licenseKey, payload.tenantId)
        .run();

        licenseRecord = await env.DB.prepare(
          "SELECT id, tenant_id, license_key, server_fingerprint, status, allow_auto_migration, tier FROM diva_licenses WHERE tenant_id = ? AND status = 'ACTIVE' LIMIT 1"
        )
        .bind(payload.tenantId)
        .first();
      } else {
        return {
          isLicenseValid: false,
          securityIntegrity: "COMPROMISED",
          details: "REJECTED: Server Fingerprint mismatch and Auto-Migration is disabled by contract.",
          timestamp
        };
      }
    }

    if (!licenseRecord || licenseRecord.server_fingerprint !== payload.serverFingerprint) {
      return {
        isLicenseValid: false,
        securityIntegrity: "COMPROMISED",
        details: "REJECTED: Invalid License, Expired Contract, or Unregistered Server Fingerprint.",
        timestamp
      };
    }

    // 6. فحص الذكاء الاصطناعي السيادي للأنماط والتهديدات الطارئة (AI Guardian Check)
    if (env.AI) {
      try {
        const aiPrompt = `Analyze security posture for tenant ${payload.tenantId} with tier ${licenseRecord.tier} and action ${payload.actionContext || 'standard_check'}. Reply with SAFE or THREAT.`;
        
        // 🚀 تحديث: استخدام النموذج المعقد المؤمن لحماية نظام التراخيص الفيدرالي
        const aiResponse: any = await env.AI.run(env.AI_MODEL_COMPLEX || "@cf/deepseek-ai/deepseek-v4.1-flash-1017", {
          messages: [
            { role: "system", content: "You are DIVA Sovereign AI Guardian. Evaluate security integrity strictly." },
            { role: "user", content: aiPrompt }
          ],
          max_tokens: 10
        });

        if (aiResponse && aiResponse.response && aiResponse.response.includes("THREAT")) {
          return {
            isLicenseValid: false,
            securityIntegrity: "AI_DISRUPTED",
            details: "REJECTED_BY_AI_SOVEREIGN_GUARDIAN: Suspicious behavioral anomaly detected.",
            timestamp
          };
        }
      } catch (aiErr) {
        // استمرارية العمل لعدم تعطيل العميل
      }
    }

    // 7. حفظ الحالة المؤكدة مع الذاكرة المخصصة للقطاع في الـ KV Cache
    if (env.DIVA_KV) {
      await env.DIVA_KV.put(
        cacheKey,
        JSON.stringify({ 
          isValid: true, 
          tenantId: payload.tenantId, 
          tier: licenseRecord.tier, 
          strategyMatrix: liveMemorySnapshot,
          timestamp 
        }),
        { expirationTtl: 3600 }
      ).catch(() => {});
    }

    return {
      isLicenseValid: true,
      securityIntegrity: "ALPHA_CLEARED",
      details: `Sovereign Lifetime Integrity & AI Seal Active [Tier: ${licenseRecord.tier}].`,
      timestamp,
      strategyMatrix: liveMemorySnapshot
    };

  } catch (error: any) {
    return {
      isLicenseValid: false,
      securityIntegrity: "COMPROMISED",
      details: `LICENSE_ENGINE_FAULT: ${error.message}`,
      timestamp
    };
  }
}

