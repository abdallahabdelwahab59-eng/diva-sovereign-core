// ملف: databaseIntegrity.ts
export async function ensureSystemAndTenantIntegrity(env: any, tenantId?: string) {
  // 1. التهيئة الآمنة للجدول الأساسي
  await env.DB.prepare(`
    CREATE TABLE IF NOT EXISTS affiliate_campaigns (
      id TEXT PRIMARY KEY,
      tenant_id TEXT,
      product_id TEXT DEFAULT 'prod_ai_guardian_shield_2026',
      target_url TEXT,
      commission_rate TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `).run();

  // الفحص الآمن وإضافة الأعمدة تلقائياً إذا لم تكن موجودة (لمنع أخطاء القيود تماماً)
  try {
    await env.DB.prepare(`ALTER TABLE affiliate_campaigns ADD COLUMN product_id TEXT DEFAULT 'prod_ai_guardian_shield_2026';`).run();
  } catch (e) {}

  try {
    await env.DB.prepare(`ALTER TABLE affiliate_campaigns ADD COLUMN target_url TEXT;`).run();
  } catch (e) {}

  try {
    await env.DB.prepare(`ALTER TABLE affiliate_campaigns ADD COLUMN commission_rate TEXT;`).run();
  } catch (e) {}

  // 2. البناء الديناميكي المخصص للعميل
  if (tenantId) {
    const safeTenantId = tenantId.replace(/[^a-zA-Z0-9_]/g, '_');
    const clientTableName = `project_items_${safeTenantId}`;

    await env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS ${clientTableName} (
        id TEXT PRIMARY KEY,
        item_name TEXT NOT NULL,
        item_description TEXT,
        status TEXT DEFAULT 'ACTIVE',
        financial_meter TEXT,
        metadata TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `).run();

    return clientTableName;
  }
}

