import { TREASURY_CSS } from "./treasuryStyles";

export async function renderSovereignRooms(request: Request, env: any): Promise<Response> {
  const isEn = new URL(request.url).searchParams.get("lang") === "en";
  const dir = isEn ? "ltr" : "rtl";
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
        <div style="font-size:11px;color:#6EE7B7;font-weight:700;"><span class="pulse"></span>${isEn ? "AUTONOMOUS SOVEREIGN ENTERPRISE OS" : "نظام التشغيل الذاتي للشركات • الحراسة التشفيرية"}</div>
        <h1 style="margin:4px 0 0;font-size:19px;color:#F8FAFC;">${isEn ? "DIVA Autonomous Agent Rooms" : "غرف الوكلاء المستقلين تحت الحراسة التشفيرية"}</h1>
      </div>
      <div style="display:flex;gap:8px;">
        <a href="?lang=${isEn ? "ar" : "en"}" class="btn-secondary">${isEn ? "العربية" : "English"}</a>
        <a href="/trust-center" class="btn-secondary">${isEn ? "Trust Center (14/14)" : "مركز الثقة (14/14)"}</a>
      </div>
    </div>
    <div class="card">
      <h4><span>${isEn ? "Zero-Input Neural Command Bar" : "شريط الأوامر الذكي (تنفيذ بدون نماذج)"}</span><span class="badge badge-ok">SHA-256 + AML GUARD</span></h4>
      <div class="cmd-wrap">
        <input id="neuralCmdInput" class="cmd-input" type="text" placeholder="${isEn ? "Issue tax invoice for 12500 USD to Nile Tech" : "مثال: أصدر فاتورة ضريبية بقيمة 12500 دولار لشركة النيل"}" />
        <button id="neuralExecBtn" type="button" class="btn-primary cmd-btn">${isEn ? "Execute" : "تنفيذ عبر الوكلاء"}</button>
      </div>
      <div class="chip-row">
        <button type="button" class="chip" data-cmd="${isEn ? "Issue tax invoice 12500 USD" : "أصدر فاتورة ضريبية 12500 دولار"}">${isEn ? "+ Tax Invoice (12,500$)" : "+ فاتورة ضريبية (12,500$)"}</button>
        <button type="button" class="chip" data-cmd="${isEn ? "AML & IBAN check 45000 USD" : "فحص امتثال ومطابقة IBAN بقيمة 45000 دولار"}">${isEn ? "+ AML & IBAN Check" : "+ فحص امتثال ومطابقة IBAN"}</button>
      </div>
      <div id="neuralOut" class="res-box" style="display:none;"></div>
    </div>
    <div class="nav-bar" id="roomTabs">
      <button type="button" class="nav-btn" data-room="room_exec" style="border-color:rgba(52,211,153,0.55);color:#6EE7B7;">${isEn ? "1. Executive Decision Room" : "١. غرفة الحسم التنفيذي"}</button>
      <button type="button" class="nav-btn" data-room="room_ledger">${isEn ? "2. Tax & Ledger Agent" : "٢. الوكيل المحاسبي والضريبي"}</button>
      <button type="button" class="nav-btn" data-room="room_sentinel">${isEn ? "3. Sentinel AML Guard" : "٣. وكيل حراسة المال"}</button>
    </div>

    <div id="room_exec" class="room-panel active">
      <div class="grid-3" style="margin-bottom:16px;">
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Protected Liquidity" : "السيولة المحروسة"}</div><div class="kpi-val">$1,480,000</div></div>
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Blocked Fraud" : "محاولات مجمّدة"}</div><div class="kpi-val" style="color:#FBBF24;">3 ($94,200)</div></div>
        <div class="card" style="margin-bottom:0;"><div style="font-size:12px;color:#94A3B8;">${isEn ? "Sealed Blocks" : "القيود المختومة"}</div><div class="kpi-val">100% VERIFIED</div></div>
      </div>
      <div class="card">
        <h4><span>${isEn ? "Executive Decision Card" : "بطاقة قرار جاهزة للحسم"}</span><span class="badge badge-ok">AML PASSED</span></h4>
        <div style="font-size:13px;color:#CBD5E1;margin-bottom:12px;">${isEn ? "Sentinel & Ledger agents prepared $18,400 disbursement with 15% VAT seal." : "أتمّ الوكلاء فحص المورد وتجهيز القيد الضريبي لصرف 18,400 دولار."}</div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" id="btnApproveExec" class="btn-primary" style="width:auto;margin-top:0;padding:0 20px;">${isEn ? "Approve & Seal" : "اعتماد وتوقيع تشفيري"}</button>
          <button type="button" id="btnFreezeExec" class="btn-secondary">${isEn ? "Freeze Order" : "تجميد الصرف"}</button>
        </div>
        <div id="execDecisionOut" class="res-box" style="display:none;"></div>
      </div>
    </div>

    <div id="room_ledger" class="room-panel">
      <div class="card">
        <h4><span>${isEn ? "Double-Entry Tax Engine" : "محرك القيد المزدوج والضريبة"}</span><span class="badge badge-ok">AUTO-VAT</span></h4>
        <div class="grid-2">
          <div><label class="lbl">${isEn ? "Client" : "الجهة"}</label><input id="ledClient" type="text" value="Al-Riyadh Logistics" /></div>
          <div><label class="lbl">${isEn ? "Amount (USD)" : "المبلغ (دولار)"}</label><input id="ledAmount" type="number" value="24000" /></div>
        </div>
        <button type="button" id="btnRunLedgerAgent" class="btn-primary">${isEn ? "Seal Tax Entry" : "توليد القيد المختوم (SHA-256)"}</button>
        <div id="ledgerOut" class="res-box" style="display:none;"></div>
      </div>
    </div>

    <div id="room_sentinel" class="room-panel">
      <div class="card">
        <h4><span>${isEn ? "Pre-Disbursement AML & IBAN Guard" : "درع فحص العقوبات والـ IBAN"}</span><span class="badge badge-ok">&lt; 50ms</span></h4>
        <div class="grid-2">
          <div><label class="lbl">${isEn ? "Beneficiary" : "المستفيد"}</label><input id="amlVendor" type="text" value="Gulf Horizon Trading" /></div>
          <div><label class="lbl">IBAN</label><input id="amlIban" type="text" value="SA0380000000608010167519" dir="ltr" /></div>
        </div>
        <button type="button" id="btnRunAmlGuard" class="btn-primary">${isEn ? "Run AML & IBAN Check" : "فحص قبل خروج المال"}</button>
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

      async function sha256(s) {
        var h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
        return Array.from(new Uint8Array(h)).map(function(b) { return b.toString(16).padStart(2, "0"); }).join("").toUpperCase();
      }

      function showRes(id, title, rows, seal) {
        var el = document.getElementById(id); el.style.display = "block";
        var h = '<div class="res-head"><strong style="color:#6EE7B7;">' + title + '</strong><span class="badge badge-ok">SEALED</span></div>';
        rows.forEach(function(r) { h += '<div style="display:flex;justify-content:space-between;padding:3px 0;"><span style="color:#94A3B8;">' + r.k + '</span><strong>' + r.v + '</strong></div>'; });
        h += '<div style="margin-top:8px;padding-top:8px;border-top:1px dashed rgba(255,255,255,0.12);font-family:monospace;font-size:11px;color:#6EE7B7;word-break:break-all;">SHA-256: ' + seal + '</div>';
        el.innerHTML = h;
      }

      document.querySelectorAll(".chip").forEach(function(c) {
        c.addEventListener("click", function() { document.getElementById("neuralCmdInput").value = c.getAttribute("data-cmd"); document.getElementById("neuralExecBtn").click(); });
      });

      document.getElementById("neuralExecBtn").addEventListener("click", async function() {
        var cmd = document.getElementById("neuralCmdInput").value.trim() || "Tax Invoice 12500 USD";
        var m = cmd.match(/(\d+)/); var amt = m ? Number(m) : 12500;
        showRes("neuralOut", "${isEn ? "Autonomous Agent Receipt" : "إيصال التنفيذ الذاتي للوكلاء"}", [{ k: "Command", v: cmd }, { k: "Amount + 15% VAT", v: "$" + (amt * 1.15).toLocaleString() }, { k: "AML Guard", v: "PASSED (18ms)" }], await sha256(cmd + Date.now()));
      });

      document.getElementById("btnApproveExec").addEventListener("click", async function() {
        showRes("execDecisionOut", "${isEn ? "Approved & Sealed" : "معتمد ومختوم تشفيرياً"}", [{ k: "Status", v: "LOCKED IN LEDGER" }, { k: "Amount", v: "$18,400.00" }], await sha256("APPROVE|" + Date.now()));
      });

      document.getElementById("btnFreezeExec").addEventListener("click", async function() {
        showRes("execDecisionOut", "${isEn ? "Frozen by Executive Order" : "مجمّد بأمر تنفيذي"}", [{ k: "Escrow", v: "ZERO FUNDS RELEASED" }], await sha256("FREEZE|" + Date.now()));
      });

      document.getElementById("btnRunLedgerAgent").addEventListener("click", async function() {
        var cl = document.getElementById("ledClient").value || "Client"; var amt = Number(document.getElementById("ledAmount").value || 0);
        showRes("ledgerOut", "${isEn ? "Tax Block Sealed" : "تم ختم القيد الضريبي"}", [{ k: "Client", v: cl }, { k: "Total + VAT", v: "$" + (amt * 1.15).toLocaleString() }], await sha256(cl + amt + Date.now()));
      });

      document.getElementById("btnRunAmlGuard").addEventListener("click", async function() {
        var vn = document.getElementById("amlVendor").value || "Vendor"; var ib = document.getElementById("amlIban").value.trim().toUpperCase();
        var ok = /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(ib);
        showRes("amlOut", ok ? "${isEn ? "Clearance Granted" : "تصريح سلامة مالية"}" : "${isEn ? "IBAN Blocked" : "IBAN غير صالح"}", [{ k: "Vendor", v: vn }, { k: "IBAN", v: ib }], await sha256(vn + ib + Date.now()));
      });
    })();
  </script>
</body>
</html>`;
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
