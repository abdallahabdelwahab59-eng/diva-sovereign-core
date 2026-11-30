export interface SovereignContractRequest {
  tenantId: string;
  clientEmail: string;
  companyName: string;
  commercialReg?: string;
  track: 'ENTERPRISE_SAAS_MSA' | 'ON_PREMISE_EULA' | 'PARTNER_DISTRIBUTOR';
  amountUsd: number;
  billingCycle?: 'MONTHLY' | 'ANNUAL';
  engineId?: string;
  engineName?: string;
}

export function buildLegalClauses(track: string, entityName: string, regNumber: string, amountUsd: number, engineLabel = 'DIVA Core Sovereign Edge Infrastructure', billingCycle: 'MONTHLY' | 'ANNUAL' = 'ANNUAL') {
  const isMonthly = billingCycle === 'MONTHLY';
  const isOnPrem = track === 'ON_PREMISE_EULA';
  const title = isOnPrem ? 'SOVEREIGN ON-PREMISE SOFTWARE LICENSE AGREEMENT (EULA)' : 'ENTERPRISE CLOUD SUBSCRIPTION & GOVERNANCE AGREEMENT (MSA)';
  const clauses = [
    { num: '1', heading: 'SOVEREIGN LICENSE GRANT & OPERATIONAL BOUNDARIES', body: `Licensor (DIVA Core Technologies, Reg: ${regNumber}) grants Client (${entityName}) a non-exclusive, non-transferable ${isMonthly ? 'monthly' : 'annual'} right to operate [${engineLabel}] within authorized capacity quotas. Reverse engineering, decompilation, or credential redistribution is strictly prohibited.` },
    { num: '2', heading: 'EXCLUSIVE INTELLECTUAL PROPERTY & DATA SOVEREIGNTY', body: 'Licensor retains 100% exclusive ownership of all source code, algorithms, autonomous modules, and derivative architectures. Client retains 100% exclusive ownership of all Client Data and inputs processed through the infrastructure.' },
    { num: '3', heading: 'ZERO-RETENTION MEMORY HYGIENE & DATA PROTECTION', body: 'Infrastructure enforces strict tenant isolation and ephemeral RAM execution. Payloads are processed without persistent storage and cryptographically purged immediately upon completion, satisfying international data protection and erasure standards (GDPR Art. 17 & HIPAA).' },
    { num: '4', heading: 'SERVICE LEVELS, CONTINUITY & EXTRAORDINARY EVENTS', body: 'Licensor commits to 99.9% monthly Edge availability governed by published operational standards. Neither party shall be liable for delays resulting from extraordinary events beyond reasonable control, including submarine cable disruptions, utility outages, or regulatory mandates.' },
    { num: '5', heading: 'FINANCIAL CONSIDERATION, UPFRONT SETTLEMENT & TERM', body: isMonthly ? `Monthly Subscription Consideration: ${amountUsd.toLocaleString('en-US')} USD/month, payable in advance within five (5) days (Net 5). Fees are non-refundable. This Agreement remains valid for thirty (30) days and renews automatically each month unless written notice of non-renewal is delivered at least seven (7) days prior to renewal.` : `Total Annual Contract Consideration: ${amountUsd.toLocaleString('en-US')} USD, payable in advance via bank wire within fifteen (15) days (Net 15). Fees are non-refundable. This Agreement remains valid for one (1) year and renews automatically unless written notice of non-renewal is delivered at least thirty (30) days prior to expiration.` },
    { num: '6', heading: 'LIABILITY CAP & MUTUAL INDEMNIFICATION', body: 'Licensor’s aggregate liability under this Agreement shall not exceed the total fees actually paid by Client during the preceding twelve (12) months. Each party indemnifies the other against third-party claims arising from its respective intellectual property infringement or unlawful data usage.' },
    { num: '7', heading: 'TERMINATION, CRYPTOGRAPHIC PURGE & DESTRUCTION CERTIFICATE', body: 'Upon expiration or termination, access terminates immediately. Client must permanently purge all localized containers, keys, and cached artifacts within five (5) business days and furnish a signed Certificate of Destruction upon request.' },
    { num: '8', heading: 'GOVERNING LAW, ARBITRATION & DIGITAL EXECUTION', body: 'This Agreement is governed by the laws of the Arab Republic of Egypt. Any dispute shall be finally resolved under the Rules of the Cairo Regional Centre for International Commercial Arbitration (CRCICA) in Cairo by a sole arbitrator in English. Digital signatures sealed with SHA-256 constitute binding legal execution.' }
  ];
  return { title, governingLaw: 'Laws of the Arab Republic of Egypt • CRCICA Arbitration (Cairo)', clauses };
}
export async function createSovereignContract(env: any, params: SovereignContractRequest) {
  const contractId = 'CTR-' + Date.now().toString().slice(-7) + '-' + crypto.randomUUID().slice(0, 3).toUpperCase();
  const entityName = env?.COMPANY_LEGAL_NAME || 'DIVA Core Technologies';
  const regNumber = env?.COMPANY_REG_NUMBER || 'EGYPT-CR-PENDING';
  const amountUsd = Number(params.amountUsd || 0);
  const rawTenant = String(params.tenantId || 'DIRECT').trim();
  const isPartnerRef = rawTenant.startsWith('aff_');
  const publicTenantId = isPartnerRef ? 'ENTERPRISE_DIRECT' : rawTenant;

  let resolvedEngineLabel = params.engineName ? `${params.engineName} (${params.engineId || 'CORE'})` : (params.engineId || 'DIVA Core Sovereign Edge Infrastructure');
  if (params.engineId && env?.DB) {
    const modRow: any = await env.DB.prepare('SELECT id, commercial_name, target_engine FROM manufactured_modules WHERE id = ? OR target_engine = ? LIMIT 1').bind(params.engineId, params.engineId).first().catch(() => null);
    if (modRow) resolvedEngineLabel = modRow.commercial_name === modRow.target_engine ? modRow.commercial_name : `${modRow.commercial_name} (${modRow.target_engine})`;
    else {
      const prodRow: any = await env.DB.prepare('SELECT id, name FROM diva_products WHERE id = ? LIMIT 1').bind(params.engineId).first().catch(() => null);
      if (prodRow) resolvedEngineLabel = prodRow.name === prodRow.id ? prodRow.name : `${prodRow.name} (${prodRow.id})`;
    }
  }

  const cycle = params.billingCycle === 'MONTHLY' ? 'MONTHLY' : 'ANNUAL';
  const legalDoc = buildLegalClauses(params.track, params.companyName, regNumber, amountUsd, resolvedEngineLabel, cycle);
  const payload = {
    contractId,
    track: params.track,
    licensor: { entityName, regNumber },
    client: { companyName: params.companyName, email: params.clientEmail, commercialReg: params.commercialReg || 'PENDING_EXECUTION' },
    commercialTerms: { billingCycle: cycle, valueUsd: amountUsd, annualValueUsd: cycle === 'MONTHLY' ? amountUsd * 12 : amountUsd, currency: 'USD', paymentTerms: cycle === 'MONTHLY' ? 'Monthly Upfront (Net 5)' : '100% Annual Upfront (Net 15)' },
    legalDocument: legalDoc
  };

  const sealHash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(payload))))).map(b => b.toString(16).padStart(2, '0')).join('');
  const durationDays = cycle === 'MONTHLY' ? 30 : 365;
  const expiresAt = new Date(Date.now() + durationDays * 86400 * 1000).toISOString();

  if (env?.DB) {
    await env.DB.prepare('INSERT INTO diva_sovereign_contracts (contract_id, tenant_id, client_email, company_name, commercial_reg, tier, status, contract_payload, crypto_seal, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(contractId, publicTenantId, params.clientEmail, params.companyName, params.commercialReg || 'PENDING', params.track, 'PENDING_SIGNATURE', JSON.stringify(payload), sealHash, expiresAt).run();
    if (isPartnerRef && amountUsd > 0) {
      await env.DB.prepare("INSERT INTO affiliate_commissions (affiliate_id, contract_id, client_company, gross_deal_usd, commission_usd, status, created_at) VALUES (?, ?, ?, ?, ?, 'PENDING_SIGNATURE', datetime('now'))")
        .bind(rawTenant, contractId, params.companyName, amountUsd, Number((amountUsd * 0.25).toFixed(2))).run().catch(() => {});
    }
  }

  if (env?.TELEGRAM_BOT_TOKEN && env?.TELEGRAM_CHAT_ID) {
    const msg = `SOVEREIGN CONTRACT ISSUED\nID: ${contractId}\nClient: ${params.companyName}\nValue: $${amountUsd.toLocaleString('en-US')} USD\nPortal: https://diva-core.com{contractId}`;
    await fetch(`https://telegram.org{env.TELEGRAM_BOT_TOKEN}/sendMessage`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: msg }) }).catch(() => {});
  }
  return { contractId, status: 'PENDING_SIGNATURE', sealHash, portalUrl: `https://diva-core.com{contractId}` };
}
export async function handleContractsRouter(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);
  const jsonH = { 'Content-Type': 'application/json; charset=utf-8' };
  try {
    if (url.pathname.endsWith('/verify')) {
      const pathTail = url.pathname.split('/').filter(Boolean).pop() || ''; const cid = (url.searchParams.get('id') || (pathTail !== 'portal' && pathTail !== 'sign' && pathTail !== 'verify' ? pathTail : '') || '').trim();
      const r: any = cid && env?.DB ? await env.DB.prepare('SELECT contract_id, company_name, tier, status, crypto_seal, signed_at, expires_at FROM diva_sovereign_contracts WHERE contract_id = ? LIMIT 1').bind(cid).first().catch(() => null) : null;
      if (!r) return new Response(JSON.stringify({ verified: false, error: 'CONTRACT_NOT_FOUND' }, null, 2), { status: 404, headers: jsonH });
      return new Response(JSON.stringify({ verified: r.status === 'SIGNED_EXECUTED_ACTIVE', contractId: r.contract_id, enterprise: r.company_name, licenseTrack: r.tier, status: r.status, cryptographicSealSha256: r.crypto_seal, signedAtUtc: r.signed_at, validUntilUtc: r.expires_at }, null, 2), { status: 200, headers: jsonH });
    }

    if (url.pathname.endsWith('/sign') && request.method === 'POST') {
      const body: any = await request.json().catch(() => ({}));
      const { contractId, signerName, signerTitle, commercialReg } = body;
      if (!contractId || !signerName || !signerTitle || !commercialReg) return new Response(JSON.stringify({ success: false, error: 'ALL_FIELDS_REQUIRED' }), { status: 400, headers: jsonH });
      const rec: any = await env.DB.prepare('SELECT * FROM diva_sovereign_contracts WHERE contract_id = ? LIMIT 1').bind(contractId).first();
      if (!rec) return new Response(JSON.stringify({ success: false, error: 'CONTRACT_NOT_FOUND' }), { status: 404, headers: jsonH });
      const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0';
      const signedAt = new Date().toISOString();
      const finalSeal = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${rec.crypto_seal}|${signerName}|${commercialReg}|${ip}|${signedAt}`)))).map(b => b.toString(16).padStart(2, '0')).join('');
      await env.DB.prepare("UPDATE diva_sovereign_contracts SET signer_name=?, signer_title=?, commercial_reg=?, signer_ip=?, status='SIGNED_EXECUTED_ACTIVE', crypto_seal=?, signed_at=? WHERE contract_id=?").bind(signerName, signerTitle, commercialReg, ip, finalSeal, signedAt, contractId).run();
      await env.DB.prepare("UPDATE affiliate_commissions SET status='APPROVED' WHERE contract_id=?").bind(contractId).run().catch(() => {});

      const issuedKey = 'ak_live_' + crypto.randomUUID().replace(/-/g, '').slice(0, 24);
      const tenNum = Math.floor(100000 + Math.random() * 900000);
      await env.DB.prepare("INSERT OR IGNORE INTO tenants (id, company_name, domain, status) VALUES (?, ?, ?, 'active')").bind(tenNum, rec.company_name || signerName, (rec.client_email || 'client@enterprise.com').split('@')[1] || 'enterprise.com').run().catch(() => {});
      await env.DB.prepare("INSERT OR REPLACE INTO api_keys (key_value, tenant_id, client_name, tier, scopes, status, created_at) VALUES (?, ?, ?, ?, 'all:*', 'ACTIVE', datetime('now'))").bind(issuedKey, tenNum, rec.company_name || signerName, rec.tier || 'ENTERPRISE_SAAS_MSA').run().catch(() => {});
      await env.DB.prepare("INSERT OR REPLACE INTO diva_api_keys (api_key, tenant_name, owner_email, allowed_scopes, status, quota_limit, expires_at, created_at) VALUES (?, ?, ?, 'all:*', 'ACTIVE', 10000000, ?, datetime('now'))").bind(issuedKey, rec.company_name || signerName, rec.client_email || '', rec.expires_at).run().catch(() => {});

      return new Response(JSON.stringify({ success: true, status: 'SIGNED_EXECUTED_ACTIVE', contractId, cryptographicLegalSeal: finalSeal, provisionedApiKey: issuedKey }), { status: 200, headers: jsonH });
    }

    if (request.method === 'GET' && (url.pathname.includes('/portal') || url.pathname.includes('/sign'))) {
      const cid = url.searchParams.get('id') || '';
      const rec: any = cid && env?.DB ? await env.DB.prepare('SELECT * FROM diva_sovereign_contracts WHERE contract_id = ? LIMIT 1').bind(cid).first() : null;
      if (!rec) return new Response('Contract Not Found', { status: 404 });
      const parsed = JSON.parse(rec.contract_payload || '{}');
      const clientName = parsed.client?.companyName || rec.company_name || "Client";
      const isMonthly = parsed.commercialTerms?.billingCycle === "MONTHLY"; const isMonthlyCycle = parsed.commercialTerms?.billingCycle === 'MONTHLY';
      const contractValue = Number(parsed.commercialTerms?.valueUsd ?? parsed.commercialTerms?.annualValueUsd ?? 0).toLocaleString("en-US");
      const engineName = (parsed.legalDocument?.clauses?.[0]?.body || "").match(/operate \[(.*?)\]/)?.[1] || "DIVA Core Sovereign Edge Infrastructure";
      const articles = [
        {
          enTitle: "ARTICLE 1: SOVEREIGN LICENSE GRANT & OPERATIONAL BOUNDARIES",
          enBody: `Licensor (DIVA Core Technologies, Reg: EGYPT-CR-PENDING) grants Client (${clientName}) a non-exclusive, non-transferable ${isMonthly ? 'monthly' : 'annual'} right to operate [${engineName}] within authorized capacity quotas. Reverse engineering, decompilation, or credential redistribution is strictly prohibited.`,
          arTitle: "المادة 1: نطاق الترخيص السيادي والقيود التشغيلية",
          arBody: `يمنح المرخِّص شركة <span dir="ltr">DIVA Core Technologies</span>، رقم السجل <span dir="ltr">EGYPT-CR-PENDING</span>، إلى العميل <span dir="ltr">${clientName}</span> ترخيصاً ${isMonthlyCycle ? 'شهرياً' : 'سنوياً'} غير حصري وغير قابل للتحويل لتشغيل محرك <span dir="ltr">${engineName}</span> وفق الحصة المتعاقد عليها، ويُحظر تماماً الهندسة العكسية، فك التجميع، أو إعادة توزيع بيانات ومفاتيح الوصول.`
        },
        {
          enTitle: "ARTICLE 2: EXCLUSIVE INTELLECTUAL PROPERTY & DATA SOVEREIGNTY",
          enBody: "Licensor retains 100% exclusive ownership of all source code, algorithms, autonomous modules, and derivative architectures. Client retains 100% exclusive ownership of all Client Data and inputs processed through the infrastructure.",
          arTitle: "المادة 2: الملكية الفكرية الحصرية وسيادة البيانات",
          arBody: "يحتفظ المرخِّص بملكية حصرية بنسبة 100% لكافة الأكواد المصدرية، الخوارزميات، الوحدات الذكية، والبنى المعمارية المشتقة. بينما يحتفظ العميل بملكية حصرية بنسبة 100% لكافة بياناته ومدخلاته المعالجة عبر البنية التحتية."
        },
        {
          enTitle: "ARTICLE 3: ZERO-RETENTION MEMORY HYGIENE & DATA PROTECTION",
          enBody: "Infrastructure enforces strict tenant isolation and ephemeral RAM execution. Payloads are processed without persistent storage and cryptographically purged immediately upon completion, satisfying international data protection and erasure standards (GDPR Art. 17 & HIPAA).",
          arTitle: "المادة 3: المعالجة الصفرية للذاكرة والامتثال للخصوصية",
          arBody: `تفرض البنية التحتية عزلاً تاماً للمستأجرين ومعالجة لحظية في الذاكرة المؤقتة (<span dir="ltr">RAM</span>) دون تخزين دائم، مع الإتلاف التشفيري الفوري فور إتمام المعالجة، وذلك امتثالاً لمعايير حماية البيانات الدولية (<span dir="ltr">GDPR Art. 17 & HIPAA</span>).`
        },
        {
          enTitle: "ARTICLE 4: SERVICE LEVELS, CONTINUITY & EXTRAORDINARY EVENTS",
          enBody: "Licensor commits to 99.9% monthly Edge availability governed by published operational standards. Neither party shall be liable for delays resulting from extraordinary events beyond reasonable control, including submarine cable disruptions, utility outages, or regulatory mandates.",
          arTitle: "المادة 4: مستويات الخدمة، الاستمرارية، والظروف الاستثنائية",
          arBody: "يلتزم المرخِّص بنسبة توافر تشغيلية 99.9% شهرياً وفق سياسات الدعم المعتمدة. ولا يُسأل أي طرف عن التأخير الناجم عن ظروف استثنائية خارجة عن السيطرة المعقولة، بما في ذلك انقطاع الكابلات البحرية الدولية، تعطل المرافق العامة، أو القرارات التنظيمية السيادية."
        },
        {
          enTitle: "ARTICLE 5: FINANCIAL CONSIDERATION, UPFRONT SETTLEMENT & TERM",
          enBody: isMonthlyCycle ? `Monthly Subscription Consideration: ${contractValue} USD/month, payable in advance within 5 days (Net 5). Fees are non-refundable. This Agreement remains valid for thirty (30) days and renews automatically each month unless written notice of non-renewal is delivered at least 7 days prior to renewal.` : `Total Annual Contract Consideration: ${contractValue} USD, payable in advance via bank wire within 15 days (Net 15). Fees are non-refundable. This Agreement remains valid for one (1) year and renews automatically unless written notice of non-renewal is delivered at least 30 days prior to expiration.`,
          arTitle: "المادة 5: المقابل المالي، السداد المقدم، والنفاذ الدوري",
          arBody: isMonthlyCycle ? `تبلغ قيمة الاشتراك الشهري (<span dir="ltr">${contractValue} USD</span> شهرياً)، وتُستحق مقدماً خلال 5 أيام من تاريخ التوقيع، وتُعد كافة الرسوم غير قابلة للاسترداد. يسري العقد لمدة 30 يوماً ويتجدد تلقائياً شهرياً ما لم يُخطر أحد الطرفين الآخر كتابياً بعدم الرغبة في التجديد قبل 7 أيام على الأقل من موعد التجديد.` : `تبلغ القيمة الإجمالية السنوية للعقد (<span dir="ltr">${contractValue} USD</span>)، وتُستحق مقدماً عبر تحويل بنكي خلال 15 يوماً من تاريخ التوقيع، وتُعد كافة الرسوم غير قابلة للاسترداد. يسري العقد لمدة سنة واحدة ويتجدد تلقائياً ما لم يُخطر أحد الطرفين الآخر كتابياً بعدم الرغبة في التجديد قبل 30 يوماً على الأقل من انتهاء المدة.`
        },
        {
          enTitle: "ARTICLE 6: LIABILITY CAP & MUTUAL INDEMNIFICATION",
          enBody: "Licensor’s aggregate liability under this Agreement shall not exceed the total fees actually paid by Client during the preceding 12 months. Each party indemnifies the other against third-party claims arising from its respective intellectual property infringement or unlawful data usage.",
          arTitle: "المادة 6: سقف المسؤولية القانونية والتعويض المتبادل",
          arBody: "لا تتجاوز المسؤولية الإجمالية للمرخِّص بموجب هذا العقد إجمالي الرسوم المدفوعة فعلياً من العميل خلال الـ 12 شهراً السابقة للمطالبة. ويلتزم كل طرف بتعويض الآخر ضد مطالبات الغير الناشئة عن انتهاكه لحقوق الملكية الفكرية أو الاستخدام غير المشروع للبيانات."
        },
        {
          enTitle: "ARTICLE 7: TERMINATION, CRYPTOGRAPHIC PURGE & DESTRUCTION CERTIFICATE",
          enBody: "Upon expiration or termination, access terminates immediately. Client must permanently purge all localized containers, keys, and cached artifacts within 5 business days and furnish a signed Certificate of Destruction upon request.",
          arTitle: "المادة 7: الإنهاء، الإتلاف التشفيري، وشهادة التدمير",
          arBody: "فور انتهاء العقد أو إنهائه يتوقف الوصول فوراً، ويلتزم العميل بالإتلاف التام والدائم لكافة الحاويات المحلية، مفاتيح الوصول، والبيانات المؤقتة خلال 5 أيام عمل، وتقديم شهادة إتلاف موقّعة عند الطلب."
        },
        {
          enTitle: "ARTICLE 8: GOVERNING LAW, ARBITRATION & DIGITAL EXECUTION",
          enBody: "This Agreement is governed by the laws of the Arab Republic of Egypt. Any dispute shall be finally resolved under the Rules of the Cairo Regional Centre for International Commercial Arbitration (CRCICA) in Cairo by a sole arbitrator in English. Digital signatures sealed with SHA-256 constitute binding legal execution.",
          arTitle: "المادة 8: القانون الحاكم، التحكيم المؤسسي، وحجية التوقيع الرقمي",
          arBody: `يخضع هذا العقد لقوانين جمهورية مصر العربية، ويُسوّى أي نزاع نهائياً وفق قواعد مركز القاهرة الإقليمي للتحكيم التجاري الدولي (<span dir="ltr">CRCICA</span>) بالقاهرة بواسطة محكم فرد باللغة الإنجليزية. ويُعد التوقيع الرقمي المختوم ببصمة <span dir="ltr">SHA-256</span> تنفيذاً قانونياً ملزماً.`
        }
      ];
      const clausesHtml = articles.map((a) => `<div style="margin-bottom:16px;padding:16px;background:#ffffff;border:1px solid #cbd5e1;border-left:3px solid #0f172a;"><div dir="ltr" style="text-align:left;"><div style="font-weight:700;color:#0f172a;font-size:13.5px;margin-bottom:6px;text-transform:uppercase;letter-spacing:0.4px;">${a.enTitle}</div><div style="font-size:13px;color:#334155;line-height:1.7;">${a.enBody}</div></div><hr style="border:none;border-top:1px solid #e2e8f0;margin:12px 0;"><div dir="rtl" style="text-align:right;font-family:'Cairo',sans-serif;"><div style="font-weight:700;color:#0f172a;font-size:13.5px;margin-bottom:5px;">${a.arTitle}</div><div style="font-size:13px;color:#334155;line-height:1.8;">${a.arBody}</div></div></div>`).join("");
      const isSigned = rec.status === 'SIGNED_EXECUTED_ACTIVE';
      const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${rec.contract_id} • Sovereign Instrument</title><style>@import url('https://googleapis.com');*{box-sizing:border-box}body{font-family:Georgia,'Times New Roman',serif;background:#f1f5f9;color:#0f172a;padding:24px 12px;margin:0}.paper{position:relative;overflow:hidden;max-width:860px;margin:0 auto;background:#ffffff;padding:34px 28px;border:1px solid #94a3b8}.wm{position:absolute;inset:0;pointer-events:none;z-index:0;opacity:0.032;background-repeat:repeat;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://w3.org' width='360' height='180'%3E%3Ctext x='50%25' y='45%25' font-family='monospace' font-size='11' font-weight='bold' fill='%230f172a' text-anchor='middle' transform='rotate(-22 180 90)'%3EDIVA CORE • ${rec.contract_id}%3C/text%3E%3Ctext x='50%25' y='62%25' font-family='monospace' font-size='10' fill='%230f172a' text-anchor='middle' transform='rotate(-22 180 90)'%3E${encodeURIComponent((rec.company_name || 'SOVEREIGN').toUpperCase())}%3C/text%3E%3C/svg%3E")}input{width:100%;padding:11px;margin:7px 0;border:1px solid #94a3b8;font-family:inherit;font-size:13.5px}button{width:100%;padding:13px;background:#0f172a;color:#ffffff;border:none;font-weight:700;font-size:14px;cursor:pointer;margin-top:8px}</style></head><body><div class="paper"><div class="wm"></div><div style="position:relative;z-index:1;"><div style="border-top:2px solid #0f172a;border-bottom:2px solid #0f172a;padding:12px 0;margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"><div style="font-weight:700;font-size:14px;letter-spacing:1px;">DIVA CORE TECHNOLOGIES</div><div style="font-family:'Cairo',sans-serif;font-size:12px;color:#475569;font-weight:700;">وثيقة تعاقدية سيادية معتمدة</div></div><h1 style="margin:0 0 8px;font-size:20px;line-height:1.35;">${parsed.legalDocument?.title || 'ENTERPRISE AGREEMENT'}</h1><div style="font-family:'JetBrains Mono',monospace;font-size:11.5px;color:#475569;margin-bottom:22px;">ID: ${rec.contract_id} | Licensor: ${parsed.licensor?.entityName} | Client: ${rec.company_name}</div>${clausesHtml}${isSigned ? `<div style="background:#f8fafc;border:2px solid #0f172a;padding:18px;margin-top:20px;"><div style="font-weight:700;font-size:14px;margin-bottom:6px;">[EXECUTED & SEALED]</div><div style="font-size:13px;line-height:1.7;">Signed by <b>${rec.signer_name}</b> (${rec.signer_title}) • Reg: ${rec.commercial_reg}<br>UTC: ${rec.signed_at} | IP: ${rec.signer_ip}<br>Audit Verifier: <a href="/api/v1/contracts/verify?id=${rec.contract_id}" target="_blank" style="color:#0284c7;">https://diva-core.com{rec.contract_id}</a><br><span style="font-family:'JetBrains Mono',monospace;font-size:11px;color:#475569;">SHA-256: ${rec.crypto_seal}</span></div></div>` : `<div style="background:#f8fafc;border:1px solid #0f172a;padding:20px;margin-top:20px;"><h3 style="margin:0 0 10px;font-size:16px;">Authorized Corporate E-Signature</h3><input id="sn" placeholder="Full Legal Name"><input id="st" placeholder="Official Title (CEO / CTO / Legal Counsel)"><input id="cr" placeholder="Commercial Registration / Tax ID"><button id="sb" onclick="signDoc()">Sign & Execute Agreement</button><div id="msg" style="margin-top:10px;font-family:'JetBrains Mono',monospace;font-size:12px;color:#991b1b;"></div></div><script>async function signDoc(){const b=document.getElementById('sb'),m=document.getElementById('msg');b.disabled=true;m.textContent='[SEALING_INSTRUMENT...]';const r=await fetch('/api/v1/contracts/sign',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contractId:'${rec.contract_id}',signerName:document.getElementById('sn').value,signerTitle:document.getElementById('st').value,commercialReg:document.getElementById('cr').value})});const j=await r.json();if(j.success){location.reload();}else{b.disabled=false;m.textContent=j.error||'EXECUTION_ERROR';}}</script>`}</div></div></body></html>`;
      return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    return new Response('Contracts Engine Active', { status: 200 });
  } catch (e: any) {
    return new Response(JSON.stringify({ success: false, error: e?.message || 'INTERNAL_ERROR' }), { status: 500, headers: jsonH });
  }
}
export const handleContractsEndpoint = handleContractsRouter;
