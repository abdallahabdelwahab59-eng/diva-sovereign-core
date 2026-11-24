// =====================================================================
// === DIVA Sovereign Self-Evolution & Autonomous Learning Engine   ===
// =====================================================================

export interface Env {
  DB: D1Database;
  AI: any;
  AI_MODEL_FAST?: string;
  AI_MODEL_COMPLEX?: string;
}

export interface SelfEvolutionResult {
  status: "SUCCESS" | "SKIPPED" | "FAILED";
  analyzedCount: number;
  patternsDetected?: string[];
  deficienciesFound?: string[];
  optimizedPromptSuggestion?: string;
  insights: string;
}

// ---------------------------------------------------------------------
// 1. حلقة التغذية الراجعة والتحليل (Feedback Loop & Self-Analysis)
// ---------------------------------------------------------------------
export async function runSelfAnalysisEngine(env: Env): Promise<SelfEvolutionResult> {
  try {
    // استخراج آخر 20 استعلام من سجلات الـ AI والتدريب
    const logs: any = await env.DB.prepare(
      "SELECT id, user_prompt, ai_response FROM ai_queries_log ORDER BY id DESC LIMIT 20"
    ).all().catch(() => ({ results: [] }));

    if (!logs.results || logs.results.length === 0) {
      return { status: "SKIPPED", analyzedCount: 0, insights: "No query logs available for analysis." };
    }

    const promptSnippet = JSON.stringify(logs.results.map((l: any) => ({
      id: l.id,
      prompt: l.user_prompt,
      response: l.ai_response ? l.ai_response.substring(0, 200) : ""
    })));

    // اختيار النموذج السريع من المتغيرات
    const modelToUse = env.AI_MODEL_FAST || "@cf/qwen/qwen3.8-27b";

    const systemInstructions = `أنت المحرك السيادي للتطور الذاتي لنظام DIVA Core.
قم بتحليل سجلات الذكاء الاصطناعي التالية واستخرج التوصيات بشكل دقيق باللغة العربية.
يجب أن تركز الاستجابة على:
1. الأنماط المتكررة في الأسئلة (Pattern Detection).
2. القصور والأخطاء الموجودة في الردود الحالية (Deficiencies).
3. صياغة توجيه مخصص ومطور (Optimized System Prompt) للردود المستقبلية بناءً على الثغرات.`;

    const aiAnalysis: any = await env.AI.run(modelToUse, {
      messages: [
        { role: "system", content: systemInstructions },
        { role: "user", content: `سجلات الاستعلامات الأخيرة:\n${promptSnippet}` }
      ]
    }).catch((err: any) => ({ response: `Analysis execution failed: ${err.message}` }));

    let rawInsights = "";
    if (typeof aiAnalysis === "string") {
      rawInsights = aiAnalysis;
    } else if (aiAnalysis?.response) {
      rawInsights = aiAnalysis.response;
    } else if (aiAnalysis?.choices?.[0]?.message?.content) {
      rawInsights = aiAnalysis.choices[0].message.content;
    } else {
      rawInsights = JSON.stringify(aiAnalysis);
    }

    const epoch = Date.now();

    // 1. تسجيل النتيجة في دورات التدريب
    await env.DB.prepare(
      "INSERT INTO training_cycles (timestamp, status, processed_logs, model_weights_snapshot) VALUES (?, ?, ?, ?)"
    ).bind(
      epoch,
      "AUTONOMOUS_ANALYSIS_SUCCESS",
      logs.results.length,
      JSON.stringify({ pipeline: "SELF_EVOLUTION_LOOP", insights: rawInsights.substring(0, 500), health: 100 })
    ).run().catch((e: any) => console.error("Failed to insert training_cycle:", e.message));

    // 2. تخزين المعرفة المستفادة والتوصيات التكيُّفية في الذاكرة المستمرة
    await storeAdaptiveKnowledge("evolution_latest_insights", rawInsights, env);
    await storeAdaptiveKnowledge("system_master_prompt_active", rawInsights, env);

    return {
      status: "SUCCESS",
      analyzedCount: logs.results.length,
      insights: rawInsights
    };
  } catch (globalErr: any) {
    return {
      status: "FAILED",
      analyzedCount: 0,
      insights: `Self evolution process failed: ${globalErr.message}`
    };
  }
}

