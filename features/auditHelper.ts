

 // features/auditHelper.ts

export interface AuditLogResult {
  success: boolean;
  auditId?: string;
  error?: string;
}

interface AuditDatabase {
  prepare(query: string): {
    bind(...values: unknown[]): {
      run(): Promise<unknown>;
      all(): Promise<{ results?: unknown[] }>;
    };
  };
}

interface AuditEnvironment {
  DB?: AuditDatabase;
}

const ALLOWED_STATUSES = [
  "SUCCESS",
  "FAILED",
  "DENIED",
] as const;

/**
 * DIVA Sovereign Audit Engine
 * Preserves the original function signature.
 * Uses the existing diva_security_audit_logs table.
 * Does not create or alter database tables.
 */
export async function logAction(
  env: AuditEnvironment,
  tenantId: string,
  actionStatus: string
): Promise<void> {
  try {
    if (!env?.DB) {
      console.error("[DIVA_AUDIT_ERROR] Database unavailable.");
      return;
    }

    if (
      typeof tenantId !== "string" ||
      !tenantId.trim()
    ) {
      console.error("[DIVA_AUDIT_ERROR] Invalid tenant ID.");
      return;
    }

    if (
      !ALLOWED_STATUSES.includes(
        actionStatus as (typeof ALLOWED_STATUSES)[number]
      )
    ) {
      console.error("[DIVA_AUDIT_ERROR] Invalid action status.");
      return;
    }

    const auditId = crypto.randomUUID();

    await env.DB.prepare(`
      INSERT INTO diva_security_audit_logs (
        id,
        tenant_id,
        project_id,
        user_id,
        event_type,
        action_status,
        ip_address,
        user_agent,
        path,
        method,
        risk_score,
        is_suspicious,
        threat_reason,
        correlation_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
      .bind(
        auditId,
        tenantId.trim(),
        null,
        null,
        "SYSTEM_OPERATION",
        actionStatus,
        null,
        null,
        null,
        null,
        0,
        0,
        null,
        null
      )
      .run();

  } catch (error) {
    console.error("[DIVA_AUDIT_ENGINE_ERROR]", error);
  }
}

/**
 * Retrieves the latest audit logs for a tenant.
 * The caller must authorize access to that tenant.
 */
export async function getTenantAuditLogs(
  env: AuditEnvironment,
  tenantId: string,
  limit = 20
): Promise<unknown[]> {
  if (
    !env?.DB ||
    typeof tenantId !== "string" ||
    !tenantId.trim() ||
    !Number.isFinite(limit)
  ) {
    return [];
  }

  const safeLimit = Math.min(
    Math.max(Math.floor(limit), 1),
    100
  );

  try {
    const { results } = await env.DB.prepare(`
      SELECT
        id,
        tenant_id,
        project_id,
        user_id,
        event_type,
        action_status,
        ip_address,
        user_agent,
        path,
        method,
        risk_score,
        is_suspicious,
        threat_reason,
        correlation_id,
        created_at
      FROM diva_security_audit_logs
      WHERE tenant_id = ?
      ORDER BY created_at DESC, id DESC
      LIMIT ?
    `)
      .bind(tenantId.trim(), safeLimit)
      .all();

    return results ?? [];
  } catch (error) {
    console.error("[DIVA_AUDIT_READ_ERROR]", error);
    return [];
  }
}
