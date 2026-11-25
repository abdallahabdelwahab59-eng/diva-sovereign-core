import { DivaEmailFactory } from './emailMasterTemplate';

export async function handleAuthNotification(request: Request, env: any): Promise<Response> {
  try {
    const body = await request.json() as { email: string; type: 'OTP' | 'SECURITY_ALERT'; code?: string; details?: string };
    const { email, type, code, details } = body;

    if (!email || !type) {
      return new Response(JSON.stringify({ success: false, error: "البريد الإلكتروني ونوع الإشعار مطلوبان" }), {
        status: 400,
        headers: { "Content-Type": "application/json" }
      });
    }

    // إنشاء كود OTP عشوائي إن لم يُمرر
    const generatedCode = code || (type === 'OTP' ? Math.floor(100000 + Math.random() * 900000).toString() : undefined);

    // استدعاء المصنع الموحد
    const factory = new DivaEmailFactory(env);
    const renderedEmail = factory.render({
      type,
      code: generatedCode,
      details
    });

    if (env.RESEND_API_KEY) {
      const resendRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY.trim()}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "DIVA Security <concierge@diva-core.com>",
          to: [email],
          subject: renderedEmail.subject,
          html: renderedEmail.html
        })
      });

      const resendData = await resendRes.json();
      return new Response(JSON.stringify({ success: resendRes.ok, resendData }), {
        status: resendRes.status,
        headers: { "Content-Type": "application/json" }
      });
    } else {
      return new Response(JSON.stringify({ success: false, error: "RESEND_API_KEY is not configured" }), {
        status: 500,
        headers: { "Content-Type": "application/json" }
      });
    }

  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" }
    });
  }
}


export async function sendDivaSecurityMail(env: any, email: string, type: "OTP" | "SECURITY_ALERT", code: string): Promise<{ ok: boolean; status: number; detail: string }> {
  const key = String(env?.RESEND_API_KEY || "").trim();
  if (!key) return { ok: false, status: 500, detail: "MISSING_KEY" };
  const factory = new DivaEmailFactory(env);
  const renderedEmail = factory.render({ type, code });
  const res = await fetch("https://resend.com", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${key}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: "DIVA Security <concierge@diva-core.com>",
      to: [email],
      subject: renderedEmail.subject,
      html: renderedEmail.html
    })
  });
  const detail = await res.text().catch(() => "");
  return { ok: res.ok, status: res.status, detail };
}
