import { TREASURY_CSS } from "./treasuryStyles";
import { getRoomsLiveStats } from "./sovereignRoomsEngine";

export async function renderSovereignRooms(request: Request, env: any): Promise<Response> {
  const isEn = new URL(request.url).searchParams.get("lang") === "en";
  const dir = isEn ? "ltr" : "rtl";
  const st = await getRoomsLiveStats(env?.DB);
  const html = `<!DOCTYPE html>
<html lang="${isEn ? "en" : "ar"}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${isEn ? "DIVA Sovereign Agent Rooms" : "غرف الوكلاء المستقلين • DIVA"}</title>
  <style>
    ${TREASURY_CSS}
    .hero-hdr{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px;padding:18px 20px;border-radius:16px;background:linear-gradient(165deg,#111815 0%,#070a09 100%);border:1px solid rgba(52,211,153,0.25);border-top:1.5px solid rgba(110,231,183,0.45);box-shadow:0 12px 28px rgba(0,0,0,0.9)}
    .cmd-wrap{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}
    .cmd-input{flex:1 1 260px;height:48px !important;font-size:14px !important;border-color:rgba(52,211,153,0.35) !important}
    .cmd-btn{flex:0 0 auto;width:auto !important;margin-top:0 !important;padding:0 22px;height:48px !important}
    .chip-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
    .chip{font-size:11.5px;padding:5px 12px;border-radius:999px;background:#0a0f0d;border:1px solid rgba(52,211,153,0.25);color:#A7F3D0;cursor:pointer}
    .kpi-val{font-size:22px;font-weight:700;color:#6EE7B7;margin-top:4px;font-family:'Inter',monospace}
    .room-panel{display:none}.room-panel.active{display:block;animation:fadeIn 0.2s ease}
    .pulse{display:inline-block;width:8px;height:8px;border-radius:50%;background:#34D399;box-shadow:0 0 10px #34D399;margin-inline-end:6px}
  </style>
</head>
<body>
  <div class="container">
    <div class="hero-hdr">
      <div>
        <div style="font-size:11px;color:#6EE7B7;font-weight:700;"><span class="pulse"></span>${isEn ? "LIVE AI + D1 SOVEREIGN ENTERPRISE OS" : "نظام التشغيل الذاتي المدعوم بـ AI وقاعدة بيانات D1"}</div>
        <h1 style="margin:4px 0 0;font-size:19px;color:#F8FAFC;">${isEn ? "DIVA Autonomous Agent Rooms" : "غرف الوكلاء المستقلين تحت الحراسة التشفيرية"}</h1>
      </div>
      <div style="display:flex;gap:8px;">
        <a href="?lang=${isEn ? "ar" : "en"}" class="btn-secondary">${isEn ? "العربية" : "English"}</a>
        <a href="/trust-center" class="btn-secondary">${isEn ? "Trust Center (14/14)" : "مركز الثقة (14/14)"}</a>
      </div>
    </div>
    <div class="card">
      <h4><span>${isEn ? "Live AI Neural Command Bar (Llama 3.3 70B + D1)" : "شريط الأوامر الذكي (محرك Llama 3.3 70B + قاعدة بيانات حية)"}</span><span class="badge badge-ok">LIVE AI + D1</span></h4>
      <div class="cmd-wrap">
        <input id="neuralCmdInput" class="cmd-input" type="text" placeholder="${isEn ? "Pay 15000 USD to Delta Cloud or Issue invoice 22000 USD" : "اكتب أمرك بحرية: أصدر فاتورة 22000 دولار لشركة الدلتا أو اصرف 8000 دولار"}" />
        <button id="neuralExecBtn" type="button" class="btn-primary cmd-btn">${isEn ? "Execute AI" : "تنفيذ بالذكاء الاصطناعي"}</button>
      </div>
      <div class="chip-row">
        <button type="button" class="chip" data-cmd="${isEn ? "Issue invoice 22000 USD to Delta Sovereign" : "أصدر فاتورة ضريبية 22000 دولار لشركة الدلتا"}">${isEn ? "+ Real Invoice (+22,000$)" : "+ فاتورة حقيقية (+22,000$)"}</button>
        <button type="button" class="chip" data-cmd="${isEn ? "Disburse 8500 USD to Cloud Infrastructure" : "اصرف 8500 دولار للبنية السحابية"}">${isEn ? "+ Real Disbursement (-8,500$)" : "+ صرف معتمد (-8,500$)"}</button>
      </div>
      <div id="neuralOut" class="res-box" style="display:none;"></div>
    </div>
    <div class="nav-bar" id="roomTabs">
      <button type="button" class="nav-btn" data-room="room_exec" style="border-color:rgba(52,211,153,0.55);color:#6EE7B7;">${isEn ? "1. Executive Command & AI CFO" : "١. غرفة القيادة والمستشار المالي AI"}</button>
      <button type="button" class="nav-btn" data-room="room_sentinel">${isEn ? "2. Sentinel AML & IBAN Guard" : "٢. درع حراسة المال والـ IBAN"}</button>
    </div>

    <div id="room_exec" class="room-panel active">
      <div class="grid-3" style="margin-bottom:16px;">
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Live Protected Liquidity (D1)" : "السيولة المحروسة الحية (D1)"}</div><div id="kpiLiq" class="kpi-val">$${st.liquidity.toLocaleString()}</div></div>
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Fraud Prevented (Saved)" : "أموال أُنقذت من الاحتيال"}</div><div id="kpiFraud" class="kpi-val" style="color:#FBBF24;">${st.blockedCount} ($${st.savedFraud.toLocaleString()})</div></div>
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Sealed Ledger Blocks" : "القيود المختومة في السجل"}</div><div id="kpiSealed" class="kpi-val">${st.sealedCount} BLOCKS</div></div>
      </div>

      <div class="card">
        <h4><span>${isEn ? "Sovereign AI CFO Strategic Briefing (Llama 3.3 70B)" : "المستشار المالي التنفيذي الذكي (يقرأ أرقام D1 الحية)"}</span><span class="badge badge-ok">LIVE CFO AI</span></h4>
        <div style="font-size:13px;color:#CBD5E1;margin-bottom:12px;">${isEn ? "Generates live financial strategy directly from your D1 database balances." : "يُحلل أرصدة شركتك الفعلية في قاعدة البيانات الآن ويقدّم لك توصية تنفيذية فورية."}</div>
        <button type="button" id="btnAiCfo" class="btn-primary" style="margin-top:0;">${isEn ? "Generate Live AI CFO Briefing" : "استشارة المستشار المالي الذكي الآن"}</button>
        <div id="cfoOut" class="res-box" style="display:none;"></div>
      </div>
    </div>

    <div id="room_sentinel" class="room-panel">
      <div class="card">
        <h4><span>${isEn ? "Pre-Disbursement AML & IBAN Guard (D1 Persisted)" : "درع فحص العقوبات والـ IBAN قبل الصرف"}</span><span class="badge badge-ok">REAL GUARD</span></h4>
        <div class="grid-2">
          <div><label class="lbl">${isEn ? "Vendor Name (Try 'Fake Shell Co' to test block)" : "اسم المستفيد (اكتب 'مورد وهمي' لاختبار الحظر)"}</label><input id="amlVendor" type="text" value="Gulf Horizon Trading" /></div>
          <div><label class="lbl">IBAN</label><input id="amlIban" type="text" value="SA0380000000608010167519" dir="ltr" /></div>
        </div>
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

      function updateKpis(st) {
        if (!st) return;
        document.getElementById("kpiLiq").textContent = "$" + Number(st.liquidity || 0).toLocaleString();
        document.getElementById("kpiFraud").textContent = st.blockedCount + " ($" + Number(st.savedFraud || 0).toLocaleString() + ")";
        document.getElementById("kpiSealed").textContent = st.sealedCount + " BLOCKS";
      }

      async function callApi(payload) {
        var r = await fetch("/api/v1/rooms/action", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        return await r.json();
      }

      function showRes(id, title, rows, seal, isErr) {
        var el = document.getElementById(id); el.style.display = "block";
        var badge = isErr ? '<span class="badge" style="background:#3f1111;color:#FCA5A5;border:1px solid #ef4444;">BLOCKED</span>' : '<span class="badge badge-ok">SEALED IN D1</span>';
        var h = '<div class="res-head"><strong style="color:' + (isErr ? '#FCA5A5' : '#6EE7B7') + ';">' + title + '</strong>' + badge + '</div>';
        rows.forEach(function(r) { h += '<div style="display:flex;justify-content:space-between;gap:10px;padding:3px 0;"><span style="color:#94A3B8;">' + r.k + '</span><strong style="text-align:end;">' + r.v + '</strong></div>'; });
        h += '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(255,255,255,0.12);font-family:monospace;font-size:11px;color:#6EE7B7;word-break:break-all;">SHA-256: ' + seal + '</div>';
        el.innerHTML = h;
      }

      document.querySelectorAll(".chip").forEach(function(c) {
        c.addEventListener("click", function() { document.getElementById("neuralCmdInput").value = c.getAttribute("data-cmd"); document.getElementById("neuralExecBtn").click(); });
      });

      document.getElementById("neuralExecBtn").addEventListener("click", async function() {
        var btn = this; btn.disabled = true; btn.textContent = "...";
        var cmd = document.getElementById("neuralCmdInput").value.trim() || "Issue invoice 22000 USD";
        var res = await callApi({ action: "NEURAL_CMD", command: cmd });
        btn.disabled = false; btn.textContent = "${isEn ? "Execute AI" : "تنفيذ بالذكاء الاصطناعي"}";
        if (res.success) {
          updateKpis(res.stats);
          showRes("neuralOut", res.txType === "INVOICE" ? "${isEn ? "AI Invoice Sealed in D1" : "فاتورة ضريبية مختومة في D1"}" : "${isEn ? "AI Disbursement Sealed in D1" : "أمر صرف مختوم في D1"}", [
            { k: "${isEn ? "Counterparty" : "الجهة"}", v: res.counterparty },
            { k: "${isEn ? "Total + 15% VAT" : "الإجمالي شامل الضريبة"}", v: "$" + Number(res.total).toLocaleString() },
            { k: "${isEn ? "AI CFO Note" : "تحليل الذكاء الاصطناعي"}", v: res.aiSummary }
          ], res.seal, false);
        }
      });

      document.getElementById("btnAiCfo").addEventListener("click", async function() {
        var btn = this; btn.disabled = true; btn.textContent = "...";
        var res = await callApi({ action: "CFO_BRIEFING" });
        btn.disabled = false; btn.textContent = "${isEn ? "Generate Live AI CFO Briefing" : "استشارة المستشار المالي الذكي الآن"}";
        if (res.success) {
          updateKpis(res.stats);
          showRes("cfoOut", "${isEn ? "Llama 3.3 70B Live CFO Strategy" : "توصية المستشار المالي الذكي (Llama 3.3 70B)"}", [
            { k: "${isEn ? "Executive Advice" : "التوصية التنفيذية"}", v: res.briefing }
          ], res.seal, false);
        }
      });

      document.getElementById("btnRunAmlGuard").addEventListener("click", async function() {
        var btn = this; btn.disabled = true; btn.textContent = "...";
        var vendor = document.getElementById("amlVendor").value.trim() || "Vendor";
        var iban = document.getElementById("amlIban").value.trim();
        var res = await callApi({ action: "AML_CHECK", vendor: vendor, iban: iban, amount: 45000 });
        btn.disabled = false; btn.textContent = "${isEn ? "Verify & Record in D1" : "فحص وتوثيق في قاعدة البيانات"}";
        if (res.success) {
          updateKpis(res.stats);
          showRes("amlOut", res.blocked ? "${isEn ? "Fraud / Invalid IBAN Blocked!" : "تم إيقاف العملية وحماية المال!"}" : "${isEn ? "IBAN & Sanctions Cleared" : "تم التصريح: الآيبان سليم و0 عقوبات"}", [
            { k: "${isEn ? "Vendor" : "المستفيد"}", v: res.vendor },
            { k: "IBAN", v: res.iban },
            { k: "${isEn ? "Guard Verdict" : "حكم الدرع"}", v: res.reason }
          ], res.seal, res.blocked);
        }
      });
    })();
  </script>
</body>
</html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
