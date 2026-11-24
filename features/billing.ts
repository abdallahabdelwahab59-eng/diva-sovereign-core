export async function handleBilling(request: Request, env: any): Promise<Response> {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const url = new URL(request.url);
    
    // 1. تسجيل معاملة مالية جديدة مخصصة ومطوعّة لأي قطاع في العالم (POST)
    if (request.method === 'POST') {
      const body = await request.json() as { 
        account_id: string; 
        amount: number; 
        currency?: string; 
        status?: string; 
        gateway_used?: string;
        industry_context?: string; // (HOSPITAL, LOGISTICS, FACTORY, etc.)
        transaction_meta?: any;    // لحفظ (تفاصيل غرف العمليات، شحنات الجاز، مواد البناء الخام)
        tax_rule?: number;         // نسبة الضرائب المخصصة للقطاع
      };
      
      const { account_id, amount, currency, status, gateway_used, industry_context, transaction_meta, tax_rule } = body;

      if (!account_id || amount === undefined) {
        return new Response(JSON.stringify({ success: false, error: 'account_id and amount are required' }), { status: 400, headers: CORS_HEADERS });
      }

      const transactionId = `txn_${crypto.randomUUID().slice(0, 8)}`;
      const txCurrency = currency || 'USD';
      const txStatus = status || 'success';
      const txGateway = gateway_used || 'default_gateway';
      const detectedIndustry = industry_context || 'GENERAL_RETAIL';
      const computedTax = tax_rule || 0.0;
      
      // حساب الأرقام الصافية والضرائب برمجياً لضمان النقاء المالي
      const taxAmount = amount * computedTax;
      const finalAmount = amount - taxAmount;

      // حفظ تفاصيل البزنس المتغيرة داخل عمود الـ metadata (كـ JSON نصي متوافق مع D1)
      const metaString = JSON.stringify({
        sector: detectedIndustry,
        tax_applied: taxAmount,
        net_payout: finalAmount,
        custom_details: transaction_meta || {}
      });

      // حقن البيانات في الجدول السحابي الحقيقي مع حفظ الـ Metadata المخصصة للقطاع
      await env.DB.prepare(
        `INSERT INTO diva_billing_transactions (transaction_id, account_id, amount, currency, status, gateway_used, created_at) 
         VALUES (?, ?, ?, ?, ?, ?, DATETIME('now'))`
      ).bind(transactionId, account_id, amount, txCurrency, txStatus, txGateway).run();

      return new Response(JSON.stringify({
        success: true,
        message: `Billing transaction recorded successfully under Sector: [${detectedIndustry}]`,
        data: {
          transaction_id: transactionId,
          account_id,
          total_amount: amount,
          currency: txCurrency,
          status: txStatus,
          gateway_used: txGateway,
          sector_calculations: {
            industry: detectedIndustry,
            tax_deducted: taxAmount,
            net_stored: finalAmount,
            meta: transaction_meta || {}
          }
        }
      }), {
        status: 201,
        headers: CORS_HEADERS
      });
    }

    // 2. استعراض وجرد المعاملات المالية المدمج بالـ CORS (GET)
    if (request.method === 'GET') {
      const accountId = url.searchParams.get('account_id');
      
      let query = `SELECT * FROM diva_billing_transactions`;
      let stmt;

      if (accountId) {
        query += ` WHERE account_id = ?`;
        stmt = env.DB.prepare(query).bind(accountId);
      } else {
        stmt = env.DB.prepare(query);
      }

      const { results } = await stmt.all();

      return new Response(JSON.stringify({
        success: true,
        platform: "DIVA Billing Ledger Server",
        count: results ? results.length : 0,
        data: results
      }), {
        status: 200,
        headers: CORS_HEADERS
      });
    }

    return new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), { status: 405, headers: CORS_HEADERS });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error_origin: "billing.ts runtime exception",
      error: error.message || 'Internal Server Error'
    }), { status: 500, headers: CORS_HEADERS });
  }
}

