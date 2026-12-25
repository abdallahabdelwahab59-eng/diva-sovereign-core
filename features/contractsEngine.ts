async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function buildLegalClauses(track: string, entityName: string, regNumber: string, amountUsd: number) {
  const isOnPrem = track === 'ON_PREMISE_EULA';
  const isPilot = track === 'PILOT_EVALUATION_14D';

  const title = isPilot
    ? "14-DAY TECHNICAL EVALUATION & PILOT AGREEMENT (AS-IS)"
    : isOnPrem
      ? "SOVEREIGN ON-PREMISE ENTERPRISE LICENSE AGREEMENT (EULA)"
      : "ENTERPRISE CLOUD SUBSCRIPTION AGREEMENT (MSA)";

  const clauses = [
    { num: "1", heading: "GRANT OF LICENSE & STRICT RESTRICTIONS", body: isPilot ? "Licensor (" + entityName + ") grants Client a revocable, non-exclusive, 14-day evaluation license (capped at 5,000 API requests) strictly for non-production technical testing. Reverse engineering or commercial resale is prohibited." : isOnPrem ? "Licensor (" + entityName + ", Reg: " + regNumber + ") grants Client a non-exclusive, non-transferable annual license to deploy the compiled DIVA Core container strictly on Client's designated, hardware-locked servers (Machine-ID bound). Copying, decompiling, or reverse engineering is strictly prohibited." : "Licensor (" + entityName + ", Reg: " + regNumber + ") grants Client a non-exclusive, non-transferable annual subscription to access DIVA Core Edge APIs within authorized scope quotas. Reverse engineering or credential sharing is prohibited." },
    { num: "2", heading: "DUAL INTELLECTUAL PROPERTY OWNERSHIP", body: "Licensor retains 100% exclusive ownership of all intellectual property rights, source code, algorithms, all current and future software modules, proprietary inference engines, APIs, and derivative improvements. Client retains 100% exclusive ownership of all Client Data and inputs processed through the system." },
    { num: "3", heading: "DATA SECURITY & ZERO-RETENTION COMPLIANCE", body: "System architecture enforces strict tenant isolation. When Client invokes 'X-Zero-Retention: true', payloads are processed exclusively in ephemeral Edge RAM and immediately purged, issuing a cryptographic SHA-256 Proof-of-Shredding receipt." },
    { num: "4", heading: "SERVICE LEVEL AGREEMENT (SLA) & REMEDIES", body: isPilot ? "Evaluation services are provided strictly 'AS-IS' without any uptime SLA or warranty." : isOnPrem ? "Licensor provides enterprise security patches and critical updates. Client is responsible for local server hardware availability." : "Licensor commits to 99.9% monthly Edge API availability. Client's sole remedy for verified SLA shortfall is service credit extensions, never cash refunds." },
    { num: "5", heading: "FEES, ANNUAL UPFRONT PAYMENT (NET 15) & NON-REFUNDABILITY", body: isPilot ? "Fee: $0.00 USD (14-Day Complimentary Technical Evaluation)." : "Total Annual Contract Value: $" + amountUsd.toLocaleString() + " USD, billed annually in advance. Payment is due via bank wire within fifteen (15) days (Net 15) of contract execution. Production licenses activate upon cleared funds. All fees are non-refundable and non-cancellable. Overdue balances accrue 1.5% monthly interest and trigger service suspension." },
    { num: "6", heading: "LIMITATION OF LIABILITY CAP", body: isPilot ? "LICENSOR'S TOTAL AGGREGATE LIABILITY SHALL NOT EXCEED ZERO DOLLARS ($0.00 USD)." : "LICENSOR'S TOTAL AGGREGATE LIABILITY ARISING OUT OF THIS AGREEMENT SHALL NOT EXCEED THE TOTAL FEES ACTUALLY PAID BY CLIENT IN THE TWELVE (12) MONTHS PRECEDING THE CLAIM. NEITHER PARTY SHALL BE LIABLE FOR INDIRECT OR CONSEQUENTIAL DAMAGES." },
    { num: "7", heading: "MUTUAL INDEMNIFICATION & AUDIT RIGHTS", body: "Licensor indemnifies Client against third-party IP infringement claims regarding DIVA Core software. Client indemnifies Licensor against claims arising from Client's data or unlawful usage. Licensor reserves the right to verify license compliance via cryptographic telemetry." },
    { num: "8", heading: "TERMINATION, POST-TERMINATION PURGE & CRCICA ARBITRATION", body: "Upon termination, Client's access ends immediately, and On-Premise Clients must permanently purge all container images within 5 business days. Any dispute shall be finally settled under the Arbitration Rules of the Cairo Regional Centre for International Commercial Arbitration (CRCICA) in Cairo, Egypt, in English or Arabic. In case of discrepancy between Arabic and English texts, the English text shall prevail. Electronic signatures recorded with SHA-256 hash, IP address, and UTC timestamp constitute legally binding execution." }
  ];
  return { title, clauses };
}

