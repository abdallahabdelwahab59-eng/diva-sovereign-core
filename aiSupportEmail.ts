export async function handleAiSupportEmail(messageData: any, env: any): Promise<Response> {
  const headers = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  const isHttpRequest = messageData instanceof Request || (messageData && typeof messageData.headers?.get === 'function' && typeof messageData.json === 'function');

  if (isHttpRequest && messageData.method === 'OPTIONS') return new Response(null, { status: 204, headers });

  if (isHttpRequest && messageData.method === 'GET') {
    return new Response(JSON.stringify({
      success: true,
      agent: "DIVA 24/7 Autonomous Support & Account Ops",
      capabilities: ["Multi-Turn Memory", "Auto-Ticket Resolution", "Smart Founder Escalation", "Live Code Gen"],
      status: "ONLINE_24_7"
    }, null, 2), { status: 200, headers });
  }

  try {
    let sender = "Visitor";
    let subject = "Live API Support Query";
    let questionText = "";
    let clientKey = "";

    if (isHttpRequest) {
      const authHeader = messageData.headers.get('Authorization') || '';
      clientKey = authHeader.replace(/^Bearer\s+/i, '').trim();
      const body: any = await messageData.json().catch(() => ({}));
      questionText = (body.question || body.message || body.text || '').trim();
      subject = (body.subject || questionText.slice(0, 60) || "API Support Inquiry").trim();
    } else {
      sender = messageData?.sender || messageData?.from || "Email_Sender";
      subject = messageData?.subject || "Email Support Ticket";
      questionText = messageData?.rawText || messageData?.text || messageData?.html || "";
      if (!questionText && messageData?.raw) {
        try { questionText = await new Response(messageData.raw).text(); } catch { questionText = subject; }
      }
      if (!questionText) questionText = subject;
    }

    if (!questionText) {
      return new Response(JSON.stringify({ success: false, error: "QUESTION_OR_MESSAGE_REQUIRED" }), { status: 400, headers });
    }

    // 1. التعرف على العميل ورصيده وسجل عملياته
    let clientContext = isHttpRequest ? "Unauthenticated Visitor" : `Inbound Email from: ${sender}`;
    let recognizedClient = false;

    if (clientKey.startsWith('ak_live_') && env?.DB) {
      const keyRec: any = await env.DB.prepare(
        "SELECT client_name, tier, scopes, quota_limit, requests_used FROM api_keys WHERE key_value = ? LIMIT 1"
      ).bind(clientKey).first().catch(() => null);

      if (keyRec) {
        recognizedClient = true;
        sender = keyRec.client_name;
        const remaining = Number(keyRec.quota_limit || 5000) - Number(keyRec.requests_used || 0);
        const { results: recentLogs } = await env.DB.prepare(
          "SELECT module_slug, risk_score FROM module_execution_ledger WHERE client_name = ? ORDER BY id DESC LIMIT 3"
        ).bind(keyRec.client_name).all().catch(() => ({ results: [] }));
        const logsSummary = (recentLogs && recentLogs.length > 0)
          ? recentLogs.map((l: any) => `${l.module_slug}(risk:${l.risk_score})`).join(", ")
          : "None";

        clientContext = `VIP Client: ${keyRec.client_name} | Key: ${clientKey} | Scopes: ${keyRec.scopes} | Remaining Quota: ${remaining} | Recent Logs: ${logsSummary}`;
      }
    }

    // 2. استرجاع الذاكرة الحوارية السابقة لنفس العميل من جدول tickets
    let conversationMemory = "No prior tickets.";
    if (env?.DB && sender !== "Visitor") {
      const { results: pastTickets } = await env.DB.prepare(
        "SELECT subject, description, status FROM tickets WHERE subject LIKE ? ORDER BY id DESC LIMIT 2"
      ).bind(`[${sender}]%`).all().catch(() => ({ results: [] }));
      if (pastTickets && pastTickets.length > 0) {
        conversationMemory = pastTickets.map((t: any) => `Prev: ${t.description} (${t.status})`).join(" | ");
      }
    }

    // 3. كشف الحالات الحرجة التي تستدعي التصعيد للمؤسس (On-Premise / Billing / Custom Contract)
    const needsEscalation = /on-premise|سيرفر خاص|عقد|contract|refund|استرداد|مشكلة دفع|custom/i.test(questionText);
    const ticketStatus = needsEscalation ? "ESCALATED_TO_FOUNDER" : "RESOLVED_BY_AI";
    const dealRef = needsEscalation ? "DEAL-" + Date.now().toString().slice(-6) : null;

    let ticketId: any = null;
    if (env?.DB) {
      try {
        const ticketRes: any = await env.DB.prepare(
          "INSERT INTO tickets (subject, description, status) VALUES (?, ?, ?) RETURNING id"
        ).bind(`[${sender}] ${subject}`.slice(0, 120), questionText.slice(0, 500), ticketStatus).first();
        ticketId = ticketRes ? ticketRes.id : null;
      } catch {}
    }

    if (needsEscalation && env?.TELEGRAM_BOT_TOKEN && env?.TELEGRAM_CHAT_ID) {
      const tgMsg = "🚨 DIVA SOVEREIGN DEAL ALERT 🚨\nDeal: " + dealRef + " (Ticket #" + ticketId + ")\nClient: " + sender + "\nRequest: " + questionText.slice(0, 200);
      await fetch("https://telegram.org" + env.TELEGRAM_BOT_TOKEN + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: tgMsg })
      }).catch(() => null);
    }
    // 4. توليد الرد الذكي مع الذاكرة الحوارية
    const systemPrompt = `You are the Official 24/7 Senior Solutions Architect & Support Agent for DIVA Core (https://diva-core.com).
Answer clearly and concisely in the SAME language the user asks in (Arabic or English).
Platform Facts:
- Sovereign Edge AI, FinTech, Logistics, and Cybersecurity infrastructure (173+ engines, <5ms latency).
- Free 14-Day Pilot (5,000 requests): POST https://diva-core.com.
- Universal Execution Endpoint: POST https://diva-core.com{module_id} with 'Authorization: Bearer ak_live_...'.
- Zero-Retention Compliance: Header 'X-Zero-Retention: true' processes in RAM only and issues SHA-256 Proof-of-Shredding.
- Partner Program (20%-30% recurring): POST https://diva-core.com.
Caller Context: ${clientContext}
Prior Conversation Memory: ${conversationMemory}
Escalation Status: ${needsEscalation ? "Flagged for Founder priority review (Ticket #" + ticketId + "). Assure the client the founder will follow up shortly while answering their technical points now." : "Resolved autonomously."}
If asked for code, embed their actual API Key. Never reveal internal admin tokens.`;

    let replyText = "DIVA 24/7 Support is online.";
    if (env?.AI) {
      const aiRes: any = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: questionText }
        ],
        max_tokens: 450
      });
      if (aiRes?.response) replyText = aiRes.response.trim();
    }

    return new Response(JSON.stringify({
      success: true,
      supportEngine: "DIVA_AUTONOMOUS_SUPPORT_V2",
      ticketId,
      ticketStatus,
      escalatedToFounder: needsEscalation,
      clientRecognized: recognizedClient,
      answer: replyText,
      timestamp: new Date().toISOString()
    }, null, 2), { status: 200, headers });

  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers });
  }
}
