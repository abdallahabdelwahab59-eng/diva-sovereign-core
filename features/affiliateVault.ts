import { buildUnifiedPartnerLedgerHTML } from "./affiliateLedgerUI";
function resolveVisitorLanguage(req: Request): "ar" | "en" {
  const u = new URL(req.url);
  if (u.pathname.endsWith("/ar") || u.searchParams.get("lang") === "ar") return "ar";
  if (u.pathname.endsWith("/en") || u.searchParams.get("lang") === "en") return "en";
  const cookie = req.headers.get("cookie") || "";
  if (cookie.includes("diva_lang=ar")) return "ar";
  if (cookie.includes("diva_lang=en")) return "en";
  const al = (req.headers.get("accept-language") || "").toLowerCase();
  return (al.startsWith("ar") || al.includes(",ar")) ? "ar" : "en";
}
import { renderAffiliatePortalHTML } from "./affiliatePortalUI";
async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function registerAffiliateCampaign(productId: string, tenantId: string, referralLink: string, env: any) {
  if (!env || !env.DB) return;
  try {
    const campaignId = 'camp_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
    await env.DB.prepare(
      "INSERT OR IGNORE INTO affiliate_campaigns (id, tenant_id, affiliate_id, product_id, campaign_name, referral_link, status) VALUES (?, ?, 'GLOBAL_SOVEREIGN_PARTNER', ?, ?, ?, 'ACTIVE')"
    ).bind(campaignId, tenantId || 'master', String(productId), 'Auto Campaign: ' + productId, referralLink).run();
  } catch (e) {}
}


    export async function handleAffiliateVault(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);
  const headers = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };
  const contentType = request.headers.get("content-type") || "";
  if (request.method === "GET" && url.searchParams.get("auto_load") === "1" && url.searchParams.get("prefill_id")) {
    const pId = url.searchParams.get("prefill_id") || "";
    const pEm = url.searchParams.get("prefill_email") || "";
    const curL = resolveVisitorLanguage(request);
    const [r1, r2] = await Promise.all([
      handleAffiliateVault(new Request(url.origin + "/api/affiliate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "PARTNER_STATS", affiliate_id: pId, partner_email: pEm }) }), env),
      handleAffiliateVault(new Request(url.origin + "/api/affiliate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "LIST_PRODUCTS", affiliate_id: pId }) }), env)
    ]);
    const s: any = await r1.json(), p: any = await r2.json();
    const box = buildUnifiedPartnerLedgerHTML(url.origin, pId, s, p, curL, pEm);
    return renderAffiliatePortalHTML(url.origin, "dash", box, curL, pId, pEm);
  }
  if (request.method === "GET" && request.headers.get("accept")?.includes("text/html")) {
    return renderAffiliatePortalHTML(url.origin, url.searchParams.get("tab") || "reg", "", resolveVisitorLanguage(request));
  }
  if (request.method === "POST" && contentType.includes("application/x-www-form-urlencoded")) {
    const fd = await request.formData();
    const act = String(fd.get("action") || "");
    const curL = resolveVisitorLanguage(request);
    if (!String(fd.get("partner_email") || "").includes("@")) {
      const msg = curL === "ar" ? "يرجى إدخال جميع الحقول المطلوبة بشكل صحيح." : "VALIDATION_REQUIRED: Please complete all required fields.";
      const box = "<div style=\"margin-top:16px;padding:12px 14px;border-radius:8px;background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.35);color:#fca5a5;font-size:12.5px;font-weight:600;\">" + msg + "</div>";
      return renderAffiliatePortalHTML(url.origin, act === "REGISTER_PARTNER" ? "reg" : "dash", box, curL);
    }
    if (act === "REGISTER_PARTNER") {
      const res = await handleAffiliateVault(new Request(url.origin + "/api/affiliate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "REGISTER_PARTNER", partner_name: fd.get("partner_name"), partner_email: fd.get("partner_email") }) }), env);
      const d: any = await res.json();
      const dashHref = "/partners/" + curL + "?tab=dash&auto_load=1&prefill_id=" + encodeURIComponent(d.affiliateId || "") + "&prefill_email=" + encodeURIComponent(String(fd.get("partner_email") || ""));
      const box = d.success ? `
<div style="margin-top:18px;padding:16px;border-radius:12px;background:#060913;border:1px solid rgba(148,163,184,0.2);">
  <div dir="ltr" style="display:flex;align-items:center;justify-content:space-between;padding-bottom:10px;margin-bottom:12px;border-bottom:1px solid rgba(148,163,184,0.12);font-family:monospace;font-size:11px;">
    <div style="display:inline-flex;align-items:center;gap:7px;color:#34d399;background:rgba(6,78,59,0.28);padding:4px 10px;border-radius:6px;border:1px solid rgba(16,185,129,0.3);">
      <span class="dot-green"></span><span style="font-weight:700;">ACTIVE • 20% TIER</span>
    </div>
    <span style="color:#64748b;font-size:10px;">VAULT-V5</span>
  </div>
  <div style="margin-bottom:12px;">
    <div dir="ltr" style="font-family:monospace;font-size:10.5px;color:#94a3b8;margin-bottom:5px;">PARTNER IDENTIFIER</div>
    <div dir="ltr" style="position:relative;display:flex;align-items:center;">
      <input id="reg_pid_inp" type="text" readonly value="${d.affiliateId}" style="width:100%;background:#0f172a;padding:10px 42px 10px 12px;border-radius:8px;border:1px solid rgba(148,163,184,0.16);font-family:monospace;font-size:13px;color:#38bdf8;margin:0;">
      <button type="button" onclick="divaCopy('reg_pid_inp',this)" title="Copy ID" style="position:absolute;right:6px;padding:6px;border-radius:6px;background:#060913;border:1px solid rgba(148,163,184,0.24);color:#94a3b8;cursor:pointer;display:flex;align-items:center;justify-content:center;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>
    </div>
  </div>
  <div style="margin-bottom:14px;">
    <div dir="ltr" style="font-family:monospace;font-size:10.5px;color:#94a3b8;margin-bottom:5px;">SOVEREIGN REFERRAL URL</div>
    <div dir="ltr" style="position:relative;display:flex;align-items:center;">
      <input id="reg_url_inp" type="text" readonly value="${url.origin}/ref/${d.affiliateId}" style="width:100%;background:#0f172a;padding:10px 42px 10px 12px;border-radius:8px;border:1px solid rgba(148,163,184,0.16);font-family:monospace;font-size:11.5px;color:#e2e8f0;margin:0;">
      <button type="button" onclick="divaCopy('reg_url_inp',this)" title="Copy Link" style="position:absolute;right:6px;padding:6px;border-radius:6px;background:#060913;border:1px solid rgba(148,163,184,0.24);color:#94a3b8;cursor:pointer;display:flex;align-items:center;justify-content:center;"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg></button>
    </div>
  </div>
  <a href="${dashHref}" style="display:block;text-align:center;padding:11px 14px;border-radius:8px;background:#1e293b;color:#f8fafc;border:1px solid rgba(148,163,184,0.34);font-size:12.5px;font-weight:700;text-decoration:none;">${curL === "ar" ? "الانتقال إلى كتالوج المنتجات وكشف الأرباح" : "Open Product Catalog & Live Ledger"}</a>
</div>` : `<div class="res" style="border-color:#f87171;color:#fca5a5">${d.error}</div>`;
      return renderAffiliatePortalHTML(url.origin, "reg", box, curL);
    }
    if (act === "SET_PAYOUT") {
      const id = String(fd.get("affiliate_id") || "").trim();
      const em = String(fd.get("partner_email") || "").trim();
      const detail = String(fd.get("payout_detail") || "").trim().slice(0, 80);
      if (id && detail && env?.DB) {
        await env.DB.prepare("UPDATE affiliate_partners SET payout_method = ? WHERE affiliate_id = ?").bind(detail, id).run().catch(() => {});
      }
      const [r1, r2] = await Promise.all([
        handleAffiliateVault(new Request(url.origin + "/api/affiliate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "PARTNER_STATS", affiliate_id: id, partner_email: em }) }), env),
        handleAffiliateVault(new Request(url.origin + "/api/affiliate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "LIST_PRODUCTS", affiliate_id: id }) }), env)
      ]);
      const s: any = await r1.json(), p: any = await r2.json();
      p.payoutMethod = detail;
      const box = buildUnifiedPartnerLedgerHTML(url.origin, id, s, p, curL, em);
      return renderAffiliatePortalHTML(url.origin, "dash", box, curL, id, em);
    }
    if (act === "PARTNER_DASHBOARD") {
      const id = String(fd.get("affiliate_id") || "").trim();
      const em = String(fd.get("partner_email") || "").trim();
      const [r1, r2] = await Promise.all([
        handleAffiliateVault(new Request(url.origin + "/api/affiliate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "PARTNER_STATS", affiliate_id: id, partner_email: em }) }), env),
        handleAffiliateVault(new Request(url.origin + "/api/affiliate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "LIST_PRODUCTS", affiliate_id: id }) }), env)
      ]);
      const s: any = await r1.json(), p: any = await r2.json();
      if (!s.success) return renderAffiliatePortalHTML(url.origin, "dash", `<div class="res" style="border-color:#f87171;color:#fca5a5">${s.error}</div>`, curL, id, em);
      const box = buildUnifiedPartnerLedgerHTML(url.origin, id, s, p, curL, em);
      return renderAffiliatePortalHTML(url.origin, "dash", box, curL, id, em);
    }
  }
  if (request.method !== "POST") {
    return new Response(JSON.stringify({ success: true, engine: "DIVA Military-Grade Affiliate Vault", interactivePortal: url.origin + "/partners" }, null, 2), { status: 200, headers });
  }
  try {
  const body: any = await request.json().catch(() => ({}));
    const action = (body.action || '').toUpperCase();

    if (action === 'LIST_PRODUCTS') {
      const affiliateId = (body.affiliate_id || '').trim();
      if (!affiliateId.startsWith('aff_')) {
        return new Response(JSON.stringify({ success: false, error: "VALID_AFFILIATE_ID_REQUIRED" }), { status: 400, headers });
      }
      const salesCountRes = await env.DB.prepare("SELECT COUNT(*) AS cnt FROM affiliate_ledger_secure WHERE affiliate_id = ?").bind(affiliateId).first().catch(() => ({ cnt: 0 }));
      const salesCount = Number(salesCountRes ? salesCountRes.cnt : 0);
      const dynamicRate = salesCount >= 15 ? 0.30 : salesCount >= 5 ? 0.25 : 0.20;
      const partnerTier = salesCount >= 15 ? "SOVEREIGN_AMBASSADOR_30%" : salesCount >= 5 ? "GROWTH_PARTNER_25%" : "CERTIFIED_PARTNER_20%";

      const { results: mfg } = await env.DB.prepare("SELECT target_engine AS id, commercial_name AS name, estimated_cost AS price FROM manufactured_modules ORDER BY created_at DESC LIMIT 50").all().catch(() => ({ results: [] }));
      const { results: cat } = await env.DB.prepare("SELECT id, name, price FROM diva_products ORDER BY created_at DESC LIMIT 50").all().catch(() => ({ results: [] }));

      const items = [...(mfg || []), ...(cat || [])].map(p => {
        const shareUrl = url.origin + "/ref/" + affiliateId + "?product=" + encodeURIComponent(p.id);
        return {
          productId: p.id,
          productName: p.name,
          priceUsd: Number(p.price || 0),
          activeCommissionRate: (dynamicRate * 100) + "%",
          yourCommissionUsd: Number((Number(p.price || 0) * dynamicRate).toFixed(2)),
          readyMarketingLink: shareUrl,
          autoPitchMessage: "Discover " + p.name + " powered by DIVA Core Sovereign Edge AI. Activate your 14-day enterprise pilot here: " + shareUrl
        };
      });

      return new Response(JSON.stringify({
        success: true,
        affiliateId,
        partnerTier,
        verifiedSalesCount: salesCount,
        availableProductsCount: items.length,
        productsToPromote: items
      }, null, 2), { status: 200, headers });
    }

    if (action === 'REGISTER_PARTNER') {
      const partnerName = (body.partner_name || '').trim();
      const partnerEmail = (body.partner_email || '').trim().toLowerCase();
      if (!partnerName || !partnerEmail || !partnerEmail.includes('@')) {
        return new Response(JSON.stringify({ success: false, error: "VALID_NAME_AND_EMAIL_REQUIRED" }), { status: 400, headers });
      }
      const existing: any = await env.DB.prepare("SELECT affiliate_id FROM affiliate_partners WHERE partner_email = ? LIMIT 1").bind(partnerEmail).first().catch(() => null);
      if (existing) {
        return new Response(JSON.stringify({ success: true, status: "PARTNER_ALREADY_REGISTERED", affiliateId: existing.affiliate_id, referralLink: 'https://diva-core.com' + existing.affiliate_id }), { status: 200, headers });
      }
      const emailDomain = partnerEmail.split('@')[1] || '';
      const randCode = Array.from(crypto.getRandomValues(new Uint8Array(6))).map(b => b.toString(16).padStart(2, '0')).join('');
      const affiliateId = 'aff_' + randCode;
      await env.DB.prepare("INSERT INTO affiliate_partners (affiliate_id, partner_name, partner_email, email_domain, ip_hash, commission_rate, status, created_at) VALUES (?, ?, ?, ?, ?, 0.20, 'ACTIVE', ?)")
        .bind(affiliateId, partnerName, partnerEmail, emailDomain, visitorIpHash, new Date().toISOString()).run();
      return new Response(JSON.stringify({ success: true, status: "PARTNER_PROVISIONED_SECURE", affiliateId, commissionRate: "20% Recurring", escrowHoldDays: 14, referralLink: 'https://diva-core.com' + affiliateId }, null, 2), { status: 201, headers });
    }

    if (action === 'PARTNER_STATS') {
      const affiliateId = (body.affiliate_id || '').trim();
      const partnerEmail = (body.partner_email || '').trim().toLowerCase();
      const partner: any = await env.DB.prepare("SELECT affiliate_id, partner_name FROM affiliate_partners WHERE affiliate_id = ? AND partner_email = ? LIMIT 1").bind(affiliateId, partnerEmail).first().catch(() => null);
      if (!partner) return new Response(JSON.stringify({ success: false, error: "UNAUTHORIZED_PARTNER_QUERY" }), { status: 401, headers });
      const clicksRes: any = await env.DB.prepare("SELECT COUNT(*) AS total FROM affiliate_clicks_secure WHERE affiliate_id = ?").bind(affiliateId).first().catch(() => ({ total: 0 }));
      const { results: commissions } = await env.DB.prepare("SELECT ledger_id, order_id, gross_amount_usd, commission_usd, status, release_at, sha256_proof FROM affiliate_ledger_secure WHERE affiliate_id = ? ORDER BY created_at DESC").bind(affiliateId).all().catch(() => ({ results: [] }));
      const totalEscrow = (commissions || []).filter((c: any) => c.status === 'ESCROW_HOLD_14D').reduce((sum: number, c: any) => sum + Number(c.commission_usd || 0), 0);
      return new Response(JSON.stringify({ success: true, partner: partner.partner_name, affiliateId: partner.affiliate_id, verifiedClicks: clicksRes ? clicksRes.total : 0, escrowHoldUsd: totalEscrow, ledgerEntries: commissions || [] }, null, 2), { status: 200, headers });
    }

    if (action === 'RECORD_VERIFIED_CONVERSION') {
      const providedMaster = (request.headers.get('x-master-token') || '').trim();
      const expectedMaster = (env.RADAR_SECRET_TOKEN || '').trim();
      if (!expectedMaster || providedMaster !== expectedMaster) {
        return new Response(JSON.stringify({ success: false, error: "CLASSIFIED_LEDGER_LOCK: Founder Master Token or Verified Webhook required." }), { status: 403, headers });
      }
      const affiliateId = (body.affiliate_id || '').trim();
      const clientEmail = (body.client_email || '').trim().toLowerCase();
      const clientTenantId = String(body.client_tenant_id || '1');
      const orderId = (body.order_id || '').trim();
      const grossAmountUsd = Number(body.gross_amount_usd || 0);
      if (!affiliateId || !clientEmail || !orderId || grossAmountUsd <= 0) {
        return new Response(JSON.stringify({ success: false, error: "MISSING_VERIFIED_ORDER_FIELDS" }), { status: 400, headers });
      }
      const partner: any = await env.DB.prepare("SELECT affiliate_id, partner_email, email_domain, commission_rate, status FROM affiliate_partners WHERE affiliate_id = ? LIMIT 1").bind(affiliateId).first().catch(() => null);
      if (!partner || partner.status !== 'ACTIVE') {
        return new Response(JSON.stringify({ success: false, error: "AFFILIATE_NOT_FOUND_OR_INACTIVE" }), { status: 404, headers });
      }
      const clientDomain = clientEmail.split('@')[1] || '';
      const publicProviders = ['gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com'];
      if (partner.partner_email === clientEmail || (!publicProviders.includes(clientDomain) && partner.email_domain === clientDomain)) {
        return new Response(JSON.stringify({ success: false, error: "SELF_REFERRAL_FRAUD_BLOCKED" }), { status: 403, headers });
      }
      const commissionUsd = Number((grossAmountUsd * Number(partner.commission_rate || 0.20)).toFixed(2));
      const now = new Date();
      const releaseDate = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();
      const ledgerId = 'led_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6);
      const sha256Proof = await sha256Hex(ledgerId + '|' + affiliateId + '|' + orderId + '|' + commissionUsd + '|DIVA_ESCROW');
      await env.DB.prepare("INSERT INTO affiliate_ledger_secure (ledger_id, affiliate_id, client_tenant_id, client_email, order_id, gross_amount_usd, commission_usd, status, release_at, sha256_proof, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'ESCROW_HOLD_14D', ?, ?, ?)")
        .bind(ledgerId, affiliateId, clientTenantId, clientEmail, orderId, grossAmountUsd, commissionUsd, releaseDate, sha256Proof, now.toISOString()).run();
      return new Response(JSON.stringify({ success: true, status: "COMMISSION_LOCKED_IN_14D_ESCROW", ledgerId, affiliateId, orderId, grossAmountUsd, calculatedCommissionUsd: commissionUsd, escrowReleaseAt: releaseDate, sha256Proof }, null, 2), { status: 201, headers });
    }

    return new Response(JSON.stringify({ success: false, error: "UNKNOWN_AFFILIATE_ACTION" }), { status: 400, headers });
  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers });
  }
}
