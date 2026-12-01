export async function handleAiSupportEmail(messageData: any, env: any): Promise<void> {
  try {
    const sender = messageData?.sender || messageData?.from || "support@diva-core.com";
    const subject = messageData?.subject || "DIVA Core Support Inquiry";
    
    let rawText = messageData?.rawText || "";
    if (!rawText && messageData?.raw) {
      try {
        rawText = await new Response(messageData.raw).text();
      } catch (e) {
        rawText = subject;
      }
    }
    if (!rawText) rawText = subject;

    let ticketId: any = null;
    try {
      const ticketRes: any = await env.DB.prepare(
        "INSERT INTO tickets (subject, description) VALUES (?, ?) RETURNING id"
      ).bind(subject, rawText.substring(0, 500)).first();
      ticketId = ticketRes ? ticketRes.id : null;
    } catch (e) {
      console.error("D1 Ticket Insert Error:", e);
    }

    let aiReply = "";
    if (env.AI && typeof env.AI.run === "function") {
      try {
        const aiResponse: any = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
          messages: [
            {
              role: "system",
              content: "You are a Senior Technical Support Engineer at DIVA Core. Provide comprehensive, natural, human-like, and highly professional engineering responses. Never mention that you are an AI, a model, or an automated system. Always sign off professionally as DIVA Support Team."
            },
            {
              role: "user",
              content: `Subject: ${subject}\n\nInquiry:\n${rawText}`
            }
          ]
        });

        if (typeof aiResponse === "string") {
          aiReply = aiResponse;
        } else if (aiResponse?.response) {
          aiReply = aiResponse.response;
        } else if (aiResponse?.result) {
          aiReply = aiResponse.result;
        } else if (aiResponse?.choices?.[0]?.message?.content) {
          aiReply = aiResponse.choices[0].message.content;
        }
      } catch (aiErr) {
        console.error("Support Generation Error Details:", aiErr);
      }
    }

    if (!aiReply || !aiReply.trim()) {
      aiReply = `Dear Customer,\n\nRegarding your inquiry ("${subject}"), our senior engineering team has analyzed the request. DIVA Core maintains strict architectural boundaries and isolated D1 context for all operations. We will follow up with the precise resolution shortly.\n\nBest regards,\nDIVA Support Team`;
    }

    if (ticketId) {
      try {
        await env.DB.prepare("INSERT INTO messages (ticket_id, sender, content) VALUES (?, ?, ?)")
          .bind(ticketId, sender, rawText).run();
        await env.DB.prepare("INSERT INTO messages (ticket_id, sender, content) VALUES (?, ?, ?)")
          .bind(ticketId, "DIVA Support Team", aiReply).run();
      } catch (dbErr) {
        try {
          await env.DB.prepare("INSERT INTO messages (ticket_id, sender, body) VALUES (?, ?, ?)")
            .bind(ticketId, sender, rawText).run();
          await env.DB.prepare("INSERT INTO messages (ticket_id, sender, body) VALUES (?, ?, ?)")
            .bind(ticketId, "DIVA Support Team", aiReply).run();
        } catch (fErr) {
          console.error("D1 Messages Insert Error:", fErr);
        }
      }
    }

    if (env.RESEND_API_KEY) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "DIVA Support <concierge@diva-core.com>",
          to: sender,
          subject: `Re: ${subject}`,
          text: aiReply
        })
      });
    }

  } catch (err) {
    console.error("Critical Support Service Error:", err);
  }
}
