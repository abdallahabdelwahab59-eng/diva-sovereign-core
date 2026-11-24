// features/emailMasterTemplate.ts

export interface EmailPayload {
  type: 'OTP' | 'SECURITY_ALERT' | 'SYSTEM_NOTICE' | 'WELCOME' | 'CUSTOMER_SUPPORT' | 'CUSTOM';
  title?: string;
  code?: string;
  details?: string;
  actionUrl?: string;
  actionText?: string;
  ticketId?: string;
  targetLanguage?: string; // لدعم محرك اللغات والتوطين
  theme?: {
    primaryColor?: string;
    accentColor?: string;
    badgeText?: string;
  };
}

export interface EnterpriseEnv {
  RESEND_API_KEY?: string;
  BRAND_NAME?: string;
  BRAND_COLOR?: string;
  SECURITY_DOMAIN?: string;
  AI?: any; // Cloudflare Workers AI Binding لنموذج الذكاء الاصطناعي العسكري
}

export class DivaEmailFactory {
  private env: EnterpriseEnv;

  constructor(env: EnterpriseEnv) {
    this.env = env;
  }

  /**
   * قاعدة الفحص العسكري الصارم ونظام الذكاء الاصطناعي لتنقية النصوص وتوطينها
   */
  private async enforceMilitaryAIInspectionAndLocalization(payload: EmailPayload): Promise<{ title: string; details: string }> {
    let refinedTitle = payload.title || "Secure Enterprise Notification";
    let refinedDetails = payload.details || "System event successfully triggered under sovereign protocols.";

    // 1. الفحص العسكري الصارم لرفض أي حمولة مريبة (Zero-Trust Payload Scrubbing)
    const dangerousPatterns = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>|javascript:|onerror\s*=|onload\s*=/gi;
    if (dangerousPatterns.test(refinedTitle) || dangerousPatterns.test(refinedDetails)) {
      throw new Error("MILITARY_SECURITY_BREACH_DETECTED: Malicious payload injected into email parameters. Action blocked.");
    }

    // 2. استخدام ذكاء اصطناعي متخصص (Workers AI) لصياغة وتوطين النصوص بروح الشركات المليارية
    if (this.env.AI && payload.targetLanguage && payload.targetLanguage !== 'en') {
      try {
        const aiPrompt = `Translate and culturally adapt this enterprise notification into "${payload.targetLanguage}", maintaining a strict corporate, luxurious and secure military tone. Title: "${refinedTitle}". Details: "${refinedDetails}". Return JSON format with keys: "title" and "details".`;
        
        const aiResponse = await this.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fast-fp8', {
          messages: [
            { role: "system", content: "You are a strict sovereign military AI localization agent. Output valid JSON only." },
            { role: "user", content: aiPrompt }
          ],
          temperature: 0.1
        });

        const parsedAI = JSON.parse(aiResponse.response || "{}");
        if (parsedAI.title) refinedTitle = parsedAI.title;
        if (parsedAI.details) refinedDetails = parsedAI.details;
      } catch (e) {
        // في حال فشل الذكاء الاصطناعي، يتم الاعتماد على النصوص الأصلية المؤمّنة لضمان عدم توقف النظام
      }
    }

    return { title: refinedTitle, details: refinedDetails };
  }

  public async renderSecurely(payload: EmailPayload): Promise<{ subject: string; html: string; subtitle: string }> {
    // تنفيذ الفحص العسكري والذكاء الاصطناعي قبل التوليد النهائي
    const secureContent = await this.enforceMilitaryAIInspectionAndLocalization(payload);

    const brandName = this.env.BRAND_NAME || 'DIVA CORE';
    const domain = this.env.SECURITY_DOMAIN || 'diva-core.com';
    const primaryColor = payload.theme?.primaryColor || this.env.BRAND_COLOR || '#f97316'; // برتقالي سيادي فاخر افتراضياً
    const badgeText = payload.theme?.badgeText || 'SOVEREIGN MILITARY-GRADE GATEWAY';

    let subject = "";
    let subtitle = "Identity, Authorization & Enterprise Operations";
    let bodyContent = "";

    switch (payload.type) {
      case 'OTP':
        subject = `${brandName} // Cryptographic Authorization Code`;
        subtitle = "Secure Edge Authentication Protocol";
        bodyContent = `
          <div style="background: rgba(249, 115, 22, 0.05); border: 1px dashed ${primaryColor}; border-radius: 6px; padding: 14px 18px; margin-bottom: 24px;">
            <p style="margin: 0; color: #cbd5e1; font-size: 13px; line-height: 1.5;">
              🔐 <strong style="color: #ffffff;">Secure Session Initialization:</strong> You have requested cryptographic verification for your <span style="color: ${primaryColor};">${brandName}</span> institutional node.
            </p>
          </div>
          <p style="margin-bottom: 20px; color: #94a3b8; font-size: 14px;">
            Input the encrypted token below into your terminal or dashboard interface:
          </p>
          <div style="background: linear-gradient(135deg, #0f172a 100%, #090d16 0%); border: 1px solid #334155; border-left: 5px solid ${primaryColor}; border-radius: 10px; text-align: center; padding: 28px 16px; margin: 30px 0; box-shadow: 0 10px 25px rgba(0,0,0,0.5), inset 0 2px 6px rgba(255,255,255,0.05);">
            <span style="font-family: 'Fira Code', Consolas, 'Courier New', Courier, monospace; font-size: 36px; font-weight: 900; color: #ffffff; letter-spacing: 10px; white-space: nowrap; display: inline-block; text-shadow: 0 0 15px rgba(249,115,22,0.4);">${payload.code || '884920'}</span>
          </div>
          <p style="font-size: 12px; line-height: 1.6; color: #64748b; margin-top: 24px; border-top: 1px solid #1e293b; pt: 16px;">
            ⚠️ <strong style="color: #94a3b8;">Security Note:</strong> This token is cryptographically bound to your hardware/session footprint and expires in 5 minutes. Never share this code with anyone.
          </p>
        `;
        break;

      case 'CUSTOMER_SUPPORT':
        subject = secureContent.title || `${brandName} // Enterprise Support Dispatch [${payload.ticketId || 'DIVA-TICK'}]`;
        subtitle = "Client Success & Sovereign Engineering Command";
        bodyContent = `
          <div style="background: rgba(59, 130, 246, 0.05); border: 1px dashed #3b82f6; border-radius: 6px; padding: 14px 18px; margin-bottom: 24px;">
            <p style="margin: 0; color: #cbd5e1; font-size: 13px;">
              🛡️ <strong style="color: #ffffff;">Priority Case Assigned:</strong> Your enterprise infrastructure request is being actively handled by our tier-1 architects.
            </p>
          </div>
          <p style="margin-bottom: 20px; color: #94a3b8; font-size: 14px;">
            Hello, <strong style="color: #ffffff;">Valued Institutional Partner</strong>,
          </p>
          <div style="background: linear-gradient(135deg, #111827 0%, #090d16 100%); border: 1px solid #334151; border-left: 5px solid ${primaryColor}; border-radius: 10px; padding: 24px; margin: 24px 0; box-shadow: 0 8px 20px rgba(0,0,0,0.4);">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
              <span style="font-size: 11px; color: ${primaryColor}; text-transform: uppercase; letter-spacing: 2px; font-weight: 800;">
                Ticket Reference #${payload.ticketId || 'DIVA-MIL-9921'}
              </span>
              <span style="background: rgba(16, 185, 129, 0.1); color: #34d399; font-size: 10px; padding: 3px 8px; border-radius: 4px; font-weight: 700;">VERIFIED SECURE</span>
            </div>
            <div style="font-size: 13px; color: #e2e8f0; line-height: 1.7; font-family: inherit;">
              ${secureContent.details}
            </div>
          </div>
          ${payload.actionUrl ? `
            <div style="margin: 35px 0; text-align: center;">
              <a href="${payload.actionUrl}" style="background: linear-gradient(135deg, ${primaryColor} 0%, #c2410c 100%); color: #ffffff; padding: 14px 32px; border-radius: 8px; font-size: 13px; font-weight: 700; text-decoration: none; display: inline-block; box-shadow: 0 6px 20px rgba(249,115,22,0.4); text-transform: uppercase; letter-spacing: 1px;">${payload.actionText || 'Access Command Center'}</a>
            </div>
          ` : ''}
          <p style="font-size: 12px; line-height: 1.6; color: #64748b; margin-top: 24px; border-top: 1px solid #1e293b; padding-top: 16px;">
            Direct inquiries can be addressed by replying directly to this encrypted communication thread.
          </p>
        `;
        break;

      default:
        subject = `${brandName} // Sovereign System Notification`;
        subtitle = "Autonomous Infrastructure Operations";
        bodyContent = `
          <div style="background: linear-gradient(135deg, #111827 0%, #090d16 100%); border: 1px solid #334151; border-left: 5px solid ${primaryColor}; border-radius: 10px; padding: 24px; margin: 20px 0;">
            <p style="color: #e2e8f0; font-size: 14px; line-height: 1.6; margin: 0;">${secureContent.details}</p>
          </div>
        `;
    }

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${subject}</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #030712; color: #e2e8f0; padding: 50px 20px; margin: 0;">
        <div style="max-width: 600px; margin: 0 auto; background: #0b0f19; border: 1px solid #1f2937; border-radius: 12px; overflow: hidden; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.8);">
          <!-- Top Accent Glow Bar -->
          <div style="height: 5px; background: linear-gradient(90deg, ${primaryColor}, #3b82f6, #8b5cf6);"></div>
          
          <!-- Header Section -->
          <div style="background: #0f172a; padding: 35px 40px; border-bottom: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
            <div>
              <span style="font-size: 24px; font-weight: 900; letter-spacing: 3px; color: #ffffff; text-transform: uppercase;">${brandName}</span>
              <span style="display: block; font-size: 11px; color: ${primaryColor}; text-transform: uppercase; letter-spacing: 3px; margin-top: 8px; font-weight: 700;">${subtitle}</span>
            </div>
          </div>

          <!-- Main Body Content -->
          <div style="padding: 45px 40px; font-size: 14px; line-height: 1.7; color: #cbd5e1;">
            ${bodyContent}
          </div>

          <!-- Footer Section -->
          <div style="background: #070a13; border-top: 1px solid #1e293b; padding: 30px 40px; text-align: center;">
            <p style="font-size: 11px; color: #64748b; margin: 0; font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px;">${brandName} Autonomous Sovereign Infrastructure</p>
            <div style="margin-top: 15px; font-size: 10px; color: #475569; text-transform: uppercase; letter-spacing: 2px;">
              <span style="color: ${primaryColor}; font-weight: bold;">${domain}</span> &bull; <span>${badgeText}</span>
            </div>
            <div style="margin-top: 20px; font-size: 9px; color: #334155;">
              Encrypted & Inspected by Military-Grade Zero-Trust Engine. Confidentiality Assured.
            </div>
          </div>
        </div>
      </body>
      </html>
    `;

    return { subject, html, subtitle };
  }
}

