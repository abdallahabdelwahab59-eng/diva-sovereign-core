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
    .box { max-width: 1050px; margin: 0 auto; }
    .card { background: #0f1715; border: 1px solid #1f312c; border-radius: 14px; padding: 18px; margin-bottom: 16px; }
    .row { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; }
    .stat { background: #0a110f; border: 1px solid #192824; border-radius: 10px; padding: 14px; }
    .stat-label { font-size: 12px; color: #95aba4; margin-bottom: 6px; }
    .stat-val { font-size: 22px; font-weight: 700; color: #4ade80; }
    input, button { padding: 11px 14px; border-radius: 10px; border: 1px solid #29423b; font-size: 14px; }
    input { background: #090f0d; color: #fff; width: 100%; max-width: 340px; }
    button { background: #16a34a; color: #fff; font-weight: 700; cursor: pointer; border: none; }
    button:hover { background: #15803d; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 13px; }
    th, td { text-align: right; padding: 10px; border-bottom: 1px solid #1b2b27; }
    th { color: #9ab3ac; }
    .err { color: #f87171; margin-top: 8px; font-size: 13px; }
    .hidden { display: none; }
  </style>
</head>
<body>
  <div class="box">
    <div id="authGate" class="card">
      <h2 style="margin-top:0">دخول صاحب المنظومة (/owner)</h2>
      <p style="color:#9ab3ac;font-size:14px">أدخل كلمة المرور الخاصة بك لعرض حالة القطاعات السبعة وذاكرة المنظومة.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <input id="ownerPass" type="password" placeholder="كلمة المرور" />
        <button id="loginBtn" type="button">دخول</button>
      </div>
      <div id="authErr" class="err"></div>
    </div>

    <div id="dashView" class="hidden">
      <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
        <div>
          <h2 style="margin:0">لوحة تحكم صاحب المنظومة</h2>
          <div style="color:#9ab3ac;font-size:13px">قراءة حية من /api/v1/training/sectors-memory دون التأثير على واجهات العملاء</div>
        </div>
        <div style="display:flex;gap:8px">
          <button id="refreshBtn" type="button">تحديث البيانات</button>
          <button id="logoutBtn" type="button" style="background:#263632">خروج</button>
        </div>
      </div>

      <div class="card">
        <div class="row">
          <div class="stat"><div class="stat-label">عدد القطاعات المسجلة</div><div id="mCount" class="stat-val">-</div></div>
          <div class="stat"><div class="stat-label">درجة الصحة (Health Score)</div><div id="mHealth" class="stat-val">-</div></div>
          <div class="stat"><div class="stat-label">إجمالي التحذيرات (Warnings)</div><div id="mWarn" class="stat-val" style="color:#fbbf24">-</div></div>
          <div class="stat"><div class="stat-label">الحالات الحرجة / الاستثناءات</div><div id="mCrit" class="stat-val" style="color:#f87171">-</div></div>
        </div>
      </div>

      <div class="card">
        <h3 style="margin-top:0">القطاعات وذاكرة الظل (SHADOW_MEMORY_%)</h3>
        <div style="overflow-x:auto">
          <table>
            <thead>
              <tr>
                <th>القطاع</th>
                <th>الحالة</th>
                <th>الصحة</th>
                <th>التحذيرات</th>
                <th>الحرجة</th>
                <th>آخر سجل</th>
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

    function unlock() {
      if (ownerPass.value === EXPECTED) {
        sessionStorage.setItem("diva_owner_ok", "1");
        authErr.textContent = "";
        authGate.classList.add("hidden");
        dashView.classList.remove("hidden");
        loadData();
      } else {
        authErr.textContent = "كلمة المرور غير صحيحة.";
      }
    }

    async function loadData() {
      const res = await fetch("/api/v1/training/sectors-memory", { cache: "no-store" });
      const data = await res.json();
      const sectors = Array.isArray(data.sectors) ? data.sectors : [];
      document.getElementById("mCount").textContent = String(data.count ?? sectors.length);
      const firstHealth = sectors.find((s) => s.calculated_health_score !== null)?.calculated_health_score;
      document.getElementById("mHealth").textContent = firstHealth !== undefined ? String(firstHealth) : "-";
      const totalWarn = sectors.reduce((acc, s) => acc + Number(s.warning_count || 0), 0);
      const totalCrit = sectors.reduce((acc, s) => acc + Number(s.critical_or_exception_count || 0), 0);
      document.getElementById("mWarn").textContent = String(totalWarn);
      document.getElementById("mCrit").textContent = String(totalCrit);

      const tbody = document.getElementById("sectorsBody");
      tbody.innerHTML = "";
      for (const s of sectors) {
        const tr = document.createElement("tr");
        tr.innerHTML =
          "<td>" + (s.sector_code || s.memory_key) + "</td>" +
          "<td>" + (s.operational_status || "-") + "</td>" +
          "<td>" + (s.calculated_health_score ?? "-") + "</td>" +
          "<td>" + (s.warning_count ?? 0) + "</td>" +
          "<td>" + (s.critical_or_exception_count ?? 0) + "</td>" +
          "<td>" + (s.latest_incident || "-") + "</td>";
        tbody.appendChild(tr);
      }
    }

    document.getElementById("loginBtn").addEventListener("click", unlock);
    ownerPass.addEventListener("keydown", (e) => { if (e.key === "Enter") unlock(); });
    document.getElementById("refreshBtn").addEventListener("click", loadData);
    document.getElementById("logoutBtn").addEventListener("click", () => {
      sessionStorage.removeItem("diva_owner_ok");
      dashView.classList.add("hidden");
      authGate.classList.remove("hidden");
      ownerPass.value = "";
    });

    if (sessionStorage.getItem("diva_owner_ok") === "1") {
      authGate.classList.add("hidden");
      dashView.classList.remove("hidden");
      loadData();
    }
  </script>
</body>
</html>`;
}
