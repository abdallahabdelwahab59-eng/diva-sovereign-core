// DIVA CORE // SOVEREIGN ECONOMIC KERNEL (TIER-1 ISOLATED ARCHITECTURE)
// Zero-Dependency Edge Financial & Entitlement Engine for Millions of Transactions

export interface BillingEventPayload {
  idempotencyKey: string;
  provider: string; // 'stripe' | 'paymob' | 'tap' | 'moyasar' | 'sandbox'
  tenantId: string;
  productCode: string; // e.g. 'CORE_SUITE', 'AI_RADAR', 'TREASURY_PRO'
  planTier: 'TRIAL' | 'PRO' | 'ENTERPRISE' | 'SOVEREIGN';
  eventType: 'ACTIVATED' | 'RENEWED' | 'SUSPENDED';
  amountCents: number;
  currency?: string;
  taxRateBps?: number;
  quotaLimit?: number;
  expiresAt?: number | null;
  externalRef?: string;
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

export class SovereignEconomicKernel {
  /**
   * 1. معالجة أحداث الدفع والاشتراك مع ضمان منع التكرار المالي (Idempotency)
   * وتحديث الصلاحيات + دفتر الأستاذ المشفر + التوافق مع الجدول الأساسي diva_tenants
   */
  static async processBillingEvent(env: any, payload: BillingEventPayload): Promise<{ ok: boolean; replay?: boolean; entryId?: string; status: string }> {
    if (!env?.DB) throw new Error("ECONOMIC_CORE_DB_UNAVAILABLE");

    const now = Math.floor(Date.now() / 1000);
    const key = String(payload.idempotencyKey || "").trim();
    const tenantId = String(payload.tenantId || "").trim();
    const productCode = String(payload.productCode || "CORE_SUITE").trim().toUpperCase();

    if (!key || !tenantId) throw new Error("MISSING_IDEMPOTENCY_OR_TENANT");

    // أ) فحص منع التكرار المالي (Idempotency Check)
    const existing: any = await env.DB.prepare(
      "SELECT response_json FROM diva_idempotency_keys WHERE idempotency_key = ?"
    ).bind(key).first();

    if (existing?.response_json) {
      return { ...JSON.parse(existing.response_json), replay: true };
    }

    // ب) تحديد الحالة الجديدة للمنتج والمستأجر
    const isPaidActive = payload.eventType === "ACTIVATED" || payload.eventType === "RENEWED";
    const entStatus = isPaidActive ? "PAID" : "SUSPENDED";
    const quotaLimit = Number(payload.quotaLimit ?? (payload.planTier === "SOVEREIGN" ? 10000000 : payload.planTier === "ENTERPRISE" ? 1000000 : 50000));
    const entId = `ent_${tenantId}_${productCode}`;

    // ج) جلب آخر بصمة تشفير في دفتر الأستاذ لهذه المنشأة (Chain Hash Linking)
    const lastEntry: any = await env.DB.prepare(
      "SELECT chain_hash FROM diva_economic_ledger WHERE tenant_id = ? ORDER BY created_at DESC, rowid DESC LIMIT 1"
    ).bind(tenantId).first();
    const prevHash = lastEntry?.chain_hash || "0000000000000000000000000000000000000000000000000000000000000000";

    const entryId = `tx_${crypto.randomUUID().replace(/-/g, "")}`;
    const amountCents = Math.max(0, Math.round(Number(payload.amountCents || 0)));
    const currency = String(payload.currency || "USD").toUpperCase();
    const taxRateBps = Math.max(0, Math.round(Number(payload.taxRateBps || 0)));

    const rawSeal = `${prevHash}|${entryId}|${tenantId}|${productCode}|${payload.eventType}|${amountCents}|${currency}|${now}`;
    const chainHash = await sha256Hex(rawSeal);

    // د) تنفيذ التحديثات الذرية المتزامنة (Atomic Batch Execution)
    const resultPayload = { ok: true, entryId, status: entStatus, tenantId, productCode, planTier: payload.planTier };

    await env.DB.batch([
      // 1. تحديث صلاحية المنتج المحدد للمستأجر
      env.DB.prepare(`
        INSERT INTO diva_tenant_entitlements (id, tenant_id, product_code, plan_tier, status, quota_limit, quota_used, billing_provider, external_sub_id, expires_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
        ON CONFLICT(tenant_id, product_code) DO UPDATE SET
          plan_tier = excluded.plan_tier,
          status = excluded.status,
          quota_limit = excluded.quota_limit,
          billing_provider = excluded.billing_provider,
          external_sub_id = excluded.external_sub_id,
          expires_at = excluded.expires_at,
          updated_at = excluded.updated_at
      `).bind(entId, tenantId, productCode, payload.planTier, entStatus, quotaLimit, payload.provider, payload.externalRef || key, payload.expiresAt ?? null, now),

      // 2. الحفاظ على التوافق الكامل مع الجدول الأساسي diva_tenants
      env.DB.prepare(`
        INSERT INTO diva_tenants (tenant_id, tier, stripe_customer_id, status, updated_at)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(tenant_id) DO UPDATE SET
          tier = excluded.tier,
          status = excluded.status,
          updated_at = excluded.updated_at
      `).bind(tenantId, isPaidActive ? payload.planTier : "FREE", payload.externalRef || null, isPaidActive ? "ACTIVE" : "SUSPENDED", new Date().toISOString()),

      // 3. تسجيل القيد المالي المشفر في دفتر الأستاذ (Immutable Ledger)
      env.DB.prepare(`
        INSERT INTO diva_economic_ledger (entry_id, tenant_id, product_code, entry_type, amount_cents, currency, tax_rate_bps, prev_hash, chain_hash, external_ref, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(entryId, tenantId, productCode, payload.eventType, amountCents, currency, taxRateBps, prevHash, chainHash, payload.externalRef || key, now),

      // 4. تثبيت مفتاح منع التكرار (Idempotency Lock)
      env.DB.prepare(`
        INSERT INTO diva_idempotency_keys (idempotency_key, tenant_id, provider, response_json, created_at)
        VALUES (?, ?, ?, ?, ?)
      `).bind(key, tenantId, payload.provider, JSON.stringify(resultPayload), now)
    ]);

    return resultPayload;
  }

  /**
   * 2. فحص سياسة الأمان التدرجية: هل المستأجر مشترك فعلي مدفوع؟
   * إذا كان لديه أي اشتراك PAID -> يفرض بوابة 2FA تلقائياً لحماية أمواله ومنتجاته
   */
  static async evaluateTenantSecurityPolicy(env: any, tenantId: string): Promise<{ isPaidTenant: boolean; requiresStrict2FA: boolean; activeProducts: string[] }> {
    if (!env?.DB || !tenantId) return { isPaidTenant: false, requiresStrict2FA: false, activeProducts: [] };

    const rows: any = await env.DB.prepare(
      "SELECT product_code FROM diva_tenant_entitlements WHERE tenant_id = ? AND status = 'PAID'"
    ).bind(tenantId).all();

    const products = (rows?.results || []).map((r: any) => String(r.product_code));
    const isPaid = products.length > 0;

    return {
      isPaidTenant: isPaid,
      requiresStrict2FA: isPaid,
      activeProducts: products
    };
  }

  /**
   * 3. العداد الذري للاستهلاك (Atomic Usage Metering)
   * يخصم من حصة المنتج بأمان تام ويمنع التجاوز عند نفاد الرصيد
   */
  static async consumeProductQuota(env: any, tenantId: string, productCode: string, units = 1): Promise<{ allowed: boolean; remaining: number }> {
    if (!env?.DB || !tenantId) return { allowed: false, remaining: 0 };

    const code = String(productCode || "CORE_SUITE").toUpperCase();
    const res = await env.DB.prepare(`
      UPDATE diva_tenant_entitlements
      SET quota_used = quota_used + ?, updated_at = ?
      WHERE tenant_id = ? AND product_code = ? AND status IN ('PAID', 'TRIAL') AND (quota_used + ?) <= quota_limit
    `).bind(units, Math.floor(Date.now() / 1000), tenantId, code, units).run();

    const row: any = await env.DB.prepare(
      "SELECT quota_limit, quota_used FROM diva_tenant_entitlements WHERE tenant_id = ? AND product_code = ?"
    ).bind(tenantId, code).first();

    const remaining = row ? Math.max(0, Number(row.quota_limit) - Number(row.quota_used)) : 0;
    return { allowed: Boolean(res?.meta?.changes && res.meta.changes > 0), remaining };
  }

  static async submitWireTransfer(env: any, data: { tenantId: string; productCode: string; planTier: "PRO" | "ENTERPRISE" | "SOVEREIGN"; amountCents: number; currency?: string; bankReference: string; senderBankName?: string }): Promise<{ ok: boolean; wireId: string; status: string }> {
    if (!env?.DB) throw new Error("ECONOMIC_CORE_DB_UNAVAILABLE");
    const tenantId = String(data.tenantId || "").trim();
    const bankRef = String(data.bankReference || "").trim();
    if (!tenantId || !bankRef) throw new Error("MISSING_TENANT_OR_BANK_REF");

    const wireId = "WIRE-" + new Date().getFullYear() + "-" + crypto.randomUUID().slice(0, 8).toUpperCase();
    const now = Math.floor(Date.now() / 1000);
    await env.DB.prepare(
      "INSERT INTO diva_wire_transfers (wire_id, tenant_id, product_code, plan_tier, amount_cents, currency, bank_reference, sender_bank_name, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'PENDING_WIRE', ?)"
    ).bind(wireId, tenantId, String(data.productCode || "CORE_SUITE").toUpperCase(), data.planTier || "ENTERPRISE", Math.max(0, Math.round(Number(data.amountCents || 0))), String(data.currency || "USD").toUpperCase(), bankRef, String(data.senderBankName || ""), now).run();

    return { ok: true, wireId, status: "PENDING_WIRE" };
  }

  static async approveWireTransfer(env: any, wireId: string, approvedBy = "TREASURY_ADMIN"): Promise<any> {
    if (!env?.DB) throw new Error("ECONOMIC_CORE_DB_UNAVAILABLE");
    const row: any = await env.DB.prepare("SELECT * FROM diva_wire_transfers WHERE wire_id = ?").bind(wireId).first();
    if (!row) throw new Error("WIRE_NOT_FOUND");
    if (row.status === "PAID") return { ok: true, replay: true, wireId, status: "PAID" };

    const now = Math.floor(Date.now() / 1000);
    const activation = await this.processBillingEvent(env, {
      idempotencyKey: "wire_settlement_" + wireId,
      provider: "bank_wire",
      tenantId: String(row.tenant_id),
      productCode: String(row.product_code),
      planTier: row.plan_tier,
      eventType: "ACTIVATED",
      amountCents: Number(row.amount_cents),
      currency: String(row.currency),
      externalRef: wireId + "|" + row.bank_reference
    });

    await env.DB.prepare("UPDATE diva_wire_transfers SET status = 'PAID', approved_by = ?, approved_at = ? WHERE wire_id = ?")
      .bind(approvedBy, now, wireId).run();

    return { ok: true, wireId, status: "PAID", ledgerEntryId: activation.entryId };
  }
}
