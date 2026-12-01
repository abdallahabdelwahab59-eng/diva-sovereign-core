export async function sendInstantAlert(env: any, alertType: string, details: any) {
  try {
    const timestamp = new Date().toISOString();
    const alertPayload = {
      type: alertType,
      details: details,
      timestamp: timestamp
    };

    // 1. التخزين الفوري في جدول system_vault بقاعدة بيانات D1
    if (env.DB) {
      await env.DB.prepare(`
        INSERT INTO system_vault (key_name, key_value, created_at) 
        VALUES (?, ?, datetime('now'))
      `).bind(`ALERT_${alertType}_${Date.now()}`, JSON.stringify(alertPayload)).run();
    }

    // 2. إرسال الإشعار عبر البريد الإلكتروني (إذا تم توفير إعدادات البريد في البيئة)
    const adminEmail = env.ADMIN_EMAIL || "abdallahabdelwahab59@gmail.com"; // إيميلك الشخصي
    
        if (env.RESEND_API_KEY) {
      const resendResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: "DIVA Core Security <onboarding@resend.dev>",
          to: [adminEmail],
          subject: `🚨 تنبيه حي من DIVA Core: ${alertType}`,
          html: `
            <div dir="rtl" style="font-family: Arial, sans-serif; padding: 20px;">
              <h2 style="color: #2c3e50;">🛡️ تقرير تشغيلي وأمني من DIVA Core</h2>
              <p><strong>نوع الحدث:</strong> ${alertType}</p>
              <p><strong>التوقيت:</strong> ${timestamp}</p>
              <hr/>
              <p style="font-size: 12px; color: #7f8c8d;">التنبيه أوتوماتيكياً بواسطة سحابة DIVA</p>
            </div>
          `
        })
      });

      const resendData = await resendResponse.json();
      console.log("Resend Direct Result:", JSON.stringify(resendData));
    }


    return true;
  } catch (error) {
    console.error("Alert & Email Dispatch Error:", error);
    return false;
  }
}

