import { D1Database } from '@cloudflare/workers-types';
import { Hono } from 'hono';

export const factoryEngineRouter = new Hono<{ Bindings: { DB: D1Database; AI?: any } }>();

// دالة استرداد بيانات الشركاء والتراخيص من قاعدة البيانات
factoryEngineRouter.post('/api/factory/execute', async (c) => {
    try {
        const body = await c.req.json().catch(() => ({}));
        const { action, tenantId, clientName, targetLang } = body;
        const db = c.env.DB;

        if (action === 'GENERATE_LICENSE') {
            const licenseId = `DIVA-LIC-${Date.now()}`;
            const issuedAt = new Date().toISOString();

            // حفظ الاعتماد في قاعدة بيانات D1 إذا توفرت
            if (db) {
                await db.prepare(
                    `INSERT INTO diva_licenses (license_id, tenant_id, client_name, language, issued_at) VALUES (?, ?, ?, ?, ?)`
                ).bind(licenseId, tenantId || 'GUEST', clientName || 'General Client', targetLang || 'ar', issuedAt).run();
            }

            return c.json({
                success: true,
                message: "Sovereign license generated successfully",
                license: { licenseId, clientName, targetLang, issuedAt }
            }, 200);
        }

        return c.json({ success: false, error: "Unknown factory action" }, 400);
    } catch (err: any) {
        return c.json({ success: false, error: err.message || "Factory execution error" }, 500);
    }
});
