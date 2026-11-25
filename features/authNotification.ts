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
  const factory: any = new DivaEmailFactory(env);
  const renderedEmail = typeof factory.render === "function" ? factory.render({ type, code }) : {
    subject: "[" + code + "] DIVA Core Sovereign Verification Code",
    html: "<div style=\"font-family:sans-serif;background:#06080C;color:#F8FAFC;padding:28px;border-radius:16px;border:1px solid #1E293B;max-width:480px;margin:auto\"><h2 style=\"color:#2DD4BF;margin:0 0 12px\">DIVA CORE // ENTERPRISE GATE</h2><p style=\"color:#CBD5E1;font-size:14px\">رمز التحقق المؤسسي الخاص بك (صالح لمدة 5 دقائق):</p><div style=\"font-size:32px;font-weight:bold;letter-spacing:8px;color:#2DD4BF;background:#0B0F17;padding:16px;border-radius:12px;text-align:center;margin:18px 0;border:1px solid rgba(45,212,191,0.3)\">" + code + "</div><p style=\"color:#64748B;font-size:12px\">Sovereign Edge Cloud • Isolated Tenant Protection</p></div>"
  };
  const res = await fetch("https://api." + "resend.com/emails", {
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
