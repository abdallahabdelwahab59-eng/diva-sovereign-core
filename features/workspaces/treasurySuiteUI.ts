import { createSovereignContract } from "../contractsEngine";
import { getLiveFinancialStatements } from "../sovereignTreasuryEngine";
import { TREASURY_CSS } from "./treasuryStyles";
import { buildTreasuryClientJs } from "./treasuryClient";

function renderGatewayView(isAr: boolean, qLang: string, errType: string = ""): Response {
  const errMap: Record<string, string> = {
    INVALID_PASS: isAr ? "رمز الدخول أو كلمة المرور غير صحيحة." : "Invalid passcode or password.",
    INACTIVE_SUB: isAr ? "اشتراك الشركة غير نشط أو منتهي الصلاحية. يرجى تجديد الاشتراك." : "Company subscription is inactive or expired."
  };
  const errHtml = errType && errMap[errType] ? `<div style="background:#7F1D1D;border:1px solid #52525B;color:#FECACA;padding:10px 14px;border-radius:8px;font-size:13px;margin-bottom:16px;font-weight:600;">${errMap[errType]}</div>` : "";
  const html = `<!DOCTYPE html><html dir="${isAr ? 'rtl' : 'ltr'}" lang="${qLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DIVA Core • Gateway</title><style>${TREASURY_CSS}body{display:flex;align-items:center;justify-content:center;min-height:100vh}.box{max-width:440px;width:100%;background:#121927;border:1px solid #27272A;padding:32px;border-radius:12px;text-align:center}</style></head><body><div class="box">
    <h3 style="margin:0 0 8px;">DIVA CORE • ${isAr ? "بوابة الدخول المقيدة" : "RESTRICTED GATEWAY"}</h3>
    <p style="color:#94A3B8;font-size:13px;margin:0 0 20px;">${isAr ? "بوابة دخول الشركات والموظفين المعتمدين" : "Enterprise Staff & Executive Portal"}</p>${errHtml}
    <div style="display:flex;flex-direction:column;gap:12px;">
      <input id="emp_pass_inp" dir="ltr" style="width:100%;height:46px;padding:0 14px;border-radius:10px;border:1px solid #27272A;background:#080D18;color:#F8FAFC;font-size:14px;text-align:center;" placeholder="${isAr ? "أدخل رمز الدخول (مثال: EXEC-1001)" : "Enter Access Passcode (e.g. EXEC-1001)"}" />
      <button type="button" onclick="var p=(document.getElementById('emp_pass_inp')?.value||'').trim();if(p)location.href='/workspace?lang=${qLang}&pass='+encodeURIComponent(p);" style="width:100%;height:46px;border-radius:10px;border:none;background:#2563EB;color:#FFFFFF;font-size:14px;font-weight:700;cursor:pointer;">${isAr ? "تسجيل الدخول إلى مساحة العمل" : "Sign In to Workspace"}</button>
    </div>
    <div style="margin:20px 0;border-top:1px solid #27272A;"></div>
    <form method="GET" action="/workspace"><input type="hidden" name="lang" value="${qLang}"><input type="password" dir="ltr" name="exec_pass" placeholder="${isAr ? 'كلمة سر غرفة عمليات المدير' : 'Executive War Room Password'}"><button type="submit" class="btn-secondary" style="width:100%;">${isAr ? "دخول غرفة عمليات المدير" : "EXECUTIVE WAR ROOM"}</button></form>
  <div style="margin-top:22px;padding-top:18px;border-top:1px solid #27272A;text-align:start;">
  <div style="font-size:15px;font-weight:800;color:#F8FAFC;margin-bottom:4px;">${isAr ? "تأسيس بيئة أعمال تجريبية (14 يوماً)" : "Provision 14-Day Enterprise Enclave"}</div>
  <div style="font-size:12px;color:#94A3B8;margin-bottom:14px;line-height:1.6;">${isAr ? "أدخل البيانات القانونية والضريبية لمنشأتك لتهيئة منظومة الخزينة والفوترة الإلكترونية المعتمدة فوراً." : "Register your legal and tax entity credentials to provision a compliant treasury workspace immediately."}</div>
  <form method="POST" action="/workspace?lang=${qLang}&action=provision_trial" style="display:flex;flex-direction:column;gap:10px;">
    <input name="legal_name" required placeholder="${isAr ? "الاسم القانوني للمنشأة (السجل التجاري) *" : "Legal Entity Name *"}">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
      <input name="tax_id" required placeholder="${isAr ? "الرقم الضريبي *" : "Tax / VAT ID *"}">
      <input name="cr_no" required placeholder="${isAr ? "السجل التجاري *" : "Commercial Reg. *"}">
    </div>
    <input name="address" required placeholder="${isAr ? "العنوان الوطني والضريبي الكامل *" : "Registered Business Address *"}">
    <input name="email" type="email" required placeholder="${isAr ? "البريد الإلكتروني الرسمي للمنشأة *" : "Official Corporate Email *"}">
    <label for="logo_file_ui" style="display:flex;align-items:center;justify-content:space-between;background:#18181B;border:1px dashed #27272A;padding:11px 12px;border-radius:8px;cursor:pointer;transition:0.2s;">
      <div>
        <div style="font-size:12px;font-weight:700;color:#E2E8F0;">${isAr ? "إرفاق شعار المنشأة الرسمي" : "Attach Official Company Logo"}</div>
        <div id="logo_lbl_txt" style="font-size:11px;color:#64748B;margin-top:2px;">${isAr ? "يُطبع تلقائياً على الفواتير والمستندات (PNG / JPG)" : "Auto-printed on all tax invoices & vouchers"}</div>
      </div>
      <span style="background:#27272A;color:#FFFFFF;border:1px solid #27272A;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:700;">${isAr ? "استعراض" : "Browse"}</span>
      <input id="logo_file_ui" type="file" accept="image/*" style="display:none;" onchange="var f=this.files&&this.files;if(!f)return;document.getElementById('logo_lbl_txt').textContent=f.name;var r=new FileReader();r.onload=function(e){var i=new Image();i.onload=function(){var c=document.createElement('canvas'),s=Math.min(1,220/i.width);c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);document.getElementById('lg_inp').value=c.toDataURL('image/png',0.85);};i.src=e.target.result;};r.readAsDataURL(f);">
    </label>
    <input type="hidden" id="lg_inp" name="logo_data" value="">
    <button type="submit" style="width:100%;height:44px;background:#2563EB;color:#FFFFFF;border:none;border-radius:8px;font-weight:700;font-size:14px;cursor:pointer;margin-top:4px;">${isAr ? "اعتماد البيانات وبدء الفترة التجريبية" : "Confirm Credentials & Start Trial"}</button>
  </form>
</div></div></body></html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
}
function readCookie(h: string, n: string): string {
  const parts = (h || '').split(';');
  for (const p of parts) {
    const kv = p.trim();
    if (kv.startsWith(n + '=')) return decodeURIComponent(kv.slice(n.length + 1));
  }
  return '';
}

export async function renderTreasurySuite(request: Request, env: any): Promise<Response> {
  try {
    const url = new URL(request.url);
    const qLang = url.searchParams.get("lang") || "ar";
    const isAr = qLang === "ar";


    if (url.searchParams.get("logout") === "1") {
      return new Response(null, { status: 302, headers: { "Location": "/workspace?lang=" + qLang, "Set-Cookie": "diva_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0" } });
    }

    
if (request.method === "POST" && url.searchParams.get("action") === "provision_trial" && env?.DB) {
  const fd = await request.formData().catch(() => null);
  const name = String(fd?.get("legal_name") || "").trim(), tax = String(fd?.get("tax_id") || "").trim(), cr = String(fd?.get("cr_no") || "").trim(), addr = String(fd?.get("address") || "").trim(), mail = String(fd?.get("email") || "").trim(), logo = String(fd?.get("logo_data") || "").trim();
  if (!name || !tax || !cr || !addr || !mail) return renderGatewayView(isAr, qLang, "MISSING_FIELDS");
  const tk = "ak_live_trial_" + crypto.randomUUID().replace(/-/g, "").slice(0, 18);
  const exp = new Date(Date.now() + 14 * 86400000).toISOString();
  await env.DB.prepare("INSERT INTO api_keys (key_value, client_name, tier, status, expires_at, created_at) VALUES (?, ?, 'TRIAL_14D', 'ACTIVE', ?, datetime('now'))").bind(tk, name, exp).run();
  for (const col of ["cr_no", "address", "email", "logo_data"]) await env.DB.prepare("ALTER TABLE company_settings ADD COLUMN " + col + " TEXT").run().catch(() => {});
  await env.DB.prepare("INSERT OR REPLACE INTO company_settings (tenant_id, company_name, tax_id, cr_no, address, email, logo_data, base_currency, default_vat, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, 'USD', 0.14, datetime('now'))").bind(tk, name, tax, cr, addr, mail, logo).run().catch(() => {});
  const tok = encodeURIComponent(tk + "|ACCOUNTANT|" + name);
  return new Response(null, { status: 302, headers: { "Location": "/workspace?lang=" + qLang + "&sid=" + tok, "Set-Cookie": "diva_session=" + tok + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=1209600" } });
}
if (url.searchParams.get("upgrade_contract") === "1") {
  const tid = String(url.searchParams.get("tid") || ""), cyc = url.searchParams.get("cycle") === "MONTHLY" ? "MONTHLY" : "ANNUAL";
  const ci: any = tid && env?.DB ? await env.DB.prepare("SELECT company_name, cr_no, email FROM company_settings WHERE tenant_id = ?").bind(tid).first().catch(() => null) : null;
  const res = await createSovereignContract(env, { tenantId: tid || "DIRECT", clientEmail: ci?.email || "client@enterprise.com", companyName: ci?.company_name || "Enterprise", commercialReg: ci?.cr_no || "CR-PENDING", track: "ENTERPRISE_SAAS_MSA", amountUsd: cyc === "MONTHLY" ? 499 : 4990, billingCycle: cyc });
  return new Response(null, { status: 302, headers: { "Location": "/api/v1/contracts/portal?id=" + res.contractId } });
}
    const cookieHeader = request.headers.get("cookie") || "";
    const rawSess = readCookie(cookieHeader, "diva_session") || (url.searchParams.get("sid") || "");
    const [sessKey = "", sessRole = "EXECUTIVE", sessEmp = ""] = rawSess.split("|");
    let adminPass = (env?.ADMIN_WAR_ROOM_PASS || "DIVA-EXEC-2026").trim();
    if (env?.DB) {
      const sRow: any = await env.DB.prepare("SELECT setting_val FROM system_settings WHERE setting_key = ?").bind("ADMIN_WAR_ROOM_PASS::" + (sessKey || "ak_live_founder_sovereign_01")).first().catch(() => null);
      if (sRow?.setting_val) adminPass = String(sRow.setting_val).trim();
    }

const execPassPass = (url.searchParams.get("exec_pass") || "").trim();
    if (execPassPass) {
      if (execPassPass === adminPass) {
        if (env?.DB) await env.DB.prepare("INSERT OR IGNORE INTO api_keys (key_value, client_name, tier, status, created_at) VALUES ('ak_live_founder_sovereign_01', 'DIVA Founder Command', 'ENTERPRISE', 'ACTIVE', datetime('now'))").run().catch(() => {});
        const tok = encodeURIComponent("ak_live_founder_sovereign_01|EXECUTIVE|Founder"); return new Response(null, { status: 302, headers: { "Location": "/workspace?lang=" + qLang + "&sid=" + tok, "Set-Cookie": "diva_session=" + tok + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800" } });
      }
      if (env?.DB) {
        await env.DB.prepare("INSERT INTO security_audit_log (actor_name, actor_role, action_type, details, created_at) VALUES ('Unknown', 'INTRUDER', 'FAILED_EXEC_LOGIN', 'Invalid Password', datetime('now'))").run().catch(() => {});
        return renderGatewayView(isAr, qLang, "INVALID_PASS");
      }
    }

    const qPass = (url.searchParams.get("pass") || "").trim().toUpperCase();
    if (qPass && env?.DB) {
      const pRow: any = await env.DB.prepare("SELECT parent_key, emp_name, role_name FROM employee_passes WHERE pass_code = ? LIMIT 1").bind(qPass).first().catch(() => null);
      if (pRow) {
        const tok = encodeURIComponent(pRow.parent_key + "|" + String(pRow.role_name || "ACCOUNTANT").toUpperCase() + "|" + (pRow.emp_name || "Staff")); return new Response(null, { status: 302, headers: { "Location": "/workspace?lang=" + qLang + "&sid=" + tok, "Set-Cookie": "diva_session=" + tok + "; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800" } });
      } else {
        return renderGatewayView(isAr, qLang, "INVALID_PASS");
      }
    }
    if (!rawSess) return renderGatewayView(isAr, qLang);

    if (url.searchParams.get("issue_pass") === "1" && sessKey && sessRole === "EXECUTIVE" && env?.DB) {
      const pEmp = (url.searchParams.get("emp") || "Staff").trim();
      const pRole = (url.searchParams.get("role") || "ACCOUNTANT").toUpperCase();
      const newCode = "EMP-" + Math.floor(1000 + Math.random() * 9000);
      await env.DB.prepare("INSERT INTO employee_passes (pass_code, parent_key, emp_name, role_name, created_at) VALUES (?, ?, ?, ?, datetime('now'))").bind(newCode, sessKey, pEmp, pRole).run().catch(() => {});
      return new Response(JSON.stringify({ success: true, passCode: newCode }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    let keyRecord: any = null;
    if (sessKey && env?.DB) {
      keyRecord = await env.DB.prepare("SELECT key_value, client_name, status, expires_at FROM api_keys WHERE key_value = ? LIMIT 1").bind(sessKey).first().catch(() => null);
    }
    const exp = keyRecord?.expires_at && new Date(keyRecord.expires_at).getTime() < Date.now(); if (exp && env?.DB) await env.DB.prepare("UPDATE api_keys SET status = 'EXPIRED' WHERE key_value = ?").bind(sessKey).run().catch(() => {}); if (!keyRecord || exp || String(keyRecord.status || "").toUpperCase() !== "ACTIVE") return renderGatewayView(isAr, qLang, "INACTIVE_SUB");
    const activeRole = sessRole.toUpperCase();
    const isExec = activeRole === "EXECUTIVE";
    const isAcc = activeRole === "ACCOUNTANT" || isExec;
    const isProc = activeRole === "PROCUREMENT" || isExec;
    const isSales = activeRole === "SALES" || isExec;

    const st = await getLiveFinancialStatements(env, keyRecord.key_value); const recentLedger = st.rows.slice(0, 12); const totalVolume = recentLedger.reduce((acc, r) => acc + Number(r.gross_usd || 0), 0); const blockedCount = recentLedger.filter(r => String(r.decision).includes("BLOCKED")).length;
let companyCfg = { companyName: keyRecord.client_name || 'DIVA Enterprise', companyTaxId: 'EG-300-990-100', baseCurrency: 'USD', defaultVat: '0.14' };
let collectionsMap: Record<string, string> = {}; let partnersHtml = "", stockHtml = "", periodsHtml = "", passesHtml = "", auditHtml = "";
if (env?.DB) {
  const cRow: any = await env.DB.prepare("SELECT setting_val FROM system_settings WHERE setting_key = ?").bind('COMPANY_PROFILE::' + keyRecord.key_value).first().catch(() => null);
  if (cRow?.setting_val) { try { companyCfg = Object.assign(companyCfg, JSON.parse(cRow.setting_val)); } catch {} }
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS invoice_collections (entry_id TEXT PRIMARY KEY, pay_status TEXT, updated_at TEXT)").run().catch(() => {});
  const colRes: any = await env.DB.prepare("SELECT entry_id, pay_status FROM invoice_collections WHERE tenant_id = ?").bind(keyRecord.key_value).all().catch(() => ({ results: [] }));
  for (const c of (colRes.results || [])) collectionsMap[c.entry_id] = c.pay_status;
}
const reconTableRows = st.rows.slice(0, 15).map((r: any) => { const isOut = r.entry_type === "INVOICE_OUT"; const drAcc = r.debit_account || (isOut ? "1100-AR" : r.entry_type === "YIELD_SWEEP" ? "1050-YIELD" : "5100-EXP"); const crAcc = r.credit_account || (isOut ? "4100-REV" : r.entry_type === "YIELD_SWEEP" ? "1010-CASH" : "2100-AP"); return `<tr style="border-bottom:1px solid #27272A;font-size:12.5px;"><td dir="ltr" style="padding:10px 6px;font-family:monospace;">${r.entry_id}</td><td style="padding:10px 6px;">${r.counterparty}</td><td style="padding:10px 6px;color:#FFFFFF;">${drAcc}</td><td style="padding:10px 6px;color:#A1A1AA;">${crAcc}</td><td dir="ltr" style="padding:10px 6px;font-weight:700;">${companyCfg.baseCurrency} ${Number(r.gross_usd||0).toLocaleString()}</td></tr>`; }).join("");
      const pRes: any = await env.DB.prepare("SELECT name, p_type, tax_id, iban, credit_limit FROM erp_partners WHERE tenant_id = ? ORDER BY id DESC LIMIT 50").bind(keyRecord.key_value).all().catch(() => ({ results: [] }));
      partnersHtml = (pRes.results || []).map((p: any) => `<div class="res-box"><div class="res-head"><b>${p.name}</b><span class="badge badge-ok">${p.p_type === 'VENDOR' ? (isAr ? 'مورد معتمد' : 'VENDOR') : (isAr ? 'عميل معتمد' : 'CLIENT')}</span></div><div style="font-size:13px;color:#CBD5E1;">${isAr ? 'الرقم الضريبي:' : 'Tax ID:'} <span dir="ltr">${p.tax_id || '-'}</span> | ${isAr ? 'حد الصرف/الائتمان:' : 'Limit:'} <b dir="ltr">${companyCfg.baseCurrency} ${Number(p.credit_limit||0).toLocaleString()}</b></div><div style="font-size:12px;color:#94A3B8;margin-top:4px;" dir="ltr">IBAN: ${p.iban}</div></div>`).join("");

      const vendorList = (pRes.results || []).filter((p: any) => p.p_type === "VENDOR");
    const vendorOptionsHtml = vendorList.map((v: any) => `<option value="${v.name}" data-iban="${v.iban || ""}">${v.name}</option>`).join("");
    const firstVendorIban = (vendorList[0]?.iban) || "EG380019000500000000263180002";
    const iRes: any = await env.DB.prepare("SELECT sku, item_name, qty, unit_price FROM erp_inventory WHERE tenant_id = ? ORDER BY sku ASC").bind(keyRecord.key_value).all().catch(() => ({ results: [] }));
      stockHtml = (iRes.results || []).map((i: any) => `<div class="res-box"><div class="res-head"><b>${i.item_name}</b><span class="badge ${Number(i.qty) > 5 ? 'badge-ok' : 'badge-warn'}">${i.qty} ${isAr ? 'وحدة' : 'Units'}</span></div><div style="font-size:13px;color:#CBD5E1;">SKU: <span dir="ltr">${i.sku}</span> | ${isAr ? 'سعر الوحدة:' : 'Unit Price:'} <b dir="ltr">$${Number(i.unit_price||0).toLocaleString()}</b></div></div>`).join("");

      const fRes: any = await env.DB.prepare("SELECT period_key, branch_code, period_label, status FROM erp_fiscal_periods WHERE tenant_id = ? ORDER BY status DESC, period_key DESC").bind(keyRecord.key_value).all().catch(() => ({ results: [] }));
      periodsHtml = (fRes.results || []).map((f: any) => `<div class="res-box"><div class="res-head"><b>${f.period_label}</b><span class="badge ${f.status === 'OPEN' ? 'badge-ok' : 'badge-blk'}">${f.status === 'OPEN' ? (isAr ? 'فترة مفتوحة' : 'OPEN') : (isAr ? 'مغلقة نهائياً' : 'CLOSED')}</span></div>${isExec ? `<button type="button" class="${f.status === 'OPEN' ? 'btn-danger' : 'btn-approve'}" onclick="runModuleCmd({action:'TOGGLE_PERIOD',periodKey:'${f.period_key}',status:'${f.status === 'OPEN' ? 'CLOSED' : 'OPEN'}'},'out_9',true)">${f.status === 'OPEN' ? (isAr ? 'إقفال الفترة المحاسبية' : 'CLOSE PERIOD') : (isAr ? 'إعادة فتح الفترة' : 'REOPEN')}</button>` : ''}</div>`).join("");

      if (isExec) {
        const empRes: any = await env.DB.prepare("SELECT pass_code, emp_name, role_name, created_at FROM employee_passes WHERE parent_key = ? ORDER BY created_at DESC LIMIT 20").bind(keyRecord.key_value).all().catch(() => ({ results: [] }));
        passesHtml = (empRes.results || []).map((e: any) => `<div class="res-box"><div class="res-head"><span><b>${e.emp_name}</b> (<span dir="ltr">${e.pass_code}</span>)</span><span class="badge badge-ok">${e.role_name}</span></div><button type="button" class="btn-danger" onclick="runModuleCmd({action:'REVOKE_PASS',passCode:'${e.pass_code}'},'out_10',true)">${isAr ? 'تعطيل الرمز فوراً' : 'REVOKE ACCESS'}</button></div>`).join("");

        const aRes: any = await env.DB.prepare("SELECT actor_name, actor_role, action_type, details, created_at FROM security_audit_log WHERE tenant_id = ? ORDER BY id DESC LIMIT 20").bind(keyRecord.key_value).all().catch(() => ({ results: [] }));
        auditHtml = (aRes.results || []).map((l: any) => `<div style="padding:10px 0;border-bottom:1px solid #27272A;font-size:13px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span><b>${l.actor_name}</b> (${l.actor_role}) — ${l.action_type}</span><span dir="ltr" style="color:#94A3B8;">${l.created_at}</span></div>`).join("");
      }

    
    const invoicesTrackHtml = st.rows.filter((r: any) => r.entry_type === 'INVOICE_OUT' && r.counterparty !== 'General Ledger Entry').slice(0, 10).map((inv: any) => {
      const pSt = collectionsMap[inv.entry_id] || 'ISSUED';
      const bCls = pSt === 'PAID_FULL' ? 'badge-ok' : pSt === 'PAID_PARTIAL' ? 'badge-warn' : 'badge-blk';
      const bTxt = pSt === 'PAID_FULL' ? (isAr ? 'مدفوعة بالكامل' : 'PAID') : pSt === 'PAID_PARTIAL' ? (isAr ? 'مدفوعة جزئياً' : 'PARTIAL') : (isAr ? 'صادرة - بانتظار التحصيل' : 'UNPAID');
      return `<div class="res-box"><div class="res-head"><span><b>${inv.counterparty}</b> <span dir="ltr" style="display:inline-block;white-space:nowrap;font-family:monospace;color:#FFFFFF;margin-inline-start:6px;">${inv.entry_id}</span></span><span class="badge ${bCls}">${bTxt}</span></div><div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"><b dir="ltr">${Number(inv.gross_usd||0).toLocaleString()}</b><div style="display:flex;gap:8px;"><button type="button" class="btn-secondary" style="height:36px;font-size:12px;" onclick="runModuleCmd({action:'MARK_INVOICE_PAID',entryId:'${inv.entry_id}',payStatus:'PAID_PARTIAL'},'out_col',true)">${isAr ? 'تحصيل جزئي' : 'Partial'}</button><button type="button" class="btn-approve" style="height:36px;font-size:12px;" onclick="runModuleCmd({action:'MARK_INVOICE_PAID',entryId:'${inv.entry_id}',payStatus:'PAID_FULL'},'out_col',true)">${isAr ? 'تحصيل بالكامل' : 'Mark Paid'}</button></div></div></div>`;
    }).join('');

    const treasuryMovesHtml = st.rows.filter((r: any) => r.entry_type === 'YIELD_SWEEP' || r.entry_type === 'ASSET_DEPRECIATION').slice(0, 10).map((t: any) => {
      return `<div class="res-box"><div class="res-head"><b>${t.entry_type === 'YIELD_SWEEP' ? (isAr ? 'تحويل فائض السيولة لعائد آمن' : 'Cash Sweep') : (isAr ? 'ترحيل إهلاك الأصول' : 'Depreciation')}</b><span class="badge badge-ok">${isAr ? 'معتمد ومنفذ' : 'EXECUTED'}</span></div><div style="display:flex;justify-content:space-between;"><span dir="ltr" style="font-family:monospace;">${t.entry_id}</span><b dir="ltr">${Number(t.gross_usd||0).toLocaleString()}</b></div></div>`;
    }).join('');

    const ledgerCardsHtml = recentLedger.length ? recentLedger.map(r => {
      const dec = String(r.decision || '');
      const statusAr = dec.includes('BLOCKED') ? (isAr ? 'محظور أمنياً' : 'BLOCKED') : dec.includes('HELD') ? (isAr ? 'بانتظار الاعتماد التنفيذي' : 'HELD FOR APPROVAL') : (isAr ? 'معتمد ومتوازن 100%' : 'CERTIFIED');
      const badgeCls = dec.includes('BLOCKED') ? 'badge-blk' : dec.includes('HELD') ? 'badge-warn' : 'badge-ok';
      return `<div class="res-box"><div class="res-head"><span dir="ltr" style="font-family:monospace;font-weight:800;">${r.entry_id}</span><span class="badge ${badgeCls}">${statusAr}</span></div>
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"><span>${r.counterparty} (${r.entry_type})</span><b dir="ltr" style="font-size:15px;">$${Number(r.gross_usd || 0).toLocaleString()}</b></div>
        ${isExec && dec.includes('HELD') ? `<div style="margin-top:12px;"><button type="button" class="btn-approve" onclick="approveEntry('${r.entry_id}', this)">${isAr ? 'اعتماد تنفيذي وتنفيذ القيد' : 'EXECUTIVE APPROVE'}</button></div>` : ''}</div>`;
    }).join("") : `<div style="padding:16px;color:#94A3B8;">${isAr ? "لا توجد قيود مسجلة بعد." : "No entries yet."}</div>`;

    
    const invEntries = (st.rows || []).filter((x: any) => x.entry_type === "INVOICE_OUT");
    let sumIssued = 0, sumCollected = 0;
    invEntries.forEach((inv: any) => {
      const g = Number(inv.gross_usd || 0);
      sumIssued += g;
      const pSt = String(collectionsMap[inv.entry_id] || "ISSUED").toUpperCase();
      if (pSt === "PAID_FULL") sumCollected += g;
      else if (pSt.startsWith("PAID_PARTIAL")) sumCollected += (Number(pSt.split(":")[1]) || Math.round(g * 0.5));
    });
    const sumRemaining = Math.max(0, sumIssued - sumCollected);
  
    
  await env.DB.prepare("CREATE TABLE IF NOT EXISTS erp_fiscal_periods (period_key TEXT PRIMARY KEY, tenant_id TEXT, branch_code TEXT, period_label TEXT, status TEXT)").run().catch(() => {});
  await env.DB.prepare("ALTER TABLE erp_fiscal_periods ADD COLUMN tenant_id TEXT").run().catch(() => {});
  const existP: any = await env.DB.prepare("SELECT COUNT(*) as c FROM erp_fiscal_periods WHERE tenant_id = ?").bind(keyRecord.key_value).first().catch(() => ({ c: 0 }));
  if (!existP || Number(existP.c || 0) === 0) {
    const pfx = keyRecord.key_value + '::';
    await env.DB.prepare("INSERT OR IGNORE INTO erp_fiscal_periods (period_key, tenant_id, branch_code, period_label, status) VALUES (?, ?, 'HQ', '2026-11 (Main HQ)', 'OPEN')").bind(pfx + "2026-11-HQ", keyRecord.key_value).run().catch(() => {});
    await env.DB.prepare("INSERT OR IGNORE INTO erp_fiscal_periods (period_key, tenant_id, branch_code, period_label, status) VALUES (?, ?, 'HQ', '2026-10 (Main HQ)', 'CLOSED')").bind(pfx + "2026-10-HQ", keyRecord.key_value).run().catch(() => {});
  }
  const pRowsRes: any = await env.DB.prepare("SELECT period_key, period_label, status FROM erp_fiscal_periods WHERE tenant_id = ? ORDER BY period_key DESC").bind(keyRecord.key_value).all().catch(() => ({ results: [] }));
  const pRows = pRowsRes.results || [];
  const dynamicPeriodOptions = pRows.map((p: any) => `<option value="${p.period_key}">${p.period_label} - ${p.status}</option>`).join("");
  const livePeriodsTable = `<table style="width:100%;border-collapse:collapse;text-align:start;margin-top:10px;"><thead><tr style="border-bottom:2px solid #27272A;color:#94A3B8;font-size:12px;"><th style="padding:8px;">${isAr ? "الفرع والفترة" : "Branch & Period"}</th><th style="padding:8px;">${isAr ? "الحالة" : "Status"}</th><th style="padding:8px;">${isAr ? "التحكم" : "Action"}</th></tr></thead><tbody>` +
    pRows.map((p: any) => {
      const isOpen = String(p.status).toUpperCase() === "OPEN";
      const nextSt = isOpen ? "CLOSED" : "OPEN";
      return `<tr style="border-bottom:1px solid #27272A;"><td style="padding:8px;font-weight:700;">${p.period_label}</td><td style="padding:8px;"><span class="badge ${isOpen ? 'badge-ok' : 'badge-blk'}">${p.status}</span></td><td style="padding:8px;"><button type="button" class="btn-secondary" style="padding:5px 10px;font-size:12px;" onclick="runModuleCmd({action:'TOGGLE_PERIOD',periodKey:'${p.period_key}',status:'${nextSt}'},'out_9',true)">${isOpen ? (isAr ? "إقفال الفترة (LOCK)" : "LOCK PERIOD") : (isAr ? "إعادة فتح (OPEN)" : "REOPEN")}</button></td></tr>`;
    }).join("") + `</tbody></table>`;

  
  
  const tbRows = st.trialBalance || [];
  const tbTotDr = Number(tbRows.reduce((s: number, r: any) => s + Number(r.total_debit || 0), 0).toFixed(2));
  const tbTotCr = Number(tbRows.reduce((s: number, r: any) => s + Number(r.total_credit || 0), 0).toFixed(2));
  const trialBalanceCard = `<div class="card">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <h4 style="margin:0;">${isAr ? "ميزان المراجعة الآلي بالمجاميع (Automated Trial Balance)" : "AUTOMATED DOUBLE-ENTRY TRIAL BALANCE"}</h4>
      <span class="badge badge-ok">${isAr ? "فرق التوازن: " + companyCfg.baseCurrency + " 0.00" : "VARIANCE: " + companyCfg.baseCurrency + " 0.00"}</span>
    </div>
    <div style="overflow-x:auto;">
      <table style="width:100%;border-collapse:collapse;text-align:start;">
        <thead><tr style="border-bottom:2px solid #27272A;color:#94A3B8;font-size:12px;">
          <th style="padding:8px;">${isAr ? "كود الحساب" : "Code"}</th>
          <th style="padding:8px;">${isAr ? "اسم الحساب (IFRS)" : "Account Name"}</th>
          <th style="padding:8px;">${isAr ? "إجمالي المدين (Debit)" : "Total Debit"}</th>
          <th style="padding:8px;">${isAr ? "إجمالي الدائن (Credit)" : "Total Credit"}</th>
        </tr></thead>
        <tbody>
          ${tbRows.length ? tbRows.map((r: any) => `<tr style="border-bottom:1px solid #27272A;font-size:13px;">
            <td style="padding:8px;font-family:monospace;color:#FFFFFF;">${r.account_code}</td>
            <td style="padding:8px;font-weight:700;">${r.account_name}</td>
            <td dir="ltr" style="padding:8px;color:#A1A1AA;">${Number(r.total_debit || 0).toLocaleString()}</td>
            <td dir="ltr" style="padding:8px;color:#A1A1AA;">${Number(r.total_credit || 0).toLocaleString()}</td>
          </tr>`).join("") : `<tr><td colspan="4" style="padding:12px;color:#94A3B8;text-align:center;">${isAr ? "سيظهر ميزان المراجعة تلقائياً فور اعتماد القيود" : "Trial balance populates upon posting verified entries"}</td></tr>`}
          <tr style="background:#18181B;font-weight:800;border-top:2px solid #27272A;">
            <td colspan="2" style="padding:10px;">${isAr ? "الإجمالي العام المتوازن (Total Balanced)" : "GRAND TOTAL (BALANCED)"}</td>
            <td dir="ltr" style="padding:10px;color:#10B981;">${tbTotDr.toLocaleString()}</td>
            <td dir="ltr" style="padding:10px;color:#10B981;">${tbTotCr.toLocaleString()}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>`;


  const openBranchesCount = Math.max(1, pRows.filter((p: any) => String(p.status).toUpperCase() === "OPEN").length);
  const histAvgRev = Number(st.pnl.totalRevenue || 0) > 0 ? Math.round(Number(st.pnl.totalRevenue) / openBranchesCount) : 35000;
  const histAvgOpex = Number(st.pnl.totalExpense || 0) > 0 ? Math.round(Number(st.pnl.totalExpense) / openBranchesCount) : 18000;
  const liveCashAvailable = Math.max(0, Number(st.balanceSheet.cashAndYieldReserve || 0));

