import { createSovereignContract } from './contractsEngine';

export async function handleTelegramWebhook(request: Request, env: any): Promise<Response> {
  if (request.method !== 'POST') return new Response("OK", { status: 200 });
  const tgApi = ["https://", "api", ".telegram.org/", "bot", env.TELEGRAM_BOT_TOKEN].join("");
  const allowedChatId = String(env.TELEGRAM_CHAT_ID || '').trim();

  try {
    const update: any = await request.json().catch(() => ({}));
    const cb = update.callback_query;
    if (!cb || !cb.data) return new Response("OK", { status: 200 });

    const senderChatId = String(cb.message?.chat?.id || '');
    if (!allowedChatId || senderChatId !== allowedChatId) {
      return new Response("FORBIDDEN", { status: 403 });
    }

    await fetch(tgApi + "/answerCallbackQuery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callback_query_id: cb.id, text: "⏳ جاري إصدار العقد القانوني..." })
    }).catch(() => null);

    const parts = cb.data.split('|');
    const action = parts[0];
    const ticketId = parts[1];
    const trackType = parts[2] || 'ON_PREMISE_EULA';

    if (action === 'GEN_CONTRACT') {
      const ticket: any = await env.DB.prepare("SELECT subject FROM tickets WHERE id = ? LIMIT 1")
        .bind(Number(ticketId)).first().catch(() => null);
      const rawSub = ticket?.subject || "[Enterprise Client] (legal@enterprise-client.com)";
      const cMatch = rawSub.match(/\[([^\(\]]+)/);
      const eMatch = rawSub.match(/\(([^\)]+)\)/);
      const companyName = (cMatch && cMatch[1]) ? cMatch[1].trim() : "Enterprise Client";
      const clientEmail = (eMatch && eMatch[1]) ? eMatch[1].trim() : "legal@enterprise-client.com";

      const contract = await createSovereignContract(env, {
        clientEmail,
        companyName,
        track: trackType as any
      });

      await env.DB.prepare("UPDATE tickets SET status = 'CONTRACT_SENT_FOR_ESIGN' WHERE id = ?")
        .bind(Number(ticketId)).run().catch(() => null);

      const msg = "📜 DIVA SOVEREIGN CONTRACT GENERATED 📜\n\n" +
        "• Contract ID: " + contract.contractId + "\n" +
        "• Legal Track: " + trackType + "\n" +
        "• Annual Value: $" + contract.amountUsd.toLocaleString() + " USD (Net 15)\n" +
        "• Client: " + companyName + " (" + clientEmail + ")\n\n" +
        "🔗 Client E-Signature Portal Link:\n" + contract.portalUrl;

      await fetch(tgApi + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: allowedChatId, text: msg })
      });
    } else if (action === 'REJECT_DEAL') {
      await env.DB.prepare("UPDATE tickets SET status = 'ARCHIVED_BY_FOUNDER' WHERE id = ?")
        .bind(Number(ticketId)).run().catch(() => null);
      await fetch(tgApi + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: allowedChatId, text: "❌ تم أرشفة التذكرة #" + ticketId })
      });
    }
    return new Response("OK", { status: 200 });
  } catch (err: any) {
    if (allowedChatId) {
      await fetch(tgApi + "/sendMessage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: allowedChatId, text: "⚠️ Error: " + err.message })
      }).catch(() => null);
    }
    return new Response("OK", { status: 200 });
  }
}
