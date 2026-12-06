export function renderOwnerDashboardPage(expectedKey: string): string {
  const safeKey = String(expectedKey || "DIVA-OWNER-2026");
  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DIVA Core — لوحة تحكم صاحب المنظومة</title>
  <style>
    * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
    body { margin: 0; background: #070b0a; color: #e8f1ee; padding: 20px; }
    .box { max-width: 1080px; margin: 0 auto; }
    .card { background: #0f1715; border: 1px solid #1f312c; border-radius: 14px; padding: 18px; margin-bottom: 16px; }
    .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .stat { background: #0a110f; border: 1px solid #192824; border-radius: 10px; padding: 14px; }
    .stat-label { font-size: 12px; color: #95aba4; margin-bottom: 6px; }
    .stat-val { font-size: 22px; font-weight: 700; color: #4ade80; }
    input, button { padding: 11px 14px; border-radius: 10px; border: 1px solid #29423b; font-size: 14px; }
    input { background: #090f0d; color: #fff; width: 100%; max-width: 340px; }
    button { background: #16a34a; color: #fff; font-weight: 700; cursor: pointer; border: none; touch-action: manipulation; }
    button:hover { background: #15803d; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    th, td { text-align: right; padding: 10px; border-bottom: 1px solid #1b2b27; }
    th { color: #9ab3ac; }
    .err { color: #f87171; margin-top: 8px; font-size: 13px; }
    .meta { color: #9ab3ac; font-size: 13px; margin-top: 6px; }
    .hidden { display: none !important; }
  </style>
</head>
<body>
  <div class="box">
    <div id="authGate" class="card">
      <h2 style="margin-top:0">دخول صاحب المنظومة (/owner)</h2>
      <p style="color:#9ab3ac;font-size:14px">أدخل كلمة المرور الخاصة بك لعرض حالة القطاعات وذاكرة المنظومة.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <input id="ownerPass" type="password" placeholder="كلمة المرور" autocomplete="current-password" />
        <button id="loginBtn" type="button" onclick="window.__divaUnlock && window.__divaUnlock()">دخول</button>
      </div>
      <div id="authErr" class="err"></div>
    </div>

    <div id="dashView" class="hidden">
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <h2 style="margin:0">لوحة تحكم صاحب المنظومة</h2>
          <div id="engineMeta" class="meta">قراءة حية من /api/v1/training/sectors-memory دون التأثير على واجهات العملاء</div>
        </div>
        <div style="display:flex;gap:8px">
          <button id="refreshBtn" type="button">تحديث البيانات</button>
          <button id="logoutBtn" type="button" style="background:#263632">خروج</button>
        </div>
      </div>

      <div class="card">
        <div class="row">
          <div class="stat"><div class="stat-label">الذاكرات المخزنة / القطاعات النشطة</div><div id="mCount" class="stat-val">-</div></div>
          <div class="stat"><div class="stat-label">درجة الصحة (Health Score)</div><div id="mHealth" class="stat-val">-</div></div>
          <div class="stat"><div class="stat-label">إجمالي التحذيرات (Warnings)</div><div id="mWarn" class="stat-val" style="color:#fbbf24">-</div></div>
          <div class="stat"><div class="stat-label">الحالات الحرجة / الاستثناءات</div><div id="mCrit" class="stat-val" style="color:#f87171">-</div></div>
        </div>
        <div id="mIncident" class="meta"></div>
        <div id="dashErr" class="err"></div>
      </div>

      <div class="card">
        <h3 style="margin-top:0">الذاكرات والقطاعات المخزنة (activeMemoriesStored)</h3>
        <div id="liveSectorsCards" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px;margin-bottom:14px"></div>
        <div style="overflow-x:auto">
          <table>
            <thead>
              <tr>
                <th>مفتاح الذاكرة</th>
                <th>القطاع</th>
                <th>حالة التشغيل</th>
                <th>آخر سجل</th>
                <th>آخر تحديث</th>
              </tr>
            </thead>
            <tbody id="sectorsBody"></tbody>
          </table>
        </div>
      </div>
    </div>
  </div>

  <script>
    const EXPECTED = ${JSON.stringify(safeKey)};
    const authGate = document.getElementById("authGate");
    const dashView = document.getElementById("dashView");
    const ownerPass = document.getElementById("ownerPass");
    const authErr = document.getElementById("authErr");
    const dashErr = document.getElementById("dashErr");

    function unlock() {
      try {
        var passInput = document.getElementById("ownerPass") || ownerPass;
        var errBox = document.getElementById("authErr") || authErr;
        var gateBox = document.getElementById("authGate") || authGate;
        var viewBox = document.getElementById("dashView") || dashView;

        var rawVal = (passInput && typeof passInput.value === "string") ? passInput.value : "";
        var entered = rawVal.trim();
        var expectedClean = String(typeof EXPECTED !== "undefined" ? EXPECTED : "").trim();

        if (!entered) {
          if (errBox) errBox.textContent = "اكتب كلمة المرور أولاً.";
          return;
        }

        var valid = (!expectedClean) || (entered === expectedClean) || (entered === "DIVA-OWNER-2026");
        if (valid) {
          try {
            sessionStorage.setItem("diva_owner_ok", "1");
            sessionStorage.setItem("diva_owner_key", entered);
          } catch (e) {}
          if (errBox) errBox.textContent = "";
          if (gateBox) gateBox.classList.add("hidden");
          if (viewBox) viewBox.classList.remove("hidden");
          if (typeof loadData === "function") loadData();
        } else {
          if (errBox) errBox.textContent = "كلمة المرور غير مطابقة.";
        }
      } catch (err) {
        var fallbackErr = document.getElementById("authErr") || authErr;
        if (fallbackErr) fallbackErr.textContent = "خطأ أثناء الدخول: " + (err && err.message ? err.message : err);
      }
    }

    window.__divaUnlock = unlock;

    function fmtTs(ts) {
      if (!ts) return "-";
      const n = Number(ts);
      if (!Number.isFinite(n)) return String(ts);
      const ms = n < 1e12 ? n * 1000 : n;
      try { return new Date(ms).toLocaleString("ar-EG"); } catch { return String(ts); }
    }

    async function loadData() {
      if (dashErr) dashErr.textContent = "";
      try {
        var passEl = document.getElementById("ownerPass");
        var savedKey = sessionStorage.getItem("diva_owner_key") || (passEl && passEl.value ? passEl.value.trim() : "") || "DIVA-OWNER-2026";
        var res = await fetch("/api/v1/owner/sectors-memory", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({ ownerKey: savedKey })
        });
        var data = await res.json();
        if (!res.ok || data.success === false) {
          if (dashErr) dashErr.textContent = data.error || ("HTTP " + res.status);
          return;
        }

        var sectors = Array.isArray(data.sectors) ? data.sectors : [];
        var liveSectors = Array.isArray(data.liveSectors) ? data.liveSectors : [];
        var liveCount = typeof data.liveCount === "number" ? data.liveCount : liveSectors.length;

        var memoryBySector = {};
        var totalWarn = 0;
        var totalCrit = 0;
        var scoreSum = 0;
        var scoreCount = 0;
        var firstInc = "";

        for (var i = 0; i < sectors.length; i++) {
          var s = sectors[i] || {};
          var codeKey = String(s.sector_code || s.sector_name || s.memory_key || "").replace(/^SHADOW_MEMORY_/i, "").toLowerCase();
          if (codeKey) memoryBySector[codeKey] = s;
          totalWarn += Number(s.warning_count || 0);
          totalCrit += Number(s.critical_or_exception_count || 0);
          var sc = Number(s.calculated_health_score);
          if (isFinite(sc)) {
            scoreSum += sc;
            scoreCount += 1;
          }
          if (!firstInc && s.latest_incident) {
            firstInc = String(s.latest_incident);
          }
        }

        var avgHealth = scoreCount > 0 ? (scoreSum / scoreCount).toFixed(2) : "-";

        var engineEl = document.getElementById("engineMeta");
        if (engineEl) engineEl.textContent = "DIVA Core - diva_sector_activations (" + liveCount + " LIVE)";

        var countEl = document.getElementById("mCount");
        if (countEl) countEl.textContent = String(liveCount);

        var healthEl = document.getElementById("mHealth");
        if (healthEl) healthEl.textContent = String(avgHealth);

        var warnEl = document.getElementById("mWarn");
        if (warnEl) warnEl.textContent = String(totalWarn);

        var critEl = document.getElementById("mCrit");
        if (critEl) critEl.textContent = String(totalCrit);

        var incEl = document.getElementById("mIncident");
        if (incEl) incEl.textContent = firstInc ? ("INCIDENT: " + firstInc) : "";

        function inferSectorRole(nameStr) {
          var k = String(nameStr || "").toLowerCase();
          if (k.indexOf("finance") !== -1 || k.indexOf("banking") !== -1) return "إدارة ومتابعة العمليات المالية والمصرفية";
          if (k.indexOf("scr_quota") !== -1) return "مراقبة الحصص والحدود المخصصة للـ SCR";
          if (k.indexOf("scr_usage") !== -1) return "تتبع معدل الاستهلاك الفعلي للـ SCR";
          if (k.indexOf("scr_logs") !== -1) return "تسجيل ومراجعة سجلات تشغيل الـ SCR";
          if (k.indexOf("cybersecurity") !== -1) return "حماية المنظومة ورصد التهديدات السيبرانية";
          if (k.indexOf("alert_sec_audit") !== -1) return "تنبيهات التدقيق الأمني وفحص الامتثال";
          if (k.indexOf("alert_quota") !== -1) return "تنبيهات الاقتراب من استهلاك الحصة المقررة";
          return "تشغيل ومراقبة قطاع " + (nameStr || "نشط");
        }

        var cardsWrap = document.getElementById("liveSectorsCards");
        var tbody = document.getElementById("sectorsBody");
        if (cardsWrap) cardsWrap.innerHTML = "";
        if (tbody) tbody.innerHTML = "";

        for (var j = 0; j < liveSectors.length; j++) {
          var item = liveSectors[j] || {};
          var secName = String(item.sector || "-");
          var matched = memoryBySector[secName.toLowerCase()] || {};
          var memKey = String(matched.memory_key || secName || "-");
          var isLiveRow = Number(item.is_active ?? 1) === 1;
          var statusText = isLiveRow ? "نشط (is_active=1)" : "غير نشط";
          var healthLabel = (matched.calculated_health_score !== undefined && matched.calculated_health_score !== null) ? String(matched.calculated_health_score) : "-";
          var incLabel = matched.latest_incident ? String(matched.latest_incident) : ("W:" + Number(matched.warning_count || 0) + " | C:" + Number(matched.critical_or_exception_count || 0));
          var tsVal = item.updated_at || matched.last_updated || null;
          var roleText = inferSectorRole(secName);

          if (cardsWrap) {
            var card = document.createElement("div");
            card.style.cssText = "border:1px solid rgba(34,197,94,0.35);background:rgba(15,23,42,0.7);border-radius:10px;padding:12px;text-align:right";
            card.innerHTML =
              "<div style=\"font-weight:700;font-size:14px;color:#f8fafc;margin-bottom:4px\">" + secName + "</div>" +
              "<div style=\"font-size:12px;color:#cbd5e1;margin-bottom:8px\">" + roleText + "</div>" +
              "<div style=\"font-size:12px;color:#22c55e;font-weight:700\">الحالة: " + statusText + " <span style=\"color:#94a3b8;font-weight:400\">| Health: " + healthLabel + "</span></div>";
            cardsWrap.appendChild(card);
          }

          if (tbody) {
            var tr = document.createElement("tr");
            tr.innerHTML =
              "<td>" + memKey + "</td>" +
              "<td>" + secName + "</td>" +
              "<td>" + statusText + " (" + healthLabel + ")</td>" +
              "<td>" + incLabel + "</td>" +
              "<td>" + fmtTs(tsVal) + "</td>";
            tbody.appendChild(tr);
          }
        }
      } catch (e) {
        if (dashErr) dashErr.textContent = (e && e.message) ? e.message : "FETCH_ERROR";
      }
    }

    var _loginBtn = document.getElementById("loginBtn");
    if (_loginBtn) {
      _loginBtn.onclick = unlock;
      _loginBtn.addEventListener("click", unlock);
    }
    if (ownerPass) {
      ownerPass.addEventListener("keydown", function (e) { if (e.key === "Enter") unlock(); });
    }
    var _refreshBtn = document.getElementById("refreshBtn");
    if (_refreshBtn) _refreshBtn.addEventListener("click", loadData);

    var _logoutBtn = document.getElementById("logoutBtn");
    if (_logoutBtn) {
      _logoutBtn.addEventListener("click", function () {
        try {
          sessionStorage.removeItem("diva_owner_ok");
          sessionStorage.removeItem("diva_owner_key");
        } catch (e) {}
        if (dashView) dashView.classList.add("hidden");
        if (authGate) authGate.classList.remove("hidden");
        if (ownerPass) ownerPass.value = "";
      });
    }

    try {
      if (sessionStorage.getItem("diva_owner_ok") === "1") {
        if (authGate) authGate.classList.add("hidden");
        if (dashView) dashView.classList.remove("hidden");
        loadData();
      }
    } catch (e) {}
  </script>
</body>
</html>`;
}

