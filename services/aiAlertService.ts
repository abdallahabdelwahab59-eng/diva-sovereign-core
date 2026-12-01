// ./services/aiAlertService.ts
export async function processAiAndAlerts(env: any, results: any[]): Promise<string> {
  let aiAnalysisResult = "AI Analysis Skipped or Unavailable";

  if (!env.AI) return aiAnalysisResult;

  try {
    const downRadars = results.filter((r: any) => r.status !== 'HEALTHY');
    const prompt = `Analyze these ${results.length} system radar statuses for DIVA Core. Failed/Degraded count: ${downRadars.length}. Provide a brief military-grade sovereign optimization and health evaluation summary.`;
    
    const aiResponse: any = await env.AI.run('@cf/meta/llama-4-scout-17b-16e-instruct', {
      prompt: prompt,
      max_tokens: 150
    });
    
    aiAnalysisResult = aiResponse?.response || aiResponse?.result || "Autonomous loop optimal.";

    // إذا وُجدت رادارات معطلة ويمكن إرسال تنبيه (Webhook)
    if (downRadars.length > 0 && env.ALERT_WEBHOOK_URL) {
      // إرسال التنبيه في الخلفية
      fetch(env.ALERT_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `🚨 **DIVA Core Alert:** Detected ${downRadars.length} degraded/down radars!\nAI Insight: ${aiAnalysisResult}`
        })
      }).catch(() => {}); // تجاهل أخطاء الويب هوك حتى لا تعطل النظام
    }

  } catch (aiErr: any) {
    aiAnalysisResult = `AI Analysis Error: ${aiErr?.message || 'Unknown error'}`;
  }

  return aiAnalysisResult;
}
