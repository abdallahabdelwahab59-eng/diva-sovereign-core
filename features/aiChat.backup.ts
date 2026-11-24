export async function handleAiChat(request: Request, env: any, ctx: any) {
    try {
        // 1. التحقق من التوكن الأمني
        const authHeader = request.headers.get("Authorization") || "";
        const expectedToken = env.RADAR_SECRET_TOKEN || "";
        
        if (!authHeader.startsWith("Bearer ") || authHeader.replace("Bearer ", "").trim() !== expectedToken.trim()) {
            return new Response(JSON.stringify({
                success: false,
                error: "Unauthorized: Invalid or missing token."
            }), {
                status: 401,
                headers: { 'Content-Type': 'application/json; charset=utf-8' }
            });
        }

        // 2. قراءة الرسالة
        let userPrompt = "مرحباً بك يا ديڤا";
        if (request.method === "POST") {
            const body: any = await request.json().catch(() => ({}));
            userPrompt = body.prompt || body.message || userPrompt;
        }

        // 3. اختبار قاعدة البيانات بسلام تام
        let dbStatus = "OK";
        if (env && env.DB) {
            try {
                await env.DB.prepare(`
                    CREATE TABLE IF NOT EXISTS tenants (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        name TEXT NOT NULL,
                        created_at TEXT DEFAULT CURRENT_TIMESTAMP
                    )
                `).run();
            } catch (dbErr: any) {
                dbStatus = dbErr.message;
            }
        } else {
            dbStatus = "DB Binding missing";
        }

        // 4. استدعاء الـ AI مع التأمين الكامل
        let aiReply = "مرحباً بك، محرك الذكاء الاصطناعي يعمل بكفاءة.";
        if (env && env.AI) {
            try {
                const aiRes: any = await env.AI.run(env.AI_MODEL_FAST, {
                    messages: [
                        { role: "system", content: "أنت العقل المركزي لمنظومة DIVA." },
                        { role: "user", content: userPrompt }
                    ],
                    max_tokens: 512
                });
                aiReply = aiRes.response || aiReply;
            } catch (aiErr: any) {
                aiReply = `AI Engine Error: ${aiErr.message}`;
            }
        } else {
            aiReply = "AI Binding missing";
        }

        // 5. الرد الناجح
        return new Response(JSON.stringify({
            success: true,
            db_status: dbStatus,
            reply: aiReply
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });

    } catch (err: any) {
        // التقاط أي خطأ داخلي وإرجاعه بشكل صريح لمنع ظهور 1101 نهائياً
        return new Response(JSON.stringify({
            success: false,
            error_origin: "Internal Exception",
            message: err.message,
            stack: err.stack
        }), {
            status: 500,
            headers: { 'Content-Type': 'application/json; charset=utf-8' }
        });
    }
}
