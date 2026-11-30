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
    subject: type === "SECURITY_ALERT" ? "[SECURITY ALERT] DIVA Core Credentials & 2FA Updated" : "[" + (type === "SECURITY_ALERT" ? "ACCESS RESTORED • 2FA RE-BOUND" : code) + "] DIVA Core Sovereign Verification Code",
    html: "<div dir=\"ltr\" style=\"font-family:'IBM Plex Sans Arabic',Inter,sans-serif;background:radial-gradient(ellipse 90% 45% at 50% 0%,rgba(45,74,62,0.45),transparent 65%),radial-gradient(circle at 50% 100%,rgba(217,83,30,0.28),transparent 60%),#050908;color:#A7F3D0;padding:32px 24px;border-radius:20px;border:1px solid rgba(217,83,30,0.42);border-top:2px solid #FB923C;max-width:460px;margin:auto;box-shadow:0 24px 60px rgba(0,0,0,0.75);\"><div style=\"text-align:center;margin-bottom:18px;\"><div style=\"font-size:32px;font-weight:800;letter-spacing:-1px;color:#F8FAFC;text-shadow:0 2px 14px rgba(45,212,191,0.35);\">DIVA Core</div><div style=\"font-size:10px;letter-spacing:2.4px;color:#9CA3AF;margin-top:4px;\">SOVEREIGN EDGE CLOUD • AUTH GATE</div></div><div style=\"text-align:center;\"><span style=\"display:inline-block;background:rgba(14,23,20,0.92);border:1px solid rgba(16,185,129,0.34);border-radius:999px;padding:6px 16px;font-size:11px;letter-spacing:1.1px;color:#34D399;font-weight:700;margin:0 auto 22px;\">● DIVA CORE // ENTERPRISE SECURITY</span></div><p style=\"color:#6EE7B7;font-size:14px;text-align:center;line-height:1.7;margin:0 0 18px;\">" + (type === "SECURITY_ALERT" ? "Security Alert: Your enterprise password and TOTP 2FA secret key were successfully reset and all previous active sessions were revoked:" : "Your enterprise verification code to authorize this session (valid for 5 minutes):") + "</p><div style=\"font-size:" + (type === "SECURITY_ALERT" ? "18px;letter-spacing:3px;" : "34px;letter-spacing:10px;") + "font-weight:800;color:#FFB86C;text-shadow:0 0 12px #FF8C24,0 0 28px rgba(255,107,0,0.9),0 0 48px rgba(234,88,12,0.75);background:radial-gradient(ellipse at 50% 50%,rgba(255,115,0,0.28) 0%,rgba(124,45,18,0.14) 55%,#070B09 90%);padding:20px 16px;border-radius:15px;text-align:center;margin:18px 0 24px;border:2px solid #FF9E44;box-shadow:0 0 38px rgba(255,107,0,0.52),0 0 16px rgba(255,158,68,0.35),inset 0 0 26px rgba(255,125,20,0.26);\">" + (type === "SECURITY_ALERT" ? "ACCESS RESTORED" : code) + "</div><p style=\"color:#059669;font-size:11px;text-align:center;margin:0;letter-spacing:0.6px;\">Sovereign Edge Cloud • Isolated Tenant Protection • Zero-Trust</p><div style=\"margin-top:20px;padding-top:16px;border-top:1px solid rgba(113,138,124,0.22);text-align:center;\"><p style=\"color:#9CA3AF;font-size:11px;line-height:1.6;margin:0 0 8px;\">Security Notice: DIVA Security will never ask you to share this code. If you did not request this verification, please ignore this email immediately.</p><p style=\"color:#6B7280;font-size:10px;letter-spacing:0.8px;margin:0;\">DIVA CORE FINANCIAL INFRASTRUCTURE • ZERO-TRUST ARCHITECTURE • END-TO-END ENCRYPTED • DIVA-CORE.COM</p><p style=\"color:#10B981;font-size:9.5px;letter-spacing:1.8px;font-weight:700;margin:8px 0 0;opacity:0.88;\">GLOBAL EDGE • 195 MARKETS • SOVEREIGN MESH</p></div></div>"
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
