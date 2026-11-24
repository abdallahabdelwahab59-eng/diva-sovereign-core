// =====================================================================
// === DIVA Sovereign Auto-Refactoring Factory Engine                 ===
// =====================================================================

export interface RefactorPayload {
  codeSnippet: string;
  targetLanguage?: string;
  optimizationGoal?: string; // (PERFORMANCE, SECURITY, CLEAN_CODE, etc.)
  tenantId?: string;
}

export async function refactorGeneratedCode(payload: RefactorPayload, env: any): Promise<{ success: boolean; refactoredCode: string; message: string }> {
  try {
    if (!payload.codeSnippet || payload.codeSnippet.trim() === "") {
      return { success: false, refactoredCode: "", message: "Empty code snippet provided for refactoring." };
    }

    const modelToUse = env.AI_MODEL_FAST || "@cf/qwen/qwen3.8-27b";
    
    const systemPrompt = `You are an elite automated code refactoring engine for DIVA Core Sovereign Edge.
Your task is to analyze, optimize, and clean up the provided code snippet.
Goals: Improve execution performance, eliminate code duplication, enforce strict type safety (TypeScript), and apply secure coding practices without altering core functionality.
Return ONLY the refactored code or a clean structured result.`;

    const aiResponse: any = await env.AI.run(modelToUse, {
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Language: ${payload.targetLanguage || 'TypeScript'}\nGoal: ${payload.optimizationGoal || 'General Optimization'}\n\nCode to Refactor:\n${payload.codeSnippet}` }
      ]
    });

    const refinedCode = aiResponse?.response || aiResponse?.result || aiResponse?.choices?.[0]?.message?.content || payload.codeSnippet;

    return {
      success: true,
      refactoredCode: refinedCode,
      message: "Code successfully refactored and optimized by DIVA Sovereign AI."
    };

  } catch (err: any) {
    return {
      success: false,
      refactoredCode: payload.codeSnippet,
      message: `Refactoring Engine Error: ${err.message}`
    };
  }
}

// Handler مخصص لتشغيل المصنع البرمجي الذاتي عبر الـ API
export async function handleFactoryRefactorEndpoint(request: Request, env: any): Promise<Response> {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  if (request.method !== 'POST') {
    return new Response(JSON.stringify({ success: false, error: "Method not allowed. Use POST." }), { status: 405, headers: CORS_HEADERS });
  }

  try {
    const body: RefactorPayload = await request.json();
    const result = await refactorGeneratedCode(body, env);

    return new Response(JSON.stringify({
      success: result.success,
      engine: "DIVA Auto-Refactoring Factory Core",
      refactorResult: result,
      timestamp: new Date().toISOString()
    }), {
      status: result.success ? 200 : 400,
      headers: CORS_HEADERS
    });

  } catch (err: any) {
    return new Response(JSON.stringify({
      success: false,
      error: err.message || "Factory Refactor Endpoint Failure"
    }), { status: 500, headers: CORS_HEADERS });
  }
}
