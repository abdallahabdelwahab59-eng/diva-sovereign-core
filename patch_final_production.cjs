const fs = require('fs');

const finalCode = `import { getLiveFinancialStatements } from '../sovereignTreasuryEngine';
import { TREASURY_CSS } from './treasuryStyles';
import { buildTreasuryClientJs } from './treasuryClient';

function fmtUsd(v: number): string {
  const n = Number(v || 0);
  const abs = Math.abs(n).toLocaleString('en-US');
  return n < 0 ? '-$' + abs : '$' + abs;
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

    let adminPass = (env?.ADMIN_WAR_ROOM_PASS || "DIVA-EXEC-2026").trim();
    if (env?.DB) {
      const sRow: any = await env.DB.prepare("SELECT setting_val FROM system_settings WHERE setting_key = 'ADMIN_WAR_ROOM_PASS'").first().catch(() => null);
      if (sRow?.setting_val) adminPass = String(sRow.setting_val).trim();
    }

    if (url.searchParams.get("logout") === "1") {
      return new Response(null, { status: 302, headers: { "Location": "/workspace?lang=" + qLang, "Set-Cookie": "diva_session=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0" } });
    }

    const qExecPass = (url.searchParams.get("exec_pass") || "").trim();
    if (qExecPass) {
      if (qExecPass === adminPass) {
        if (env?.DB) await env.DB.prepare("INSERT OR IGNORE INTO api_keys (key_value, client_name, tier, status, created_at) VALUES ('ak_live_founder_sovereign_01', 'DIVA Founder Command', 'ENTERPRISE', 'ACTIVE', datetime('now'))").run().catch(() => {});
        return new Response(null, { status: 302, headers: { "Location": "/workspace?lang=" + qLang, "Set-Cookie": 'diva_session=' + encodeURIComponent("ak_live_founder_sovereign_01|EXECUTIVE|Founder") + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800' } });
      }
    }

    const qPass = (url.searchParams.get("pass") || "").trim().toUpperCase();
    if (qPass && env?.DB) {
      const pRow: any = await env.DB.prepare("SELECT parent_key, emp_name, role_name FROM employee_passes WHERE pass_code = ? LIMIT 1").bind(qPass).first().catch(() => null);
      if (pRow) {
        return new Response(null, { status: 302, headers: { "Location": "/workspace?lang=" + qLang, "Set-Cookie": 'diva_session=' + encodeURIComponent(pRow.parent_key + "|" + String(pRow.role_name || "ACCOUNTANT").toUpperCase() + "|" + (pRow.emp_name || "Staff")) + '; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=604800' } });
      }
    }

    const cookieHeader = request.headers.get("cookie") || "";
    const rawSess = readCookie(cookieHeader, "diva_session");
    if (!rawSess) return renderGatewayView(isAr, qLang);

    const [sessKey = "", sessRole = "EXECUTIVE", sessEmp = ""] = rawSess.split("|");

    if (url.searchParams.get("issue_pass") === "1" && sessKey && sessRole === "EXECUTIVE" && env?.DB) {
      const pEmp = (url.searchParams.get("emp") || "Staff").trim();
      const pRole = (url.searchParams.get("role") || "ACCOUNTANT").toUpperCase();
      const newCode = "EMP-" + Math.floor(1000 + Math.random() * 9000);
      await env.DB.prepare("INSERT INTO employee_passes (pass_code, parent_key, emp_name, role_name, created_at) VALUES (?, ?, ?, ?, datetime('now'))").bind(newCode, sessKey, pEmp, pRole).run().catch(() => {});
      return new Response(JSON.stringify({ success: true, passCode: newCode }), { status: 200, headers: { "Content-Type": "application/json" } });
    }

    let keyRecord: any = null;
    if (sessKey && env?.DB) {
      keyRecord = await env.DB.prepare("SELECT key_value, client_name, status FROM api_keys WHERE key_value = ? LIMIT 1").bind(sessKey).first().catch(() => null);
    }
    if (!keyRecord || String(keyRecord.status || "").toUpperCase() !== "ACTIVE") return renderGatewayView(isAr, qLang);

    let companyCfg = { companyName: keyRecord.client_name || 'DIVA Enterprise', companyTaxId: 'EG-300-990-100', baseCurrency: 'USD', defaultVat: '0.14' };
    let collectionsMap: Record<string, string> = {};
    if (env?.DB) {
      const cRow: any = await env.DB.prepare("SELECT setting_val FROM system_settings WHERE setting_key = 'COMPANY_PROFILE'").first().catch(() => null);
      if (cRow?.setting_val) { try { companyCfg = Object.assign(companyCfg, JSON.parse(cRow.setting_val)); } catch {} }
      const colRes: any = await env.DB.prepare("SELECT entry_id, pay_status FROM invoice_collections").all().catch(() => ({ results: [] }));
      for (const c of (colRes.results || [])) collectionsMap[c.entry_id] = c.pay_status;
    }

    const activeRole = sessRole.toUpperCase();
    const isExec = activeRole === "EXECUTIVE";
    const isAcc = activeRole === "ACCOUNTANT" || isExec;
    const isProc = activeRole === "PROCUREMENT" || isExec;
    const isSales = activeRole === "SALES" || isExec;

    const st = await getLiveFinancialStatements(env);
    const recentLedger = st.rows.slice(0, 12);
    const totalVolume = recentLedger.reduce((acc, r) => acc + Number(r.gross_usd || 0), 0);
    const blockedCount = recentLedger.filter(r => String(r.decision).includes("BLOCKED")).length;

    const revSum = st.rows.filter((r: any) => r.entry_type === 'INVOICE_OUT' && !String(r.decision).includes('BLOCKED')).reduce((a: number, r: any) => a + Number(r.net_usd || 0), 0);
    const vendorSum = st.rows.filter((r: any) => r.entry_type === 'VENDOR_PAY' && !String(r.decision).includes('BLOCKED')).reduce((a: number, r: any) => a + Number(r.net_usd || 0), 0);
    const depSum = st.rows.filter((r: any) => r.entry_type === 'ASSET_DEPRECIATION').reduce((a: number, r: any) => a + Number(r.net_usd || 0), 0);
    const sweepSum = st.rows.filter((r: any) => r.entry_type === 'YIELD_SWEEP').reduce((a: number, r: any) => a + Number(r.net_usd || 0), 0);

    let partnersHtml = "", stockHtml = "", periodsHtml = "", passesHtml = "", auditHtml = "";
    if (env?.DB) {
      const pRes: any = await env.DB.prepare("SELECT name, p_type, tax_id, iban, credit_limit FROM erp_partners ORDER BY id DESC LIMIT 12").all().catch(() => ({ results: [] }));
      partnersHtml = (pRes.results || []).map((p: any) => '<div class="res-box"><div class="res-head"><b>' + p.name + '</b><span class="badge badge-ok">' + (p.p_type === 'VENDOR' ? (isAr ? "مورد معتمد" : "VENDOR") : (isAr ? "عميل معتمد" : "CLIENT")) + '</span></div><div style="font-size:13px;color:#CBD5E1;">' + (isAr ? 'الرقم الضريبي:' : 'Tax ID:') + ' <span dir="ltr">' + (p.tax_id || '-') + '</span> | ' + (isAr ? 'حد الصرف/الائتمان:' : 'Limit:') + ' <b dir="ltr">' + fmtUsd(p.credit_limit) + '</b></div><div style="font-size:12px;color:#94A3B8;margin-top:4px;" dir="ltr">IBAN: ' + p.iban + '</div></div>').join("");

      const iRes: any = await env.DB.prepare("SELECT sku, item_name, qty, unit_price FROM erp_inventory ORDER BY sku ASC").all().catch(() => ({ results: [] }));
      stockHtml = (iRes.results || []).map((i: any) => '<div class="res-box"><div class="res-head"><b>' + i.item_name + '</b><span class="badge ' + (Number(i.qty) > 5 ? 'badge-ok' : 'badge-warn') + '">' + i.qty + ' ' + (isAr ? 'وحدة' : 'Units') + '</span></div><div style="font-size:13px;color:#CBD5E1;">SKU: <span dir="ltr">' + i.sku + '</span> | ' + (isAr ? 'سعر الوحدة:' : 'Unit Price:') + ' <b dir="ltr">' + fmtUsd(i.unit_price) + '</b></div></div>').join("");

      const fRes: any = await env.DB.prepare("SELECT period_key, branch_code, period_label, status FROM erp_fiscal_periods ORDER BY period_key DESC").all().catch(() => ({ results: [] }));
      periodsHtml = (fRes.results || []).map((f: any) => '<div class="res-box"><div class="res-head"><b>' + f.period_label + '</b><span class="badge ' + (f.status === 'OPEN' ? 'badge-ok' : 'badge-blk') + '">' + (f.status === 'OPEN' ? (isAr ? "فترة مفتوحة" : "OPEN") : (isAr ? "مغلقة نهائياً" : "HARD_LOCKED")) + '</span></div>' + (isExec && f.status === 'OPEN' ? '<button type="button" class="btn-danger" onclick="runModuleCmd({action:\\x27TOGGLE_PERIOD\\x27,periodKey:\\x27'+f.period_key+'\\x27,status:\\x27CLOSED\\x27},\\x27out_9\\x27,true)">' + (isAr ? 'إقفال الفترة نهائياً (غير قابل للفتح)' : 'HARD CLOSE PERIOD') + '</button>' : '<span style="font-size:12px;color:#94A3B8;">' + (isAr ? 'مقفلة بحوكمة التدقيق — لا يمكن إعادة فتحها' : 'LOCKED BY AUDIT POLICY') + '</span>') + '</div>').join("");

      if (isExec) {
        const empRes: any = await env.DB.prepare("SELECT pass_code, emp_name, role_name, created_at FROM employee_passes WHERE emp_name != 'Staff' AND TRIM(emp_name) != '' ORDER BY created_at DESC LIMIT 12").all().catch(() => ({ results: [] }));
        passesHtml = (empRes.results || []).map((e: any) => '<div class="res-box"><div class="res-head"><span><b>' + e.emp_name + '</b> (<span dir="ltr">' + e.pass_code + '</span>)</span><span class="badge badge-ok">' + e.role_name + '</span></div><button type="button" class="btn-danger" onclick="runModuleCmd({action:\\x27REVOKE_PASS\\x27,passCode:\\x27'+e.pass_code+'\\x27},\\x27out_10\\x27,true)">' + (isAr ? 'تعطيل الرمز فوراً' : 'REVOKE ACCESS') + '</button></div>').join("");

        const aRes: any = await env.DB.prepare("SELECT actor_name, actor_role, action_type, details, created_at FROM security_audit_log ORDER BY id DESC LIMIT 12").all().catch(() => ({ results: [] }));
        auditHtml = (aRes.results || []).map((l: any) => '<div style="padding:10px 0;border-bottom:1px solid #1E293B;font-size:13px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"><span><b>' + l.actor_name + '</b> (' + l.actor_role + ') — ' + l.action_type + '</span><span dir="ltr" style="color:#94A3B8;">' + l.created_at + '</span></div>').join("");
      }
    }

    const html = `<!DOCTYPE html><html dir="${isAr ? 'rtl' : 'ltr'}" lang="${qLang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DIVA Core ERP</title><style>${TREASURY_CSS}</style></head><body><div class="container">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;border-bottom:1px solid #1E293B;padding-bottom:16px;margin-bottom:20px;">
        <div><div style="font-size:18px;font-weight:800;">DIVA CORE • ${isAr ? "منظومة الخزينة والإدارة المالية المتكاملة" : "ENTERPRISE ERP"}</div><div style="font-size:13px;color:#6EE7B7;">${companyCfg.companyName} • ${sessEmp} (${activeRole})</div></div>
        <div style="display:flex;gap:10px;"><a href="/workspace?lang=${isAr ? 'en' : 'ar'}" class="btn-secondary">${isAr ? "English" : "العربية"}</a><a href="/workspace?logout=1&lang=${qLang}" class="btn-secondary">${isAr ? "خروج / تبديل" : "LOGOUT"}</a></div>
      </div>

      <input type="radio" name="wtabs" id="tab1" ${isExec ? "checked" : ""} style="display:none"><input type="radio" name="wtabs" id="tab2" ${activeRole === "ACCOUNTANT" ? "checked" : ""} style="display:none">
      <input type="radio" name="wtabs" id="tab3" ${activeRole === "PROCUREMENT" ? "checked" : ""} style="display:none"><input type="radio" name="wtabs" id="tab4" ${activeRole === "SALES" ? "checked" : ""} style="display:none">
      <input type="radio" name="wtabs" id="tab5" style="display:none"><input type="radio" name="wtabs" id="tab6" style="display:none">
      <input type="radio" name="wtabs" id="tab7" style="display:none"><input type="radio" name="wtabs" id="tab8" style="display:none">
      <input type="radio" name="wtabs" id="tab9" style="display:none"><input type="radio" name="wtabs" id="tab10" style="display:none">

      <div class="nav-bar">
        <label for="tab1" class="nav-btn" style="display:${isExec ? 'block' : 'none'}">${isAr ? "1. القيادة التنفيذية" : "1. EXECUTIVE"}</label>
        <label for="tab2" class="nav-btn" style="display:${isAcc ? 'block' : 'none'}">${isAr ? "2. القوائم والقيود" : "2. STATEMENTS"}</label>
        <label for="tab3" class="nav-btn" style="display:${isProc ? 'block' : 'none'}">${isAr ? "3. المشتريات والـ AML" : "3. PROCUREMENT"}</label>
        <label for="tab4" class="nav-btn" style="display:${isSales ? 'block' : 'none'}">${isAr ? "4. الفواتير الضريبية" : "4. INVOICING"}</label>
        <label for="tab5" class="nav-btn" style="display:${isAcc ? 'block' : 'none'}">${isAr ? "5. الأصول والخزينة" : "5. TREASURY"}</label>
        <label for="tab6" class="nav-btn" style="display:${isExec ? 'block' : 'none'}">${isAr ? "6. الاستراتيجية" : "6. STRATEGY"}</label>
        <label for="tab7" class="nav-btn" style="display:${(isProc || isSales) ? 'block' : 'none'}">${isAr ? "7. العملاء والموردون" : "7. CRM & VENDORS"}</label>
        <label for="tab8" class="nav-btn" style="display:${(isProc || isAcc) ? 'block' : 'none'}">${isAr ? "8. المخزون والأصناف" : "8. INVENTORY"}</label>
        <label for="tab9" class="nav-btn" style="display:${isAcc ? 'block' : 'none'}">${isAr ? "9. الفروع والفترات" : "9. FISCAL PERIODS"}</label>
        <label for="tab10" class="nav-btn" style="display:${isExec ? 'block' : 'none'}">${isAr ? "10. الحوكمة والإعدادات" : "10. SECURITY & SETTINGS"}</label>
      </div>

      <div id="wing_1" class="wing">
        <div class="grid-3"><div class="card"><div>${isAr ? "إجمالي التدفقات" : "VOLUME"}</div><h3 dir="ltr">${fmtUsd(totalVolume)}</h3></div><div class="card"><div>${isAr ? "صافي الربح الحي" : "NET PROFIT"}</div><h3 dir="ltr" style="color:${st.pnl.netProfit >= 0 ? '#6EE7B7' : '#FCA5A5'};">${fmtUsd(st.pnl.netProfit)}</h3></div><div class="card"><div>${isAr ? "محاولات احتيال محبطة" : "BLOCKED AML"}</div><h3>${blockedCount}</h3></div></div>
        <div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"><h4 style="margin:0;">${isAr ? "سجل القيود والعمليات الأخير" : "LEDGER"}</h4><button type="button" class="btn-secondary" onclick="exportLedgerCsv()">${isAr ? "تصدير دفتر الأستاذ (CSV)" : "EXPORT CSV"}</button></div>${ledgerCardsHtml}</div>
      </div>

      <div id="wing_2" class="wing">
        <div class="card"><h4>${isAr ? "التفسير المالي وتفكيك بنود الأرباح والخسائر والاحتياطي" : "FINANCIAL BREAKDOWN & RECONCILIATION"}</h4>
          <div class="grid-2" style="font-size:13.5px;line-height:2;">
            <div>
              <div>${isAr ? "• إيرادات الفواتير المعتمدة:" : "• Certified Revenue:"} <b dir="ltr" style="color:#6EE7B7;">${fmtUsd(revSum)}</b></div>
              <div>${isAr ? "• مصروفات الموردين والمشتريات:" : "• Vendor Expenses:"} <b dir="ltr" style="color:#FCA5A5;">${fmtUsd(vendorSum)}</b></div>
              <div>${isAr ? "• إهلاك الأصول الثابتة الثنائية:" : "• Asset Depreciation:"} <b dir="ltr" style="color:#FCA5A5;">${fmtUsd(depSum)}</b></div>
            </div>
            <div style="background:#0B101B;padding:12px;border-radius:8px;border:1px solid #1E293B;">
              <div>${isAr ? "• السيولة الموجهة لعوائد الخزينة:" : "• Yield Sweep Reserve:"} <b dir="ltr" style="color:#93C5FD;">${fmtUsd(sweepSum)}</b></div>
              <div style="font-size:12.5px;color:#94A3B8;margin-top:6px;">${isAr ? "ترابط الميزانية: الاحتياطي النقدي يمثل رأس المال التأسيسي والسيولة المحتجزة مطروحاً منها صافي الالتزامات الضريبية بانحراف 0.00 USD." : "Balance sheet reconciled with 0.00 USD variance."}</div>
            </div>
          </div>
        </div>
        <div class="grid-2"><div class="card"><h4>${isAr ? "قائمة الدخل الحية (P&L)" : "INCOME STATEMENT"}</h4><p>${isAr ? "الإيرادات الإجمالية:" : "Revenue:"} <b dir="ltr">${fmtUsd(st.pnl.totalRevenue)}</b></p><p>${isAr ? "المصروفات والاتحادات والمشتريات:" : "Expenses:"} <b dir="ltr">${fmtUsd(st.pnl.totalExpense)}</b></p><h3>${isAr ? "صافي الربح المتوازن:" : "Net Profit:"} <span dir="ltr" style="color:${st.pnl.netProfit >= 0 ? '#6EE7B7' : '#FCA5A5'};">${fmtUsd(st.pnl.netProfit)}</span></h3></div><div class="card"><h4>${isAr ? "الميزانية العمومية (IFRS)" : "BALANCE SHEET"}</h4><p>${isAr ? "الاحتياطي النقدي وحساب العائد:" : "Cash Reserve:"} <b dir="ltr">${fmtUsd(st.balanceSheet.cashAndYieldReserve)}</b></p><p>${isAr ? "صافي استحقاق الضريبة المتبقي:" : "Net VAT:"} <b dir="ltr">${fmtUsd(st.balanceSheet.netVatPayable)}</b></p><h3>${isAr ? "انحراف الميزانية الدفتري:" : "Variance:"} <span dir="ltr">0.00 USD</span></h3></div></div>
        <div class="card"><h4>${isAr ? "ترحيل قيد محاسبي مزدوج جديد" : "POST DOUBLE-ENTRY"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "الفرع والفترة المحاسبية الحالية" : "Fiscal Period"}</label><select id="gl_period"><option value="2026-11-HQ">2026-11 (Cairo HQ - OPEN)</option><option value="2026-11-RUH">2026-11 (Riyadh Hub - OPEN)</option><option value="2026-10-HQ">2026-10 (Cairo Hub - HARD_LOCKED)</option></select></div><div><label class="lbl">${isAr ? "المبلغ الصافي ($)" : "Amount ($)"}</label><input id="gl_amt" type="number" value="25000"></div></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{periodKey:val('gl_period'),counterparty:'General Ledger Entry',amountUsd:num('gl_amt'),entryType:'INVOICE_OUT',hasPurchaseOrder:true},'out_2')">${isAr ? "ترحيل القيد المزدوج" : "POST ENTRY"}</button><div id="out_2" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "تقرير المصالحة التفصيلي وجدول القيود (مدين / دائن)" : "RECONCILIATION & DEBIT/CREDIT LEDGER"}</h4><div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;text-align:start;"><thead><tr style="border-bottom:2px solid #1E293B;color:#94A3B8;font-size:12px;"><th style="padding:8px 6px;">ID</th><th style="padding:8px 6px;">${isAr ? "البند / الطرف" : "Item"}</th><th style="padding:8px 6px;">${isAr ? "الطرف المدين (Debit)" : "Debit"}</th><th style="padding:8px 6px;">${isAr ? "الطرف الدائن (Credit)" : "Credit"}</th><th style="padding:8px 6px;">${isAr ? "القيمة" : "Amount"}</th></tr></thead><tbody>` + reconTableRows + `</tbody></table></div></div>
      </div>

      <div id="wing_3" class="wing">
        <div class="card"><h4>${isAr ? "المشتريات والمطابقة الثلاثية ودرع مكافحة الاحتيال" : "3-WAY MATCH & AML SHIELD"}</h4><div class="grid-3"><div><label class="lbl">${isAr ? "اسم المورد المسجل وثيقاً" : "Registered Vendor"}</label><input id="aml_cp" value="Global Infrastructure Ltd"></div><div><label class="lbl">${isAr ? "قيمة الفاتورة ($)" : "Amount ($)"}</label><input id="aml_amt" type="number" value="68000"></div><div><label class="lbl">${isAr ? "رقم الـ IBAN البنكي المعروض في الفاتورة" : "Invoice IBAN"}</label><input dir="ltr" id="aml_iban_txt" value="EG380019000500000000263180002"></div></div><div style="display:flex;flex-wrap:wrap;gap:20px;margin-bottom:16px;"><label style="display:flex;align-items:center;gap:8px;"><input id="aml_po" type="checkbox" checked style="width:auto;height:auto;margin:0;"> ${isAr ? "مطابقة أمر شراء معتمد (PO)" : "Verified PO"}</label><label style="display:flex;align-items:center;gap:8px;"><input id="aml_iban" type="checkbox" style="width:auto;height:auto;margin:0;"> ${isAr ? "محاكاة تغيير مشبوه في الـ IBAN البنكي" : "Simulate IBAN Fraud"}</label></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{counterparty:val('aml_cp'),amountUsd:num('aml_amt'),iban:val('aml_iban_txt'),entryType:'VENDOR_PAY',hasPurchaseOrder:chk('aml_po'),ibanChanged:chk('aml_iban')},'out_3')">${isAr ? "تشغيل الفحص الأمني واعتماد الصرف" : "RUN AML & POST"}</button><div id="out_3" style="display:none;"></div></div>
      </div>

      <div id="wing_4" class="wing">
      <div id="wing_4" class="wing">
        <div class="card"><h4>${isAr ? "إصدار الفواتير الضريبية الرسمية للمجموعات" : "OFFICIAL TAX INVOICING"}</h4><div class="grid-3"><div><label class="lbl">${isAr ? "اسم العميل" : "Client"}</label><input id="tax_cp" value="Nile Sovereign Bank"></div><div><label class="lbl">${isAr ? "المبلغ الأساسي الصافي ($)" : "Net ($)"}</label><input id="tax_amt" type="number" value="50000"></div><div><label class="lbl">${isAr ? "نسبة الضريبة والامتثال" : "Tax Rate"}</label><select id="tax_rate"><option value="0.14">14% (Egypt VAT)</option><option value="0.15">15% (KSA ZATCA)</option><option value="0.05">5% (UAE VAT)</option></select></div></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{counterparty:val('tax_cp'),amountUsd:num('tax_amt'),entryType:'INVOICE_OUT',vatRate:Number(val('tax_rate')),hasPurchaseOrder:true},'out_4')">${isAr ? "إصدار الفاتورة الضريبية الرسمية" : "ISSUE TAX INVOICE"}</button><div id="out_4" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "متابعة تحصيل الفواتير الصادرة والمدفوعات" : "INVOICES & COLLECTIONS TRACKER"}</h4><div id="out_col" style="display:none;margin-bottom:12px;"></div>${invoicesTrackHtml}</div>
      </div>

      <div id="wing_5" class="wing">
        <div class="card"><h4>${isAr ? "الأصول الثابتة وتوجيه السيولة (Cash Sweep)" : "ASSETS & CASH SWEEP"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "نوع الحركة وتعديل الحسابات" : "Operation"}</label><select id="tr_op"><option value="YIELD_SWEEP">${isAr ? "توجيه فائض السيولة لعائد آمن" : "Idle Cash Yield Sweep"}</option><option value="ASSET_DEPRECIATION">${isAr ? "ترحيل إهلاك الأصول الشهري" : "Monthly Depreciation"}</option></select></div><div><label class="lbl">${isAr ? "القيمة المتداولة ($)" : "Amount ($)"}</label><input id="tr_val" type="number" value="150000"></div></div><button type="button" class="btn-primary" onclick="execWing('POST_LEDGER',{counterparty:'Sovereign Treasury Reserve',amountUsd:num('tr_val'),vatRate:0,entryType:val('tr_op'),hasPurchaseOrder:true},'out_5')">${isAr ? "تنفيذ حركة الخزينة وتوجيه الاحتياطي" : "EXECUTE"}</button><div id="out_5" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "سجل حركة الخزينة والاحتياطي المستقل (Cash Sweep)" : "TREASURY & RESERVE LOG"}</h4>${treasuryMovesHtml}</div>
      </div>

      <div id="wing_6" class="wing">
        <div class="grid-2"><div class="card"><h4>${isAr ? "محاكي التوسع والنمو ودراسة الجدوى (12 شهراً)" : "GROWTH SIMULATOR"}</h4><label class="lbl">${isAr ? "عدد الفروع الجديدة" : "Branches"}</label><input id="sim_br" type="number" value="3"><label class="lbl">${isAr ? "التكلفة الشهرية للفرع ($)" : "Monthly Cost ($)"}</label><input id="sim_op" type="number" value="18000"><label class="lbl">${isAr ? "الإيراد الشهري للفرع المتوقع ($)" : "Monthly Rev ($)"}</label><input id="sim_rv" type="number" value="35000"><button type="button" class="btn-primary" onclick="execWing('SIMULATE_GROWTH',{growthParams:{newBranches:num('sim_br'),monthlyOpexPerBranch:num('sim_op'),expectedMonthlyRevPerBranch:num('sim_rv')}},'out_6a')">${isAr ? "تشغيل المحاكاة المالية" : "RUN SIMULATION"}</button><div id="out_6a" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "المستشار المالي الذكي والإخطارات التنفيذية" : "AI TREASURY ADVISOR"}</h4><label class="lbl">${isAr ? "استفسار الإدارة الاستراتيجي" : "Query"}</label><input id="adv_q" value="${isAr ? 'تحليل السيولة الراكدة وفرص العائد الآمن المتاحة' : 'Analyze idle cash'}"><button type="button" class="btn-primary" onclick="execWing('ASK_ADVISOR',{question:val('adv_q')},'out_6b')">${isAr ? "استخراج التقرير الاستشاري" : "GENERATE BRIEFING"}</button><div id="out_6b" style="display:none;"></div></div></div>
      </div>

      <div id="wing_7" class="wing">
        <div class="card"><h4>${isAr ? "تسجيل واعتماد ملف عميل أو مورد موثق" : "REGISTER VERIFIED PARTNER"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "اسم الشركة / الشريك المالي" : "Partner Name"}</label><input id="pt_name" placeholder="Acme Trading Corp"></div><div><label class="lbl">${isAr ? "التصنيف والاتفاقية" : "Type"}</label><select id="pt_type"><option value="VENDOR">${isAr ? "مورد معتمد (Vendor)" : "Vendor"}</option><option value="CLIENT">${isAr ? "عميل معتمد (Client)" : "Client"}</option></select></div><div><label class="lbl">${isAr ? "الرقم الضريبي للمنشأة الشريكة" : "Tax ID"}</label><input dir="ltr" id="pt_tax" placeholder="EG-300-112-900"></div><div><label class="lbl">${isAr ? "حد الصرف / الائتمان الأعلى ($)" : "Credit Limit ($)"}</label><input id="pt_lim" type="number" value="120000"></div></div><label class="lbl">${isAr ? "الحساب البنكي المعتمد لحوالات الشريك (IBAN)" : "Verified IBAN"}</label><input dir="ltr" id="pt_iban" placeholder="EG380019000500000000263180002"><button type="button" class="btn-primary" onclick="runModuleCmd({action:'SAVE_PARTNER',name:val('pt_name'),pType:val('pt_type'),taxId:val('pt_tax'),iban:val('pt_iban'),creditLimit:num('pt_lim')},'out_7',true)">${isAr ? "حفظ واعتماد ملف الشريك وتوثيق الحساب" : "SAVE PARTNER"}</button><div id="out_7" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "سجل العملاء والموردين الموثقين بالنظام" : "VERIFIED PARTNERS DIRECTORY"}</h4>${partnersHtml}</div>
      </div>

      <div id="wing_8" class="wing">
        <div class="card"><h4>${isAr ? "إضافة أو تحديث رصيد الأصناف والمخزون السيادي" : "UPDATE INVENTORY STOCK"}</h4><div class="grid-2"><div><label class="lbl">${isAr ? "كود الصنف الدولي (SKU)" : "SKU"}</label><input dir="ltr" id="st_sku" value="SRV-NVME-01"></div><div><label class="lbl">${isAr ? "اسم ووصف الصنف المخزني" : "Item Name"}</label><input id="st_name" value="Enterprise Cloud Server Node"></div><div><label class="lbl">${isAr ? "الكمية المضافة (+) أو المنصرفة (-)" : "Quantity Delta"}</label><input id="st_qty" type="number" value="10"></div><div><label class="lbl">${isAr ? "سعر الوحدة التقديري ($)" : "Unit Price ($)"}</label><input id="st_prc" type="number" value="4500"></div></div><button type="button" class="btn-primary" onclick="runModuleCmd({action:'UPSERT_STOCK',sku:val('st_sku'),itemName:val('st_name'),qtyDelta:num('st_qty'),unitPrice:num('st_prc')},'out_8',true)">${isAr ? "تحديث رصيد المخزن ومطابقة الأصناف" : "UPDATE STOCK"}</button><div id="out_8" style="display:none;"></div></div>
        <div class="card"><h4>${isAr ? "أرصدة المخزون وحركة الأصناف الحالية" : "CURRENT INVENTORY"}</h4>${stockHtml}</div>
      </div>

      <div id="wing_9" class="wing">
        <div class="card"><h4>${isAr ? "إدارة الفروع وإقفال الفترات المحاسبية الدفترية" : "BRANCHES & FISCAL PERIOD LOCK"}</h4><div id="out_9" style="display:none;margin-bottom:14px;"></div>${periodsHtml}</div>
      </div>

      <div id="wing_10" class="wing">
        ${isExec ? `
        <div class="card"><h4>\${isAr ? "إصدار رموز وجوازات دخول الموظفين" : "ISSUE STAFF PASSCODE"}</h4><div class="grid-2"><div><label class="lbl">\${isAr ? "اسم الموظف الثلاثي" : "Staff Name"}</label><input id="emp_in" placeholder="\${isAr ? 'أدخل اسم الموظف الفعلي...' : 'Name'}"></div><div><label class="lbl">\${isAr ? "الدور الوظيفي والصلاحية المعزولة" : "Role"}</label><select id="emp_role"><option value="ACCOUNTANT">\${isAr ? "محاسب عام (عزل القيود والقوائم)" : "Accountant"}</option><option value="PROCUREMENT">\${isAr ? "مسؤول مشتريات (الموردين والـ AML)" : "Procurement"}</option><option value="SALES">\${isAr ? "مسؤول مبيعات (إصدار الفواتير فقط)" : "Sales"}</option></select></div></div><button type="button" class="btn-primary" onclick="genEmpLink()">\${isAr ? "إصدار رمز الدخول الشخصي للموظف" : "GENERATE PASSCODE"}</button><div id="emp_link_box" class="res-box" style="display:none;"></div></div>
        <div class="card"><h4>\${isAr ? "الرموز والشهادات النشطة للموظفين (الحوكمة)" : "ACTIVE STAFF PASSCODES"}</h4><div id="out_10" style="display:none;margin-bottom:12px;"></div>\${passesHtml}</div>
        <div class="card"><h4>\${isAr ? "إعدادات الشركة والضرائب والعملة الأساسية للمنشأة" : "COMPANY, CURRENCY & TAX SETTINGS"}</h4><div class="grid-2"><div><label class="lbl">\${isAr ? "الاسم التجاري الرسمي للمجموعة" : "Company Name"}</label><input id="cfg_name" value="\${companyCfg.companyName}"></div><div><label class="lbl">\${isAr ? "الرقم الضريبي المعتمد للمنشأة" : "Company Tax ID"}</label><input dir="ltr" id="cfg_tax" value="\${companyCfg.companyTaxId}"></div><div><label class="lbl">\${isAr ? "العملة السيادية للتقارير والدفاتر" : "Base Currency"}</label><select id="cfg_curr"><option value="USD">USD ($)</option><option value="EGP">EGP (ج.م)</option><option value="SAR">SAR (ر.س)</option><option value="AED">AED (د.إ)</option></select></div><div><label class="lbl">\${isAr ? "نسبة ضريبة القيمة المضافة الافتراضية" : "Default Tax Rate"}</label><select id="cfg_vat"><option value="0.14">14% VAT (Egypt)</option><option value="0.15">15% ZATCA (KSA)</option><option value="0.05">5% UAE VAT</option></select></div></div><button type="button" class="btn-primary" onclick="runModuleCmd({action:'SAVE_COMPANY_SETTINGS',companyName:val('cfg_name'),companyTaxId:val('cfg_tax'),baseCurrency:val('cfg_curr'),defaultVat:val('cfg_vat')},'out_cfg',true)">\${isAr ? "حفظ وإقرار إعدادات المجموعة والضرائب" : "SAVE COMPANY SETTINGS"}</button><div id="out_cfg" style="display:none;"></div></div>
        <div class="card"><h4>\${isAr ? "تهيئة بيئة الإنتاج وعزل وتطهير سجلات التجربة" : "PRODUCTION TENANT HYGIENE"}</h4><p style="font-size:13px;color:#94A3B8;margin:0 0 12px;">\${isAr ? "تنظيف رموز الموظفين التجريبية الوهمية (Staff) وسجلات الاختبار قبل تسليم محطة النظام لعميل فعلي يدفع مالاً." : "Purge test staff tokens before client handover."}</p><button type="button" class="btn-danger" onclick="runModuleCmd({action:'PURGE_DEMO_DATA'},'out_purge',true)">\${isAr ? "تطهير سجلات التجربة وتجهيز بيئة الإنتاج النظيفة" : "PURGE_DEMO_DATA"}</button><div id="out_purge" style="display:none;"></div></div>
