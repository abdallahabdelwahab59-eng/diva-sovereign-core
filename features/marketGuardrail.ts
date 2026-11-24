export interface ProductPayload {
  name: string;
  category: string;
  description?: string;
}

/**
 * DIVA Market Guardrail Engine
 * High-speed validation and integrity check for digital products.
 */
export async function validateProductPayload(product: ProductPayload, env?: any): Promise<boolean> {
  // 1. التحقق الأساسي من الحقول الإجبارية
  if (!product || !product.name || !product.category) {
    const reason = "GUARDRAIL_REJECTION: Missing required fields (name or category)";
    await logRejection(env, product, reason);
    throw new Error(reason);
  }

  // 2. التحقق من طول الاسم ومنطقيته
  const cleanName = product.name.trim();
  if (cleanName.length < 3) {
    const reason = "GUARDRAIL_REJECTION: Invalid product name length (minimum 3 characters)";
    await logRejection(env, product, reason);
    throw new Error(reason);
  }

  // 3. فحص الكلمات المفتاحية الممنوعة أو المشبوهة
  const blacklistedKeywords = ["test123", "xxx", "spam_item", "fake_product"];
  if (blacklistedKeywords.some(keyword => cleanName.toLowerCase().includes(keyword))) {
    const reason = "GUARDRAIL_REJECTION: Product name contains restricted or spam patterns";
    await logRejection(env, product, reason);
    throw new Error(reason);
  }

  return true;
}

// دالة مساعدة لتسجيل الرفض في جدول diva_audit_logs الفعلي
async function logRejection(env: any, product: ProductPayload, reason: string) {
  if (env && env.DB) {
    try {
      await env.DB.prepare(
        `INSERT INTO diva_audit_logs (id, event_type, details, ip_address, created_at) VALUES (?, ?, ?, ?, datetime('now'))`
      ).bind(
        `grd_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        "MARKET_GUARDRAIL_REJECTION",
        JSON.stringify({ product_name: product?.name, category: product?.category, reason }),
        "Internal-Edge"
      ).run();
    } catch (dbErr) {
      console.error("[GUARDRAIL_LOG_ERROR]", dbErr);
    }
  }
}

