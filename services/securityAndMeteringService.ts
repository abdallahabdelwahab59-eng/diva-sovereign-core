export interface Env {
  DB: D1Database;
}

export class SecurityAndMeteringService {
  private db: D1Database;

  constructor(db: D1Database) {
    this.db = db;
  }

  /**
   * تسجيل استهلاك الموارد للمستأجر (Tenant Resource Metering)
   */
  async recordResourceUsage(tenantId: number, resourceType: string, amountConsumed: number): Promise<boolean> {
    try {
      await this.db
        .prepare(
          `INSERT INTO tenant_resource_metering (tenant_id, resource_type, amount_consumed, recorded_at) 
           VALUES (?, ?, ?, CURRENT_TIMESTAMP)`
        )
        .bind(tenantId, resourceType, amountConsumed)
        .run();
      return true;
    } catch (error) {
      console.error("Error recording resource usage:", error);
      return false;
    }
  }

  /**
   * تسجيل حوادث وأخطاء النظام (System Incident Logging)
   */
  async logSystemIncident(tenantId: number | null, endpointPath: string, errorStackTrace: string, severityLevel: 'info' | 'warning' | 'critical' = 'warning'): Promise<boolean> {
    try {
      await this.db
        .prepare(
          `INSERT INTO system_incident_logs (tenant_id, endpoint_path, error_stack_trace, severity_level, logged_at) 
           VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`
        )
        .bind(tenantId, endpointPath, errorStackTrace, severityLevel)
        .run();
      return true;
    } catch (error) {
      console.error("Error logging system incident:", error);
      return false;
    }
  }

  /**
   * التحقق من صحة مفتاح الـ API الخاص بالمستأجر (API Key Verification)
   */
  async verifyApiKey(apiKeyHash: string): Promise<{ valid: boolean; tenantId?: number; scopes?: string }> {
    try {
      const result = await this.db
        .prepare(
          `SELECT tenant_id, scopes, status FROM api_keys_management WHERE api_key_hash = ? AND status = 'active'`
        )
        .bind(apiKeyHash)
        .first<{ tenant_id: number; scopes: string; status: string }>();

      if (result) {
        return { valid: true, tenantId: result.tenant_id, scopes: result.scopes };
      }
      return { valid: false };
    } catch (error) {
      console.error("Error verifying API Key:", error);
      return { valid: false };
    }
  }
}