export async function createSovereignContract(env: any, params: any) {
  const entityName = (env?.LEGAL_ENTITY_NAME || "DIVA Core Technologies").trim();
  const regNumber = (env?.LEGAL_COMMERCIAL_REG || "EGYPT-CR-PENDING").trim();
  const amountUsd = Number(params.amountUsd || (params.track === 'ON_PREMISE_EULA' ? 25000 : params.track === 'ENTERPRISE_SAAS_MSA' ? 12000 : 0));
  const contractId = params.dealRef || ("CTR-" + Date.now().toString().slice(-7) + "-" + Math.random().toString(36).substring(2, 5).toUpperCase());
  const now = new Date();
  const daysValid = params.track === 'PILOT_EVALUATION_14D' ? 14 : 365;
  const expiresAt = new Date(now.getTime() + daysValid * 24 * 60 * 60 * 1000).toISOString();
  const legalDoc = buildLegalClauses(params.track, entityName, regNumber, amountUsd);
  const payloadStr = JSON.stringify({ contractId, track: params.track, licensor: { name: entityName, commercialReg: regNumber }, client: { companyName: params.companyName, email: params.clientEmail }, commercialTerms: { annualValueUsd: amountUsd, billingTerm: params.track === 'PILOT_EVALUATION_14D' ? "FREE_PILOT" : "ANNUAL_UPFRONT_NET_15" }, legalDocument: legalDoc });
  const initialSeal = await sha256Hex(contractId + "|" + params.clientEmail + "|" + payloadStr);
  const status = params.track === 'PILOT_EVALUATION_14D' ? 'ACTIVE_EVALUATION_PILOT' : 'AWAITING_CLIENT_ESIGNATURE';

  if (env?.DB) {
    await env.DB.prepare("INSERT OR REPLACE INTO diva_sovereign_contracts (contract_id, tenant_id, client_email, company_name, tier, status, contract_payload, crypto_seal, created_at, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(contractId, String(params.tenantId || '1'), params.clientEmail, params.companyName, params.track, status, payloadStr, initialSeal, now.toISOString(), expiresAt).run();
  }
  const portalUrl = ["https://", "diva-core.com", "/api/v1/contracts/portal?id=", contractId].join("");
  return { contractId, status, amountUsd, portalUrl, initialSeal };
}

export async function handleContractsEngine(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);
  const jsonHeaders = { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*' };
  const htmlHeaders = { 'Content-Type': 'text/html; charset=utf-8' };

  try {
    if (url.pathname.endsWith('/portal')) {
      const contractId = (url.searchParams.get('id') || '').trim();
      if (!contractId) return new Response("Contract ID required", { status: 400 });
      const rec: any = await env.DB.prepare("SELECT * FROM diva_sovereign_contracts WHERE contract_id = ? LIMIT 1").bind(contractId).first().catch(() => null);
      if (!rec) return new Response("Contract Not Found", { status: 404 });
      const parsed = JSON.parse(rec.contract_payload || '{}');

      if (request.method === 'POST') {
        if (rec.status === 'SIGNED_EXECUTED_ACTIVE') return new Response(JSON.stringify({ success: true, cryptoSeal: rec.crypto_seal }), { status: 200, headers: jsonHeaders });
        const body: any = await request.json().catch(() => ({}));
        const signerName = (body.signer_name || '').trim();
        const signerTitle = (body.signer_title || '').trim();
        const commercialReg = (body.commercial_reg || '').trim();
        if (!signerName || !signerTitle || !commercialReg) return new Response(JSON.stringify({ success: false, error: "ALL_FIELDS_REQUIRED" }), { status: 400, headers: jsonHeaders });

        const signerIp = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
        const signedAt = new Date().toISOString();
        const finalSeal = await sha256Hex(`${rec.contract_id}|${signerName}|${signerTitle}|${commercialReg}|${signerIp}|${signedAt}|${rec.crypto_seal}`);

        await env.DB.prepare("UPDATE diva_sovereign_contracts SET signer_name = ?, signer_title = ?, commercial_reg = ?, signer_ip = ?, status = 'SIGNED_EXECUTED_ACTIVE', crypto_seal = ?, signed_at = ? WHERE contract_id = ?")
          .bind(signerName, signerTitle, commercialReg, signerIp, finalSeal, signedAt, contractId).run();

        if (env?.TELEGRAM_BOT_TOKEN && env?.TELEGRAM_CHAT_ID) {
          const tgApi = ["https://", "api", ".telegram.org/", "bot", env.TELEGRAM_BOT_TOKEN, "/sendMessage"].join("");
          const msg = "✍️ CONTRACT LEGALLY E-SIGNED ✍️\nContract: " + contractId + "\nTrack: " + rec.tier + "\nCompany: " + rec.company_name + " (CR: " + commercialReg + ")\nSigner: " + signerName + " (" + signerTitle + ")\nIP & UTC: " + signerIp + " @ " + signedAt + "\nSHA-256: " + finalSeal.slice(0, 24) + "...";
          await fetch(tgApi, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: msg }) }).catch(() => null);
        }
        return new Response(JSON.stringify({ success: true, status: "SIGNED_EXECUTED_ACTIVE", contractId, cryptographicLegalSeal: finalSeal }, null, 2), { status: 200, headers: jsonHeaders });
      }

      const clausesHtml = (parsed.legalDocument?.clauses || []).map((c: any) => `<div style="margin-bottom:14px;padding:12px;background:#f8fafc;border-left:4px solid #0f172a;"><b>Article ${c.num}: ${c.heading}</b><p style="margin:6px 0 0 0;font-size:13px;color:#334155;">${c.body}</p></div>`).join('');
      const isSigned = rec.status === 'SIGNED_EXECUTED_ACTIVE';
      const signBox = isSigned
        ? `<div style="padding:18px;background:#ecfdf5;border:2px solid #059669;border-radius:8px;margin-top:20px;"><b style="color:#065f46;">✅ LEGALLY EXECUTED & SEALED</b><p style="font-size:13px;">Signer: ${rec.signer_name} (${rec.signer_title}) | CR: ${rec.commercial_reg}<br>UTC: ${rec.signed_at} | IP: ${rec.signer_ip}<br>SHA-256: ${rec.crypto_seal}</p></div>`
        : `<div style="padding:18px;border:2px solid #0f172a;border-radius:8px;margin-top:20px;"><b>Authorized Corporate E-Signature</b><br><br><input id="n" placeholder="Full Legal Name" style="width:95%;padding:9px;margin-bottom:8px;"><input id="t" placeholder="Official Title (CEO/CTO)" style="width:95%;padding:9px;margin-bottom:8px;"><input id="r" placeholder="Commercial Reg / Tax ID" style="width:95%;padding:9px;margin-bottom:12px;"><button onclick="s()" style="width:100%;padding:12px;background:#0f172a;color:#fff;font-weight:bold;border:none;border-radius:5px;">✍️ Sign & Execute Agreement</button><p id="m" style="color:red;font-size:13px;"></p></div><script>async function s(){const res=await fetch(location.href,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({signer_name:document.getElementById('n').value,signer_title:document.getElementById('t').value,commercial_reg:document.getElementById('r').value})});const d=await res.json();if(d.success)location.reload();else document.getElementById('m').innerText=d.error;}</script>`;

      return new Response(`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font-family:sans-serif;background:#e2e8f0;padding:16px;"><div style="max-width:780px;margin:auto;background:#fff;padding:24px;border-radius:8px;"><h2>${parsed.legalDocument?.title}</h2><p style="font-size:13px;color:#475569;">ID: ${rec.contract_id} | Licensor: ${parsed.licensor?.name} | Client: ${rec.company_name}</p><hr>${clausesHtml}${signBox}</div></body></html>`, { status: 200, headers: htmlHeaders });
    }

    if (request.method === 'POST') {
      const providedMaster = (request.headers.get('x-master-token') || '').trim();
      const expectedMaster = (env.RADAR_SECRET_TOKEN || '').trim();
      if (!expectedMaster || providedMaster !== expectedMaster) return new Response(JSON.stringify({ success: false, error: "FOUNDER_MASTER_TOKEN_REQUIRED" }), { status: 403, headers: jsonHeaders });
      const body: any = await request.json().catch(() => ({}));
      const created = await createSovereignContract(env, body);
      return new Response(JSON.stringify({ success: true, ...created }, null, 2), { status: 201, headers: jsonHeaders });
    }

    return new Response(JSON.stringify({ success: true, engine: "DIVA Sovereign Legal Engine" }), { status: 200, headers: jsonHeaders });
  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers: jsonHeaders });
  }
}
export const handleContractsEndpoint = handleContractsEngine;
