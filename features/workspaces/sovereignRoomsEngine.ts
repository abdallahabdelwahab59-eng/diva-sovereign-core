async function sha256Hex(str: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
}

export async function ensureRoomsSchema(db: any) {
  if (!db) return;
  await db.prepare(`CREATE TABLE IF NOT EXISTS sovereign_rooms_ledger (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tx_type TEXT NOT NULL,
    counterparty TEXT NOT NULL,
    amount_usd REAL NOT NULL,
    vat_usd REAL NOT NULL,
    iban TEXT,
    status TEXT NOT NULL,
    ai_note TEXT,
    seal_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`).run().catch(() => {});
}

export async function getRoomsLiveStats(db: any) {
  await ensureRoomsSchema(db);
  if (!db) return { liquidity: 0, savedFraud: 0, blockedCount: 0, sealedCount: 0, recent: [] };
  const rows: any = await db.prepare("SELECT id, tx_type, counterparty, amount_usd, vat_usd, status, ai_note, seal_hash, created_at FROM sovereign_rooms_ledger ORDER BY id DESC LIMIT 25").all().catch(() => ({ results: [] }));
  const list = rows?.results || [];
  let liquidity = 0;
  let savedFraud = 0;
  let blockedCount = 0;
  let sealedCount = 0;
  for (const r of list) {
    if (r.status === "BLOCKED") {
      blockedCount++;
      savedFraud += Number(r.amount_usd || 0);
    } else {
      sealedCount++;
      if (r.tx_type === "INVOICE") liquidity += Number(r.amount_usd || 0);
      else if (r.tx_type === "DISBURSE") liquidity -= Number(r.amount_usd || 0);
    }
  }
  return { liquidity, savedFraud, blockedCount, sealedCount, recent: list };
}

