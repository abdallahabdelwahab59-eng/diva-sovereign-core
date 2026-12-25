export type EmailType =
  | 'OTP'
  | 'SECURITY_ALERT'
  | 'WELCOME'
  | 'API_KEY_EVENT'
  | 'BILLING_INVOICE'
  | 'QUOTA_WARNING'
  | 'SUPPORT_TICKET'
  | 'CSAT_SURVEY'
  | 'SYSTEM_NOTICE'
  | 'CUSTOM';

export interface EmailPayload {
  type: EmailType;
  title?: string;
  code?: string;
  details?: string;
  actionUrl?: string;
  actionText?: string;
  ticketId?: string;
  location?: string;
  ipAddress?: string;
}

export interface EnterpriseEnv {
  RESEND_API_KEY?: string;
  BRAND_NAME?: string;
  SECURITY_DOMAIN?: string;
}

export class DivaEmailFactory {
  private readonly brandName: string;
  private readonly domain: string;

  constructor(env: EnterpriseEnv = {}) {
    this.brandName = this.escapeHtml(env.BRAND_NAME || 'DIVA Sovereign Core');
    this.domain = this.escapeHtml(env.SECURITY_DOMAIN || 'diva-core.com');
  }

  /**
   * تهريب جميع النصوص الديناميكية لمنع حقن HTML/XSS بشكل صارم
   */
  private escapeHtml(value: unknown): string {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * التحقق من أن أي رابط إجراء يستخدم بروتوكول https:// فقط
   */
  private sanitizeUrl(url?: string): string | null {
    if (!url) return null;
    try {
      const parsed = new URL(url.trim());
      if (parsed.protocol !== 'https:') return null;
      return this.escapeHtml(parsed.toString());
    } catch {
      return null;
    }
  }

  /**
   * فحص صارم للرمز ومنع أي قيمة افتراضية وهمية
   */
  private validateOtpCode(code?: string): string {
    const clean = String(code || '').trim();
    if (!/^\d{6}$/.test(clean)) {
      throw new Error('SECURITY_VIOLATION: Valid 6-digit OTP code is strictly required.');
    }
    return clean;
  }

  /**
   * توليد قالب إيميل حتمي (Deterministic) وسريع بدون أي استدعاءات LLM
   */
  public async renderSecurely(payload: EmailPayload): Promise<{ subject: string; html: string; text: string }> {
    const safeTitle = this.escapeHtml(payload.title || '');
    const safeDetails = this.escapeHtml(payload.details || '');
    const safeTicketId = this.escapeHtml(payload.ticketId || '');
    const safeActionText = this.escapeHtml(payload.actionText || 'Open Dashboard');
    const safeActionUrl = this.sanitizeUrl(payload.actionUrl);
    const safeLocation = this.escapeHtml(payload.location || '');
    const safeIp = this.escapeHtml(payload.ipAddress || '');

    let subject = '';
    let bodyHtml = '';
    let textBody = '';

    switch (payload.type) {
      case 'OTP': {
        const otp = this.validateOtpCode(payload.code);
        subject = `${otp} is your ${this.brandName} verification code`;
        textBody =
          `We received a request${safeLocation ? ` from ${safeLocation}` : ''} to verify your ${this.brandName} account.\n\n` +
          `Use this code:\n${otp}\n\n` +
          `This code expires in 5 minutes. If you did not request this, you can safely ignore this email.`;

        bodyHtml = `
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#111111;">
            We received a request${safeLocation ? ` from <strong>${safeLocation}</strong>` : ''} to verify your identity on <strong>${this.brandName}</strong>. Use this code:
          </p>
          <div style="margin:24px 0;padding:18px 20px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:8px;text-align:left;">
            <span style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:32px;font-weight:700;color:#000000;letter-spacing:2px;display:inline-block;">${otp}</span>
          </div>
          <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#52525B;">
            This code expires in <strong>5 minutes</strong>. Never share this code with anyone.
          </p>
          ${safeIp ? `<p style="margin:0;font-size:12px;color:#71717A;">Request IP: ${safeIp}</p>` : ''}
        `;
        break;
      }

      case 'SECURITY_ALERT': {
        subject = safeTitle || `[Security Alert] Account credentials updated — ${this.brandName}`;
        textBody =
          `${safeDetails || 'Your password or two-factor authentication settings were updated and all previous active sessions were revoked.'}\n\n` +
          `If you did not perform this action, contact security@${this.domain} immediately.`;

        bodyHtml = `
          <p style="margin:0 0 12px;font-size:13px;font-weight:700;text-transform:uppercase;letter-spacing:0.8px;color:#000000;">
            Security Alert
          </p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#111111;">
            ${safeDetails || 'Your account password or 2FA configuration was recently changed. All previous active sessions have been revoked for your protection.'}
          </p>
          ${safeIp || safeLocation ? `
            <div style="margin:16px 0;padding:12px 16px;background:#F4F4F5;border:1px solid #E4E4E7;border-radius:6px;font-size:13px;color:#27272A;">
              ${safeLocation ? `<div><strong>Location:</strong> ${safeLocation}</div>` : ''}
              ${safeIp ? `<div><strong>IP Address:</strong> ${safeIp}</div>` : ''}
            </div>
          ` : ''}
          <p style="margin:16px 0 0;font-size:13px;line-height:1.6;color:#52525B;">
            If you did not authorize this change, please contact <a href="mailto:security@${this.domain}" style="color:#000000;font-weight:600;">security@${this.domain}</a> immediately.
          </p>
        `;
        break;
      }

      case 'SUPPORT_TICKET': {
        const ticketRef = safeTicketId || 'DIVA-TICKET';
        subject = safeTitle || `[${ticketRef}] Support Update — ${this.brandName}`;
        textBody = `##- Please type your reply above this line -##\n\n${safeDetails}\n\nReference: [${ticketRef}]`;

        bodyHtml = `
          <p style="margin:0 0 20px;font-size:11px;color:#A1A1AA;border-bottom:1px solid #E4E4E7;padding-bottom:10px;">
            ##- Please type your reply above this line -##
          </p>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.65;color:#111111;white-space:pre-line;">
            ${safeDetails}
          </p>
          ${safeActionUrl ? `
            <p style="margin:24px 0 0;">
              <a href="${safeActionUrl}" style="display:inline-block;background:#000000;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:6px;">
                ${safeActionText}
              </a>
            </p>
          ` : ''}
          <p style="margin:24px 0 0;font-size:12px;color:#71717A;font-family:ui-monospace,monospace;">
            [${ticketRef}]
          </p>
        `;
        break;
      }

      default: {
        subject = safeTitle || `${this.brandName} Notification`;
        textBody = safeDetails || 'A new event occurred on your account.';
        bodyHtml = `
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#111111;white-space:pre-line;">
            ${safeDetails || 'A new event occurred on your account.'}
          </p>
          ${safeActionUrl ? `
            <p style="margin:24px 0 0;">
              <a href="${safeActionUrl}" style="display:inline-block;background:#000000;color:#FFFFFF;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:6px;">
                ${safeActionText}
              </a>
            </p>
          ` : ''}
        `;
        break;
      }
    }

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1.0">
  <title>${subject}</title>
</head>
<body style="margin:0;padding:32px 16px;background-color:#FFFFFF;color:#111111;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <div style="max-width:560px;margin:0 auto;border:1px solid #E4E4E7;border-radius:10px;overflow:hidden;background:#FFFFFF;">
    <div style="padding:24px 28px;border-bottom:1px solid #E4E4E7;">
      <span style="font-size:15px;font-weight:700;letter-spacing:0.6px;color:#000000;">${this.brandName}</span>
    </div>
    <div style="padding:28px;">
      ${bodyHtml}
    </div>
    <div style="padding:18px 28px;border-top:1px solid #E4E4E7;background:#FAFAFA;font-size:12px;color:#71717A;line-height:1.5;">
      This email was sent by ${this.brandName} (<a href="https://${this.domain}" style="color:#52525B;text-decoration:none;">${this.domain}</a>).
    </div>
  </div>
</body>
</html>`;

    return { subject, html, text: textBody };
  }
}

