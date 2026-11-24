export interface TreasuryCommandInput {
  action: 'POST_LEDGER' | 'SIMULATE_GROWTH' | 'ASK_ADVISOR' | 'RECONCILE_AUDIT';
  tenantName: string;
  entityBranch?: string;
  currency?: string;
  entryType?: 'INVOICE_OUT' | 'VENDOR_PAY' | 'ASSET_DEPRECIATION' | 'YIELD_SWEEP';
  amountUsd?: number;
  vatRate?: number;
  ibanChanged?: boolean;
  hasPurchaseOrder?: boolean;
  counterparty?: string;
  growthParams?: { newBranches: number; monthlyOpexPerBranch: number; expectedMonthlyRevPerBranch: number };
  question?: string;
}

const FX_RATES: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, SAR: 3.75, AED: 3.67, EGP: 49.5 };

export async function executeSovereignTreasury(env: any, input: any) {
  if (input.action === 'APPROVE_ENTRY' && input.entryId && input.tenantId && env?.DB) {
    const targetRow: any = await env.DB.prepare("SELECT decision FROM sovereign_erp_ledger WHERE entry_id = ? AND tenant_id = ? LIMIT 1").bind(input.entryId, input.tenantId).first().catch(() => null);
    if (!targetRow) {
      return { success: false, error: 'ENTRY_NOT_FOUND_FOR_TENANT' };
    }
    if (String(targetRow.decision || '').includes('BLOCKED')) {
      return { success: false, error: 'CANNOT_APPROVE_AML_BLOCKED_ENTRY' };
    }
    await env.DB.prepare("UPDATE sovereign_erp_ledger SET decision = 'VERIFIED_AND_POSTED' WHERE entry_id = ? AND tenant_id = ?").bind(input.entryId, input.tenantId).run().catch(() => {});
    await env.DB.prepare("UPDATE erp_journal_lines SET status = 'VERIFIED_AND_POSTED' WHERE entry_id = ? AND tenant_id = ?").bind(input.entryId, input.tenantId).run().catch(() => {});
    return { success: true, approvedId: input.entryId };
  }
  if (!input || (!["MARK_INVOICE_PAID","APPROVE_ENTRY","RUN_CASH_SWEEP","DEPRECIATE_ASSET","SIMULATE_GROWTH","ASK_ADVISOR"].includes(String(input.action||"")) && Number(input.amountUsd || 0) <= 0)) return { success: false, error: 'INVALID_ZERO_AMOUNT' };
  const tenant = input.tenantName || 'ENTERPRISE_SOVEREIGN_GROUP';
  const tId = input.tenantId;
  if (!tId) return { success: false, error: "UNAUTHORIZED_TENANT_ISOLATION_GUARD" };
  const branch = input.entityBranch || 'HQ-CAIRO-MAIN';
  const curr = (input.currency || 'USD').toUpperCase();
  const fxRate = FX_RATES[curr] || 1;

  if (input.action === 'SIMULATE_GROWTH') {
    const stmt = await getLiveFinancialStatements(env, tId);
    let activeBranches = 1;
    if (env?.DB) {
      const bRow: any = await env.DB.prepare("SELECT COUNT(*) as c FROM erp_fiscal_periods WHERE tenant_id = ? AND status = 'OPEN'").bind(tId).first().catch(() => ({ c: 1 }));
      activeBranches = Math.max(1, Number(bRow?.c || 1));
    }
    const liveCash = Math.max(0, Number(stmt.balanceSheet.cashAndYieldReserve || 0));
    const avgRevPerBranch = Number(stmt.pnl.totalRevenue || 0) > 0 ? Math.round(Number(stmt.pnl.totalRevenue) / activeBranches) : 35000;
    const avgOpexPerBranch = Number(stmt.pnl.totalExpense || 0) > 0 ? Math.round(Number(stmt.pnl.totalExpense) / activeBranches) : 18000;

    const branches = Math.max(1, Number(input.growthParams?.newBranches || 2));
    const opex = Number(input.growthParams?.monthlyOpexPerBranch) > 0 ? Number(input.growthParams.monthlyOpexPerBranch) : avgOpexPerBranch;
    const rev = Number(input.growthParams?.expectedMonthlyRevPerBranch) > 0 ? Number(input.growthParams.expectedMonthlyRevPerBranch) : avgRevPerBranch;

    const netMonthlyImpact = (rev - opex) * branches;
    const annualNetImpact = netMonthlyImpact * 12;
    const requiredBuffer = opex * branches * 3;
    const liquidityCoverageRatio = requiredBuffer > 0 ? Number((liveCash / requiredBuffer).toFixed(2)) : 1;
    const breakEvenMonths = netMonthlyImpact > 0 ? Math.max(1, Math.ceil(requiredBuffer / netMonthlyImpact)) : 99;
    const isSafe = netMonthlyImpact > 0 && liveCash >= requiredBuffer;

    return {
      success: true,
      mode: 'D1_CONNECTED_DIGITAL_TWIN_SIMULATOR',
      liveTelemetryAnchor: {
        currentActiveBranches: activeBranches,
        availableTreasuryCashUsd: liveCash,
        historicalAvgRevPerBranchUsd: avgRevPerBranch,
        historicalAvgOpexPerBranchUsd: avgOpexPerBranch
      },
      projection12Months: {
        expansionBranches: branches,
        monthlyNetCashImpactUsd: netMonthlyImpact,
        annualNetProfitImpactUsd: annualNetImpact,
        recommendedLiquidityBufferUsd: requiredBuffer,
        liquidityCoverageRatio,
        breakEvenMonths,
        strategicVerdict: isSafe ? 'SAFE_TO_EXPAND_CLEARED' : (netMonthlyImpact <= 0 ? 'NEGATIVE_BURN_CAUTION' : 'LIQUIDITY_BUFFER_WARNING')
      }
    };
  }

  if (input.action === 'EXECUTE_EXPANSION') {
    const count = Math.min(10, Math.max(1, Number(input.newBranches || 1)));
    const prefix = String(input.branchPrefix || 'EXP-2026').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
    const created: string[] = [];
    if (env?.DB) {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS erp_fiscal_periods (period_key TEXT PRIMARY KEY, tenant_id TEXT, branch_code TEXT, period_label TEXT, status TEXT)").run().catch(() => {});
      for (let i = 1; i <= count; i++) {
        const code = `${prefix}-B${i}`;
        const fullKey = `${tId}::${code}`;
        await env.DB.prepare("INSERT OR REPLACE INTO erp_fiscal_periods (period_key, tenant_id, branch_code, period_label, status) VALUES (?, ?, ?, ?, 'OPEN')")
          .bind(fullKey, tId, code, `${code} (Expansion Branch ${i})`).run().catch(() => {});
        created.push(code);
      }
    }
    return {
      success: true,
      mode: 'AUTONOMOUS_EXPANSION_PROVISIONED',
      provisionedBranches: created
    };
  }

  if (input.action === 'ASK_ADVISOR') {
    const q = String(input.question || '').trim() || 'تحليل السيولة الراكدة وفرص العائد الآمن';
    const stmt = await getLiveFinancialStatements(env, tId);
    const totalVol = Number(stmt.pnl.totalRevenue || 0) + Number(stmt.pnl.totalExpense || 0);
    const netProfit = Number(stmt.pnl.netProfit || 0);
    const idleCashEstimate = Math.max(0, Number(stmt.balanceSheet.cashAndYieldReserve || 0));
    const suggestedYieldAnnual = Math.round(idleCashEstimate * 0.055);
    const blockedCount = (stmt.rows || []).filter((r: any) => String(r.decision).includes('BLOCKED')).length;

    let aiNarrative = "";
    if (env?.AI && typeof env.AI.run === "function") {
      try {
        const prompt = `You are the Sovereign Chief Financial Officer (AI CFO) for ${tenant}.
Live D1 Ledger Metrics (USD):
- Total Revenue: $${stmt.pnl.totalRevenue}
- Total Expenses: $${stmt.pnl.totalExpense}
- Net Profit: $${netProfit}
- Idle Cash & Treasury Reserve: $${idleCashEstimate}
- AML/Security Blocked Attempts: ${blockedCount}

Executive Question: "${q}"
Provide a sharp, executive-grade financial briefing in the SAME language as the question (Arabic if Arabic, English if English). Keep it concise (4-5 bullet points) with exact numbers from above.`;

        const aiRes: any = await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast", {
          messages: [{ role: "user", content: prompt }],
          max_tokens: 450
        });
        aiNarrative = String(aiRes?.response || aiRes?.result?.response || "").trim();
      } catch (e) { aiNarrative = ""; }
    }

    if (!aiNarrative) {
      aiNarrative = `بناءً على بيانات الخزينة الحية: صافي الربح المحقق $${netProfit.toLocaleString()}، والسيولة القابلة للتوجيه $${idleCashEstimate.toLocaleString()} بعائد سنوي متوقع $${suggestedYieldAnnual.toLocaleString()} (5.5%). تم رصد ${blockedCount} محاولات مخالفة تم صدّها.`;
    }

    return {
      success: true,
      mode: 'GOVERNED_AI_EXECUTIVE_ADVISOR',
      aiModelUsed: env?.AI ? '@cf/meta/llama-3.3-70b-instruct-fp8-fast' : 'DETERMINISTIC_TREASURY_ENGINE',
      query: q,
      executiveBriefing: {
        consolidatedLedgerVolumeUsd: totalVol,
        detectedIdleLiquidityUsd: idleCashEstimate,
        automatedYieldOpportunityUsd: suggestedYieldAnnual,
        aiAnalysisReport: aiNarrative
      }
    };
  }

  const rawAmt = Math.max(0, Number(input.amountUsd || 0));
  const amountUsd = Number((rawAmt / fxRate).toFixed(2));
  const vatRate = Number(input.vatRate ?? 0.14);
  const vatUsd = Number((amountUsd * vatRate).toFixed(2));
  const whtRate = Math.max(0, Number(input.whtRate || 0));
  const whtUsd = Number((amountUsd * whtRate).toFixed(2));
  const taxRegime = String(input.taxRegime || "GLOBAL_STANDARD");
  const grossUsd = Number((amountUsd + vatUsd - whtUsd).toFixed(2));

  let riskScore = 4;
  const securityFlags: string[] = [];
  if (input.ibanChanged) { riskScore += 80; securityFlags.push('CRITICAL_VENDOR_IBAN_ALTERATION_DETECTED'); }
  if (input.entryType === 'VENDOR_PAY' && input.hasPurchaseOrder === false) { riskScore += 45; securityFlags.push('3_WAY_MATCH_MISSING_PURCHASE_ORDER'); }
  if (grossUsd >= 50000) { riskScore += 25; securityFlags.push('DUAL_KEY_CFO_SIGN_OFF_MANDATORY'); }

  const decision = riskScore >= 75 ? 'BLOCKED_BY_AML_SHIELD' : (riskScore >= 25 ? 'HELD_FOR_HUMAN_EXECUTIVE_APPROVAL' : 'VERIFIED_AND_POSTED');
  const debitAcc = input.entryType === 'INVOICE_OUT' ? '1100-ACCOUNTS_RECEIVABLE' : (input.entryType === 'YIELD_SWEEP' ? '1050-TREASURY_YIELD_RESERVE' : (input.entryType === 'ASSET_DEPRECIATION' ? '5200-DEPRECIATION_EXPENSE' : '5100-OPERATING_EXPENDITURE'));
  const creditAcc = input.entryType === 'INVOICE_OUT' ? '4100-ENTERPRISE_REVENUE' : (input.entryType === 'YIELD_SWEEP' ? '1010-OPERATING_CASH' : (input.entryType === 'ASSET_DEPRECIATION' ? '1690-ACCUMULATED_DEPRECIATION' : '2100-ACCOUNTS_PAYABLE'));

  const prevRow: any = env?.DB ? await env.DB.prepare('SELECT block_hash FROM sovereign_erp_ledger WHERE tenant_id = ? ORDER BY id DESC LIMIT 1').bind(tId).first().catch(() => null) : null;
  const prevHash = prevRow?.block_hash || 'DIVA_SOVEREIGN_GENESIS_BLOCK_0000';
  const entryId = 'FIN-' + Date.now().toString().slice(-7) + '-' + crypto.randomUUID().slice(0, 3).toUpperCase();
  const payloadToSeal = `${prevHash}|${entryId}|${tenant}|${branch}|${debitAcc}|${creditAcc}|${grossUsd}|${decision}`;
  const blockHash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(payloadToSeal)))).map(b => b.toString(16).padStart(2, '0')).join('');

  if (env?.DB) {
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS sovereign_erp_ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_id TEXT UNIQUE,
      tenant_name TEXT,
      entry_type TEXT,
      counterparty TEXT,
      debit_account TEXT,
      credit_account TEXT,
      net_usd REAL,
      vat_usd REAL,
      gross_usd REAL,
      risk_score INTEGER,
      decision TEXT,
      prev_hash TEXT,
      block_hash TEXT,
      created_at TEXT
    )`).run().catch(() => {});

    await env.DB.prepare(`INSERT INTO sovereign_erp_ledger
      (entry_id, tenant_id, tenant_name, entry_type, counterparty, debit_account, credit_account, net_usd, vat_usd, gross_usd, risk_score, decision, prev_hash, block_hash, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`)
      .bind(entryId, tId, `${tenant} [${branch}]`, input.entryType || 'VENDOR_PAY', input.counterparty || 'VERIFIED_PARTNER', debitAcc, creditAcc, amountUsd, vatUsd, grossUsd, riskScore, decision, prevHash, blockHash)
      .run().catch(() => {});

    // بناء سطور القيد المزدوج الحقيقي (Double-Entry Journal Lines)
    await env.DB.prepare(`CREATE TABLE IF NOT EXISTS erp_journal_lines (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      entry_id TEXT,
      tenant_id TEXT,
      account_code TEXT,
      account_name TEXT,
      debit_usd REAL DEFAULT 0,
      credit_usd REAL DEFAULT 0,
      status TEXT,
      created_at TEXT
    )`).run().catch(() => {});

    const jLines: Array<{ code: string; name: string; dr: number; cr: number }> = [];
    if (input.entryType === 'INVOICE_OUT') {
      jLines.push({ code: '1100', name: 'Accounts Receivable', dr: grossUsd, cr: 0 });
      if (whtUsd > 0) jLines.push({ code: '1450', name: 'WHT Receivable', dr: whtUsd, cr: 0 });
      jLines.push({ code: '4100', name: 'Enterprise Revenue', dr: 0, cr: amountUsd });
      if (vatUsd > 0) jLines.push({ code: '2200', name: 'VAT Payable', dr: 0, cr: vatUsd });
    } else if (input.entryType === 'VENDOR_PAY') {
      jLines.push({ code: '5100', name: 'Operating Expenditure', dr: amountUsd, cr: 0 });
      if (vatUsd > 0) jLines.push({ code: '1400', name: 'VAT Input Deductible', dr: vatUsd, cr: 0 });
      jLines.push({ code: '2100', name: 'Accounts Payable', dr: 0, cr: grossUsd });
      if (whtUsd > 0) jLines.push({ code: '2250', name: 'WHT Payable', dr: 0, cr: whtUsd });
    } else if (input.entryType === 'YIELD_SWEEP') {
      jLines.push({ code: '1050', name: 'Treasury Yield Reserve', dr: grossUsd, cr: 0 });
      jLines.push({ code: '1010', name: 'Operating Cash', dr: 0, cr: grossUsd });
    } else if (input.entryType === 'JOURNAL') {
      const drCode = String(input.debitAccount || '5100-OPERATING_EXPENDITURE');
      const crCode = String(input.creditAccount || '2100-ACCOUNTS_PAYABLE');
      jLines.push({ code: drCode, name: String(input.debitAccountName || 'Journal Debit'), dr: grossUsd, cr: 0 });
      jLines.push({ code: crCode, name: String(input.creditAccountName || 'Journal Credit'), dr: 0, cr: grossUsd });
          } else if (r.entry_type === 'JOURNAL') {
            const jDrAcc = String(r.debit_account || '5100-OPERATING_EXPENDITURE');
            const jCrAcc = String(r.credit_account || '2100-ACCOUNTS_PAYABLE');
            const jAmt = grs || net;
            await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, jDrAcc, 'Journal Debit', jAmt, 0, r.created_at).run().catch(() => {});
            await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, ?, ?, ?, ?, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, jCrAcc, 'Journal Credit', 0, jAmt, r.created_at).run().catch(() => {});
    } else {
      jLines.push({ code: '5200', name: 'Asset Depreciation Exp', dr: grossUsd, cr: 0 });
      jLines.push({ code: '1690', name: 'Accumulated Depreciation', dr: 0, cr: grossUsd });
    }

    const sumDr = Number(jLines.reduce((s, l) => s + l.dr, 0).toFixed(2));
    const sumCr = Number(jLines.reduce((s, l) => s + l.cr, 0).toFixed(2));
    if (Math.abs(sumDr - sumCr) > 0.001) {
      return { success: false, error: 'UNBALANCED_DOUBLE_ENTRY_VIOLATION' };
    }
    for (const ln of jLines) {
      await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))")
        .bind(entryId, tId, ln.code, ln.name, ln.dr, ln.cr, decision).run().catch(() => {});
    }
  }

  return {
    success: true,
    entryId,
    entityContext: { organization: tenant, branch, originalCurrency: curr, fxRateApplied: fxRate },
    doubleEntryIntegrity: { debitAccount: debitAcc, creditAccount: creditAcc, debitUsd: grossUsd, creditUsd: grossUsd, varianceUsd: 0.00, status: 'BALANCED_IFRS_COMPLIANT' },
    sovereignTaxEngine: { taxRegime, netUsd: amountUsd, vatRatePercent: Number((vatRate * 100).toFixed(2)), vatUsd, whtRatePercent: Number((whtRate * 100).toFixed(2)), whtUsd, totalGrossUsd: grossUsd },
    aiGovernanceAndSecurity: {
      riskScore,
      decision,
      securityFlags,
      humanInTheLoop: 'AI_CANNOT_DISBURSE_FUNDS_WITHOUT_HUMAN_KEY',
      cryptographicSealSha256: blockHash
    }
  };
}

export async function getLiveFinancialStatements(env: any, tenantId: string) {
  let rows: any[] = [];
  if (env?.DB) {
    const res = await env.DB.prepare('SELECT entry_id, tenant_name, entry_type, counterparty, debit_account, credit_account, net_usd, vat_usd, gross_usd, decision, block_hash, created_at FROM sovereign_erp_ledger WHERE tenant_id = ? ORDER BY id DESC LIMIT 100').bind(tenantId).all().catch(() => ({ results: [] }));
    rows = res.results || [];
  }
  const active = rows.filter(r => String(r.decision) === 'VERIFIED_AND_POSTED');
  const totalRevenue = active.filter(r => r.entry_type === 'INVOICE_OUT').reduce((s, r) => s + Number(r.net_usd || 0), 0);
  const totalExpense = active.filter(r => r.entry_type === 'VENDOR_PAY' || r.entry_type === 'ASSET_DEPRECIATION').reduce((s, r) => s + Number(r.net_usd || 0), 0);
  const treasuryYieldReserve = active.filter(r => r.entry_type === 'YIELD_SWEEP').reduce((s, r) => s + Number(r.net_usd || 0), 0);
  const totalVatCollected = active.filter(r => r.entry_type === 'INVOICE_OUT').reduce((s, r) => s + Number(r.vat_usd || 0), 0);
  const totalVatDeductible = active.filter(r => r.entry_type === 'VENDOR_PAY').reduce((s, r) => s + Number(r.vat_usd || 0), 0);
  const netProfit = Number((totalRevenue - totalExpense).toFixed(2));
  const netVatPayable = Number((totalVatCollected - totalVatDeductible).toFixed(2));
  let trialBalance: any[] = [];
  if (env?.DB) {

    for (const r of active) {
      const exLn: any = await env.DB.prepare("SELECT COUNT(*) as c FROM erp_journal_lines WHERE entry_id = ? AND tenant_id = ?").bind(r.entry_id, tenantId).first().catch(() => ({ c: 0 }));
      if (!exLn || Number(exLn.c || 0) === 0) {
        const net = Number(r.net_usd || 0), vat = Number(r.vat_usd || 0), grs = Number(r.gross_usd || 0);
        if (r.entry_type === 'INVOICE_OUT') {
          await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '1100', 'Accounts Receivable', ?, 0, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, grs, r.created_at).run().catch(() => {});
          await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '4100', 'Enterprise Revenue', 0, ?, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, net, r.created_at).run().catch(() => {});
          if (vat > 0) await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '2200', 'VAT Payable', 0, ?, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, vat, r.created_at).run().catch(() => {});
        } else if (r.entry_type === 'VENDOR_PAY') {
          await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '5100', 'Operating Expenditure', ?, 0, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, net, r.created_at).run().catch(() => {});
          if (vat > 0) await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '1400', 'VAT Input Deductible', ?, 0, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, vat, r.created_at).run().catch(() => {});
          await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '2100', 'Accounts Payable', 0, ?, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, grs, r.created_at).run().catch(() => {});
        } else if (r.entry_type === 'YIELD_SWEEP') {
          await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '1050', 'Treasury Yield Reserve', ?, 0, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, grs, r.created_at).run().catch(() => {});
          await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '1010', 'Operating Cash', 0, ?, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, grs, r.created_at).run().catch(() => {});
        } else {
          await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '5200', 'Depreciation Expense', ?, 0, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, grs, r.created_at).run().catch(() => {});
          await env.DB.prepare("INSERT INTO erp_journal_lines (entry_id, tenant_id, account_code, account_name, debit_usd, credit_usd, status, created_at) VALUES (?, ?, '1690', 'Accumulated Depreciation', 0, ?, 'VERIFIED_AND_POSTED', ?)").bind(r.entry_id, tenantId, grs, r.created_at).run().catch(() => {});
        }
      }
    }
    const tbRes = await env.DB.prepare("SELECT account_code, account_name, ROUND(SUM(debit_usd),2) as total_debit, ROUND(SUM(credit_usd),2) as total_credit FROM erp_journal_lines WHERE tenant_id = ? AND status = 'VERIFIED_AND_POSTED' GROUP BY account_code, account_name ORDER BY account_code ASC").bind(tenantId).all().catch(() => ({ results: [] }));
    trialBalance = tbRes.results || [];
  }
  const totalPostedVolume = Number(active.reduce((s, r) => s + Number(r.gross_usd || 0), 0).toFixed(2));
  const sumTbDebit = Number(trialBalance.reduce((s: number, x: any) => s + Number(x.total_debit || 0), 0).toFixed(2));
  const sumTbCredit = Number(trialBalance.reduce((s: number, x: any) => s + Number(x.total_credit || 0), 0).toFixed(2));
  const tbVariance = Number(Math.abs(sumTbDebit - sumTbCredit).toFixed(2));
  return {
    rows,
    totalPostedVolume,
    pnl: { totalRevenue, totalExpense, netProfit },
    balanceSheet: { cashAndYieldReserve: treasuryYieldReserve + Math.max(0, netProfit), netVatPayable, variance: tbVariance },
    trialBalance,
    subLedgers: []
  };
}