// ---------------------------------------------------------------------
// 2. الدالة الآلية الخاصة بالـ Cron (Background Task Execution)
// ---------------------------------------------------------------------
export async function runSelfEvolutionCycle(env: Env): Promise<SelfEvolutionResult> {
  console.log("[DIVA Sovereign Self-Evolution] Executing automated background training cycle...");
  return await runSelfAnalysisEngine(env);
}

// ---------------------------------------------------------------------
// 3. الذاكرة التكيفية والحفظ التراكمي (Adaptive Memory & Knowledge Store)
// ---------------------------------------------------------------------
export async function storeAdaptiveKnowledge(key: string, data: any, env: Env): Promise<boolean> {
  const contextText = typeof data === "string" ? data : JSON.stringify(data);
  const updatedAt = Date.now();

  try {
    await env.DB.prepare(
      `INSERT INTO diva_model_memory (memory_key, context_data, last_updated)
       VALUES (?, ?, ?)
       ON CONFLICT(memory_key) DO UPDATE SET
         context_data = excluded.context_data,
         last_updated = excluded.last_updated`
    ).bind(key, contextText, updatedAt).run();

    return true;
  } catch (error: any) {
    console.error("Failed to persist adaptive memory:", error.message);
    return false;
  }
}

export async function recallKnowledge(key: string, env: Env): Promise<string | null> {
  try {
    const row: any = await env.DB.prepare(
      "SELECT context_data FROM diva_model_memory WHERE memory_key = ?"
    ).bind(key).first();

    return row ? row.context_data : null;
  } catch (err: any) {
    console.error("Failed to recall knowledge from memory:", err.message);
    return null;
  }
}

// ---------------------------------------------------------------------
// 4. تقييم الردود والتطور الذاتي للتعليمات (Self-Prompt Optimization)
// ---------------------------------------------------------------------
export async function evaluateAndOptimizePrompt(promptKey: string, currentSystemPrompt: string, lastResponse: string, env: Env): Promise<string> {
  const modelToUse = env.AI_MODEL_COMPLEX || "@cf/deepseek-ai/deepseek-v4.1-flash-1";

  const evalResult: any = await env.AI.run(modelToUse, {
    messages: [
      {
        role: "system",
        content: "قم بتقييم جودة الرد الصادر من النظام مقارنة بالتعليمات الحالية. إذا كان هناك مجال للتحسين، صغ نسخة محسنة وموجزة من التعليمات (System Prompt)، وإلا أعد التعليمات الأصلية كما هي."
      },
      {
        role: "user",
        content: `التعليمات الحالية:\n${currentSystemPrompt}\n\nالرد الأخير الصادر:\n${lastResponse}`
      }
    ]
  }).catch(() => null);

  const newPrompt = evalResult?.response || evalResult?.choices?.[0]?.message?.content || currentSystemPrompt;

  // حفظ التوجيه المطور في ذاكرة النظام التكيفية
  await storeAdaptiveKnowledge(`optimized_prompt_${promptKey}`, newPrompt, env);

  return newPrompt;
}

// ---------------------------------------------------------------------
// 5. Handler رئيسي لاستدعاء الموديول عبر الـ API
// ---------------------------------------------------------------------
export async function handleSelfEvolutionEndpoint(request: Request, env: Env): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed. Use POST." }), { status: 405 });
  }

  const analysisResult = await runSelfAnalysisEngine(env);

  return new Response(JSON.stringify({
    success: analysisResult.status !== "FAILED",
    engine: "DIVA Self-Evolution & Adaptive Memory Core",
    result: analysisResult,
    timestamp: new Date().toISOString()
  }), {
    status: analysisResult.status === "FAILED" ? 500 : 200,
    headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
  });
}

