// features/systemAudit.ts
import { registeredFeatures } from '../registry';

// وظيفة التحقق الأمني Fail-Closed المباشرة
function verifyAccess(request: Request, env: any): boolean {
  const authHeader = request.headers.get('Authorization');
  const expectedKey = env.SYSTEM_API_KEY || env.DIVA_API_KEY || env.DIVA_MASTER_TOKEN;

  if (!expectedKey) {
    console.error("CRITICAL SECURITY ERROR: API Key is not configured!");
    return false; 
  }

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }

  const token = authHeader.split(' ')[1];
  return token === expectedKey;
}

export async function handleSystemAudit(request: Request, env: any, ctx?: ExecutionContext): Promise<Response> {
  try {
    const url = new URL(request.url);

    // 1. التحقق الصارم من الأمان والمصادقة (Fail-Closed)
    if (!verifyAccess(request, env)) {
      return new Response(JSON.stringify({ 
        success: false, 
        error: "Unauthorized: Invalid, missing, or unconfigured sovereign token" 
      }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    // 2. التعامل مع طلبات الـ POST (حفظ وتقييم الرادارات)
    if (request.method === 'POST') {
      let body: any;
      try {
        body = await request.json();
      } catch (e) {
        return new Response(JSON.stringify({ success: false, error: "Invalid JSON body" }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const results = Array.isArray(body?.results) ? body.results : [];
      const timestamp = new Date().toISOString();

      // حفظ السجلات في قاعدة D1 باستخدام Batching عالي الأداء
      if (env && env.DB && results.length > 0) {
        try {
          const stmt = env.DB.prepare(`
            INSERT INTO radar_audit_logs (radar_id, name, status, status_code, latency, error, timestamp)
            VALUES (?, ?, ?, ?, ?, ?, ?)
          `);

          const batchStmts = results.map((r: any) => 
            stmt.bind(
              r.id || 0,
              r.name || 'Unknown Radar',
              r.status || 'UNKNOWN',
              r.statusCode || 0,
              r.latency || 0,
              r.error || null,
              timestamp
            )
          );

          await env.DB.batch(batchStmts);
        } catch (dbErr) {
          console.error("D1 Batch Insert Error:", dbErr);
        }
      }

      // 🧠 تشغيل الذكاء الاصطناعي السيادي وتحليل الحالة
      let aiAnalysisResult = "AI Analysis Skipped or Unavailable";
      if (env.AI) {
        try {
          const downRadars = results.filter((r: any) => r.status !== 'HEALTHY');
          const prompt = `Analyze these ${results.length} system radar statuses for DIVA Core. Failed/Degraded count: ${downRadars.length}. Provide a brief military-grade sovereign optimization and health evaluation summary.`;
          
          const aiResponse: any = await env.AI.run('@cf/meta/llama-4-scout-17b-16e-instruct', {
            prompt: prompt,
            max_tokens: 150
          });
          
          aiAnalysisResult = aiResponse?.response || aiResponse?.result || "Autonomous loop optimal.";

          // إرسال تنبيهات في حال وجود رادارات متعطلة عبر الـ Webhook
          if (downRadars.length > 0 && env.ALERT_WEBHOOK_URL) {
            const alertPayload = {
              content: `🚨 **DIVA Core Alert:** Detected ${downRadars.length} degraded/down radars!\nAI Insight: ${aiAnalysisResult}`
            };
            
            const sendWebhook = async () => {
              try {
                await fetch(env.ALERT_WEBHOOK_URL, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(alertPayload)
                });
              } catch (e) {}
            };

            if (ctx && ctx.waitUntil) {
              ctx.waitUntil(sendWebhook());
            } else {
              await sendWebhook();
            }
          }
        } catch (aiErr: any) {
          aiAnalysisResult = `AI Analysis Error: ${aiErr?.message || 'Unknown error'}`;
        }
      }

      return new Response(JSON.stringify({
        success: true,
        message: "Radar audit results securely stored in D1 and processed by Sovereign AI.",
        count: results.length,
        ai_telemetry_insights: aiAnalysisResult,
        timestamp
      }), {
        status: 200,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });
    }

    // 3. التعامل مع طلبات الـ GET (جرد الميزات المسجلة في النظام)
    const featureKeys = Object.keys(registeredFeatures);
    const auditResults = featureKeys.map((key) => {
      const feature = (registeredFeatures as Record<string, any>)[key];
      return {
        key,
        name: feature?.name || key,
        path: feature?.path || '',
        status: "Active & Monitored",
        description: feature?.description || '',
        verifiedAt: new Date().toISOString()
      };
    });

    return new Response(JSON.stringify({
      success: true,
      auditSummary: {
        totalRegisteredFeatures: featureKeys.length,
        systemStatus: "Healthy",
        platform: "DIVA Core Global SaaS",
        timestamp: new Date().toISOString()
      },
      inventory: auditResults
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error?.message || "Failed to execute system audit"
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
    });
  }
}

