export function renderUnifiedCheckoutHtml(params: {
  planRaw: string;
  productRaw?: string;
  customPriceRaw?: string;
  cycleRaw?: string;
  cust: any;
  country: string;
  lang: string;
}): string {
  const isAr = params.lang === "ar";
  const currentPlan = String(params.cust?.plan || "FREE").toUpperCase();
  const isAlreadyActive = currentPlan !== "FREE" && currentPlan !== "" && (currentPlan === plan || !params.planRaw || params.planRaw === "GROWTH");
  const plan = String(params.planRaw || "GROWTH").toUpperCase();
  const product = String(params.productRaw || "").trim();
  const cycle = String(params.cycleRaw || "monthly").toLowerCase();

  const defaultPrices: Record<string, number> = {
    DEVELOPER: 29,
    GROWTH: 149,
    BUSINESS: 499,
    ENTERPRISE: 0
  };

  const parsedCustom = Number(params.customPriceRaw);
  const amount = Number.isFinite(parsedCustom) && parsedCustom > 0 ? parsedCustom : (defaultPrices[plan] ?? 149);
  const itemTitle = product
    ? (isAr ? `ترخيص مشروع / موديل: ${product}` : `Module License: ${product}`)
    : (isAr ? `باقة DIVA Core — ${plan}` : `DIVA Core — ${plan} Plan`);

  const cycleLabel = cycle === "annual"
    ? (isAr ? "سنوي" : "Annual")
    : cycle === "one_time"
      ? (isAr ? "دفعة واحدة" : "One-Time License")
      : (isAr ? "شهري" : "Monthly");

  const priceDisplay = amount > 0
    ? `$${amount} USD`
    : (isAr ? "تسعير مخصص حسب العقد" : "Custom Enterprise Quote");

  const orgName = params.cust?.org_name || (isAr ? "عميل مسجل" : "Registered Tenant");
  const email = params.cust?.email || "";

  return `<!doctype html><html lang="${isAr ? "ar" : "en"}" dir="${isAr ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${isAr ? "إتمام الاشتراك والفوترة — DIVA Core" : "Checkout & Billing — DIVA Core"}</title>
  
  <style>
    *{box-sizing:border-box}
    body{margin:0;background:#050507;color:#f4f4f5;font-family:system-ui,-apple-system,sans-serif;padding:20px}
    .wrap{max-width:520px;margin:16px auto;background:#0c0c10;border:1px solid #1f1f27;border-radius:14px;padding:24px}
    .kicker{font-size:10.5px;letter-spacing:1.5px;color:#38bdf8;font-weight:700}
    h1{font-size:19px;margin:6px 0 16px;color:#ffffff}
    .box{background:#121218;border:1px solid #27272e;border-radius:10px;padding:14px;margin-bottom:14px}
    .row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid #1f1f27;font-size:13px}
    .row:last-child{border-bottom:none}
    .lbl{color:#a1a1aa}
    .val{color:#ffffff;font-weight:600}
    .btn{width:100%;background:#ffffff;color:#050507;border:none;border-radius:9px;padding:12px 16px;font-size:13.5px;font-weight:700;cursor:pointer;margin-top:8px}
    .btn:disabled{opacity:0.6;cursor:not-allowed}
    .back{display:inline-block;margin-top:14px;color:#a1a1aa;font-size:12.5px;text-decoration:none}
    .msg{margin-top:12px;padding:10px 12px;border-radius:8px;font-size:12px;display:none;line-height:1.6}
  </style></head><body>
  <div class="wrap">
    <div class="kicker">DIVA SOVEREIGN BILLING</div>
    <h1>${isAr ? "ملخص الفوترة وتفعيل الاشتراك" : "Subscription & Module Checkout"}</h1>
    <div class="box">
      <div class="row"><span class="lbl">${isAr ? "المنظمة المستفيدة" : "Organization"}</span><span class="val">${orgName}</span></div>
      ${email ? `<div class="row"><span class="lbl">${isAr ? "البريد المعتمد" : "Billing Email"}</span><span dir="ltr" class="val">${email}</span></div>` : ""}
      <div class="row"><span class="lbl">${isAr ? "البند / الترخيص" : "Item / License"}</span><span class="val">${itemTitle}</span></div>
      <div class="row"><span class="lbl">${isAr ? "دورة الفوترة" : "Billing Cycle"}</span><span class="val">${cycleLabel}</span></div>
      <div class="row"><span class="lbl">${isAr ? "الإجمالي المستحق" : "Total Due"}</span><span dir="ltr" class="val" style="color:#10b981;font-size:15px;">${priceDisplay}</span></div>
    </div>
    ${isAlreadyActive ? `<div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.3);color:#10b981;padding:12px;border-radius:9px;font-size:13px;font-weight:700;text-align:center;margin-top:8px;">${isAr ? "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#10b981\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"vertical-align:middle;margin-inline-end:6px;\"><path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/><path d=\"m9 12 2 2 4-4\"/></svg>" + "اشتراكك مفعّل ونشط حالياً على باقة " + currentPlan : "<svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"#10b981\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" style=\"vertical-align:middle;margin-inline-end:6px;\"><path d=\"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z\"/><path d=\"m9 12 2 2 4-4\"/></svg>" + "Active Subscription: " + currentPlan + " Plan"}</div><a href="/workspace?lang=${params.lang}" class="btn" style="display:block;text-align:center;text-decoration:none;margin-top:10px;">${isAr ? "الدخول إلى لوحة التحكم والاستهلاك ←" : "Go to Workspace & Usage →"}</a>` : `<button id="pay-btn" type="button" class="btn" onclick="startPaddleCheckout()">${amount > 0 ? (isAr ? "المتابعة إلى بوابة الدفع الآمنة (Paddle)" : "Proceed to Secure Checkout (Paddle)") : (isAr ? "طلب عرض سعر وتفعيل مخصص" : "Request Custom Enterprise Quote")}</button>`}
    <div id="status-msg" class="msg"></div>
    <a class="back" href="/workspace?lang=${params.lang}&tab=pl">${isAr ? "← العودة إلى لوحة التحكم والباقات" : "← Back to Workspace & Plans"}</a>
  </div>
  <script>
    function showBox(text, isErr) {
      var msg = document.getElementById("status-msg");
      msg.style.display = "block";
      msg.style.background = isErr ? "rgba(239,68,68,0.08)" : "rgba(56,189,248,0.08)";
      msg.style.border = isErr ? "1px solid rgba(239,68,68,0.28)" : "1px solid rgba(56,189,248,0.25)";
      msg.style.color = isErr ? "#f87171" : "#38bdf8";
      msg.textContent = text;
    }
    async function startPaddleCheckout() {
      var btn = document.getElementById("pay-btn");
      btn.disabled = true;
      showBox(${JSON.stringify(isAr ? "جارٍ تجهيز جلسة الدفع الآمنة..." : "Initializing secure checkout session...")}, false);
      try {
        var res = await fetch("/api/billing/checkout-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ plan: ${JSON.stringify(plan)}, product: ${JSON.stringify(product)}, amount: ${amount}, cycle: ${JSON.stringify(cycle)} })
        });
        var data = await res.json();
        if (data.checkoutUrl) { window.location.href = data.checkoutUrl; return; }
        showBox(data.message || "Ready", !data.success);
      } catch (e) {
        showBox("Error: " + (e && e.message ? e.message : String(e)), true);
      }
      btn.disabled = false;
    }
  </script></body></html>`;
}