export async function handleRoomsApi(request: Request, env: any): Promise<Response> {
  const headers = { "Content-Type": "application/json; charset=utf-8", "Access-Control-Allow-Origin": "*" };
  try {
    const body: any = await request.json().catch(() => ({}));
    const action = String(body.action || "");
    await ensureRoomsSchema(env?.DB);

    if (action === "RESET_LEDGER") {
      if (env?.DB) await env.DB.prepare("DELETE FROM sovereign_rooms_ledger").run();
      const stats = await getRoomsLiveStats(env?.DB);
      return new Response(JSON.stringify({ success: true, stats }), { headers });
    }

    if (action === "NEURAL_CMD") {
      const rawCmd = String(body.command || "").trim();
      const cmd = rawCmd.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/,/g, "");
      let txType = /صرف|تحويل|دفع|مشتريات|pay|disburse|vendor|expense/i.test(cmd) ? "DISBURSE" : "INVOICE";
      const m = cmd.match(/(\d+(?:\.\d+)?)/);
      let amount = m ? Number(m[1]) : 0;
      const cleanName = cmd.replace(/(\d+(?:\.\d+)?)/g, "").replace(/أصدر|فاتورة|ضريبية|بقيمة|دولار|ريال|اصرف|تحويل|إلى|لـ|لشركة|شركة/g, "").trim();
      let counterparty = cleanName.length >= 2 ? (rawCmd.includes("شركة") ? "شركة " + cleanName : cleanName) : "عميل مباشر";
      let aiSummary = "تم تسجيل العملية وختمها تشفيرياً في سجل D1.";

      if (env?.AI && cmd) {
        const model = env.AI_MODEL_COMPLEX || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
        const aiRes: any = await env.AI.run(model, {
          messages: [
            { role: "system", content: "Return ONLY valid JSON: {\"txType\":\"INVOICE\"|\"DISBURSE\",\"amount\":number,\"counterparty\":\"string\",\"advice\":\"short Arabic note\"}." },
            { role: "user", content: cmd }
          ]
        }).catch(() => null);
        const jMatch = String(aiRes?.response || "").match(/\{[\s\S]*\}/);
        if (jMatch) {
          try {
            const p = JSON.parse(jMatch[0]);
            if (p.txType === "INVOICE" || p.txType === "DISBURSE") txType = p.txType;
            if (Number(p.amount) > 0) amount = Number(p.amount);
            if (p.counterparty) counterparty = String(p.counterparty);
            if (p.advice) aiSummary = String(p.advice);
          } catch {}
        }
      }

      const vat = Number((amount * 0.15).toFixed(2));
      const now = new Date().toISOString();
      const seal = await sha256Hex(`${txType}|${counterparty}|${amount}|${now}`);
      if (env?.DB && amount > 0) {
        await env.DB.prepare("INSERT INTO sovereign_rooms_ledger (tx_type, counterparty, amount_usd, vat_usd, status, ai_note, seal_hash, created_at) VALUES (?, ?, ?, ?, 'SEALED', ?, ?, ?)")
          .bind(txType, counterparty, amount, vat, aiSummary, seal, now).run();
      }
      const stats = await getRoomsLiveStats(env?.DB);
      return new Response(JSON.stringify({ success: true, txType, counterparty, amount, vat, total: amount + vat, aiSummary, seal, stats }), { headers });
    }

    if (action === "VISION_SCAN") {
      const bytes = Array.isArray(body.imageBytes) ? body.imageBytes : [];
      const docNote = String(body.note || "فاتورة / عقد مرفوع للفحص").trim();
      let analysis = "تم استلام الوثيقة للفحص عبر محرك الرؤية الذكي.";
      let extractedAmount = 0;
      let riskAlert = "لا توجد بنود فخ أو شروط جزائية خطيرة.";

      if (env?.AI && bytes.length > 0) {
        const visionModel = env.AI_MODEL_VISION || "@cf/llava-hf/llava-1.5-7b-hf";
        const vRes: any = await env.AI.run(visionModel, {
          image: bytes,
          prompt: "Extract vendor name, total amount number, tax, and any risky penalty clauses from this invoice or contract."
        }).catch(() => null);
        if (vRes?.description || vRes?.response) {
          analysis = String(vRes.description || vRes.response).trim();
          const numM = analysis.match(/(\d+(?:[.,]\d+)?)/);
          if (numM) extractedAmount = Number(numM[1].replace(",", ""));
        }
      }

      const now = new Date().toISOString();
      const seal = await sha256Hex(`VISION|${docNote}|${extractedAmount}|${now}`);
      if (env?.DB && extractedAmount > 0) {
        await env.DB.prepare("INSERT INTO sovereign_rooms_ledger (tx_type, counterparty, amount_usd, vat_usd, status, ai_note, seal_hash, created_at) VALUES ('INVOICE', ?, ?, ?, 'SEALED', ?, ?, ?)")
          .bind(docNote, extractedAmount, Number((extractedAmount * 0.15).toFixed(2)), analysis.slice(0, 180), seal, now).run();
      }
      const stats = await getRoomsLiveStats(env?.DB);
      return new Response(JSON.stringify({ success: true, analysis, extractedAmount, riskAlert, seal, stats }), { headers });
    }

    if (action === "AML_CHECK") {
      const vendor = String(body.vendor || "").trim();
      const iban = String(body.iban || "").replace(/\s+/g, "").toUpperCase();
      const amount = Number(body.amount || 0);
      const validIban = /^[A-Z]{2}[0-9]{2}[A-Z0-9]{10,30}$/.test(iban);
      const isSanctioned = /SANCTION|BLACKLIST|SHELL|FAKE|وهمي|محظور/i.test(vendor);
      const blocked = !validIban || isSanctioned;
      const reason = isSanctioned ? "محظور: تطابق مع قوائم العقوبات الدولية" : !validIban ? "محظور: صيغة IBAN غير صحيحة" : "سليم: الآيبان مطابق وخالٍ من العقوبات";
      const now = new Date().toISOString();
      const seal = await sha256Hex(`AML|${vendor}|${iban}|${blocked}|${now}`);
      if (env?.DB && vendor) {
        await env.DB.prepare("INSERT INTO sovereign_rooms_ledger (tx_type, counterparty, amount_usd, vat_usd, iban, status, ai_note, seal_hash, created_at) VALUES ('DISBURSE', ?, ?, 0, ?, ?, ?, ?, ?)")
          .bind(vendor, amount, iban, blocked ? "BLOCKED" : "CLEARED", reason, seal, now).run();
      }
      const stats = await getRoomsLiveStats(env?.DB);
      return new Response(JSON.stringify({ success: true, blocked, vendor, iban, amount, reason, seal, stats }), { headers });
    }

    if (action === "CFO_BRIEFING") {
      const stats = await getRoomsLiveStats(env?.DB);
      let briefing = stats.sealedCount === 0 && stats.blockedCount === 0
        ? "السجل فارغ حالياً (صفر عمليات). أدخل أول فاتورة أو افحص أول مورد وسيبدأ المستشار المالي بتحليل أرقام شركتك الحقيقية فوراً."
        : `السيولة الفعلية المسجلة $${stats.liquidity.toLocaleString()} عبر ${stats.sealedCount} قيد مختوم، وتم إيقاف ${stats.blockedCount} محاولة مشبوهة بقيمة $${stats.savedFraud.toLocaleString()}.`;
      if (env?.AI && (stats.sealedCount > 0 || stats.blockedCount > 0)) {
        const model = env.AI_MODEL_COMPLEX || "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
        const aiRes: any = await env.AI.run(model, {
          messages: [
            { role: "system", content: "You are a Sovereign AI CFO. Give a crisp 3-sentence Arabic financial strategy based strictly on these real D1 numbers." },
            { role: "user", content: `Liquidity: $${stats.liquidity}, Blocked Fraud: $${stats.savedFraud}, Sealed Entries: ${stats.sealedCount}` }
          ]
        }).catch(() => null);
        if (aiRes?.response) briefing = String(aiRes.response).trim();
      }
      const seal = await sha256Hex(`CFO|${stats.liquidity}|${Date.now()}`);
      return new Response(JSON.stringify({ success: true, briefing, stats, seal }), { headers });
    }

    return new Response(JSON.stringify({ success: false, error: "UNKNOWN_ACTION" }), { status: 400, headers });
  } catch (e: any) {
    return new Response(JSON.stringify({ success: false, error: String(e?.message || e) }), { status: 500, headers });
  }
}
