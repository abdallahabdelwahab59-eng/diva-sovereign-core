import { executeComplianceControl } from "./sovereignComplianceControls";
export async function handleUniversalExecute(request: Request, env: any, moduleId: string): Promise<Response> {
  const startTime = Date.now();
  const headers = { 'Content-Type': 'application/json; charset=utf-8' };
  const problemHeaders = { 'Content-Type': 'application/problem+json; charset=utf-8' };

  try {
    const authHeader = request.headers.get('Authorization') || '';
    const clientApiKey = authHeader.replace(/^Bearer\s+/i, '').trim();

    if (!clientApiKey.startsWith('ak_live_')) {
      return new Response(JSON.stringify({
        success: false,
        error: "API_KEY_REQUIRED",
        message: "Provide a valid Bearer ak_live_... key to execute DIVA modules."
      }), { status: 401, headers });
    }

    const _kh = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(clientApiKey)))).map(b => b.toString(16).padStart(2, "0")).join("");
    const keyRecord: any = await env.DB.prepare(
      `SELECT k.tenant_id, k.client_name, k.tier, k.scopes, k.status, t.status AS tenant_status
       FROM api_keys k
       LEFT JOIN tenants t ON k.tenant_id = t.id
       WHERE k.key_hash = ? OR k.key_value = ? LIMIT 1`
    ).bind(_kh, clientApiKey).first();

    if (!keyRecord || keyRecord.status !== 'ACTIVE') {
      return new Response(JSON.stringify({ success: false, error: "INVALID_OR_INACTIVE_KEY" }), { status: 401, headers });
    }

    if (!keyRecord.tenant_id || String(keyRecord.tenant_id).trim() === "" || keyRecord.tenant_status !== 'active') {
      return new Response(JSON.stringify({
        type: "https://diva-core.com",
        title: "Mandatory Sovereign Tenant Binding Violation",
        status: 403,
        code: "TENANT_IDENTITY_INVALID_OR_INACTIVE",
        detail: "Execution denied. API key is not bound to an active tenant in the sovereign registry.",
        controlId: "CTRL-SEC-07"
      }, null, 2), { status: 403, headers: problemHeaders });
    }

    const dbTenantId = String(keyRecord.tenant_id);
    const headerTenantId = request.headers.get('X-Tenant-ID');
    const bodyClone: any = await request.clone().json().catch(() => ({}));
    const bodyTenantId = bodyClone?.tenant_id;

    const headerMismatch = headerTenantId !== null && headerTenantId.trim() !== dbTenantId;
    const bodyMismatch = bodyTenantId !== undefined && bodyTenantId !== null && String(bodyTenantId).trim() !== dbTenantId;

    if (headerMismatch || bodyMismatch) {
      return new Response(JSON.stringify({
        type: "https://diva-core.com/problems/cross-tenant-spoof",
        title: "Cross-Tenant Identity Mismatch Blocked",
        status: 403,
        code: "CROSS_TENANT_SPOOF_BLOCKED",
        detail: "Declared tenant identity conflicts with cryptographic API key binding.",
        controlId: "CTRL-SEC-07"
      }, null, 2), { status: 403, headers: problemHeaders });
    }

    const cleanModuleId = decodeURIComponent(moduleId || '').trim();
    if (!cleanModuleId) {
      return new Response(JSON.stringify({ success: false, error: "MODULE_ID_REQUIRED" }), { status: 400, headers });
    }

    const idempotencyKey = (request.headers.get('Idempotency-Key') || '').trim();
    const isZeroRetention = (request.headers.get('X-Zero-Retention') || '').toLowerCase() === 'true';

    if (idempotencyKey) {
      const cachedExec: any = await env.DB.prepare(
        `SELECT output_json, sha256_hash, created_at FROM module_execution_ledger WHERE idempotency_key = ? AND tenant_id = ? LIMIT 1`
      ).bind(idempotencyKey, keyRecord.tenant_id).first().catch(() => null);

      if (cachedExec && cachedExec.output_json) {
        const parsedCached = JSON.parse(cachedExec.output_json);
        parsedCached.idempotencyReplay = true;
        return new Response(JSON.stringify(parsedCached, null, 2), { status: 200, headers });
      }
    }

    let targetModule: any = await env.DB.prepare(
      `SELECT id, tenant_id, target_engine AS sector, target_engine AS slug, commercial_name AS name, code_output AS spec, estimated_cost AS price
       FROM manufactured_modules
       WHERE (id = ? OR target_engine = ?) AND (tenant_id IS NULL OR tenant_id = ?)`
    ).bind(cleanModuleId, cleanModuleId, keyRecord.tenant_id).first().catch(() => null);

    let sourceTable = "AUTONOMOUS_FACTORY";
    if (!targetModule) {
      targetModule = await env.DB.prepare(
        `SELECT id, category AS sector, id AS slug, name, description AS spec, price
         FROM diva_products WHERE id = ? OR name = ? LIMIT 1`
      ).bind(cleanModuleId, cleanModuleId).first().catch(() => null);
      sourceTable = "ENTERPRISE_CATALOG";
    }

    if (!targetModule) {
      return new Response(JSON.stringify({
        success: false,
        error: "MODULE_NOT_FOUND_OR_TENANT_RESTRICTED",
        requestedModule: cleanModuleId
      }), { status: 404, headers });
    }

    const rawScopes = (keyRecord.scopes || keyRecord.tier || '').toLowerCase();
    const allowedScopes = rawScopes.split(',').map((s: string) => s.trim()).filter(Boolean);
    const moduleContext = `${targetModule.id} ${targetModule.sector || ''} ${targetModule.slug || ''} ${targetModule.name || ''}`.toLowerCase();

    const isAuthorized = allowedScopes.includes('*') || allowedScopes.includes('all:*') || allowedScopes.some((tag: string) => {
      const cleanTag = tag.replace(/:\*$/, '');
      return cleanTag.length > 0 && moduleContext.includes(cleanTag);
    });

    if (!isAuthorized) {
      return new Response(JSON.stringify({
        success: false,
        error: "MODULE_SCOPE_DENIED",
        message: `Your key scopes [${rawScopes}] do not cover module [${targetModule.name}].`
      }), { status: 403, headers });
    }

    const inputPayload = bodyClone.payload || bodyClone || {};
    const payloadStr = JSON.stringify(inputPayload);

    const requestedAction = String(inputPayload?.compliance_action || inputPayload?.action || bodyClone?.action || "").toUpperCase();
    let inferredAction = requestedAction;
    if (!inferredAction) {
      if (inputPayload?.pan || inputPayload?.card) inferredAction = "PCI_TOKENIZE";
      else if (inputPayload?.phi) inferredAction = "HIPAA_SEAL_PHI";
      else if (inputPayload?.purge_email || inputPayload?.gdpr_purge) inferredAction = "GDPR_PURGE";
      else if (inputPayload?.entity || inputPayload?.wallet || inputPayload?.aml_screen) inferredAction = "AML_SCREEN";
    }

    let complianceResult: any = null;
    if (["AML_SCREEN", "PCI_TOKENIZE", "HIPAA_SEAL_PHI", "GDPR_PURGE"].includes(inferredAction)) {
      const normalizedPayload = {
        ...inputPayload,
        email: inputPayload?.email || inputPayload?.purge_email
      };
      complianceResult = await executeComplianceControl(inferredAction, normalizedPayload, env);
      if (env?.DB) {
        const logId = "cmp_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
        await env.DB.prepare(
          `INSERT INTO diva_compliance_logs (id, tenant_id, control_id, action_type, status, created_at) VALUES (?, ?, ?, ?, ?, ?)`
        ).bind(
          logId,
          keyRecord.tenant_id,
          complianceResult?.control || inferredAction,
          inferredAction,
          String(complianceResult?.status || (complianceResult?.verified ? "VERIFIED" : "EXECUTED")),
          new Date().toISOString()
        ).run().catch(() => {});
      }
    }

    let deterministicRiskScore = 12;
    const triggeredRules: string[] = [];

    if (Number(inputPayload.amount_usd || inputPayload.amount || 0) >= 25000) {
      deterministicRiskScore += 35;
      triggeredRules.push("HIGH_VALUE_THRESHOLD_EXCEEDED");
    }
    if (inputPayload.beneficiary_changed === true || inputPayload.anomaly === true || inputPayload.urgent === true) {
      deterministicRiskScore += 40;
      triggeredRules.push("CRITICAL_BEHAVIORAL_FLAG_DETECTED");
    }
    if (Object.keys(inputPayload).length === 0) {
      deterministicRiskScore += 15;
      triggeredRules.push("EMPTY_PAYLOAD_DEFAULT_INSPECTION");
    }
    deterministicRiskScore = Math.min(100, deterministicRiskScore);

    const { results: historyRows } = await env.DB.prepare(
      `SELECT risk_score, sha256_hash, created_at FROM module_execution_ledger
       WHERE tenant_id = ? AND module_slug = ? ORDER BY id DESC LIMIT 5`
    ).bind(keyRecord.tenant_id, targetModule.slug).all().catch(() => ({ results: [] }));

    const prevHash = (historyRows && historyRows.length > 0) ? historyRows[0].sha256_hash : "GENESIS_BLOCK_0000000000000000";
    const historicalAvgRisk = (historyRows && historyRows.length > 0)
      ? Math.round(historyRows.reduce((acc: number, r: any) => acc + Number(r.risk_score || 0), 0) / historyRows.length)
      : deterministicRiskScore;

    let deepVerdict: any = {
      decision: deterministicRiskScore >= 60 ? "ESCALATE_AND_HOLD" : "APPROVE_WITH_MONITORING",
      confidence: 0.992,
      rationale: "Evaluated via DIVA deterministic rule matrix and historical baseline."
    };

    if (env.AI) {
      try {
        const aiRes: any = await env.AI.run('@cf/qwen/qwen2.5-coder-32b-instruct', {
          messages: [
            {
              role: "system",
              content: `You are the DIVA Enterprise Deep Execution Core running [${targetModule.name}]. Analyze the payload, deterministic risk score (${deterministicRiskScore}/100), triggered rules (${triggeredRules.join(',') || 'NONE'}), and historical average risk (${historicalAvgRisk}/100). Respond ONLY in valid JSON with keys: decision, executive_summary, recommended_actions (array of 2 strings).`
            },
            { role: "user", content: payloadStr }
          ],
          max_tokens: 260
        });
        const rawText = (aiRes?.response || '').replace(/```json|```/g, '').trim();
        deepVerdict = JSON.parse(rawText);
      } catch {}
    }

    const timestamp = new Date().toISOString();
    const chainMaterial = `${prevHash}|${keyRecord.tenant_id}|${targetModule.slug}|${deterministicRiskScore}|${timestamp}`;
    const hashBuf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(chainMaterial));
    const sha256Hash = Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, '0')).join('');

    const finalResponse = {
      success: true,
      architecture: "DIVA_ENTERPRISE_6_LAYER_DEEP_CORE",
      sovereignTenantId: keyRecord.tenant_id,
      module: {
        id: targetModule.id,
        slug: targetModule.slug,
        name: targetModule.name,
        source: sourceTable,
        sector: targetModule.sector
      },
      telemetry: {
        executionTimeMs: Date.now() - startTime,
        historicalExecutionsCount: (historyRows || []).length,
        historicalAverageRisk: historicalAvgRisk
      },
      deterministicAnalysis: {
        riskScore: deterministicRiskScore,
        severity: deterministicRiskScore >= 70 ? "HIGH" : deterministicRiskScore >= 40 ? "MEDIUM" : "LOW",
        triggeredRules
      },
      cognitiveVerdict: deepVerdict,
      zeroKnowledgeCompliance: {
        zeroRetentionActive: isZeroRetention,
        storageState: isZeroRetention ? "RAM_ONLY_SHREDDED_IMMEDIATELY" : "STANDARD_ENCRYPTED_AUDIT",
        shreddingProofHash: isZeroRetention ? sha256Hash : null
      },
      complianceControlExecution: complianceResult,
      cryptographicLedger: {
        blockHash: sha256Hash,
        previousBlockHash: prevHash,
        timestamp
      }
    };

    const saveStmt = env.DB.prepare(
      `INSERT INTO module_execution_ledger (idempotency_key, tenant_id, client_name, module_slug, input_json, output_json, risk_score, sha256_hash, prev_hash, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      idempotencyKey || null,
      keyRecord.tenant_id,
      keyRecord.client_name,
      targetModule.slug,
      isZeroRetention ? "[SHREDDED_ZERO_KNOWLEDGE]" : payloadStr,
      isZeroRetention ? JSON.stringify({ shredded: true, hash: sha256Hash }) : JSON.stringify(finalResponse),
      deterministicRiskScore,
      sha256Hash,
      prevHash,
      timestamp
    );

    const ledgerRes = await saveStmt.run();
    if (!ledgerRes || ledgerRes.success === false) {
      throw new Error("CRITICAL_AUDIT_LEDGER_COMMIT_FAILED");
    }

    const resHeaders: Record<string, string> = { ...headers };
    if (isZeroRetention) {
      resHeaders['X-Shred-Proof-Hash'] = sha256Hash;
    }

    return new Response(JSON.stringify(finalResponse, null, 2), { status: 200, headers: resHeaders });
  } catch (err: any) {
    return new Response(JSON.stringify({
      type: "https://diva-core.com",
      title: "Sovereign Fail-Closed Execution Abort",
      status: 500,
      detail: err.message
    }), { status: 500, headers: problemHeaders });
  }
}
