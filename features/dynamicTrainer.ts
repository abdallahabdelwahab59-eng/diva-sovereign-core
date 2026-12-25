// =====================================================================
// === DIVA Sovereign AI-Powered License & Planetary Training Engine ===
// =====================================================================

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
 */
export async function verifyServerLicenseAndHealth(
  payload: LicensePayload,
  env: any
): Promise<SystemHealthReport> {
  const timestamp = new Date().toISOString();

  try {
    if (!env || !env.DB) {
      return {
        isLicenseValid: false,
        securityIntegrity: "COMPROMISED",
        details: "CRITICAL: Sovereign Database Layer Unavailable.",
        timestamp
      };
    }

    const tenantId = (payload.tenantId || "").trim();
    const serverFingerprint = (payload.serverFingerprint || "").trim();
    const licenseKey = (payload.licenseKey || "").trim();

    if (!tenantId || !serverFingerprint) {
      return {
        isLicenseValid: false,
        securityIntegrity: "COMPROMISED",
        details: "REJECTED: Missing required parameters (tenantId or serverFingerprint).",
        timestamp
      };
    }

    let licenseRecord = await env.DB.prepare(
      "SELECT id, tenant_id, license_key, server_fingerprint, status, allow_auto_migration, tier FROM diva_licenses WHERE tenant_id = ? AND status = 'ACTIVE' LIMIT 1"
    )
    .bind(tenantId)
    .first();

    const activeTier = payload.projectType || (licenseRecord ? licenseRecord.tier : "DEFAULT");
    const dynamicMemoryKey = `SHADOW_MEMORY_${String(activeTier).toUpperCase()}`;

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
      // Bypassed for continuous uptime
    }

    const cacheKey = `lic_${tenantId}_${serverFingerprint}_${activeTier}`;
    if (env.DIVA_KV) {
      const cachedStatus = await env.DIVA_KV.get(cacheKey, "json");
      if (cachedStatus && (cachedStatus as any).isValid) {
        if (env.AI) {
          env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
            messages: [
              { role: "system", content: "Analyze background telemetry for tenant health." },
              { role: "user", content: `Tenant: ${tenantId}, Fingerprint: ${serverFingerprint}, Sector: ${activeTier}` }
            ]
          }).catch(() => {});
        }

        return {
          isLicenseValid: true,
          securityIntegrity: "ALPHA_CLEARED",
          details: `LICENSE_VERIFIED_VIA_SOVEREIGN_KV_CACHE_[SECTOR:${activeTier}]`,
          timestamp,
          strategyMatrix: (cachedStatus as any).strategyMatrix || liveMemorySnapshot
        };
      }
    }

    if (licenseRecord && licenseRecord.server_fingerprint !== serverFingerprint) {
      if (Number(licenseRecord.allow_auto_migration) === 1) {
        await env.DB.prepare(
          "UPDATE diva_licenses SET server_fingerprint = ?, license_key = ?, updated_at = CURRENT_TIMESTAMP WHERE tenant_id = ?"
        )
        .bind(serverFingerprint, licenseKey, tenantId)
        .run();

        licenseRecord = await env.DB.prepare(
          "SELECT id, tenant_id, license_key, server_fingerprint, status, allow_auto_migration, tier FROM diva_licenses WHERE tenant_id = ? AND status = 'ACTIVE' LIMIT 1"
        )
        .bind(tenantId)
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

    if (!licenseRecord || licenseRecord.server_fingerprint !== serverFingerprint) {
      return {
        isLicenseValid: false,
        securityIntegrity: "COMPROMISED",
        details: "REJECTED: Invalid License, Expired Contract, or Unregistered Server Fingerprint.",
        timestamp
      };
    }

    // 🛡️ فحص درع الذكاء الاصطناعي بالنموذج الحديث المستمر
    if (env.AI) {
      try {
        const aiResponse: any = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
          messages: [
            { role: "system", content: "You are DIVA Sovereign AI Guardian. Evaluate security integrity strictly. Respond with SAFE or THREAT." },
            { role: "user", content: `Tenant: ${tenantId}, Tier: ${licenseRecord.tier}, Action: ${payload.actionContext || 'standard_check'}` }
          ],
          max_tokens: 15
        });

        const rawResult = aiResponse?.response || aiResponse?.result?.response || "";
        if (rawResult.includes("THREAT")) {
          return {
            isLicenseValid: false,
            securityIntegrity: "AI_DISRUPTED",
            details: "REJECTED_BY_AI_SOVEREIGN_GUARDIAN: Suspicious behavioral anomaly detected.",
            timestamp
          };
        }
      } catch (aiErr) {
        // Fallback to allow seamless operation
      }
    }

    if (env.DIVA_KV) {
      await env.DIVA_KV.put(
        cacheKey,
        JSON.stringify({ 
          isValid: true, 
          tenantId, 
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
      details: `Sovereign Lifetime Integrity & AI Autonomous Seal Active [Sector: ${licenseRecord.tier}].`,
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

/**
 * 🛡️🚀 SOVEREIGN IMPERIAL AUTONOMOUS TRAINING ENGINE
 */
export async function handleDynamicTraining(request: Request, env: any): Promise<Response> {
  const startTime = Date.now();

  try {
    const url = new URL(request.url);
    const action = url.searchParams.get('action') || 'status';

    if (!env.DB) {
      return new Response(JSON.stringify({ success: false, error: "CRITICAL_INFRASTRUCTURE_FAILURE: D1 Binding missing." }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }
    if (!env.AI) {
      return new Response(JSON.stringify({ success: false, error: "CRITICAL_INFRASTRUCTURE_FAILURE: Workers AI Binding missing." }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }

    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS training_cycles (id INTEGER PRIMARY KEY AUTOINCREMENT, timestamp INTEGER NOT NULL, status TEXT NOT NULL, processed_logs INTEGER NOT NULL, model_weights_snapshot TEXT);`).run();
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS diva_model_memory (memory_key TEXT PRIMARY KEY, context_data TEXT, last_updated INTEGER);`).run();
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS system_telemetry (id INTEGER PRIMARY KEY AUTOINCREMENT, timestamp INTEGER NOT NULL, status INTEGER NOT NULL, data TEXT);`).run();

    if (action === 'run_cycle') {
      console.log('[DIVA INTERSTELLAR COMMAND] Launching Autonomous Enterprise Sweep...');

      let liveLogsCount = 0;
      let radarHealthyCount = 0;
      let radarDownCount = 0;
      let warningCount = 0;
      let criticalOrExceptionCount = 0;
      let avgLatencyMs = 0;
      let latestIncidentSummary = "No recent incident rows";

      try {
        const logsRes = await env.DB.prepare(
          "SELECT id, incident_type, severity_level, details, query_payload FROM system_incident_logs ORDER BY id DESC LIMIT 50"
        ).all();

        const rows: any[] = Array.isArray(logsRes?.results) ? logsRes.results : [];
        liveLogsCount = rows.length;
        const latencies: number[] = [];

        for (const r of rows) {
                const t = String(r?.incident_type || "").toLowerCase().trim();
      const sev = String(r?.severity_level || "").toLowerCase().trim();
      const detailsRaw = String(r?.details || "");
      const details = detailsRaw.toLowerCase();
      let payloadObj: any = null;
      if (r?.query_payload) {
        try {
          payloadObj = typeof r.query_payload === "string" ? JSON.parse(r.query_payload) : r.query_payload;
        } catch {}
      }
      const payloadStatus = String(payloadObj?.status || "").toLowerCase().trim();
      const payloadError = payloadObj?.error;
      const combined = `${t} ${sev} ${details} ${payloadStatus}`;

      const hasExplicitFailure =
        Boolean(payloadError) ||
        sev === "critical" ||
        sev === "error" ||
        sev === "high" ||
        combined.includes("down") ||
        combined.includes("outage") ||
        combined.includes("offline") ||
        combined.includes("radar_down") ||
        combined.includes("service_down") ||
        combined.includes("exception") ||
        combined.includes("critical") ||
        combined.includes("threat_radar_high");

      const payloadStatusCode = Number(payloadObj?.statusCode ?? payloadObj?.status_code ?? 0);
      const hasHealthyPayloadSignal =
        !payloadError &&
        (payloadStatus === "healthy" ||
          payloadStatus === "ok" ||
          payloadStatus === "up" ||
          payloadStatusCode === 200 ||
          sev === "healthy" ||
          sev === "info" ||
          sev === "ok" ||
          details.includes("healthy"));

      const isRoutineHealthyCheck =
        !hasExplicitFailure &&
        (t === "cron_radar_check" || details.includes("routine check") || combined.includes("routine check")) &&
        hasHealthyPayloadSignal;

      const isDown =
        !isRoutineHealthyCheck &&
        (t.includes("down") ||
          t.includes("outage") ||
          t.includes("offline") ||
          payloadStatus === "down" ||
          payloadStatus === "offline" ||
          combined.includes("radar_down") ||
          combined.includes("service_down"));

      const isCriticalOrException =
        !isRoutineHealthyCheck &&
        (isDown ||
          t === "critical" ||
          t === "exception" ||
          t === "error" ||
          t === "threat_radar_high" ||
          sev === "critical" ||
          sev === "error" ||
          Boolean(payloadError) ||
          combined.includes("critical") ||
          combined.includes("exception") ||
          combined.includes("error") ||
          combined.includes("threat"));

      const isWarning =
        !isRoutineHealthyCheck &&
        !isDown &&
        !isCriticalOrException &&
        (t === "warning" ||
          t === "warn" ||
          t === "quota_alert" ||
          t === "sec_audit_alert" ||
          sev === "warning" ||
          sev === "warn" ||
          (!isRoutineHealthyCheck && combined.includes("warning")) ||
          combined.includes("warn") ||
          combined.includes("quota_80") ||
          combined.includes("alert"));

      const isHealthy =
        isRoutineHealthyCheck ||
        (!isDown &&
          !isCriticalOrException &&
          !isWarning &&
          (t === "radar_healthy" ||
            payloadStatus === "healthy" ||
            payloadStatus === "ok" ||
            payloadStatus === "up" ||
            combined.includes("healthy") ||
            combined.includes("ok") ||
            combined.includes("up")));

      
          if (isHealthy) radarHealthyCount++;
          if (isDown) radarDownCount++;
          if (isWarning && !isCriticalOrException && !isHealthy) warningCount++;
          if (isCriticalOrException) criticalOrExceptionCount++;

          if (r?.query_payload) {
            try {
              const parsed = typeof r.query_payload === 'string' ? JSON.parse(r.query_payload) : r.query_payload;
              if (typeof parsed?.latency === 'number' && parsed.latency > 0) latencies.push(parsed.latency);
            } catch {}
          }
        }

        if (latencies.length > 0) {
          avgLatencyMs = Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length);
        }
        if (rows.length > 0) {
          const top = rows[0];
          latestIncidentSummary = `#${top.id} [${top.incident_type || 'unknown'}/${top.severity_level || 'info'}] ${String(top.details || '').slice(0, 90)}`;
        }
      } catch {}

      const fallbackSectors = [
        { code: 'SOVEREIGN_PROCUREMENT', name: 'Sovereign Procurement' },
        { code: 'GENERAL_SUPPLIES', name: 'General Supplies' },
        { code: 'GLOBAL_LOGISTICS', name: 'Global Logistics' },
        { code: 'DEFENSE_CYBERSECURITY', name: 'Defense Cybersecurity' }
      ];

      let activeSectors = fallbackSectors;
      try {
        const secRes = await env.DB.prepare(
          "SELECT DISTINCT sector FROM diva_sector_activations WHERE is_active = 1"
        ).all();
        const dbSectors: any[] = Array.isArray(secRes?.results) ? secRes.results : [];
        const mapped = dbSectors
          .map((row) => String(row?.sector || '').trim())
          .filter(Boolean)
          .map((s) => ({ code: s.toUpperCase().replace(/[^A-Z0-9]+/g, '_'), name: s }));
        if (mapped.length > 0) activeSectors = mapped;
      } catch {}

      const liveTelemetrySnapshot = {
        timestamp: Date.now(),
        source_table: 'system_incident_logs',
        sampled_logs_count: liveLogsCount,
        radar_healthy_count: radarHealthyCount,
        radar_down_count: radarDownCount,
        warning_count: warningCount,
        critical_or_exception_count: criticalOrExceptionCount,
        avg_latency_ms: avgLatencyMs,
        latest_incident: latestIncidentSummary,
        active_sectors_count: activeSectors.length
      };

      const conductorInstructionPrompt = `Analyze this live telemetry packet from DIVA and return ONLY valid JSON with keys "systemHealthScore", "productionWeights", "supportedLanguages", "pricingStrategiesDeployed", "marketingTrendStrategy", "mitigationAction": ${JSON.stringify(liveTelemetrySnapshot)}`;

      let strategicAnalysisResult: any;
      try {
        const rawAiOutput: any = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
          messages: [
            { role: "system", content: "You are the Sovereign Planetary Conductor. Respond ONLY in valid JSON." },
            { role: "user", content: conductorInstructionPrompt }
          ]
        });
        const rawContent = rawAiOutput?.response || rawAiOutput?.result?.response || "{}";
        strategicAnalysisResult = JSON.parse(String(rawContent).replace(/```json/g, "").replace(/```/g, "").trim());
      } catch {
        strategicAnalysisResult = {
          systemHealthScore: Math.max(25, Math.min(100, Math.round(100 - (radarDownCount * 12 + criticalOrExceptionCount * 18 + Math.min(20, warningCount * 1.5))))),
          productionWeights: { "dev_pipe": 0.95, "ui_ux": 0.95, "marketing": 0.95, "security": 0.95, "support": 0.95 },
          supportedLanguages: ["AR", "EN"],
          pricingStrategiesDeployed: ["Cost-Plus"],
          marketingTrendStrategy: "Live telemetry execution active.",
          mitigationAction: radarDownCount > 0 || criticalOrExceptionCount > 0 ? `Review recent incidents (${latestIncidentSummary})` : "System telemetry nominal."
        };
      }

      let generatedBlueprintsCode = "class SovereignIntegrityGuard { public static verify() { return true; } }";
      try {
        const rawCodeOutput: any = await env.AI.run('@cf/qwen/qwen2.5-coder-32b-instruct', {
          prompt: `Based on security index ${strategicAnalysisResult.systemHealthScore || 100}, generate clean TypeScript utility class without Markdown.`
        });
        generatedBlueprintsCode = typeof rawCodeOutput === 'string' ? rawCodeOutput : (rawCodeOutput?.response || JSON.stringify(rawCodeOutput));
      } catch {}

      const corporateProductionSnapshot = JSON.stringify({
        generation_mode: "Live-Telemetry-Aware Autonomous Loop",
        epoch_timestamp: Date.now(),
        live_telemetry: liveTelemetrySnapshot,
        calculated_health_score: strategicAnalysisResult.systemHealthScore || 100,
        global_matrices_snapshot: strategicAnalysisResult,
        obfuscated_blueprint_signature: btoa(generatedBlueprintsCode.substring(0, 128)).replace(/=/g, ''),
        operational_status: "LIVE_TELEMETRY_ACTIVE"
      });

      await env.DB.prepare(
        `INSERT INTO diva_model_memory (memory_key, context_data, last_updated) VALUES (?, ?, ?) ON CONFLICT(memory_key) DO UPDATE SET context_data = excluded.context_data, last_updated = excluded.last_updated;`
      ).bind('SHADOW_CORE_MEMORY', corporateProductionSnapshot, Date.now()).run();

      for (const sector of activeSectors) {
        const sectorSnapshotData = JSON.stringify({
          generation_mode: `Live Sector Engine [${sector.name}]`,
          epoch_timestamp: Date.now(),
          live_telemetry: liveTelemetrySnapshot,
          calculated_health_score: strategicAnalysisResult.systemHealthScore || 100,
          sector_info: sector,
          global_matrices_snapshot: strategicAnalysisResult,
          obfuscated_blueprint_signature: btoa(generatedBlueprintsCode.substring(0, 128)).replace(/=/g, ''),
          operational_status: "LIVE_TELEMETRY_ACTIVE"
        });
        await env.DB.prepare(
          `INSERT INTO diva_model_memory (memory_key, context_data, last_updated) VALUES (?, ?, ?) ON CONFLICT(memory_key) DO UPDATE SET context_data = excluded.context_data, last_updated = excluded.last_updated;`
        ).bind(`SHADOW_MEMORY_${sector.code}`, sectorSnapshotData, Date.now()).run();
      }
    try {
      const existingShadows = await env.DB.prepare(
        "SELECT memory_key, context_data FROM diva_model_memory WHERE memory_key LIKE 'SHADOW_MEMORY_%'"
      ).all();
      const shadowRows = Array.isArray(existingShadows?.results) ? existingShadows.results : [];
      const nowTs = Date.now();
      for (const sRow of shadowRows) {
        const mKey = String(sRow?.memory_key || "");
        if (!mKey || mKey === "SHADOW_CORE_MEMORY") continue;
        let existingObj: any = {};
        try {
          existingObj = typeof sRow?.context_data === "string" ? JSON.parse(sRow.context_data) : (sRow?.context_data || {});
        } catch {
          existingObj = {};
        }
        const syncedData = JSON.stringify({
          ...existingObj,
          epoch_timestamp: nowTs,
          live_telemetry: liveTelemetrySnapshot,
          calculated_health_score: strategicAnalysisResult?.systemHealthScore ?? 100,
          global_matrices_snapshot: strategicAnalysisResult,
          operational_status: "LIVE_TELEMETRY_ACTIVE"
        });
        await env.DB.prepare(
          `INSERT INTO diva_model_memory (memory_key, context_data, last_updated) VALUES (?, ?, ?) ON CONFLICT(memory_key) DO UPDATE SET context_data = excluded.context_data, last_updated = excluded.last_updated;`
        ).bind(mKey, syncedData, nowTs).run();
      }
    } catch (syncErr) {
      console.error("Shadow memory sync warning:", syncErr);
    }

      await env.DB.prepare(
        `INSERT INTO training_cycles (timestamp, status, processed_logs, model_weights_snapshot) VALUES (?, ?, ?, ?)`
      ).bind(Date.now(), 'LIVE_TELEMETRY_CYCLE_SUCCESS', liveLogsCount + activeSectors.length, corporateProductionSnapshot).run();

      return new Response(JSON.stringify({
        success: true,
        mode: "Sovereign Live-Telemetry Training Engine Engaged",
        message: "Autonomous loop executed using live database telemetry.",
        telemetry: liveTelemetrySnapshot,
        metrics: {
          activeEnginesEngaged: ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/qwen/qwen2.5-coder-32b-instruct"],
          trainedSectorsCount: activeSectors.length,
          processedLiveLogsCount: liveLogsCount,
          executionTimeMs: Date.now() - startTime
        }
      }), { status: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
    }

    let coreMemoryState: any = null;
    let memoryRecords: any = { results: [] };
    try {
      coreMemoryState = await env.DB.prepare(`SELECT * FROM diva_model_memory WHERE memory_key = 'SHADOW_CORE_MEMORY'`).first();
      memoryRecords = await env.DB.prepare(`SELECT memory_key, last_updated FROM diva_model_memory`).all();
    } catch {}

    return new Response(JSON.stringify({
      success: true,
      engine: "Sovereign Planetary Training Matrix V4 + Multi-Sector Engine",
      status: "ACTIVE",
      timestamp: Date.now(),
      latest_memory_snapshot: coreMemoryState ? JSON.parse(coreMemoryState.context_data as string) : null,
      activeMemoriesStored: memoryRecords.results || []
    }), { status: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: "CRITICAL_EXECUTION_HALT",
      details: error.message,
      timestamp: Date.now()
    }), { status: 500, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
  }
}
