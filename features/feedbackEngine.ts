// =====================================================================
// === DIVA Core Enterprise Feedback & Quality Telemetry Engine      ===
// =====================================================================

export interface FeedbackPayload {
  rating: "POSITIVE" | "NEGATIVE";
  category?: string;
  comment?: string;
  endpointTested?: string;
}

export class FeedbackEngine {
  /**
   * 📥 استقبال وحفظ تقييمات العملاء والمؤسسات في قاعدة البيانات D1
   */
  static async handleFeedbackEndpoint(request: Request, env: any): Promise<Response> {
    if (request.method !== "POST") {
      return new Response(JSON.stringify({
        success: false,
        error: "METHOD_NOT_ALLOWED_USE_POST",
        usage: "Send JSON POST with { rating: 'POSITIVE' | 'NEGATIVE', category: '...', comment: '...' }"
      }), {
        status: 405,
        headers: { "Content-Type": "application/json" }
      });
    }

    try {
      const body = (await request.json()) as FeedbackPayload;
      const rating = body.rating === "NEGATIVE" ? "NEGATIVE" : "POSITIVE";
      const category = String(body.category || "GENERAL").slice(0, 50);
      const comment = String(body.comment || "").slice(0, 500);
      const endpointTested = String(body.endpointTested || "DIVA_CORE").slice(0, 100);
      const clientIp = request.headers.get("CF-Connecting-IP") || "UNKNOWN";
      const country = (request as any).cf?.country || "UNKNOWN";
      const now = Date.now();

      if (env && env.DB) {
        await env.DB.prepare(
          "INSERT INTO system_incident_logs (incident_type, details, query_payload, created_at) VALUES (?, ?, ?, ?)"
        ).bind(
          `CLIENT_FEEDBACK_${rating}`,
          `[${category}] ${comment || "No comment provided"} (From: ${country})`,
          JSON.stringify({ rating, category, comment, endpointTested, clientIp, country }),
          now
        ).run();
      }

      return new Response(JSON.stringify({
        success: true,
        feedbackEngine: "DIVA Sovereign Quality & Telemetry Loop",
        recordedRating: rating,
        category,
        archivedToD1: Boolean(env && env.DB),
        timestamp: now
      }, null, 2), {
        status: 201,
        headers: {
          "Content-Type": "application/json",
          "X-DIVA-Feedback": "Recorded"
        }
      });
    } catch (e: any) {
      return new Response(JSON.stringify({
        success: false,
        error: "INVALID_JSON_PAYLOAD"
      }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }
  }
}
