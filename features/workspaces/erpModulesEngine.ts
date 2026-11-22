export async function handleErpModuleAction(action: string, body: any, env: any, actorRole: string): Promise<Response | null> {
  if (!env?.DB) return null;
  const tId = String(body?.tenantId || "").trim();
  if (!tId) {
    return new Response(JSON.stringify({ success: false, error: "UNAUTHORIZED_TENANT_ISOLATION_GUARD" }), { status: 401, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  if (action === 'SAVE_PARTNER') {
    if (actorRole !== 'EXECUTIVE' && actorRole !== 'PROCUREMENT' && actorRole !== 'SALES') {
      return new Response(JSON.stringify({ success: false, error: 'غير مصرح لك بتعديل ملفات العملاء والموردين' }), { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
    }
    const name = String(body.name || '').trim();
    const pType = String(body.pType || 'VENDOR').toUpperCase();
    const taxId = String(body.taxId || '').trim();
    const iban = String(body.iban || '').trim().toUpperCase();
    const limit = Number(body.creditLimit || 50000);
    if (!name || !iban) return new Response(JSON.stringify({ success: false, error: 'يرجى إدخال الاسم ورقم الحساب البنكي IBAN' }), { status: 400, headers: { "Content-Type": "application/json; charset=utf-8" } });
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS erp_partners (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id TEXT, name TEXT, p_type TEXT, tax_id TEXT, iban TEXT, credit_limit REAL, status TEXT)").run().catch(() => {});
    await env.DB.prepare("DELETE FROM erp_partners WHERE tenant_id = ? AND name = ?").bind(tId, name).run().catch(() => {});
    await env.DB.prepare("INSERT INTO erp_partners (tenant_id, name, p_type, tax_id, iban, credit_limit, status) VALUES (?, ?, ?, ?, ?, ?, 'ACTIVE')")
      .bind(tId, name, pType, taxId, iban, limit).run();
    return new Response(JSON.stringify({ success: true, message: 'تم حفظ واعتماد ملف الشريك والحساب البنكي الموثق بنجاح' }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  if (action === 'UPSERT_STOCK') {
    const sku = String(body.sku || '').trim().toUpperCase();
    const itemName = String(body.itemName || '').trim();
    const delta = Number(body.qtyDelta || 0);
    const price = Number(body.unitPrice || 0);
    if (!sku) return new Response(JSON.stringify({ success: false, error: 'يرجى إدخال كود الصنف' }), { status: 400, headers: { "Content-Type": "application/json; charset=utf-8" } });
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS erp_inventory (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id TEXT, sku TEXT, item_name TEXT, qty REAL, unit_price REAL)").run().catch(() => {});
    const existing: any = await env.DB.prepare("SELECT id, sku, item_name, qty, unit_price FROM erp_inventory WHERE tenant_id = ? AND sku = ? LIMIT 1").bind(tId, sku).first().catch(() => null);
    if (existing) {
      const nextQty = Math.max(0, Number(existing.qty) + delta);
      await env.DB.prepare("UPDATE erp_inventory SET qty = ?, unit_price = ?, item_name = ? WHERE id = ?")
        .bind(nextQty, price > 0 ? price : existing.unit_price, itemName || existing.item_name, existing.id).run();
      return new Response(JSON.stringify({ success: true, message: `تم تحديث رصيد المخزون للصنف (${sku}) ليصبح ${nextQty} وحدة` }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
    } else {
      await env.DB.prepare("INSERT INTO erp_inventory (tenant_id, sku, item_name, qty, unit_price) VALUES (?, ?, ?, ?, ?)")
        .bind(tId, sku, itemName || sku, Math.max(0, delta), price).run();
      return new Response(JSON.stringify({ success: true, message: `تم تسجيل الصنف الجديد (${sku}) في المخزون` }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
    }
  }

  if (action === 'CREATE_PERIOD') {
    if (actorRole !== 'EXECUTIVE') return new Response(JSON.stringify({ success: false, error: 'صلاحية المدير التنفيذي مطلوبة' }), { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
    const pCode = String(body.periodCode || '').trim().toUpperCase();
    const bName = String(body.branchName || '').trim();
    if (!pCode || !bName) return new Response(JSON.stringify({ success: false, error: 'يرجى إدخال رمز الفترة واسم الفرع' }), { status: 400, headers: { "Content-Type": "application/json; charset=utf-8" } });
    const fullKey = tId + '::' + pCode;
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS erp_fiscal_periods (period_key TEXT PRIMARY KEY, tenant_id TEXT, branch_code TEXT, period_label TEXT, status TEXT)").run().catch(() => {});
    await env.DB.prepare("INSERT OR REPLACE INTO erp_fiscal_periods (period_key, tenant_id, branch_code, period_label, status) VALUES (?, ?, ?, ?, 'OPEN')")
      .bind(fullKey, tId, pCode, pCode + " (" + bName + ")").run();
    return new Response(JSON.stringify({ success: true, message: 'تم تأسيس الفرع وفتح الفترة المحاسبية وربطها بدفتر القيود: ' + bName }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  if (action === 'TOGGLE_PERIOD') {
    if (actorRole !== 'EXECUTIVE') {
      return new Response(JSON.stringify({ success: false, error: 'إقفال أو فتح الفترات المحاسبية مقتصر على المدير التنفيذي فقط' }), { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
    }
    const pKey = String(body.periodKey || '').trim();
    const nextStatus = String(body.status || 'CLOSED').toUpperCase() === 'OPEN' ? 'OPEN' : 'CLOSED';
    await env.DB.prepare("UPDATE erp_fiscal_periods SET status = ? WHERE period_key = ? AND tenant_id = ?").bind(nextStatus, pKey, tId).run();
    return new Response(JSON.stringify({ success: true, message: nextStatus === 'CLOSED' ? 'تم إقفال الفترة المحاسبية ومنع التعديل بأثر رجعي' : 'تم إعادة فتح الفترة المحاسبية' }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  if (action === 'REVOKE_PASS') {
    if (actorRole !== 'EXECUTIVE') return new Response(JSON.stringify({ success: false, error: 'غير مصرح' }), { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
    const code = String(body.passCode || '').trim().toUpperCase();
    await env.DB.prepare("DELETE FROM employee_passes WHERE pass_code = ? AND parent_key = ?").bind(code, tId).run();
    return new Response(JSON.stringify({ success: true, message: `تم إلغاء صلاحية الرمز (${code}) فوراً` }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  if (action === 'UPDATE_EXEC_PASS') {
    if (actorRole !== 'EXECUTIVE') return new Response(JSON.stringify({ success: false, error: 'غير مصرح' }), { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
    const newPass = String(body.newPass || '').trim();
    if (newPass.length < 8) return new Response(JSON.stringify({ success: false, error: 'يجب ألا تقل كلمة السر عن 8 أحرف' }), { status: 400, headers: { "Content-Type": "application/json; charset=utf-8" } });
    const sKey = 'ADMIN_WAR_ROOM_PASS::' + tId;
    await env.DB.prepare("INSERT OR REPLACE INTO system_settings (setting_key, setting_val) VALUES (?, ?)").bind(sKey, newPass).run();
    return new Response(JSON.stringify({ success: true, message: 'تم تحديث كلمة سر غرفة عمليات المدير بنجاح' }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  return null;
}

export async function handleEnterpriseFinalModules(action: string, body: any, env: any, actorRole: string): Promise<Response | null> {
  if (!env?.DB) return null;
  const tId = String(body?.tenantId || "").trim();
  if (!tId) {
    return new Response(JSON.stringify({ success: false, error: "UNAUTHORIZED_TENANT_ISOLATION_GUARD" }), { status: 401, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  if (action === 'MARK_INVOICE_PAID') {
    const entryId = String(body.entryId || '').trim();
    const payStatus = String(body.payStatus || 'PAID_FULL').toUpperCase();
    if (!entryId) return new Response(JSON.stringify({ success: false, error: 'معرف الفاتورة مطلوب' }), { status: 400, headers: { "Content-Type": "application/json; charset=utf-8" } });
    const ownEntry: any = await env.DB.prepare("SELECT entry_id FROM sovereign_erp_ledger WHERE entry_id = ? AND tenant_id = ? LIMIT 1").bind(entryId, tId).first().catch(() => null);
    if (!ownEntry) return new Response(JSON.stringify({ success: false, error: 'الفاتورة غير موجودة ضمن نطاق الشركة' }), { status: 404, headers: { "Content-Type": "application/json; charset=utf-8" } });
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS invoice_collections (col_key TEXT PRIMARY KEY, tenant_id TEXT, entry_id TEXT, pay_status TEXT, updated_at TEXT)").run().catch(() => {});
    await env.DB.prepare("INSERT OR REPLACE INTO invoice_collections (col_key, tenant_id, entry_id, pay_status, updated_at) VALUES (?, ?, ?, ?, datetime('now'))")
      .bind(tId + '::' + entryId, tId, entryId, payStatus).run();
    return new Response(JSON.stringify({ success: true, message: payStatus === 'PAID_FULL' ? 'تم تسجيل تحصيل الفاتورة بالكامل' : 'تم تسجيل تحصيل دفعة جزئية' }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  if (action === 'SAVE_COMPANY_SETTINGS') {
    if (actorRole !== 'EXECUTIVE') return new Response(JSON.stringify({ success: false, error: 'للمدير التنفيذي فقط' }), { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
    const cName = String(body.companyName || '').trim();
    const cTax = String(body.companyTaxId || '').trim();
    const cCurr = String(body.baseCurrency || 'USD').trim();
    const cVat = String(body.defaultVat || '0.14').trim();
    const cfg = JSON.stringify({ companyName: cName, companyTaxId: cTax, baseCurrency: cCurr, defaultVat: cVat });
    await env.DB.prepare("INSERT OR REPLACE INTO system_settings (setting_key, setting_val) VALUES (?, ?)").bind('COMPANY_PROFILE::' + tId, cfg).run();
    if (cName) {
      await env.DB.prepare("UPDATE api_keys SET client_name = ? WHERE key_value = ?").bind(cName, tId).run().catch(() => {});
    }
    return new Response(JSON.stringify({ success: true, message: 'تم حفظ إعدادات الشركة والضرائب والعملة الأساسية بنجاح' }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  if (action === 'PURGE_DEMO_DATA') {
    if (actorRole !== 'EXECUTIVE') return new Response(JSON.stringify({ success: false, error: 'للمدير التنفيذي فقط' }), { status: 403, headers: { "Content-Type": "application/json; charset=utf-8" } });
    await env.DB.prepare("DELETE FROM employee_passes WHERE parent_key = ? AND emp_name = 'Staff'").bind(tId).run().catch(() => {});
    await env.DB.prepare("DELETE FROM security_audit_log WHERE tenant_id = ? AND actor_name = 'Unknown'").bind(tId).run().catch(() => {});
    return new Response(JSON.stringify({ success: true, message: 'تم تطهير سجلات التجربة الوهمية وتجهيز بيئة الإنتاج النظيفة' }), { status: 200, headers: { "Content-Type": "application/json; charset=utf-8" } });
  }

  return null;
}
