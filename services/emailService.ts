export interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
  apiKey: string;
}

export async function sendOutgoingEmail({ to, subject, html, apiKey }: SendEmailParams) {
  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'DIVA Concierge <concierge@diva-core.com>',
        to: [to],
        subject: subject,
        html: html
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      console.error(`[Email Send Error]: ${errorData}`);
      return false;
    }

    console.log(`[Email Sent Successfully] To: ${to}`);
    return true;
  } catch (error: any) {
    console.error(`[Email Service Exception]: ${error.message}`);
    return false;
  }
}
export async function handleAiSupportEmail(request: Request, env: any): Promise<Response> {
    try {
        const body: any = await request.json();
        const { to, subject, message } = body;

        if (!to || !subject || !message) {
            return new Response(JSON.stringify({ error: "Missing required email parameters" }), {
                status: 400,
                headers: { "Content-Type": "application/json" }
            });
        }

        const sent = await sendOutgoingEmail({
            to,
            subject,
            html: `<p>${message}</p>`,
            apiKey: env.RESEND_API_KEY || ""
        });

        return new Response(JSON.stringify({ success: sent }), {
            status: sent ? 200 : 500,
            headers: { "Content-Type": "application/json" }
        });
    } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
}
