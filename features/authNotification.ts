import { DivaEmailFactory, EmailType } from './emailMasterTemplate';

function generateSecureOtp(): string {
  const arr = new Uint32Array(1);
  crypto.getRandomValues(arr);
  return String(100000 + (arr[0] % 900000));
}

export async function sendDivaSecurityMail(
  env: any,
  email: string,
  type: EmailType,
  code?: string,
  details?: string,
  meta?: { title?: string; ticketId?: string; actionUrl?: string; actionText?: string; location?: string; ipAddress?: string }
): Promise<{ ok: boolean; status: number; detail: string }> {
  const key = String(env?.RESEND_API_KEY || '').trim();
  if (!key) {
    return { ok: false, status: 500, detail: 'RESEND_API_KEY is not configured' };
  }

  const factory = new DivaEmailFactory(env);
  const rendered = await factory.renderSecurely({
    type,
    code,
    details,
    title: meta?.title,
    ticketId: meta?.ticketId,
    actionUrl: meta?.actionUrl,
    actionText: meta?.actionText,
    location: meta?.location,
    ipAddress: meta?.ipAddress,
  });

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'DIVA Security <concierge@diva-core.com>',
      to: [email],
      subject: rendered.subject,
      html: rendered.html,
      text: rendered.text,
    }),
  });

  const detail = await res.text().catch(() => '');
  return { ok: res.ok, status: res.status, detail };
}

export async function handleAuthNotification(request: Request, env: any): Promise<Response> {
  try {
    const body = (await request.json()) as {
      email?: string;
      type?: EmailType;
      code?: string;
      details?: string;
      title?: string;
      ticketId?: string;
      actionUrl?: string;
      actionText?: string;
    };

    const email = String(body.email || '').trim().toLowerCase();
    const type = body.type;

    if (!email || !type) {
      return new Response(
        JSON.stringify({ success: false, error: 'Email and notification type are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const generatedCode = body.code || (type === 'OTP' ? generateSecureOtp() : undefined);
    const result = await sendDivaSecurityMail(env, email, type, generatedCode, body.details, {
      title: body.title,
      ticketId: body.ticketId,
      actionUrl: body.actionUrl,
      actionText: body.actionText,
    });

    return new Response(
      JSON.stringify({
        success: result.ok,
        status: result.status,
        detail: result.ok ? undefined : result.detail,
      }),
      { status: result.status, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({ success: false, error: err?.message || 'INTERNAL_ERROR' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