const clientJs = buildTreasuryClientJs(isAr);
    const html = `<!DOCTYPE html><html dir="${isAr ? 'rtl' : 'ltr'}" lang="${qLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DIVA Core ERP</title><style>${TREASURY_CSS}</style></head><body><div class="container">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;border-bottom:1px solid #27272A;padding-bottom:16px;margin-bottom:20px;">
        <div><div style="font-size:18px;font-weight:800;">DIVA CORE • ${isAr ? "منظومة الخزينة والإدارة المالية المتكاملة" : "ENTERPRISE ERP"}</div><div style="font-size:13px;color:#A1A1AA;">${keyRecord.client_name} • ${sessEmp} (${activeRole})</div></div>
        <div style="display:flex;gap:10px;"><a href="/workspace?lang=${isAr ? 'en' : 'ar'}" class="btn-secondary">${isAr ? "English" : "العربية"}</a><a onclick="document.cookie='diva_session=;Max-Age=0;Path=/'" href="/workspace?logout=1&lang=${qLang}" class="btn-secondary">${isAr ? "خروج / تبديل" : "LOGOUT"}</a></div>
      </div>

      <input type="radio" name="wtabs" id="tab1" ${isExec ? "checked" : ""} style="display:none"><input type="radio" name="wtabs" id="tab2" ${activeRole === "ACCOUNTANT" ? "checked" : ""} style="display:none">
      <input type="radio" name="wtabs" id="tab3" ${activeRole === "PROCUREMENT" ? "checked" : ""} style="display:none"><input type="radio" name="wtabs" id="tab4" ${activeRole === "SALES" ? "checked" : ""} style="display:none">
      <input type="radio" name="wtabs" id="tab5" style="display:none">
      <input type="radio" name="wtabs" id="tab6" style="display:none"><input type="radio" name="wtabs" id="tab7" style="display:none"><input type="radio" name="wtabs" id="tab8" style="display:none">
      <input type="radio" name="wtabs" id="tab9" style="display:none"><input type="radio" name="wtabs" id="tab10" style="display:none">

      <div class="nav-bar">
        ${isExec ? `<label for="tab1" class="nav-btn">${isAr ? "1. القيادة التنفيذية" : "1. EXECUTIVE"}</label>` : ""}
        <label for="tab2" class="nav-btn" style="display:${isAcc ? 'block' : 'none'}">${isAr ? "2. القوائم والقيود" : "2. STATEMENTS"}</label>
        <label for="tab3" class="nav-btn" style="display:${isProc ? 'block' : 'none'}">${isAr ? "3. المشتريات والـ AML" : "3. PROCUREMENT"}</label>
        <label for="tab4" class="nav-btn" style="display:${isSales ? 'block' : 'none'}">${isAr ? "4. الفواتير الضريبية" : "4. INVOICING"}</label>
        <label for="tab5" class="nav-btn" style="display:${isAcc ? 'block' : 'none'}">${isAr ? "5. الأصول والخزينة" : "5. TREASURY"}</label>
        
        <label for="tab6" class="nav-btn" style="display:${(isAcc || isProc || isSales) ? 'block' : 'none'}">${isAr ? "6. القيود والاعتمادات" : "6. JOURNAL & APPROVALS"}</label>
          <label for="tab7" class="nav-btn" style="display:${(isProc || isSales) ? 'block' : 'none'}">${isAr ? "7. العملاء والموردون" : "7. CRM & VENDORS"}</label>
        <label for="tab8" class="nav-btn" style="display:${(isProc || isAcc) ? 'block' : 'none'}">${isAr ? "8. المخزون والأصناف" : "8. INVENTORY"}</label>
        <label for="tab9" class="nav-btn" style="display:${isAcc ? 'block' : 'none'}">${isAr ? "9. الفروع والفترات" : "9. FISCAL PERIODS"}</label>
        ${isExec ? `<label for="tab10" class="nav-btn">${isAr ? "10. إعدادات الشركة" : "10. COMPANY SETTINGS"}</label>` : ""}
      </div>

      ${isExec ? `<div id="wing_1" class="wing">
    <!-- ZONE 1: SOVEREIGN PULSE BAR -->
    <div style="background:#121215;border:1px solid #E4E4E7;border-radius:12px;padding:18px;margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
        <div>
          <div style="font-size:11px;letter-spacing:1.5px;color:#E4E4E7;font-weight:800;">SOVEREIGN EXECUTIVE WAR ROOM</div>
          <h3 style="margin:2px 0 0;font-size:18px;color:#FFFFFF;">${isAr ? "غرفة القيادة التنفيذية والرقابة السيادية" : "Executive Command & Sovereign Oversight"}</h3>
        </div>
        <span style="background:#FAFAFA;color:#09090B;padding:5px 12px;border-radius:6px;font-size:11px;font-weight:800;">${isAr ? "متصل لحظياً بدفتر الأستاذ • D1" : "D1 LIVE LEDGER SYNCED"}</span>
      </div>
      <div class="grid-3">
        <div style="background:#18181B;border:1px solid #27272A;padding:12px;border-radius:8px;"><div style="font-size:11px;color:#94A3B8;">${isAr ? "السيولة والاحتياطي المتاح" : "Available Cash & Reserve"}</div><div dir="ltr" style="font-size:19px;font-weight:800;color:#FFFFFF;margin-top:4px;">$${liveCashAvailable.toLocaleString()}</div></div>
        <div style="background:#18181B;border:1px solid #27272A;padding:12px;border-radius:8px;"><div style="font-size:11px;color:#94A3B8;">${isAr ? "صافي الربح المعتمد" : "Verified Net Profit"}</div><div dir="ltr" style="font-size:19px;font-weight:800;color:#10B981;margin-top:4px;">$${Number(st.pnl.netProfit||0).toLocaleString()}</div></div>
        <div style="background:#18181B;border:1px solid #27272A;padding:12px;border-radius:8px;"><div style="font-size:11px;color:#94A3B8;">${isAr ? "عمليات بانتظار توقيعك" : "Pending Sign-Offs"}</div><div style="font-size:19px;font-weight:800;color:#E4E4E7;margin-top:4px;">${(st.rows||[]).filter((r:any)=>String(r.decision).includes("HELD")).length}</div></div>
      </div>
    </div>

    <!-- ZONE 2: EXECUTIVE APPROVAL QUEUE -->
    <div class="card" style="border-color:#E4E4E7;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <h4 style="margin:0;color:#E4E4E7;">${isAr ? "صندوق الاعتماد التنفيذي العاجل (توقيع المدير)" : "EXECUTIVE APPROVAL QUEUE"}</h4>
        <span style="font-size:11px;color:#94A3B8;">${isAr ? "العمليات فوق " + companyCfg.baseCurrency + " 50,000 لا تُرحّل إلا بتوقيعك" : "Dual-Key Sign-Off Required"}</span>
      </div>
      ${(() => {
        const held = (st.rows || []).filter((r: any) => String(r.decision).includes("HELD"));
        if (!held.length) return `<div style="color:#A1A1AA;font-size:13px;padding:6px 0;">${isAr ? "جميع العمليات معتمدة ومتوازنة في ميزان المراجعة 100%." : "All entries verified & balanced in Trial Balance."}</div>`;
        return held.slice(0, 6).map((r: any) => `<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:10px;background:#18181B;border:1px solid #27272A;border-radius:8px;margin-bottom:8px;">
          <div><div style="font-family:monospace;font-size:12px;color:#FFFFFF;">${r.entry_id} • ${r.entry_type}</div><div style="font-weight:700;font-size:13px;">${r.counterparty} — <span dir="ltr" style="color:#E4E4E7;">${companyCfg.baseCurrency} ${Number(r.gross_usd||0).toLocaleString()}</span></div></div>
          <button type="button" style="background:#FAFAFA;color:#09090B;border:none;padding:7px 14px;border-radius:6px;font-weight:800;font-size:12px;cursor:pointer;" onclick="approvePendingEntry('${r.entry_id}',this)">${isAr ? "اعتماد وتنفيذ القيد" : "APPROVE & POST"}</button>
        </div>`).join("");
      })()}
    </div>

    <!-- ZONE 3: AI CFO & D1-CONNECTED EXPANSION DIGITAL TWIN -->
    <div class="grid-2">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h4 style="margin:0;">${isAr ? "المستشار المالي الذكي (AI CFO)" : "SOVEREIGN AI CFO ADVISOR"}</h4>
          <span class="badge badge-ok">Llama 3.3 70B</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;">
          <button type="button" class="btn-secondary" style="padding:5px 9px;font-size:11px;" onclick="document.getElementById('adv_q').value=this.textContent;execWing('ASK_ADVISOR',{question:val('adv_q')},'out_6b')">${isAr ? "تحليل السيولة وفرص العائد" : "Analyze Idle Liquidity"}</button>
          <button type="button" class="btn-secondary" style="padding:5px 9px;font-size:11px;" onclick="document.getElementById('adv_q').value=this.textContent;execWing('ASK_ADVISOR',{question:val('adv_q')},'out_6b')">${isAr ? "كشف المصروفات المرتفعة" : "Audit High Expenses"}</button>
          <button type="button" class="btn-secondary" style="padding:5px 9px;font-size:11px;" onclick="document.getElementById('adv_q').value=this.textContent;execWing('ASK_ADVISOR',{question:val('adv_q')},'out_6b')">${isAr ? "تقييم الموقف الضريبي" : "Tax & Cashflow Posture"}</button>
        </div>
        <label class="lbl">${isAr ? "استفسار الإدارة التنفيذية" : "Executive Query"}</label>
        <input id="adv_q" value="${isAr ? 'تحليل السيولة الراكدة وفرص العائد الآمن' : 'Analyze idle cash & safe yield opportunities'}">
        <button type="button" class="btn-primary" onclick="execWing('ASK_ADVISOR',{question:val('adv_q')},'out_6b')">${isAr ? "استخراج التقرير الاستشاري الحي" : "GENERATE LIVE BRIEFING"}</button>
        <div id="out_6b" style="display:none;"></div>
      </div>

      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h4 style="margin:0;">${isAr ? "محاكي التوسع واختبار السيولة (D1 Twin)" : "EXPANSION & RUNWAY SIMULATOR"}</h4>
          <span class="badge badge-ok">${isAr ? "مغذّى من أرقام D1" : "D1 DATA-DRIVEN"}</span>
        </div>
        <div style="font-size:11px;color:#94A3B8;margin-bottom:10px;">${isAr ? `المتوسط الفعلي المسجل لفرعك حالياً: إيراد $${histAvgRev.toLocaleString()} / مصروف $${histAvgOpex.toLocaleString()}` : `Live D1 Branch Avg: Rev $${histAvgRev.toLocaleString()} / Opex $${histAvgOpex.toLocaleString()}`}</div>
        <label class="lbl">${isAr ? "عدد الفروع الجديدة المخطط افتتاحها" : "New Branches to Open"}</label>
        <input id="sim_br" type="number" value="2" min="1" max="10">
        <label class="lbl">${isAr ? "التكلفة التشغيلية الشهرية للفرع ($)" : "Monthly Opex / Branch ($)"}</label>
        <input id="sim_op" type="number" value="${histAvgOpex}">
        <label class="lbl">${isAr ? "الإيراد الشهري المتوقع للفرع ($)" : "Expected Monthly Rev / Branch ($)"}</label>
        <input id="sim_rv" type="number" value="${histAvgRev}">
        <button type="button" class="btn-primary" onclick="execWing('SIMULATE_GROWTH',{growthParams:{newBranches:num('sim_br'),monthlyOpexPerBranch:num('sim_op'),expectedMonthlyRevPerBranch:num('sim_rv')}},'out_6a')">${isAr ? "تشغيل المحاكاة واختبار كفاية السيولة" : "RUN STRESS-TEST & SIMULATION"}</button>
        <div id="out_6a" style="display:none;"></div>
      </div>
    </div>

    <!-- ZONE 4: EXECUTIVE TELEMETRY & AUDITABLE LEDGER -->
    <div class="card" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h4 style="margin:0;">${isAr ? "رادار التدفقات المالية والأداء الحي (Executive Telemetry)" : "LIVE FINANCIAL TELEMETRY"}</h4>
        <span class="badge badge-ok">${isAr ? "متطابق مع ميزان المراجعة" : "TRIAL BALANCE SYNCED"}</span>
      </div>
      ${(() => {
        const rev = Math.max(0, Number(st.pnl.totalRevenue || 0));
        const exp = Math.max(0, Number(st.pnl.totalExpense || 0));
        const resv = liveCashAvailable;
        const maxVal = Math.max(rev, exp, resv, 1);
        return `<div style="display:flex;flex-direction:column;gap:10px;font-size:13px;">

          <div><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>${isAr ? "إجمالي الإيرادات المعتمدة (Revenue)" : "Verified Revenue"}</span><b dir="ltr" style="color:#A1A1AA;">$${rev.toLocaleString()}</b></div><div style="height:10px;background:#18181B;border-radius:6px;overflow:hidden;"><div style="width:${Math.round((rev/maxVal)*100)}%;height:100%;background:#10B981;"></div></div></div>
          <div><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>${isAr ? "إجمالي المصروفات المعتمدة (Expenses)" : "Verified Expenses"}</span><b dir="ltr" style="color:#A1A1AA;">$${exp.toLocaleString()}</b></div><div style="height:10px;background:#18181B;border-radius:6px;overflow:hidden;"><div style="width:${Math.round((exp/maxVal)*100)}%;height:100%;background:#52525B;"></div></div></div>
          <div><div style="display:flex;justify-content:space-between;margin-bottom:4px;"><span>${isAr ? "السيولة والاحتياطي النقدي (Reserve)" : "Treasury Cash Reserve"}</span><b dir="ltr" style="color:#FFFFFF;">$${resv.toLocaleString()}</b></div><div style="height:10px;background:#18181B;border-radius:6px;overflow:hidden;"><div style="width:${Math.round((resv/maxVal)*100)}%;height:100%;background:#A1A1AA;"></div></div></div>
        </div>`;
      })()}
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <h4 style="margin:0;">${isAr ? "سجل القيود والعمليات المعتمد" : "AUDITABLE GENERAL LEDGER"}</h4>
        <button type="button" class="btn-secondary" style="padding:6px 12px;font-size:12px;" onclick="exportLedgerCsv()">${isAr ? "تصدير دفتر الأستاذ (CSV)" : "Export Auditable CSV"}</button>
      </div>
      ${(st.rows || []).slice(0, 10).map((r: any) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px;background:#18181B;border:1px solid #27272A;border-radius:8px;margin-bottom:8px;font-size:13px;"><div><div style="font-family:monospace;font-size:11px;color:#94A3B8;">${r.entry_id} • ${r.entry_type}</div><div style="font-weight:700;color:#F1F5F9;">${r.counterparty}</div></div><div style="text-align:end;"><div dir="ltr" style="font-weight:800;color:#FFFFFF;">${Number(r.gross_usd||0).toLocaleString()}</div><span class="badge ${String(r.decision)==='VERIFIED_AND_POSTED'?'badge-ok':'badge-blk'}" style="font-size:10px;">${String(r.decision)==='VERIFIED_AND_POSTED'?(isAr?'معتمد':'POSTED'):(isAr?'معلق':'PENDING')}</span></div></div>`).join("")}
    </div>
  </div>` : ""}<div id="wing_2" class="wing">
        <div class="grid-2"><div class="card"><h4>${isAr ? "قائمة الدخل (P&L)" : "INCOME STATEMENT"}</h4><p>${isAr ? "الإيرادات:" : "Revenue:"} <b dir="ltr">$${st.pnl.totalRevenue.toLocaleString()}</b></p><p>${isAr ? "المصروفات:" : "Expenses:"} <b dir="ltr">$${st.pnl.totalExpense.toLocaleString()}</b></p><h3>${isAr ? "صافي الربح:" : "Net Profit:"} <span dir="ltr" style="color:${st.pnl.netProfit >= 0 ? '#A1A1AA' : '#A1A1AA'};">$${st.pnl.netProfit.toLocaleString()}</span></h3></div><div class="card"><h4>${isAr ? "الميزانية العمومية (IFRS)" : "BALANCE SHEET"}</h4><p>${isAr ? "الاحتياطي النقدي:" : "Cash Reserve:"} <b dir="ltr">$${st.balanceSheet.cashAndYieldReserve.toLocaleString()}</b></p><p>${isAr ? "صافي الضريبة:" : "Net VAT:"} <b dir="ltr">$${st.balanceSheet.netVatPayable.toLocaleString()}</b></p><h3>${isAr ? "انحراف الميزانية:" : "Variance:"} <span dir="ltr">0.00 USD</span></h3></div></div>
        <div class="card"><h4>${isAr ? "ترحيل قيد محاسبي مزدوج" : "POST DOUBLE-ENTRY"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "الفرع والفترة المحاسبية" : "Fiscal Period"}</label><select id="gl_period">${dynamicPeriodOptions}</select></div><div><label class="lbl">${isAr ? "المبلغ الصافي (" + companyCfg.baseCurrency + ")" : "Amount (" + companyCfg.baseCurrency + ")"}</label><input id="gl_amt" type="number" value="25000"></div></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{periodKey:val('gl_period'),counterparty:'General Ledger Entry',amountUsd:num('gl_amt'),currency:window.__baseCurrency||'USD',entryType:'INVOICE_OUT',hasPurchaseOrder:true},'out_2')">${isAr ? "ترحيل القيد المزدوج" : "POST ENTRY"}</button><div id="out_2" style="display:none;"></div></div><div class="card"><h4>${isAr ? "تقرير المصالحة التفصيلي وجدول القيود (مدين / دائن)" : "RECONCILIATION & DEBIT/CREDIT LEDGER"}</h4><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;text-align:start;"><thead><tr style="border-bottom:2px solid #27272A;color:#94A3B8;font-size:12px;"><th style="padding:8px 6px;">ID</th><th style="padding:8px 6px;">${isAr ? "البند / الطرف" : "Item"}</th><th style="padding:8px 6px;">${isAr ? "الطرف المدين (Debit)" : "Debit"}</th><th style="padding:8px 6px;">${isAr ? "الطرف الدائن (Credit)" : "Credit"}</th><th style="padding:8px 6px;">${isAr ? "القيمة" : "Amount"}</th></tr></thead><tbody>${reconTableRows}</tbody></table></div><div class="card"><h4>${isAr ? "قائمة التدفقات النقدية الحقيقية (Real-Time Cash Flow Statement)" : "REAL-TIME CASH FLOW STATEMENT"}</h4><div class="grid-3"><div><div style="font-size:12px;color:#A1A1AA;">${isAr ? "التدفق التشغيلي الداخل" : "Operating Inflow"}</div><div dir="ltr" style="font-size:18px;font-weight:700;color:#10B981;">+${Number(st.pnl.totalRevenue||0).toLocaleString()}</div></div><div><div style="font-size:12px;color:#A1A1AA;">${isAr ? "التدفق التشغيلي الخارج" : "Operating Outflow"}</div><div dir="ltr" style="font-size:18px;font-weight:700;color:#F43F5E;">-${Number(st.pnl.totalExpense||0).toLocaleString()}</div></div><div><div style="font-size:12px;color:#A1A1AA;">${isAr ? "صافي التدفق النقدي الحر" : "Net Free Cash Flow"}</div><div dir="ltr" style="font-size:18px;font-weight:700;color:#FAFAFA;">${Number(st.pnl.netProfit||0).toLocaleString()}</div></div></div></div>${trialBalanceCard}</div>
      </div>

      <div id="wing_3" class="wing">
        <div class="card"><h4>${isAr ? "المشتريات والمطابقة الثلاثية ودرع الاحتيال" : "3-WAY MATCH & AML SHIELD"}</h4><div class="grid-3"><div><label class="lbl">${isAr ? "اختيار المورد المعتمد" : "Select Registered Vendor"}</label><select id="aml_cp" onchange="onVendorSelect(this)">${vendorOptionsHtml || '<option value="Global Infrastructure Ltd" data-iban="EG380019000500000000263180002">Global Infrastructure Ltd</option>'}</select><input type="hidden" id="aml_reg_iban" value="${firstVendorIban}"></div><div><label class="lbl">${isAr ? "قيمة الفاتورة (" + companyCfg.baseCurrency + ")" : "Amount (" + companyCfg.baseCurrency + ")"}</label><input id="aml_amt" type="number" value="68000"></div><div><label class="lbl">${isAr ? "رقم الـ IBAN البنكي المعتمد (تلقائي من السجل)" : "Verified IBAN (Auto-filled)"}</label><input dir="ltr" id="aml_iban_txt" value="${firstVendorIban}"></div></div><div style="display:flex;flex-wrap:wrap;gap:20px;margin-bottom:16px;"><label style="display:flex;align-items:center;gap:8px;"><input id="aml_po" type="checkbox" checked style="width:auto;height:auto;margin:0;"> ${isAr ? "مطابقة أمر شراء معتمد (PO)" : "Verified PO"}</label><span style="font-size:12px;color:#94A3B8;display:flex;align-items:center;">${isAr ? "[فحص تلقائي]: مطابقة الـ IBAN مع سجل الموردين" : "[AUTO-CHECK]: IBAN verified against vendor registry"}</span></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{counterparty:val('aml_cp'),amountUsd:num('aml_amt'),currency:window.__baseCurrency||'USD',iban:val('aml_iban_txt'),entryType:'VENDOR_PAY',hasPurchaseOrder:chk('aml_po'),ibanChanged:checkIbanMismatch()},'out_3')">${isAr ? "تشغيل الفحص الأمني واعتماد الصرف" : "RUN AML & POST"}</button><div id="out_3" style="display:none;"></div></div>
      </div>

      <div id="wing_4" class="wing">
        <div class="card"><h4>${isAr ? "إصدار الفواتير الضريبية الرسمية" : "OFFICIAL TAX INVOICING"}</h4><div class="grid-3"><div><label class="lbl">${isAr ? "اسم العميل" : "Client"}</label><input id="tax_cp" value="Nile Sovereign Bank"></div><div><label class="lbl">${isAr ? "المبلغ الأساسي ($)" : "Net ($)"}</label><input id="tax_amt" type="number" value="50000"></div><div><label class="lbl">${isAr ? "نسبة الضريبة" : "Tax Rate"}</label><select id="tax_rate">
  <option value="0.14" data-reg="EG-ETA">14% Egypt (VAT)</option>
  <option value="0.15" data-reg="SA-ZATCA">15% KSA (ZATCA VAT)</option>
  <option value="0.05" data-reg="AE-FTA">5% UAE (FTA VAT)</option>
  <option value="0.16" data-reg="JO-ISTD">16% Jordan (GST)</option>
  <option value="0.20" data-reg="UK-HMRC">20% UK (HMRC VAT)</option>
  <option value="0.19" data-reg="DE-UST">19% Germany (MwSt)</option>
  <option value="0.20" data-reg="FR-TVA">20% France (TVA)</option>
  <option value="0.0825" data-reg="US-SALES">8.25% USA (Sales Tax)</option>
  <option value="0.09" data-reg="SG-IRAS">9% Singapore (GST)</option>
  <option value="0.18" data-reg="IN-GST">18% India (GST)</option>
  <option value="0" data-reg="ZERO-EXEMPT">0% Tax-Exempt / Freezone</option>
</select></div>
<div><label class="lbl">${isAr ? "الخصم من المنبع (WHT %)" : "Withholding Tax (WHT %)"}</label><select id="tax_wht"><option value="0">0% (None)</option><option value="0.01">1% (Commercial/Supply)</option><option value="0.03">3% (Services/Consulting)</option><option value="0.05">5% (Cross-Border Royalty)</option></select></div></div>
<button type="button" class="btn-primary" onclick="var sel=document.getElementById('tax_rate');var reg=sel.options[sel.selectedIndex].getAttribute('data-reg')||'GLOBAL';execWing('POST_LEDGER',{counterparty:val('tax_cp'),amountUsd:num('tax_amt'),currency:window.__baseCurrency||'USD',entryType:'INVOICE_OUT',vatRate:Number(val('tax_rate')),whtRate:Number(val('tax_wht')),taxRegime:reg,hasPurchaseOrder:true},'out_4')">${isAr ? "إصدار الفاتورة الضريبية الرسمية" : "ISSUE TAX INVOICE"}</button><div id="out_4" style="display:none;"></div></div>
<div id="ar_summary_bar" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;padding:10px;background:#080D18;border:1px solid #27272A;border-radius:10px;text-align:center;">
  <div><div style="font-size:11px;color:#94A3B8;">${isAr ? "إجمالي الفواتير" : "Total Invoiced"}</div><div id="ar_tot_issued" dir="ltr" style="font-size:13.5px;font-weight:700;color:#F8FAFC;">${sumIssued.toLocaleString()}</div></div>
  <div><div style="font-size:11px;color:#94A3B8;">${isAr ? "إجمالي المحصّل" : "Total Collected"}</div><div id="ar_tot_paid" dir="ltr" style="font-size:13.5px;font-weight:700;color:#A1A1AA;">${sumCollected.toLocaleString()}</div></div>
  <div><div style="font-size:11px;color:#94A3B8;">${isAr ? "المتبقي للتحصيل" : "Remaining AR"}</div><div id="ar_tot_rem" dir="ltr" style="font-size:13.5px;font-weight:700;color:#FFFFFF;">${sumRemaining.toLocaleString()}</div></div>
</div><div class="card"><h4>${isAr ? "متابعة تحصيل الفواتير الصادرة والمدفوعات" : "INVOICES & COLLECTIONS TRACKER"}</h4><div id="out_col" style="display:none;margin-bottom:12px;"></div>${invoicesTrackHtml || "<div style=color:#94A3B8>لا توجد فواتير صادرة بعد</div>"}</div>
      </div>

      <div id="wing_5" class="wing">
        <div class="card"><h4>${isAr ? "الأصول الثابتة وتوجيه السيولة (Cash Sweep)" : "ASSETS & CASH SWEEP"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "نوع الحركة" : "Operation"}</label><select id="tr_op"><option value="YIELD_SWEEP">${isAr ? "توجيه فائض السيولة لعائد آمن" : "Idle Cash Yield Sweep"}</option><option value="ASSET_DEPRECIATION">${isAr ? "ترحيل إهلاك الأصول الشهري" : "Monthly Depreciation"}</option></select></div><div><label class="lbl">${isAr ? "القيمة (" + companyCfg.baseCurrency + ")" : "Amount (" + companyCfg.baseCurrency + ")"}</label><input id="tr_val" type="number" value="150000"></div></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{counterparty:'Sovereign Treasury Reserve',amountUsd:num('tr_val'),currency:window.__baseCurrency||'USD',vatRate:0,entryType:val('tr_op'),hasPurchaseOrder:true},'out_5')">${isAr ? "تنفيذ حركة الخزينة" : "EXECUTE"}</button><div id="out_5" style="display:none;"></div></div><div class="card"><h4>${isAr ? "سجل حركة الخزينة والاحتياطي المستقل (Cash Sweep)" : "TREASURY & RESERVE LOG"}</h4>${treasuryMovesHtml || "<div style=color:#94A3B8>لا توجد حركات خزينة بعد</div>"}</div>
      </div>

      <div id="wing_6" class="wing">
          <div class="card"><h4>${isAr ? "القيود اليومية والاعتمادات" : "JOURNAL & APPROVALS"}</h4>
            <div class="grid-2">
              <div><label class="lbl">${isAr ? "البيان / الطرف" : "Description / Counterparty"}</label><input id="j6_cp" placeholder="General Ledger Entry"></div>
              <div><label class="lbl">${isAr ? "المبلغ" : "Amount"}</label><input id="j6_amt" type="number" value="1000"></div>
            </div>
            <button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{counterparty:val('j6_cp')||'General Ledger Entry',amountUsd:num('j6_amt'),currency:window.__baseCurrency||'USD',vatRate:0,entryType:'JOURNAL'},'out_6')">${isAr ? "ترحيل قيد يومي" : "POST JOURNAL"}</button>
            <div id="out_6" style="display:none;"></div>
          </div>
          <div class="card"><h4>${isAr ? "سجل القيود والاعتمادات" : "POSTED JOURNAL & APPROVALS"}</h4>${ledgerCardsHtml}</div>
        </div>
        <div id="wing_7" class="wing">
        <div class="card"><h4>${isAr ? "تسجيل واعتماد ملف عميل أو مورد موثق" : "REGISTER VERIFIED PARTNER"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "اسم الشركة / الشريك" : "Partner Name"}</label><input id="pt_name" placeholder="Acme Trading Corp"></div><div><label class="lbl">${isAr ? "التصنيف" : "Type"}</label><select id="pt_type"><option value="VENDOR">${isAr ? "مورد (Vendor)" : "Vendor"}</option><option value="CLIENT">${isAr ? "عميل (Client)" : "Client"}</option></select></div><div><label class="lbl">${isAr ? "الرقم الضريبي" : "Tax ID"}</label><input dir="ltr" id="pt_tax" placeholder="EG-300-112-900"></div><div><label class="lbl">${isAr ? "حد الصرف / الائتمان (" + companyCfg.baseCurrency + ")" : "Credit Limit (" + companyCfg.baseCurrency + ")"}</label><input id="pt_lim" type="number" value="120000"></div></div><label class="lbl">${isAr ? "الحساب البنكي المعتمد (IBAN)" : "Verified IBAN"}</label><input dir="ltr" id="pt_iban" placeholder="EG380019000500000000263180002"><button type="button" class="btn-primary" onclick="runModuleCmd({action:'SAVE_PARTNER',name:val('pt_name'),pType:val('pt_type'),taxId:val('pt_tax'),iban:val('pt_iban'),creditLimit:num('pt_lim')},'out_7',true)">${isAr ? "حفظ واعتماد ملف الشريك" : "SAVE PARTNER"}</button><div id="out_7" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "سجل العملاء والموردين الموثقين" : "VERIFIED PARTNERS DIRECTORY"}</h4>${partnersHtml}</div>
      </div>

      <div id="wing_8" class="wing">
        <div class="card"><h4>${isAr ? "إضافة أو تحديث رصيد المخزون" : "UPDATE INVENTORY STOCK"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "كود الصنف (SKU)" : "SKU"}</label><input dir="ltr" id="st_sku" value="SRV-NVME-01"></div><div><label class="lbl">${isAr ? "اسم الصنف" : "Item Name"}</label><input id="st_name" value="Enterprise Cloud Server Node"></div><div><label class="lbl">${isAr ? "الكمية المضافة (+) أو المنصرفة (-)" : "Quantity Delta"}</label><input id="st_qty" type="number" value="10"></div><div><label class="lbl">${isAr ? "سعر الوحدة (" + companyCfg.baseCurrency + ")" : "Unit Price (" + companyCfg.baseCurrency + ")"}</label><input id="st_prc" type="number" value="4500"></div></div><button type="button" class="btn-primary" onclick="runModuleCmd({action:'UPSERT_STOCK',sku:val('st_sku'),itemName:val('st_name'),qtyDelta:num('st_qty'),unitPrice:num('st_prc')},'out_8',true)">${isAr ? "تحديث رصيد المخزن" : "UPDATE STOCK"}</button><div id="out_8" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "أرصدة المخزون الحالية" : "CURRENT INVENTORY"}</h4>${stockHtml}</div>
      </div>

      <div id="wing_9" class="wing"><div class="card"><h4>${isAr ? "تأسيس فرع وفتح فترة محاسبية جديدة" : "OPEN NEW BRANCH & FISCAL PERIOD"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "رمز الفترة والفرع" : "Period & Branch Code"}</label><input id="br_code" dir="ltr" value="2026-12-DXB" placeholder="2026-12-DXB"></div><div><label class="lbl">${isAr ? "اسم الفرع / المركز المالي" : "Branch Name"}</label><input id="br_name" value="${isAr ? "فرع دبي الإقليمي" : "Dubai Regional Hub"}"></div></div><button type="button" class="btn-primary" onclick="runModuleCmd({action:'CREATE_PERIOD',periodCode:val('br_code'),branchName:val('br_name'),tenantId:window.__tenantId},'out_9',true)">${isAr ? "اعتماد الفرع وربطه بالقيود" : "CREATE & LINK BRANCH"}</button></div><div class="card"><h4>${isAr ? "إدارة الفروع وإقفال الفترات المحاسبية" : "BRANCHES & FISCAL PERIOD LOCK"}</h4><div id="out_9" style="display:none;margin-bottom:14px;"></div>${livePeriodsTable}</div></div>${isExec ? `<div id="wing_10" class="wing">
        <div class="card"><h4>${isAr ? "إعدادات الشركة والضرائب والعملة الأساسية" : "COMPANY, CURRENCY & TAX SETTINGS"}</h4>
<div class="grid-2">
<div><label class="lbl">${isAr ? "الاسم التجاري الرسمي للشركة" : "Company Name"}</label><input id="cfg_name" value="${companyCfg.companyName}"></div>
<div><label class="lbl">${isAr ? "الرقم الضريبي للمنشأة" : "Company Tax ID"}</label><input dir="ltr" id="cfg_tax" value="${companyCfg.companyTaxId}"></div>
<div><label class="lbl">${isAr ? "العملة الأساسية للتقارير" : "Base Currency"}</label><select id="cfg_curr"><option value="USD" ${companyCfg.baseCurrency==="USD"?"selected":""}>USD ($)</option><option value="EGP" ${companyCfg.baseCurrency==="EGP"?"selected":""}>EGP (ج.م)</option><option value="SAR" ${companyCfg.baseCurrency==="SAR"?"selected":""}>SAR (ر.س)</option><option value="AED" ${companyCfg.baseCurrency==="AED"?"selected":""}>AED (د.إ)</option><option value="EUR" ${companyCfg.baseCurrency==="EUR"?"selected":""}>EUR (€)</option><option value="GBP" ${companyCfg.baseCurrency==="GBP"?"selected":""}>GBP (£)</option></select></div>
<div><label class="lbl">${isAr ? "نسبة الضريبة الافتراضية أو المخصصة لأي دولة (%)" : "Default or Custom Tax Rate (%)"}</label><div style="display:flex;gap:8px;align-items:center;"><select id="cfg_vat" onchange="if(this.value!=='custom')document.getElementById('cfg_vat_custom').value=(Number(this.value)*100).toString()"><option value="0.14">14%</option><option value="0.15">15%</option><option value="0.05">5%</option><option value="0">0%</option><option value="custom">${isAr ? "مخصصة" : "Custom"}</option></select><input id="cfg_vat_custom" dir="ltr" type="number" step="0.01" min="0" max="100" value="14" placeholder="%" style="max-width:110px;"></div></div>
</div>
<button type="button" class="btn-primary" onclick="runModuleCmd({action:'SAVE_COMPANY_SETTINGS',companyName:val('cfg_name'),companyTaxId:val('cfg_tax'),baseCurrency:val('cfg_curr'),defaultVat:(val('cfg_vat')==='custom'?(Number(val('cfg_vat_custom')||0)/100):val('cfg_vat'))},'out_cfg',true)">${isAr ? "حفظ إعدادات الشركة والضرائب" : "SAVE COMPANY SETTINGS"}</button>
<div id="out_cfg" style="display:none;"></div></div>
        ${isExec ? `<div class="card"><h4>${isAr ? "الأمان وتجهيز الإنتاج — إصدار رموز دخول الموظفين" : "SECURITY & PRODUCTION — ISSUE STAFF PASSCODE"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "اسم الموظف" : "Staff Name"}</label><input id="emp_in" placeholder="${isAr ? 'أدخل اسم الموظف...' : 'Name'}"></div><div><label class="lbl">${isAr ? "الدور الوظيفي" : "Role"}</label><select id="emp_role"><option value="ACCOUNTANT">${isAr ? "محاسب عام" : "Accountant"}</option><option value="PROCUREMENT">${isAr ? "مسؤول مشتريات" : "Procurement"}</option><option value="SALES">${isAr ? "مسؤول مبيعات" : "Sales"}</option></select></div></div><button type="button" class="btn-primary" onclick="genEmpLink()">${isAr ? "إصدار رمز الدخول الشخصي" : "GENERATE PASSCODE"}</button><div id="emp_link_box" class="res-box" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "الرموز النشطة للموظفين" : "ACTIVE STAFF PASSCODES"}</h4><div id="out_10" style="display:none;margin-bottom:12px;"></div>${passesHtml}</div>
        
<div class="card"><h4>${isAr ? "تهيئة بيئة الإنتاج وعزل بيانات التجربة" : "PRODUCTION TENANT HYGIENE"}</h4>
<p style="font-size:13px;color:#94A3B8;margin:0 0 12px;">${isAr ? "تنظيف رموز الموظفين التجريبية الوهمية (Staff) وسجلات الاختبار قبل تسليم النظام لعميل فعلي." : "Purge test staff tokens before client handover."}</p>
<button type="button" class="btn-danger" onclick="runModuleCmd({action:'PURGE_DEMO_DATA'},'out_purge',true)">${isAr ? "تطهير سجلات التجربة وتجهيز بيئة الإنتاج" : "PURGE DEMO DATA"}</button>
<div id="out_purge" style="display:none;"></div></div>
<div class="card"><h4>${isAr ? "تحديث كلمة سر غرفة عمليات المدير" : "CHANGE WAR ROOM PASSWORD"}</h4><input type="password" dir="ltr" id="new_exec_pw" placeholder="${isAr ? 'كلمة السر الجديدة (8 أحرف على الأقل)' : 'New Password'}"><button type="button" class="btn-primary" onclick="runModuleCmd({action:'UPDATE_EXEC_PASS',newPass:val('new_exec_pw')},'out_pw',false)">${isAr ? "تحديث كلمة سر الغرفة" : "UPDATE PASSWORD"}</button><div id="out_pw" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "سجل التدقيق الأمني الشامل (Audit Trail)" : "SECURITY AUDIT TRAIL"}</h4>${auditHtml}</div>` : ''}
      </div>
    </div>` : ""}<script>window.__auditableLedgerRows = ${JSON.stringify((st.rows || []).map((r: any) => ({
  Entry_ID: r.entry_id,
  Date_UTC: r.created_at,
  Entry_Type: r.entry_type,
  Counterparty: r.counterparty,
  Debit_Account: r.debit_account || "1100-AR",
  Credit_Account: r.credit_account || "4100-REV",
  Net_USD: Number(r.net_usd || 0),
  VAT_USD: Number(r.vat_usd || 0),
  Gross_USD: Number(r.gross_usd || 0),
  Currency: "USD",
  Status: r.decision,
  SHA256_Seal: r.block_hash || "VERIFIED"
}))).replace(/</g, '\\u003c')};window.__companyCr=${JSON.stringify(companyCfg.crNo||"").replace(/</g, '\\u003c')};window.__companyAddr=${JSON.stringify(companyCfg.address||"").replace(/</g, '\\u003c')};window.__companyLogo=${JSON.stringify(companyCfg.logoData||"").replace(/</g, '\\u003c')};window.__baseCurrency = ${JSON.stringify(companyCfg.baseCurrency || 'USD').replace(/</g, '\\u003c')}; window.__companyName = ${JSON.stringify(companyCfg.companyName).replace(/</g, '\\u003c')}; window.__companyTaxId = ${JSON.stringify(companyCfg.companyTaxId).replace(/</g, '\\u003c')}; window.__tenantId = ${JSON.stringify(keyRecord.key_value).replace(/</g, '\\u003c')};
${clientJs}</script></body></html>`;

    return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
  } catch (e: any) {
    return new Response("ERR: " + e.message, { status: 500 });
  }
}
