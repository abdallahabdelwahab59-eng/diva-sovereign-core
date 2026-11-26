import { TREASURY_CSS } from "./treasuryStyles";
import { getRoomsLiveStats } from "./sovereignRoomsEngine";

export async function renderSovereignRooms(request: Request, env: any): Promise<Response> {
  const lang = new URL(request.url).searchParams.get("lang") || "ar";
  const isEn = lang !== "ar";
  const dir = isEn ? "ltr" : "rtl";
  const st = await getRoomsLiveStats(env?.DB);
  const html = `<!DOCTYPE html>
<html lang="${isEn ? "en" : "ar"}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${isEn ? "DIVA Autonomous Agent Rooms" : "غرف الوكلاء المستقلين • DIVA"}</title>
  <style>
    ${TREASURY_CSS}
    .hero-hdr{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;padding:18px 20px;border-radius:16px;background:linear-gradient(165deg,#111815 0%,#070a09 100%);border:1px solid rgba(52,211,153,0.25);border-top:1.5px solid rgba(110,231,183,0.45);box-shadow:0 12px 28px rgba(0,0,0,0.9)}
    .cmd-wrap{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}
    .cmd-input{flex:1 1 260px;height:48px !important;font-size:14px !important;border-color:rgba(52,211,153,0.35) !important}
    .cmd-btn{flex:0 0 auto;width:auto !important;margin-top:0 !important;padding:0 22px;height:48px !important}
    .kpi-val{font-size:22px;font-weight:700;color:#6EE7B7;margin-top:4px;font-family:'Inter',monospace}
    .room-panel{display:none}.room-panel.active{display:block;animation:fadeIn 0.2s ease}
    .pulse{display:inline-block;width:8px;height:8px;border-radius:50%;background:#34D399;box-shadow:0 0 10px #34D399;margin-inline-end:6px}
    .ledger-row{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;background:#040605;border:1px solid rgba(255,255,255,0.08);margin-top:8px;font-size:12.5px}
  </style>
</head>
<body>
  <div class="container">
    <div class="hero-hdr">
      <div>
        <div style="font-size:11px;color:#6EE7B7;font-weight:700;"><span class="pulse"></span>${isEn ? "ZERO-BASE LIVE D1 + AI ENTERPRISE OS" : "نظام التشغيل الذاتي الحي • يبدأ من الصفر الفعلي في D1"}</div>
        <h1 style="margin:4px 0 0;font-size:19px;color:#F8FAFC;">${isEn ? "DIVA Autonomous Agent Rooms" : "غرف الوكلاء المستقلين تحت الحراسة التشفيرية"}</h1>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" id="btnResetDb" class="btn-secondary" style="border-color:rgba(239,68,68,0.45);color:#FCA5A5;">${isEn ? "Reset Ledger (0)" : "تصفير السجل (0)"}</button>
        <a href="?lang=ar" class="btn-secondary">العربية</a><a href="?lang=en" class="btn-secondary">English</a><a href="?lang=ja" class="btn-secondary">日本語</a><a href="?lang=fr" class="btn-secondary">Français</a>
        <a href="/trust-center" class="btn-secondary">${isEn ? "Trust Center (14/14)" : "مركز الثقة (14/14)"}</a>
      </div>
    </div>
    <div class="card">
      <h4><span>${isEn ? "Live AI Command Bar (Enter any real invoice or expense)" : "شريط الأوامر الذكي (أدخل أي فاتورة أو مصروف حقيقي للاختبار)"}</span><span class="badge badge-ok">LLAMA 3.3 + D1</span></h4>
      <div class="cmd-wrap">
        <input id="neuralCmdInput" class="cmd-input" type="text" value="" placeholder="${isEn ? "Type your invoice or payment, e.g.: Invoice 5000 USD to Acme" : "اكتب عمليتك هنا: مثلاً أصدر فاتورة 5000 دولار لشركة الأمل"}" />
        <button id="neuralExecBtn" type="button" class="btn-primary cmd-btn">${isEn ? "Execute & Save" : "تنفيذ وحفظ في D1"}</button>
      </div>
      <div id="neuralOut" class="res-box" style="display:none;"></div>
    </div>
    <div class="nav-bar" id="roomTabs">
      <button type="button" class="nav-btn" data-room="room_exec" style="border-color:rgba(52,211,153,0.55);color:#6EE7B7;">${isEn ? "1. Executive Command & AI CFO" : "١. غرفة القيادة والمستشار المالي"}</button>
      <button type="button" class="nav-btn" data-room="room_vision">${isEn ? "2. AI Vision Invoice & Contract Scanner" : "٢. فاحص الفواتير والعقود بالصورة (AI Vision)"}</button>
      <button type="button" class="nav-btn" data-room="room_sentinel">${isEn ? "3. Sentinel AML & IBAN Guard" : "٣. درع حراسة المال والـ IBAN"}</button>
    </div>

    <div id="room_exec" class="room-panel active">
      <div class="grid-3" style="margin-bottom:16px;">
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Live Liquidity (D1)" : "السيولة الفعلية في السجل"}</div><div id="kpiLiq" class="kpi-val">$${st.liquidity.toLocaleString()}</div></div>
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Blocked Fraud (D1)" : "محاولات احتيال مجمّدة"}</div><div id="kpiFraud" class="kpi-val" style="color:#FBBF24;">${st.blockedCount} ($${st.savedFraud.toLocaleString()})</div></div>
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Sealed Entries (D1)" : "القيود المختومة فعلياً"}</div><div id="kpiSealed" class="kpi-val">${st.sealedCount} BLOCKS</div></div>
      </div>

      <div class="card">
        <h4><span>${isEn ? "Sovereign AI CFO Briefing (Llama 3.3 70B)" : "المستشار المالي التنفيذي الذكي (يقرأ أرقامك من D1)"}</span><span class="badge badge-ok">LIVE CFO</span></h4>
        <button type="button" id="btnAiCfo" class="btn-primary" style="margin-top:0;">${isEn ? "Ask AI CFO Now" : "استشارة المستشار المالي الذكي الآن"}</button>
        <div id="cfoOut" class="res-box" style="display:none;"></div>
      </div>

      <div class="card">
        <h4><span>${isEn ? "Live D1 Cryptographic Ledger Feed" : "سجل العمليات الحي من قاعدة البيانات (D1)"}</span><span class="badge badge-ok">REAL-TIME</span></h4>
        <div id="liveLedgerList">
          ${st.recent.length === 0
            ? `<div style="color:#94A3B8;font-size:13px;">${isEn ? "No entries yet. Add your first invoice or scan a document above." : "السجل فارغ حالياً (0 قيود). أدخل أول فاتورة أو ارفع صورة فاتورة بالهاتف لتظهر هنا فوراً."}</div>`
            : st.recent.map((r: any) => `<div class="ledger-row"><div><strong style="color:${r.status === "BLOCKED" ? "#FCA5A5" : "#6EE7B7"};">${r.tx_type}</strong> • ${r.counterparty}</div><div><strong>$${Number(r.amount_usd).toLocaleString()}</strong> <span class="badge ${r.status === "BLOCKED" ? "badge-blk" : "badge-ok"}">${r.status}</span></div></div>`).join("")}
        </div>
      </div>
    </div>

    <div id="room_vision" class="room-panel">
      <div class="card">
        <h4><span>${isEn ? "AI Vision Invoice & Contract Trap Scanner" : "قارئ الفواتير والعقود بالصورة وكاشف الفخاخ (AI Vision)"}</span><span class="badge badge-ok">VISION AI</span></h4>
        <div class="grid-2">
          <div><label class="lbl">${isEn ? "Document / Vendor Title" : "اسم الفاتورة أو المورد"}</label><input id="visNote" type="text" value="" placeholder="${isEn ? "e.g., Supplier Invoice #104" : "مثال: فاتورة مورد رقم 104"}" /></div>
          <div><label class="lbl">${isEn ? "Upload Photo / Screenshot from Phone" : "ارفع صورة الفاتورة أو العقد من موبايلك"}</label><input id="visFile" type="file" accept="image/*" style="padding-top:9px;" /></div>
        </div>
        <button type="button" id="btnScanVision" class="btn-primary">${isEn ? "Scan Image with AI Vision & Seal" : "فحص الصورة بالذكاء الاصطناعي وحفظها"}</button>
        <div id="visionOut" class="res-box" style="display:none;"></div>
      </div>
    </div>

    <div id="room_sentinel" class="room-panel">
      <div class="card">
        <h4><span>${isEn ? "Pre-Disbursement AML & IBAN Guard (Zero-Default)" : "درع فحص العقوبات والـ IBAN قبل الصرف"}</span><span class="badge badge-ok">REAL GUARD</span></h4>
        <div class="grid-2">
          <div><label class="lbl">${isEn ? "Beneficiary Name" : "اسم المستفيد"}</label><input id="amlVendor" type="text" value="" placeholder="${isEn ? "Enter vendor name" : "أدخل اسم المستفيد"}" /></div>
          <div><label class="lbl">IBAN</label><input id="amlIban" type="text" value="" placeholder="SA0380000000608010167519" dir="ltr" /></div>
        </div>
        <div style="margin-top:8px;"><label class="lbl">${isEn ? "Transfer Amount (USD)" : "مبلغ التحويل (دولار)"}</label><input id="amlAmt" type="number" value="" placeholder="0" /></div>
        <button type="button" id="btnRunAmlGuard" class="btn-primary">${isEn ? "Verify & Record in D1" : "فحص وتوثيق في قاعدة البيانات"}</button>
        <div id="amlOut" class="res-box" style="display:none;"></div>
      </div>
    </div>
  </div>
  <script>
    (function() {
      var tabs = document.querySelectorAll("#roomTabs .nav-btn");
      tabs.forEach(function(btn) {
        btn.addEventListener("click", function() {
          tabs.forEach(function(b) { b.style.borderColor = "rgba(255,255,255,0.16)"; b.style.color = "#CBD5E1"; });
          btn.style.borderColor = "rgba(52,211,153,0.55)"; btn.style.color = "#6EE7B7";
          var t = btn.getAttribute("data-room");
          document.querySelectorAll(".room-panel").forEach(function(p) { p.classList.toggle("active", p.id === t); });
        });
      });

      function updateUiFromStats(st) {
        if (!st) return;
        document.getElementById("kpiLiq").textContent = "$" + Number(st.liquidity || 0).toLocaleString();
        document.getElementById("kpiFraud").textContent = st.blockedCount + " ($" + Number(st.savedFraud || 0).toLocaleString() + ")";
        document.getElementById("kpiSealed").textContent = st.sealedCount + " BLOCKS";
        var feed = document.getElementById("liveLedgerList");
        if (Array.isArray(st.recent) && st.recent.length > 0) {
          feed.innerHTML = st.recent.map(function(r) {
            var blk = r.status === "BLOCKED";
            return '<div class="ledger-row"><div><strong style="color:' + (blk ? '#FCA5A5' : '#6EE7B7') + ';">' + r.tx_type + '</strong> • ' + r.counterparty + '</div><div><strong>$' + Number(r.amount_usd).toLocaleString() + '</strong> <span class="badge ' + (blk ? 'badge-blk' : 'badge-ok') + '">' + r.status + '</span></div></div>';
          }).join("");
        } else {
          feed.innerHTML = '<div style="color:#94A3B8;font-size:13px;">${isEn ? "Ledger reset to 0. Enter your first invoice above." : "تم تصفير السجل (0 قيود). أدخل أول فاتورة أو ارفع صورة فاتورة للاختبار."}</div>';
        }
      }

      async function callApi(payload) {
        var r = await fetch("/workspace/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        return await r.json();
      }

      function showRes(id, title, rows, seal, isErr) {
        var el = document.getElementById(id); el.style.display = "block";
        var badge = isErr ? '<span class="badge" style="background:#3f1111;color:#FCA5A5;border:1px solid #ef4444;">BLOCKED</span>' : '<span class="badge badge-ok">SAVED IN D1</span>';
        var h = '<div class="res-head"><strong style="color:' + (isErr ? '#FCA5A5' : '#6EE7B7') + ';">' + title + '</strong>' + badge + '</div>';
        rows.forEach(function(r) { h += '<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;"><span style="color:#94A3B8;">' + r.k + '</span><strong style="text-align:end;">' + r.v + '</strong></div>'; });
        h += '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(255,255,255,0.12);font-family:monospace;font-size:11px;color:#6EE7B7;word-break:break-all;">SHA-256: ' + seal + '</div>';
        el.innerHTML = h;
      }

      document.getElementById("btnResetDb").addEventListener("click", async function() {
        var btn = this; btn.disabled = true;
        var res = await callApi({ action: "RESET_LEDGER" });
        btn.disabled = false;
        if (res.success) updateUiFromStats(res.stats);
      });

      document.getElementById("neuralExecBtn").addEventListener("click", async function() {
        var cmd = document.getElementById("neuralCmdInput").value.trim();
        if (!cmd) return;
        var btn = this; btn.disabled = true; btn.textContent = "...";
        var res = await callApi({ action: "NEURAL_CMD", command: cmd });
        btn.disabled = false; btn.textContent = "${isEn ? "Execute & Save" : "تنفيذ وحفظ في D1"}";
        if (res.success) {
          updateUiFromStats(res.stats);
          showRes("neuralOut", res.txType === "INVOICE" ? "${isEn ? "Invoice Recorded in D1" : "تم تسجيل الفاتورة وختمها في D1"}" : "${isEn ? "Disbursement Recorded in D1" : "تم تسجيل أمر الصرف وختمه في D1"}", [
            { k: "${isEn ? "Counterparty" : "الجهة"}", v: res.counterparty },
            { k: "${isEn ? "Amount + 15% VAT" : "المبلغ + الضريبة 15%"}", v: "$" + Number(res.total).toLocaleString() },
            { k: "${isEn ? "AI Insight" : "ملاحظة الذكاء الاصطناعي"}", v: res.aiSummary }
          ], res.seal, false);
        }
      });

      document.getElementById("btnAiCfo").addEventListener("click", async function() {
        var btn = this; btn.disabled = true; btn.textContent = "...";
        var res = await callApi({ action: "CFO_BRIEFING", lang: "${lang}" });
        btn.disabled = false; btn.textContent = "${isEn ? "Ask AI CFO Now" : "استشارة المستشار المالي الذكي الآن"}";
        if (res.success) {
          updateUiFromStats(res.stats);
          showRes("cfoOut", "${isEn ? "Sovereign AI CFO Strategy" : "توصية المستشار المالي الذكي (Llama 3.3)"}", [{ k: "${isEn ? "Analysis" : "التحليل التنفيذي"}", v: res.briefing }], res.seal, false);
        }
      });

      document.getElementById("btnScanVision").addEventListener("click", async function() {
        var note = document.getElementById("visNote").value.trim() || "فاتورة ممسوحة ضوئياً";
        var fileInput = document.getElementById("visFile");
        var btn = this; btn.disabled = true; btn.textContent = "...";
        var imageBytes = [];
        if (fileInput.files && fileInput.files[0]) {
          var buf = await fileInput.files[0].arrayBuffer();
          imageBytes = Array.from(new Uint8Array(buf));
        }
        var res = await callApi({ action: "VISION_SCAN", note: note, imageBytes: imageBytes });
        btn.disabled = false; btn.textContent = "${isEn ? "Scan Image with AI Vision & Seal" : "فحص الصورة بالذكاء الاصطناعي وحفظها"}";
        if (res.success) {
          updateUiFromStats(res.stats);
          showRes("visionOut", "${isEn ? "AI Vision Document Report" : "تقرير فحص الوثيقة بالرؤية الذكية"}", [
            { k: "${isEn ? "Extracted Amount" : "المبلغ المستخرج"}", v: "$" + Number(res.extractedAmount || 0).toLocaleString() },
            { k: "${isEn ? "AI Vision Reading" : "قراءة الذكاء الاصطناعي"}", v: res.analysis }
          ], res.seal, false);
        }
      });

      document.getElementById("btnRunAmlGuard").addEventListener("click", async function() {
        var vendor = document.getElementById("amlVendor").value.trim();
        var iban = document.getElementById("amlIban").value.trim();
        var amt = Number(document.getElementById("amlAmt").value || 0);
        if (!vendor) return;
        var btn = this; btn.disabled = true; btn.textContent = "...";
        var res = await callApi({ action: "AML_CHECK", vendor: vendor, iban: iban, amount: amt });
        btn.disabled = false; btn.textContent = "${isEn ? "Verify & Record in D1" : "فحص وتوثيق في قاعدة البيانات"}";
        if (res.success) {
          updateUiFromStats(res.stats);
          showRes("amlOut", res.blocked ? "${isEn ? "Blocked — Money Protected!" : "تم الحظر وحماية المال!"}" : "${isEn ? "Cleared — Safe to Pay" : "سليم ومصرح بالصرف"}", [
            { k: "${isEn ? "Vendor" : "المستفيد"}", v: res.vendor },
            { k: "IBAN", v: res.iban || "-" },
            { k: "${isEn ? "Verdict" : "الحكم"}", v: res.reason }
          ], res.seal, res.blocked);
        }
      });
    })();
  </script>
</body>
</html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
