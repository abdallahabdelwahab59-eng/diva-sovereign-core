export function buildUnifiedPartnerLedgerHTML(origin: string, pId: string, s: any, p: any, curL: "ar" | "en", pEm = ""): string {
  const isAr = curL === "ar";
  const clicks = Number(s.verifiedClicks || 0);
  const sales = Number(p.verifiedSalesCount || 0);
  const escrow = Number(s.escrowHoldUsd || 0);
  const cleared = Number(s.clearedUsd || 0);
  const convRate = clicks > 0 ? ((sales / clicks) * 100).toFixed(1) + "%" : "0.0%";
  const avgSettle = sales > 0 ? "$" + ((escrow + cleared) / sales).toFixed(2) : "$0.00";

  const now = new Date();
  const nextMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  const nextPayoutStr = nextMonth.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

  const savedPayout = String(p.payoutMethod || s.payoutMethod || "").trim();
  const statusVal = savedPayout
    ? (isAr ? "نشط (" + savedPayout + ")" : "Active (" + savedPayout + ")")
    : (isAr ? "غير معتمدة (يرجى الإعداد أدناه)" : "Setup Required (Configure Below)");

  const lblNext = isAr ? "موعد الصرف القادم:" : "Next Auto-Payout:";
  const lblClicks = isAr ? "النقرات المؤكدة:" : "Verified Clicks:";
  const lblStatus = isAr ? "حالة المستحقات:" : "Payout Status:";
  const botTitle = isAr ? "تكامل بوتات الشركاء ووكلاء الذكاء الاصطناعي (API & MCP)" : "PARTNER BOT & AI AGENT INTEGRATION";
  const botSub = isAr ? "استخدم نقطة الاتصال التالية لربط بوت تيليجرام أو وكيلك الذكي وجلب كتالوج المنتجات وروابط الإحالة تلقائياً." : "Connect your Telegram bot or autonomous AI agent to fetch live product catalogs with your embedded attribution ID.";

  const copySvg = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`;

  const prodsHtml = (p.productsToPromote || []).slice(0, 10).map((x: any, idx: number) => {
    const commVal = Number(x.yourCommissionUsd || 0).toLocaleString("en-US");
    const inpId = "prod_ref_" + idx;
    return `<div style="background:#0a0f1d;border:1px solid rgba(148,163,184,0.18);border-radius:10px;padding:14px;margin-bottom:10px;font-family:monospace;">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <a href="/product?id=${encodeURIComponent(x.productId)}&ref=${encodeURIComponent(pId)}&lang=${curL}" style="color:#f8fafc;font-size:12.5px;font-weight:700;text-decoration:none;border-bottom:1px dashed rgba(56,189,248,0.5);">${x.productName}</a>
        <span dir="ltr" style="unicode-bidi:isolate;background:#060913;border:1px solid rgba(148,163,184,0.2);padding:3px 9px;border-radius:6px;font-size:11.5px;display:inline-flex;align-items:center;gap:5px;">
          <b style="color:#34d399;">+$${commVal}</b>
          <span style="color:#94a3b8;">(${x.activeCommissionRate})</span>
        </span>
      </div>
      <div dir="ltr" style="position:relative;display:flex;align-items:center;">
        <input id="${inpId}" type="text" readonly value="${x.readyMarketingLink}" style="width:100%;background:#060913;padding:10px 42px 10px 11px;border-radius:7px;border:1px solid rgba(148,163,184,0.16);font-size:11px;color:#cbd5e1;font-family:monospace;margin:0;">
        <button type="button" onclick="divaCopy('${inpId}',this)" title="Copy" style="position:absolute;right:6px;padding:6px;border-radius:6px;background:#0f172a;border:1px solid rgba(148,163,184,0.24);color:#94a3b8;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s ease;">${copySvg}</button>
      </div>
    </div>`;
  }).join("");

  const curlCmd = `curl -X POST ${origin}/api/affiliate -H "Content-Type: application/json" -d '{"action":"LIST_PRODUCTS","affiliate_id":"${pId}"}'`;

  return `<div class="res" style="background:#0a0f1d;border:1px solid rgba(148,163,184,0.2);">
    <div style="padding:16px;border-radius:10px;background:#060913;border:1px solid rgba(148,163,184,0.18);font-size:12px;margin-bottom:14px;">
      <div dir="ltr" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.12);font-family:monospace;">
        <span style="color:#94a3b8;letter-spacing:0.5px;font-size:11px;">SOVEREIGN FINANCIAL LEDGER</span>
        <span style="display:inline-flex;align-items:center;gap:7px;background:#0a0f1d;border:1px solid rgba(148,163,184,0.22);color:#34d399;padding:4px 10px;border-radius:6px;font-size:10.5px;font-weight:700;">
          <span class="dot-green"></span>SETTLEMENT: ACTIVE
        </span>
      </div>
      <div dir="ltr" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px;text-align:left;font-family:monospace;">
        <div style="padding:12px;border-radius:8px;background:#0a0f1d;border:1px solid rgba(148,163,184,0.16);">
          <div style="font-size:10px;color:#64748b;margin-bottom:4px;">PENDING ESCROW (14D)</div>
          <div style="color:#f8fafc;font-size:14.5px;font-weight:700;">$${escrow.toFixed(2)} USD</div>
        </div>
        <div style="padding:12px;border-radius:8px;background:#0a0f1d;border:1px solid rgba(148,163,184,0.16);">
          <div style="font-size:10px;color:#64748b;margin-bottom:4px;">CLEARED &amp; READY</div>
          <div style="color:#34d399;font-size:14.5px;font-weight:700;">$${cleared.toFixed(2)} USD</div>
        </div>
      </div>
      <div dir="ltr" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 0;border-top:1px solid rgba(148,163,184,0.12);font-family:monospace;font-size:11px;color:#94a3b8;">
        <div>Conversion Rate: <strong style="color:#f8fafc;">${convRate}</strong></div>
        <div style="text-align:right;">Avg. Settlement: <strong style="color:#38bdf8;">${avgSettle}</strong></div>
      </div>
      <div style="padding-top:10px;border-top:1px solid rgba(148,163,184,0.12);font-size:11.5px;color:#94a3b8;display:flex;flex-direction:column;gap:8px;">
        <div style="display:flex;justify-content:space-between;align-items:center;"><span>${lblNext}</span><strong dir="ltr" style="font-family:monospace;color:#f8fafc;">${nextPayoutStr}</strong></div>
        <div style="display:flex;justify-content:space-between;align-items:center;"><span>${lblClicks}</span><strong dir="ltr" style="font-family:monospace;color:#f8fafc;">${clicks}</strong></div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;padding-top:8px;border-top:1px solid rgba(148,163,184,0.08);"><span>${lblStatus}</span><span style="color:${savedPayout ? "#34d399" : "#fbbf24"};font-weight:600;">${statusVal}</span></div>
      </div>
      <div style="margin-top:12px;padding-top:12px;border-top:1px solid rgba(148,163,184,0.12);">
        <div style="font-size:11.5px;font-weight:700;color:#cbd5e1;margin-bottom:8px;">${isAr ? "وسيلة استلام الأرباح السيادية" : "Sovereign Payout Destination"}</div>
        <form novalidate method="POST" action="/partners/${curL}" style="display:flex;gap:8px;flex-wrap:wrap;">
          <input type="hidden" name="action" value="SET_PAYOUT">
          <input type="hidden" name="affiliate_id" value="${pId}">
          <input type="hidden" name="partner_email" value="${pEm}">
          <input name="payout_detail" placeholder="${isAr ? "مثال: Bank Wire (IBAN •••• 4892) أو USDT-TRC20" : "e.g., Stripe Connect (•••• 4892) or USDT-TRC20"}" style="flex:1;min-width:190px;margin:0;padding:9px 12px;font-size:12px;">
          <button type="submit" style="padding:9px 14px;border-radius:8px;background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.34);border:none;font-size:12px;font-weight:700;cursor:pointer;">${isAr ? "حفظ الوسيلة" : "Save Method"}</button>
        </form>
      </div>
    </div>

    <div dir="ltr" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding:10px 12px;border-radius:8px;background:#060913;border:1px solid rgba(148,163,184,0.18);font-family:monospace;font-size:11px;margin-bottom:12px;">
      <div style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;">
        <span style="color:#64748b;font-size:10px;">PARTNER:</span>
        <span style="color:#f8fafc;font-weight:700;">${pId}</span>
      </div>
      <div style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;">
        <span style="color:#64748b;font-size:10px;">TIER:</span>
        <span style="color:#34d399;background:rgba(6,78,59,0.28);padding:2px 8px;border-radius:5px;border:1px solid rgba(16,185,129,0.3);font-size:10.5px;">${p.partnerTier || "CERTIFIED_PARTNER_20%"}</span>
      </div>
    </div>

    ${prodsHtml}

    <div style="margin-top:14px;padding:16px;border-radius:10px;background:#060913;border:1px solid rgba(148,163,184,0.18);">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-bottom:10px;margin-bottom:10px;border-bottom:1px solid rgba(148,163,184,0.12);font-family:monospace;font-size:11px;">
        <span style="color:#f8fafc;font-weight:700;">${botTitle}</span>
        <span dir="ltr" style="display:inline-flex;align-items:center;gap:6px;color:#34d399;background:#0a0f1d;padding:4px 9px;border-radius:5px;border:1px solid rgba(148,163,184,0.22);font-size:10.5px;font-weight:700;"><span class="dot-green"></span>ZERO-TRUST MCP GATEWAY</span>
      </div>
      <div style="font-size:12px;color:#94a3b8;margin-bottom:10px;">${botSub}</div>
      <div dir="ltr" style="position:relative;display:flex;align-items:center;">
        <input id="bot_api_cmd" type="text" readonly value='${curlCmd}' style="width:100%;background:#0a0f1d;padding:11px 42px 11px 11px;border-radius:8px;border:1px solid rgba(148,163,184,0.16);color:#cbd5e1;font-family:monospace;font-size:11px;margin:0;">
        <button type="button" onclick="divaCopy('bot_api_cmd',this)" title="Copy API Command" style="position:absolute;right:6px;padding:6px;border-radius:6px;background:#0f172a;border:1px solid rgba(148,163,184,0.24);color:#94a3b8;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s ease;">${copySvg}</button>
      </div>
      <div dir="ltr" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-top:10px;padding-top:9px;border-top:1px solid rgba(148,163,184,0.12);font-family:monospace;font-size:10px;color:#94a3b8;">
        <span>SCOPE: <strong style="color:#38bdf8;">CATALOG_READ_ONLY</strong></span>
        <span>RATE-GUARD: <strong style="color:#34d399;">ACTIVE</strong></span>
        <span>ATTRIBUTION: <strong style="color:#e2e8f0;">SHA-256 LOCKED</strong></span>
      </div>
    </div>
  </div>`;
}
