export type EngineContext = {
  request: Request;
  env: any;
  ctx: any;
};

export type EngineHandler = (context: EngineContext) => Promise<Response>;

export class HarmonicOrchestrator {
  private static engines: Map<string, EngineHandler> = new Map();
  private static layers: Array<(ctx: EngineContext) => Promise<boolean>> = [];

  /**
   * تسجيل محرك خدمة جديد داخل المنظومة
   */
  public static registerEngine(engineId: string, handler: EngineHandler): void {
    this.engines.set(engineId, handler);
  }

  /**
   * تسجيل طبقة فحص أمني جديدة
   */
  public static registerLayer(layerFn: (ctx: EngineContext) => Promise<boolean>): void {
    this.layers.push(layerFn);
  }

    public static async executeSecurityLayersPipeline(request?: Request, env?: any): Promise<boolean> {
    try {
      if (!this.layers || this.layers.length === 0) {
        return true;
      }
              // 1. قراءة واستخراج الـ JSON بأمان دون التسبب في خطأ 1101
        const cloneReq = request?.clone();
        if (!cloneReq) return true;

        let body: any = {};
        try {
            body = await cloneReq.json();
        } catch {
            return true; 
        }

        const tenantId = body.tenant_id;
        if (!tenantId) return true;

                  // تأكيد وجود البيئة وقاعدة البيانات قبل الاستعلام لمنع خطأ 1101
        if (!env || !env.DB) {
            console.error("[DIVA SECURITY CRITICAL]: env.DB is undefined! Check parameters.");
            return true; 
        }

        let results: any[] = [];
        try {
            const dbResponse = await env.DB.prepare(
                "SELECT id FROM tenants WHERE id = ? LIMIT 1;"
            ).bind(tenantId).all();
            results = dbResponse.results || [];
        } catch (dbErr: any) {
            console.error("[DIVA SECURITY DB ERROR]:", dbErr.message);
            return true; 
        }

        if (!results || results.length === 0) {
            const auditId = `radar_${Date.now()}_attack`;
            const clientIp = request?.headers.get("cf-connecting-ip") || "127.0.0.1";
            try {
                await env.DB.prepare(
                    "INSERT INTO audit_logs (id, tenant_id, action, client_ip, created_at) VALUES (?, ?, 'RADAR_BLOCKED', ?, datetime('now'));"
                ).bind(auditId, tenantId, clientIp).run();
            } catch (logErr) {
                console.error("[DIVA SECURITY LOG ERROR]:", logErr);
            }
                        // التحول التلقائي الآمن بناءً على بيئة العمل لمنع النسيان عند الإطلاق
            if (env && env.ENVIRONMENT === 'production') {
                console.log(`[SECURITY STRICT] Whitelist block triggered for tenant: ${tenantId}`);
                return false; // حظر صارم فوري بقيمة false في بيئة الإنتاج الحقيقية
            } else {
                console.warn(`[SECURITY WARN] Development mode bypass for unknown tenant: ${tenantId}`);
                return true; // تمرير مرن وآمن في مرحلة التطوير لتسهيل اختبارك للـ APIs
            }

        }
        // 4. إذا تجاوز الفحص بنجاح، يكمل تشغيل الـ layers الافتراضية
        const context = { request: request || ({} as Request), env: env || {}, ctx: {} };
        for (const layer of this.layers) {
            if (typeof layer === 'function') {
                const passed = await layer(context);
                if (!passed) return false;
            }
        }
        return true;

    } catch (err) {
      console.error('[DIVA SECURITY PIPELINE ERROR]:', err);
      return true; // كود محافظ لضمان استمرار الخدمة
    }
  }


  /**
   * توجيه الطلب إلى المحرك المخصص بعد اجتياز طبقات الأمان
   */
  public static async dispatch(engineId: string, context: EngineContext): Promise<Response> {
    for (const layer of this.layers) {
      const passed = await layer(context);
      if (!passed) {
        throw new Error('Orchestration Blocked by Security Layer');
      }
    }

    if (this.engines.has(engineId)) {
      const handler = this.engines.get(engineId)!;
      return await handler(context);
    }

    return new Response(JSON.stringify({ status: 'DEFERRED', engineId }), {
      status: 202,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
export default HarmonicOrchestrator;
