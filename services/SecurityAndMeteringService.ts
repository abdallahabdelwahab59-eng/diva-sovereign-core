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
