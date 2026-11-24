export async function handleAiChat(request: Request, env: any, ctx: any): Promise<Response> {
    const CORS_HEADERS = {
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization"
    };

    if (request.method === "OPTIONS") {
        return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
        // 1. استقبال البيانات وقراءة النص القادم من شات العميل بأي لغة في العالم
        const body = await request.json();
        const userMessage = body.message || "";
        const tenantId = body.tenant_context?.tenant_id || "GLOBAL_ANONYMOUS_UNIT";

        // 2. الاستعلام السحابي اللحظي لجلب قطاع المنشأة (مستشفى، شحن، مصنع، فندق)
        const uiSettings = await env.DB.prepare(
            "SELECT * FROM diva_ui_settings WHERE tenant_id = ?"
        ).bind(tenantId).first();
        
        const layoutConfig = uiSettings ? JSON.parse(uiSettings.layout_config || "{}") : {};
        const detectedIndustry = layoutConfig.targetIndustry || "GENERAL_RETAIL";

        // 3. تشغيل الـ AI السحابي ليفهم النية ويرد بنفس اللغة القادمة من العميل تلقائياً
        let aiResponseText = "Sovereign AI Chat Gateway online.";
        
        if (env.AI) {
            try {
                const aiResult = await env.AI.run(env.AI_MODEL_FAST, {
                    messages: [
                        {
                            role: 'system',
                            content: `You are the Sovereign Proactive AI Assistant for the DIVA Global Platform. The current tenant operates in the [${detectedIndustry}] sector. 
                            Analyze the user's request. You must detect the language used by the user and respond in the EXACT same language (e.g., Arabic, English, French, Chinese, etc.).
                            Provide a brilliant, concise (max 2 lines) predictive business insight or tactical cost-saving recommendation tailored specifically to this industry context. Do not use standard chatbot conversational filler or dry greetings.`
                        },
                        {
                            role: 'user',
                            content: `Tenant_ID: ${tenantId} | Sector: ${detectedIndustry}\nUser_Input: ${userMessage}`
                        }
                    ]
                });
                aiResponseText = aiResult.response || "Dialogue orchestration finalized.";
            } catch (aiErr: any) {
                aiResponseText = `DIVA Sovereign Platform online for sector [${detectedIndustry}]. Telemetry matrix secure and listening to your administrative commands.`;
            }
        }

        // 4. الرد التفاعلي العالمي الموجه للواجهة (Dashboard Web UI)
        return new Response(JSON.stringify({
            success: true,
            platform: "DIVA Core Global AI Orchestrator",
            tenant_context: {
                tenant_id: tenantId,
                industry: detectedIndustry
            },
            ai_response: aiResponseText,
            timestamp: new Date().toISOString()
        }), {
            status: 200,
            headers: CORS_HEADERS
        });

    } catch (err: any) {
        return new Response(JSON.stringify({
          success: false,
          error_origin: "aiChat.ts runtime crash",
          message: err.message,
          stack: err.stack
        }), {
            status: 500,
            headers: CORS_HEADERS
        });
    }
}
