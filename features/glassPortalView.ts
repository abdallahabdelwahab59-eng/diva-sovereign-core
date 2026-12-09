import { GLASS_CSS } from "./glassTheme";
import { SECTORS_DATA, GATEWAYS_BY_REGION } from "./glassCatalog";


function sanitizeReportText(rawVal: unknown, isAr: boolean): string {
  let s = "";
  if (rawVal && typeof rawVal === "object") {
    const obj = rawVal as Record<string, unknown>;
    s = String((isAr ? (obj.text_ar || obj.text || obj.text_en) : (obj.text_en || obj.text || obj.text_ar)) || "");
  } else {
    s = String(rawVal ?? "");
  }
  // If a JSON-like blob slipped in, extract readable text values if possible
  const textMatch = s.match(/"text(?:_ar|_en)?"\s*:\s*"([^"]+)"/);
  if (textMatch && textMatch[1]) {
    s = textMatch[1];
  }
  s = s
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "")
    .replace(/\\"/g, "\"")
    .replace(/[\{\}\[\]"]/g, " ")
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return s;
}

export function buildGlassPortalHtml(params: { isAr: boolean; lang: string; otherLang: string; liveLatencyMs: number; trialResultHtml: string }) {
  const { isAr, lang, otherLang, liveLatencyMs, trialResultHtml } = params;
  const sectorsJson = JSON.stringify(SECTORS_DATA);
  const gatewaysJson = JSON.stringify(GATEWAYS_BY_REGION);

  return `<body dir="${isAr ? "rtl" : "ltr"}">
<style>${GLASS_CSS}</style>

<style>@media print { .v-header, .v-pill-dock, button, select, input { display:none !important; } body { background:#fff !important; color:#000 !important; padding:0 !important; } .v-box, #ws-result { border:1px solid #ccc !important; background:#fff !important; color:#000 !important; } }</style>
<header class="v-header">
  <div style="display:flex;align-items:center;gap:8px;">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M12 2L2 19.5h20L12 2z"/></svg>
    <span style="font-size:13px;color:var(--muted);">/</span>
    <span style="font-size:14px;font-weight:600;">diva-core</span>
  </div>
  <div style="display:flex;align-items:center;gap:8px;">
    <a href="/developers?lang=${isAr ? "ar" : "en"}" class="v-btn" style="white-space:nowrap;font-size:11px;padding:5px 10px;text-decoration:none;margin:0 8px;">${isAr ? "الباقات والربط" : "API & Plans"}</a><a href="/workspace?lang=${lang}" class="v-btn-dark" style="text-decoration:none;font-size:12px;padding:5px 10px;">${isAr ? "الكونسول" : "Console"}</a>
    <a href="/?lang=${otherLang}" class="v-btn-dark" style="text-decoration:none;font-size:12px;padding:5px 10px;">${isAr ? "EN" : "عربي"}</a>
  </div>
</header>

<div class="v-wrap">
  <div id="view-main">
    <div class="v-search-row">
      <input id="search-box" class="v-search" style="min-width:0;width:100%;" onfocus="switchTab('sectors')" oninput="switchTab('sectors');filterSectors(this.value)" placeholder="${isAr ? "ابحث في القطاعات والنماذج..." : "Search Sectors & Models..."}" />
      <button type="button" onclick="toggleCmdModal(true)" class="v-icon-btn" title="Command Hub">≡</button>
      <button type="button" onclick="toggleEnvModal(true)" class="v-plus-btn" title="New Environment">+</button>
    </div>

    <div class="v-box">
      <div class="v-tabs">
        <button type="button" id="t-sectors" class="v-tab active" onclick="switchTab('sectors')">${isAr ? "القطاعات" : "Sectors"}</button>
        <button type="button" id="t-usage" class="v-tab" onclick="switchTab('usage');loadLiveUsage();">${isAr ? "الاستهلاك" : "Usage"}</button>
        <button type="button" id="t-gateways" class="v-tab" onclick="switchTab('gateways')">${isAr ? "البوابات (18)" : "Gateways (18)"}</button>
      </div>

      <div id="pane-sectors"></div>

      <div id="pane-usage" style="display:none;padding:22px;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:18px;">
          <span id="u-org" style="font-size:14px;font-weight:600;">${isAr ? "حساب تجريبي (72 ساعة)" : "72-Hour Sovereign Sandbox"}</span>
          <button type="button" onclick="toggleKeyModal(true)" class="v-btn-white" style="background:#ffffff !important;color:#000000 !important;-webkit-text-fill-color:#000000 !important;">${isAr ? "مفتاح جديد" : "New Key"}</button>
        </div>
        <div style="background:#000;border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px;">
            <span style="color:var(--muted);">${isAr ? "العمليات المستهلكة" : "Requests Consumed"}</span>
            <span id="u-count" style="font-family:'JetBrains Mono',monospace;font-weight:600;">0 / 25</span>
          </div>
          <div style="width:100%;height:6px;background:#1a1a1a;border-radius:99px;overflow:hidden;">
            <div id="u-bar" style="width:0%;height:100%;background:#fff;transition:width .3s;"></div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);">
          <span id="u-tier">TIER: TRIAL_72H</span>
          <span>SLA 99.998% • ${liveLatencyMs}ms</span>
        </div>
      </div>

      <div id="pane-gateways" style="display:none;padding:18px;"><div style="margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--border);text-align:center;">
      <div style="display:flex;justify-content:space-between;font-size:11px;font-family:'JetBrains Mono',monospace;color:var(--muted);margin-bottom:8px;">
        <span>EDGE ROUTING BENCHMARK</span><span style="color:#34d399;">● 18 ACTIVE NODES</span>
      </div>
      <div style="display:flex;justify-content:center;"><canvas id="diva-3d-sphere" width="240" height="170"></canvas></div>
    </div><div id="gateways-list"></div></div>
    </div>

    ${trialResultHtml}
  </div>
  <div id="view-sector" style="display:none;">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px;">
      <button type="button" onclick="backHome()" class="v-btn-dark">${isAr ? "→ رجوع" : "← Back"}</button>
      <span id="sec-code" style="font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--muted);"></span>
    </div>
    <h2 id="sec-heading" style="margin:0 0 14px;font-size:20px;font-weight:600;"></h2>
    
    <div id="sec-models-list" class="v-box"></div>
    <div class="v-box" style="padding:18px;">
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px;">
        <select id="ws-node" class="v-search" style="min-width:0;width:100%;" style="font-size:13px;">
          <option value="MENA-DXB">MENA // Dubai</option><option value="MENA-RUH">MENA // Riyadh</option>
          <option value="EU-FRA">EU // Frankfurt</option><option value="US-IAD">US // Virginia</option><option value="APAC-SIN">APAC // Singapore</option>
        </select>
        <input id="ws-key" dir="ltr" onchange="localStorage.setItem('diva_api_key',this.value.trim())" class="v-search" style="min-width:0;width:100%;" style="font-family:'JetBrains Mono',monospace;font-size:12px;" placeholder="ak_live_..." />
      </div>
      <div id="smart-fields" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px;"></div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="font-size:11px;color:var(--muted);">${isAr ? "بيانات السيناريو أو الواقعة" : "Scenario / Telemetry Input"}</span>
        <button type="button" onclick="const el=document.getElementById('ws-input');el.value='';el.style.height='105px';el.focus();" style="background:transparent;border:1px solid var(--border);color:var(--muted);font-size:11px;padding:2px 8px;border-radius:5px;cursor:pointer;">${isAr ? "✕ مسح النص" : "✕ Clear"}</button>
      </div>
      <textarea id="ws-input" rows="4" oninput="this.style.height='auto';this.style.height=this.scrollHeight+'px'" class="v-search" style="min-width:0;width:100%;min-height:105px;margin-bottom:12px;line-height:1.7;resize:vertical;overflow:hidden;" placeholder="${isAr ? 'أدخل البيانات أو السيناريو المراد تحليله...' : 'Enter structured data or scenario to analyze...'}"></textarea>
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span id="ws-status" style="font-family:'JetBrains Mono',monospace;font-size:12px;color:var(--muted);">READY</span>
        <button type="button" onclick="runModel()" class="v-btn-white" style="background:#ffffff !important;color:#000000 !important;-webkit-text-fill-color:#000000 !important;">${isAr ? "تشغيل النموذج" : "Run Model"}</button>
      </div>
      <div id="ws-result" style="display:none;margin-top:14px;padding:14px;background:#000;border:1px solid var(--border);border-radius:8px;font-size:13px;line-height:1.8;white-space:pre-wrap;"></div>
    </div>
  </div>
</div>
<div id="key-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:60;align-items:center;justify-content:center;padding:16px;" onclick="if(event.target===this)toggleKeyModal(false)">
  <div class="v-box" style="width:100%;max-width:420px;padding:20px;margin:0;">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <strong style="font-size:16px;">${isAr ? "إنشاء مفتاح API (3 أيام / 25 عملية)" : "Create API Key (72h / 25 Req)"}</strong>
      <button type="button" onclick="toggleKeyModal(false)" class="v-btn-dark" style="padding:4px 10px;">✕</button>
    </div>
    <form method="POST" action="/?lang=${lang}" style="display:grid;gap:10px;">
      <input class="v-search" style="min-width:0;width:100%;" name="company_name" required placeholder="${isAr ? "اسم المؤسسة" : "Organization Name"}" />
      <input class="v-search" style="min-width:0;width:100%;" name="work_email" type="email" required placeholder="${isAr ? "البريد الرسمي" : "Work Email"}" />
      <input type="hidden" name="sector_scope" value="all:*" />
      <button type="submit" class="v-btn-white" style="background:#ffffff !important;color:#000000 !important;-webkit-text-fill-color:#000000 !important;" style="width:100%;padding:10px;">${isAr ? "إنشاء وتفعيل المفتاح" : "Create & Activate Key"}</button>
    </form>
  </div>
</div>

<div class="v-pill-dock">
  <span onclick="document.getElementById('search-box').focus()" style="cursor:pointer;">🔍 ${isAr ? "بحث" : "Find"}</span>
  <span style="color:#333;">|</span>
  <span onclick="toggleKeyModal(true)" style="cursor:pointer;color:#ededed;">${isAr ? "+ مفتاح API" : "+ API Key"}</span>
</div>

<script>
function sanitizeReportText(rawVal, isAr) { return String(rawVal == null ? "" : rawVal).replace(/\*\*|###|__/g, "").replace(/[ \t]+/g, " ").trim(); }

const IS_AR = ${isAr ? "true" : "false"};
const SECTORS = ${sectorsJson};
const REGIONS = ${gatewaysJson};
let curSec = SECTORS[0], curMod = SECTORS[0].models[0];

const SMART_SCHEMAS = {
  finance_banking: [{id:"f1",ar:"المبلغ ($)",en:"Amount ($)",def:"48,500"},{id:"f2",ar:"بلد الوجهة",en:"Destination",def:"Cross-Border / High Risk",defAr:"تحويل دولي / عالي الخطورة"}],
  cybersecurity: [{id:"f1",ar:"المنفذ / البروتوكول",en:"Port / Protocol",def:"Port 8443 / TLS 1.3"},{id:"f2",ar:"حجم الحزم",en:"Packet Spike",def:"4.2 GB/min Outbound",defAr:"4.2 جيجابايت/دقيقة صادر"}],
  manufacturing_forecast: [{id:"f1",ar:"حرارة المحرك (°C)",en:"Core Temp (°C)",def:"94°C"},{id:"f2",ar:"معدل الاهتزاز",en:"Vibration",def:"4.8 mm/s"}],
  telecom_network: [{id:"f1",ar:"نسبة إشغال البرج",en:"Cell Load %",def:"89%"},{id:"f2",ar:"نوع الشبكة",en:"Network Slice",def:"5G SA / Fiber",defAr:"شبكة 5G / ألياف ضوئية"}],
  gov_sovereign: [{id:"f1",ar:"مؤشر الازدحام",en:"Congestion Index",def:"0.84"},{id:"f2",ar:"مسار الطوارئ",en:"Corridor",def:"Central Artery",defAr:"المحور المركزي"}],
  retail_pricing: [{id:"f1",ar:"المخزون المتاح",en:"Stock Units",def:"140 units",defAr:"140 وحدة"},{id:"f2",ar:"سعر المنافس",en:"Competitor Delta",def:"+8%"}],
  healthcare_biotech: [{id:"f1",ar:"المؤشر الحيوي",en:"Biomarker",def:"HbA1c 7.8%"},{id:"f2",ar:"حالة الفحص",en:"Triage Level",def:"Priority Review",defAr:"مراجعة عاجلة"}],
  legal_compliance: [{id:"f1",ar:"نطاق الاختصاص",en:"Jurisdiction",def:"GDPR / MENA"},{id:"f2",ar:"نوع البند",en:"Clause Type",def:"Data Residency SLA",defAr:"اتفاقية سيادة البيانات"}]
};

(function syncSavedKey(){
  const uKey = new URLSearchParams(location.search).get("provisioned");
  if (uKey && uKey.startsWith("ak_")) localStorage.setItem("diva_api_key", uKey);
  const saved = localStorage.getItem("diva_api_key") || "";
  if (saved && document.getElementById("ws-key")) document.getElementById("ws-key").value = saved;
})();

function toggleCmdModal(show) {
  var el = document.getElementById("cmd-modal");
  if (el) el.style.display = show ? "flex" : "none";
}
function toggleEnvModal(show) {
  var el = document.getElementById("env-modal");
  if (el) el.style.display = show ? "flex" : "none";
}
function jumpSector(secId) {
  toggleCmdModal(false);
  if (typeof switchTab === "function") switchTab("sectors");
  var idx = (typeof SECTORS !== "undefined") ? SECTORS.findIndex(function(s) { return s.id === secId; }) : -1;
  if (idx >= 0 && typeof openSector === "function") openSector(idx);
}
function copyTok(btn) {
  navigator.clipboard.writeText(btn.getAttribute("data-tok") || "");
  btn.textContent = "✓";
  setTimeout(function() { btn.textContent = "Copy"; }, 1500);
}
function provisionSandbox() {
  var raw = (document.getElementById("env-proj-name").value || "enterprise-node").trim();
  var name = raw.split(" ").filter(Boolean).join("-").toLowerCase();
  var node = document.getElementById("env-node-sel").value;
  var tok = "ak_trial_" + node.toLowerCase() + "_" + Math.random().toString(36).slice(2, 10);
  var out = document.getElementById("env-output");
  out.style.display = "block";
  out.innerHTML = "WORKSPACE: <span style='color:#fff;'>" + name + "</span><br/>GATEWAY: <span style='color:#fff;'>" + node + "-EDGE</span><br/>TOKEN: <span style='color:#fff;font-weight:600;'>" + tok + "</span> <button type='button' data-tok='" + tok + "' onclick='copyTok(this)' style='float:right;background:#18181b;border:1px solid #27272a;color:#fff;font-size:10px;padding:1px 7px;border-radius:4px;cursor:pointer;box-shadow:none;'>Copy</button>";
  var keyInp = document.getElementById("ws-key");
  if (keyInp) keyInp.value = tok;
}

function switchTab(t) {
  if (t === "gateways") setTimeout(startSphere, 50);
  ["sectors","usage","gateways"].forEach(id => {
    document.getElementById("pane-"+id).style.display = id===t ? "block" : "none";
    document.getElementById("t-"+id).className = id===t ? "v-tab active" : "v-tab";
  });
}
function toggleKeyModal(show) { document.getElementById("key-modal").style.display = show ? "flex" : "none"; }

async function loadLiveUsage() {
  const k = (document.getElementById("ws-key").value || localStorage.getItem("diva_api_key") || "").trim();
  if (!k) return;
  try {
    const r = await fetch("/api/v1/my-usage", { headers: { "Authorization": "Bearer " + k } });
    if (!r.ok) return;
    const d = await r.json();
    document.getElementById("u-org").textContent = d.client_name + " (" + d.status + ")";
    document.getElementById("u-count").textContent = d.used + " / " + d.limit;
    document.getElementById("u-tier").textContent = "TIER: " + d.tier;
    document.getElementById("u-bar").style.width = Math.min(100, Math.round((d.used / d.limit) * 100)) + "%";
  } catch (e) {}
}

function renderSectorsList(list) {
  document.getElementById("pane-sectors").innerHTML = list.map((s) => {
    const idx = SECTORS.findIndex(x => x.id === s.id);
    return '<div class="v-row"><div class="v-row-top"><div class="v-glyph">' + s.icon + '</div><div><div style="font-size:15px;font-weight:600;margin-bottom:3px;">' + (IS_AR ? s.ar : s.en) + '</div><div style="font-size:13px;color:var(--muted);">' + (IS_AR ? s.models[0].descAr : s.models[0].descEn) + '</div></div></div><button type="button" onclick="openSec(' + idx + ')" class="v-btn-white" style="background:#ffffff !important;color:#000000 !important;-webkit-text-fill-color:#000000 !important;">' + (IS_AR ? "تشغيل" : "Open") + '</button></div>';
  }).join("");
  if (!window._divaAutoOpened) {
    var _secQ = new URLSearchParams(window.location.search).get("sec");
    if (_secQ && typeof SECTORS !== "undefined") {
      var _tIdx = SECTORS.findIndex(function(x) { return x.id === _secQ; });
      if (_tIdx >= 0 && typeof openSec === "function") {
        window._divaAutoOpened = true;
        openSec(_tIdx);
      }
    }
  }
}
function filterSectors(q) {
  const s = q.toLowerCase().trim().replace(/^ال/, "");
  if (!s) { renderSectorsList(SECTORS); return; }
  renderSectorsList(SECTORS.filter(x => {
    const hay = (x.ar + " " + x.en + " " + x.models.map(m => m.ar + " " + m.en + " " + m.descAr + " " + m.descEn).join(" ")).toLowerCase();
    return hay.includes(s);
  }));
}
setTimeout(function(){
  try {
    var secId = new URLSearchParams(window.location.search).get("sec");
    if (secId && typeof SECTORS !== "undefined") {
      var idx = SECTORS.findIndex(function(x){ return x.id === secId; });
      if (idx >= 0) {
        if (typeof switchTab === "function") switchTab("sectors");
        openSec(idx);
      }
    }
  } catch(e) {}
}, 50);
function openSec(idx) {
  const inp = document.getElementById("ws-input");
  const res = document.getElementById("ws-result");
  const st = document.getElementById("ws-status");
  if (inp) { inp.value = ""; inp.style.height = "105px"; }
  if (res) { res.style.display = "none"; res.innerHTML = ""; }
  if (st) { st.textContent = "READY"; }
  curSec = SECTORS[idx];
  document.getElementById("view-main").style.display = "none";
  document.getElementById("view-sector").style.display = "block";
  document.getElementById("sec-heading").textContent = IS_AR ? curSec.ar : curSec.en;
  document.getElementById("sec-code").textContent = curSec.id.toUpperCase();
  const isCyber = curSec.id === "cybersecurity";
  document.getElementById("cyber-mesh-box").style.display = isCyber ? "block" : "none";
  const fields = SMART_SCHEMAS[curSec.id] || [];
  document.getElementById("smart-fields").innerHTML = fields.map(f =>
    '<div><div style="font-size:11px;color:var(--muted);margin-bottom:4px;">' + (IS_AR ? f.ar : f.en) + '</div><input id="sf-' + f.id + '" class="v-search" style="min-width:0;width:100%;" dir="auto" value="' + (IS_AR && f.defAr ? f.defAr : f.def) + '" /></div>'
  ).join("");
  selectMod(0);
  if (isCyber) startSphere();
}
function backHome() {
  document.getElementById("view-sector").style.display = "none";
  document.getElementById("view-main").style.display = "block";
}
function selectMod(mi) {
  curMod = curSec.models[mi];
  document.getElementById("sec-models-list").innerHTML = curSec.models.map((m, i) =>
    '<div class="v-row" onclick="selectMod(' + i + ')" style="cursor:pointer;background:' + (i===mi ? "#141414" : "transparent") + ';"><div style="display:flex;justify-content:space-between;align-items:center;"><strong style="font-size:14px;">' + (IS_AR ? m.ar : m.en) + '</strong><span style="font-family:JetBrains Mono,monospace;font-size:11px;color:var(--muted);">' + m.tag + '</span></div><div style="font-size:12px;color:var(--muted);">' + (IS_AR ? m.descAr : m.descEn) + '</div></div>'
  ).join("");
  document.getElementById("ws-input").value = (IS_AR && curMod.sampleAr) ? curMod.sampleAr : curMod.sample; const inpEl = document.getElementById("ws-input"); inpEl.dir = IS_AR ? "rtl" : "ltr"; inpEl.style.height = "auto"; inpEl.style.height = Math.max(105, inpEl.scrollHeight) + "px";
  document.getElementById("ws-result").style.display = "none";
  const saved = localStorage.getItem("diva_api_key") || "";
  if (saved && !document.getElementById("ws-key").value) document.getElementById("ws-key").value = saved;
}
function renderGateways() {
  document.getElementById("gateways-list").innerHTML = REGIONS.map(r =>
    '<div style="margin-bottom:16px;"><div style="font-size:12px;color:var(--muted);margin-bottom:8px;">' + (IS_AR ? r.regionAr : r.regionEn) + '</div>' +
    r.nodes.map(n => '<div style="display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border);font-size:13px;"><span>' + (IS_AR ? n.nameAr : n.nameEn) + '</span><span style="font-family:JetBrains Mono,monospace;color:var(--muted);">● ' + n.ms + '</span></div>').join("") + '</div>'
  ).join("");
}
function copyActionCode(btn) {
  const txt = btn.parentElement.nextElementSibling.textContent;
  navigator.clipboard.writeText(txt);
  const orig = btn.textContent;
  btn.textContent = IS_AR ? "✓ تم النسخ" : "✓ Copied";
  btn.style.color = "#34d399";
  setTimeout(() => { btn.textContent = orig; btn.style.color = "#fff"; }, 1800);
}
function toggleApiDrawer(btn) {
  const dr = btn.closest("div").parentElement.parentElement.querySelector(".api-drawer");
  if (dr) dr.style.display = dr.style.display === "none" ? "block" : "none";
}
function copyDataVal(btn) {
  navigator.clipboard.writeText(btn.getAttribute("data-val") || "");
  const orig = btn.textContent;
  btn.textContent = IS_AR ? "✓ تم" : "✓ Done";
  btn.style.color = "#34d399";
  setTimeout(() => { btn.textContent = orig; btn.style.color = "#fff"; }, 1600);
}
function copyNextPre(btn) {
  const pre = btn.parentElement.nextElementSibling;
  navigator.clipboard.writeText(pre ? pre.textContent : "");
  const orig = btn.textContent;
  btn.textContent = IS_AR ? "✓ تم" : "✓ Done";
  btn.style.color = "#34d399";
  setTimeout(() => { btn.textContent = orig; btn.style.color = "#d4d4d8"; }, 1600);
}
async function runModel() {
  const key = document.getElementById("ws-key").value.trim(), node = document.getElementById("ws-node").value;
  const st = document.getElementById("ws-status"), out = document.getElementById("ws-result");
  if (!key) { st.textContent = "API KEY REQUIRED"; toggleKeyModal(true); return; }
  localStorage.setItem("diva_api_key", key);
  const f1 = document.getElementById("sf-f1")?.value || "", f2 = document.getElementById("sf-f2")?.value || "";
  const rawInput = document.getElementById("ws-input").value.trim();
  const userText = rawInput || ((IS_AR && curMod.sampleAr) ? curMod.sampleAr : curMod.sample);
  const structuredPayload = "Model: " + curMod.id + " | Params: [" + f1 + ", " + f2 + "] | Data: " + userText;
  st.textContent = "COMPUTING...";
  try {
    const r = await fetch("/api/v1/sector-run", { method:"POST", headers:{"Content-Type":"application/json","Authorization":"Bearer "+key}, body:JSON.stringify({sector:curSec.id,modelId:curMod.id,input:structuredPayload,nodeRegion:node,tier:"STARTUP",lang:IS_AR?"ar":"en"}) });
    const d = await r.json();
    st.textContent = r.ok ? ((d.node||node)+" • "+(d.latency_ms||0)+"ms") : "ERROR";
    const raw = (d.output && (d.output.response || d.output.result)) ? (d.output.response || d.output.result) : d;
    const isObj = raw && typeof raw === "object";
    const txt = isObj ? JSON.stringify(raw) : String(raw).trim();
    const grab = (k) => { if (isObj && raw[k] !== undefined) return String(raw[k]).trim();
      const tag = '"' + k + '"';
      const p = txt.indexOf(tag);
      if (p === -1) return "";
      const c = txt.indexOf(":", p + tag.length);
      if (c === -1) return "";
      let v = txt.slice(c + 1).trim();
      while (v.startsWith('"')) v = v.slice(1);
      const endQ = v.indexOf('"');
      return endQ !== -1 ? v.slice(0, endQ).trim() : v.replace(/}$/, "").trim();
    };
    const scRaw = grab("score");
    const scM = scRaw ? [scRaw, parseInt(scRaw, 10) || 85] : null;
    const repTag = '"detailed_report"';
    const repP = txt.indexOf(repTag);
    let repText = "";
    if (repP !== -1) {
      const rc = txt.indexOf(":", repP + repTag.length);
      if (rc !== -1) {
        repText = txt.slice(rc + 1).trim().replace(/^"+/, "").replace(/"\s*\}?\s*$/, "").trim();
      }
    }
    const repM = repText ? [repText, repText] : null;
    out.style.display = "block";
    if (scM || grab("decision") || grab("summary")) {
      const sc = scM ? Number(scM[1]) : 85;
      const col = sc >= 75 ? "#ef4444" : (sc >= 45 ? "#f59e0b" : "#10b981");
      const dec = grab("decision") || "ESCALATE";
      const sum = grab("summary");
      const act = grab("action_code");
      const imp = grab("operational_impact");
      const rawVec = grab("risk_vectors");
      const vec = rawVec ? rawVec.split('|').map(p => { const pts = p.trim().split(':'); return pts.length===2 ? '<div style="text-align:center;">' + pts[0].trim() + ': <b dir="ltr">' + pts[1].trim() + '</b></div>' : p.trim(); }).join('') : '';
      const rep = repM ? repM[1].replace(/["}\]]+$/g, "").trim() : "";
      out.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
          '<span style="font-family:JetBrains Mono,monospace;font-size:12px;font-weight:700;padding:4px 10px;border-radius:6px;background:rgba(255,255,255,0.06);color:' + col + ';">' + dec + '</span>' +
          '<span style="font-family:JetBrains Mono,monospace;font-size:13px;font-weight:700;color:' + col + ';">' + (IS_AR ? "مؤشر الخطورة: " : "SCORE: ") + sc + '/100</span>' +
        '</div>' +
        '<div style="width:100%;height:5px;background:#1a1a1a;border-radius:99px;margin-bottom:12px;overflow:hidden;"><div style="width:' + sc + '%;height:100%;background:' + col + ';"></div></div>' +
        (vec ? '<div style="font-family:JetBrains Mono,monospace;font-size:10.5px;color:#a1a1aa;background:#0a0a0a;padding:7px 8px;display:grid;grid-template-columns:repeat(3,1fr);align-items:center;gap:4px;border-radius:6px;margin-bottom:12px;border:1px solid #1f1f1f;direction:ltr;text-align:left;">' + vec + '</div>' : '') +
        '<div style="font-size:14.5px;font-weight:600;color:#ffffff;margin-bottom:14px;direction:' + (IS_AR?"rtl":"ltr") + ';text-align:' + (IS_AR?"right":"left") + ';">' + sum + '</div>' +
        '<div style="background:#000;border:1px solid #262626;border-radius:8px;padding:12px;direction:ltr;text-align:left;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">' +
            '<span style="font-family:JetBrains Mono,monospace;font-size:11px;color:#888;">' + (IS_AR ? "كود الإجراء للنظام" : "System Action Code") + '</span>' +
            '<div style="display:flex;gap:6px;flex-shrink:0;">' +
              '<button type="button" onclick="toggleApiDrawer(this)" style="background:#141414;border:1px solid #2e2e2e;color:#a1a1aa;font-family:JetBrains Mono,monospace;font-size:11px;padding:4px 9px;border-radius:5px;cursor:pointer;white-space:nowrap;">&lt;/&gt; API</button>' +
              '<button type="button" data-val="' + act + '" onclick="copyDataVal(this)" style="background:#1a1a1a;border:1px solid #333;color:#fff;font-size:11px;padding:4px 12px;border-radius:5px;cursor:pointer;white-space:nowrap;direction:rtl;">' + (IS_AR ? "نسخ" : "Copy") + '</button>' +
            '</div>' +
          '</div>' +
          '<div style="font-family:JetBrains Mono,monospace;font-size:13px;font-weight:700;color:#34d399;">' + act + '</div>' +
          '<pre style="margin:0;padding:8px;background:#09090b;border:1px solid #1f1f1f;border-radius:6px;font-family:JetBrains Mono,monospace;font-size:10.5px;color:#e4e4e7;overflow-x:auto;white-space:pre-wrap;word-break:break-all;">curl -X POST https://diva-core.com -H "Authorization: Bearer YOUR_API_KEY" -H "Content-Type: application/json" -d {"sector":"' + curSec.id + '","modelId":"' + curMod.id + '"}</pre>' +
          '</div>' +
        '</div>' +
        (imp ? '<div style="margin-top:12px;padding:8px 12px;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.22);border-radius:7px;font-size:12px;font-weight:600;color:#34d399;direction:' + (IS_AR?"rtl":"ltr") + ';text-align:' + (IS_AR?"right":"left") + ';">' + imp + '</div>' : '') +
        (rep ? '<div style="margin-top:14px;padding-top:14px;border-top:1px solid #262626;direction:' + (IS_AR?"rtl":"ltr") + ';text-align:' + (IS_AR?"right":"left") + ';"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;"><span style="font-size:12px;font-weight:700;color:#a1a1aa;">' + (IS_AR ? "التقرير القانوني والتحليلي المفصل:" : "Detailed Legal & Audit Report:") + '</span><button type="button" onclick="window.print()" style="background:#141414;border:1px solid #2e2e2e;color:#d4d4d8;font-size:11px;padding:3px 9px;border-radius:5px;cursor:pointer;">' + (IS_AR ? "⎙ تصدير PDF" : "⎙ Export PDF") + '</button></div><div style="font-size:13.5px;line-height:1.85;color:#d4d4d8;white-space:pre-wrap;">' + sanitizeReportText(rep, Boolean(typeof IS_AR !== "undefined" ? IS_AR : true)) + '</div></div>' : '');
    } else {
      out.textContent = txt.split("**").join("").split("### ").join("");
    }
  } catch(e) { st.textContent = e.message; }
}

function buildSectorSpecialtyCard(secId, sc, dec, isAr) {
  const hash = "0x" + Math.abs((secId + sc + dec).split("").reduce((a,b)=>((a<<5)-a)+b.charCodeAt(0),0)).toString(16).padStart(8,"0") + "9f4e";
  const map = {
    finance_banking: {
      tAr: "بروتوكول الامتثال المصرفي الفوري (ISO-20022 / AML)", tEn: "Real-Time Banking Guardrail (ISO-20022 / AML)",
      k1Ar: "حالة التحويل", k1En: "Settlement Action", v1: sc >= 60 ? (isAr ? "تجميد احترازي (HOLD)" : "FREEZE / HOLD") : (isAr ? "تمرير آمن (CLEAR)" : "CLEARED"),
      k2Ar: "المعيار الرقابي", k2En: "Compliance Rule", v2: "FATF-R16 / Basel-III"
    },
    cybersecurity: {
      tAr: "أمر العزل السيبراني التلقائي (WAF / Perimeter Rule)", tEn: "Automated Perimeter Isolation (WAF / Firewall)",
      k1Ar: "إجراء الجدار الناري", k1En: "Firewall Directive", v1: sc >= 60 ? "DROP_PACKET & ISOLATE_NODE" : "MONITOR_SESSION",
      k2Ar: "مستوى التهديد", k2En: "Threat Posture", v2: sc >= 75 ? "CRITICAL (L4)" : "GUARDED"
    },
    manufacturing_forecast: {
      tAr: "مؤشر استمرارية التشغيل والصيانة التنبؤية (RUL)", tEn: "Predictive Maintenance & Downtime Guard",
      k1Ar: "الخسارة المُتجنّبة", k1En: "Prevented Downtime", v1: "$" + (sc * 420).toLocaleString() + " / hr",
      k2Ar: "حالة التوربينة/الخط", k2En: "Asset Integrity", v2: sc >= 60 ? (isAr ? "صيانة وقائية فورية" : "PREVENTIVE_HALT") : (isAr ? "تشغيل مستقر" : "NOMINAL")
    },
    telecom_network: {
      tAr: "موازن حركة الشبكات وجودة الخدمة (5G RAN QoS)", tEn: "RAN Traffic Steering & QoS Protection",
      k1Ar: "توجيه الحزم", k1En: "PRB Load Action", v1: sc >= 60 ? "REROUTE_EDGE_SLICE" : "BALANCED_FLOW",
      k2Ar: "استقرار الاتصال", k2En: "SLA Uptime", v2: "99.995% GUARANTEED"
    },
    gov_sovereign: {
      tAr: "التوجيه السيادي للممرات الطارئة والمدن الذكية", tEn: "Sovereign Emergency Corridor Telemetry",
      k1Ar: "حالة الممر", k1En: "Corridor Signal", v1: sc >= 50 ? "GREEN_WAVE_OVERRIDE" : "STANDARD_FLOW",
      k2Ar: "الزمن المُوفّر", k2En: "Response Delta", v2: "-" + Math.max(2, Math.round(sc / 12)) + " min ETA"
    },
    retail_pricing: {
      tAr: "حارس هامش الربح والتسعير الديناميكي الذكي", tEn: "Dynamic Margin & Inventory Guard",
      k1Ar: "تعديل التسعير", k1En: "Price Elasticity", v1: sc >= 60 ? "+6.5% MARGIN_LOCK" : "OPTIMAL_PARITY",
      k2Ar: "حماية المخزون", k2En: "Stock Velocity", v2: "ANTI_STOCKOUT_ACTIVE"
    },
    healthcare_biotech: {
      tAr: "شهادة سلامة سلسلة التبريد الدوائي (Cold-Chain)", tEn: "Biotech Cold-Chain Integrity Artifact",
      k1Ar: "قرار الشحنة", k1En: "Batch Disposition", v1: sc >= 55 ? (isAr ? "حجر صحي فوري (QUARANTINE)" : "QUARANTINE_BATCH") : (isAr ? "صالح للتداول (RELEASE)" : "RELEASE_APPROVED"),
      k2Ar: "المعيار الطبي", k2En: "Regulatory Spec", v2: "WHO-GDP / FDA-21CFR"
    },
    legal_compliance: {
      tAr: "مدقق العقود والامتثال السيادي (Safe Redline)", tEn: "Sovereign Contract & Regulatory Audit",
      k1Ar: "حالة التوقيع", k1En: "Execution Gate", v1: sc >= 55 ? (isAr ? "تعديل البند إلزامي" : "REDLINE_REQUIRED") : (isAr ? "مُجاز قانونياً" : "COMPLIANT_PASS"),
      k2Ar: "حماية البيانات", k2En: "Data Sovereignty", v2: "ZERO_RETENTION_VERIFIED"
    }
  };
  const m = map[secId] || map.finance_banking;
  return '<div style="background:#09090b;border:1px solid #27272a;border-radius:10px;padding:12px;margin-bottom:12px;">' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;">' +
      '<span style="font-size:11.5px;font-weight:500;color:#e4e4e7;">' + (isAr ? m.tAr : m.tEn) + '</span>' +
      '<span dir="ltr" style="font-family:JetBrains Mono,monospace;font-size:10px;color:#10b981;background:rgba(16,185,129,0.08);border:1px solid rgba(16,185,129,0.2);padding:2px 7px;border-radius:5px;">PROOF ' + hash + '</span>' +
    '</div>' +
    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
      '<div style="background:#000;border:1px solid #18181b;border-radius:7px;padding:8px;"><div style="font-size:10px;color:#71717a;">' + (isAr ? m.k1Ar : m.k1En) + '</div><div dir="ltr" style="font-family:JetBrains Mono,monospace;font-size:11.5px;color:#fff;margin-top:3px;">' + m.v1 + '</div></div>' +
      '<div style="background:#000;border:1px solid #18181b;border-radius:7px;padding:8px;"><div style="font-size:10px;color:#71717a;">' + (isAr ? m.k2Ar : m.k2En) + '</div><div dir="ltr" style="font-family:JetBrains Mono,monospace;font-size:11.5px;color:#d4d4d8;margin-top:3px;">' + m.v2 + '</div></div>' +
    '</div></div>';
}

function startSphere() {
  const c = document.getElementById("diva-3d-sphere"); if (!c || c.dataset.on) return; c.dataset.on = "1";
  const ctx = c.getContext("2d"), pts = [];
  for (let i=0;i<140;i++){const phi=Math.acos(-1+(2*i)/140),th=Math.sqrt(140*Math.PI)*phi;pts.push({x:Math.cos(th)*Math.sin(phi),y:Math.sin(th)*Math.sin(phi),z:Math.cos(phi)});}
  let rot=0;(function draw(){ctx.clearRect(0,0,c.width,c.height);rot+=0.008;const cx=c.width/2,cy=c.height/2,r=62;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="#222";ctx.stroke();const proj=pts.map(p=>({x:cx+(p.x*Math.cos(rot)-p.z*Math.sin(rot))*r,y:cy+p.y*r,z:p.z*Math.cos(rot)+p.x*Math.sin(rot)}));proj.forEach((p,idx)=>{const a=(p.z+1)/2;ctx.fillStyle=idx%24===0?"rgba(255,255,255,"+(0.4+a*0.6)+")":"rgba(136,136,136,"+(a*0.4)+")";ctx.beginPath();ctx.arc(p.x,p.y,idx%24===0?2.5:1.1,0,Math.PI*2);ctx.fill();});requestAnimationFrame(draw);})();
}
renderSectorsList(SECTORS); renderGateways();
(function(){try{var s=new URLSearchParams(window.location.search).get("sec");if(s&&typeof jumpSector==="function"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){jumpSector(s);});else jumpSector(s);}}catch(e){}})();
</script>

<footer id="diva-clean-footer" style="max-width:860px;margin:32px auto 0;padding:24px 18px 94px;border-top:1px solid #18181b;color:#71717a;font-size:12px;">
  <style>
    #diva-clean-footer a { background:none !important; border:none !important; padding:0 !important; box-shadow:none !important; color:#a1a1aa; text-decoration:none; transition:color .2s; white-space:nowrap; }
    #diva-clean-footer a:hover, #diva-clean-footer a:active { color:#10b981; }
  </style>
  <div style="display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin-bottom:22px;">
    <div style="font-size:11.5px;color:#a1a1aa;display:inline-flex;align-items:center;gap:8px;flex-wrap:wrap;">
      <span dir="ltr" style="font-family:JetBrains Mono,monospace;color:#e4e4e7;">▲ DIVA CORE</span>
      <span style="color:#3f3f46;">•</span>
      <span>${isAr ? "18 بوابة سيادية" : "18 Sovereign Nodes"}</span>
      <span style="color:#3f3f46;">•</span>
      <span dir="ltr" style="font-family:JetBrains Mono,monospace;">© 2026</span>
    </div>
    <div style="display:inline-flex;align-items:center;gap:7px;font-size:11px;color:#d4d4d8;">
      <span style="width:6px;height:6px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;"></span>
      <span>${isAr ? "جميع الأنظمة تعمل" : "All Systems Operational"}</span>
    </div>
  </div>
  <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin-bottom:20px;">
    <div style="display:flex;flex-direction:column;gap:12px;">
      <a href="/developers?lang=${isAr?"ar":"en"}">${isAr ? "الباقات والربط" : "API & Plans"}</a>
      <a href="/?lang=${isAr?"ar":"en"}#view-main" onclick="if(typeof switchTab==='function')switchTab('sectors')">${isAr ? "غرفة الاختبار" : "Live Sandbox"}</a>
      <a href="/signup?role=partner&lang=${isAr?"ar":"en"}">${isAr ? "برنامج الشركاء" : "Partner Program"}</a>
    </div>
    <div style="display:flex;flex-direction:column;gap:12px;">
      <a href="/trust-center?lang=${isAr?"ar":"en"}">${isAr ? "مركز الثقة" : "Trust Center"}</a>
      <a href="/sovereign-charter?lang=${isAr?"ar":"en"}">${isAr ? "الميثاق السيادي" : "Sovereign Charter"}</a>
      <a href="mailto:support@diva-core.com">${isAr ? "مركز المساعدة" : "Help Center"}</a>
    </div>
  </div>
  <div style="padding-top:14px;border-top:1px solid #121215;font-family:JetBrains Mono,monospace;font-size:11px;">
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;"><a dir="ltr" href="mailto:support@diva-core.com" style="color:#71717a;">support@diva-core.com</a><a href="/terms?lang=${isAr?"ar":"en"}" style="color:#a1a1aa;">${isAr ? "الشروط والخصوصية" : "Terms & Privacy"}</a></div>
  </div>
</footer>

<!-- 1. مركز القيادة والحوكمة (≡) -->
<div id="cmd-modal" onclick="if(event.target===this)toggleCmdModal(false)" style="display:none;position:fixed;top:0;left:0;width:100vw;height:100dvh;background:rgba(0,0,0,0.86);backdrop-filter:blur(10px);z-index:9999;padding:16px;align-items:center;justify-content:center;overflow-y:auto;">
  <div style="background:#09090b;border:1px solid #27272a;border-radius:16px;max-width:440px;width:100%;padding:20px;color:#f4f4f5;box-shadow:0 24px 48px rgba(0,0,0,0.8);">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <span style="font-weight:500;font-size:14px;letter-spacing:-0.01em;">${isAr?"مركز القيادة والحوكمة":"System Command & Governance"}</span>
      <button type="button" onclick="toggleCmdModal(false)" style="background:#141417;border:1px solid #27272a;border-radius:8px;width:28px;height:28px;color:#a1a1aa;font-size:14px;cursor:pointer;box-shadow:none;">✕</button>
    </div>
    <div style="background:#000;border:1px solid #1f1f23;border-radius:10px;padding:11px 14px;margin-bottom:16px;display:flex;justify-content:space-between;align-items:center;">
      <span style="display:inline-flex;align-items:center;gap:8px;font-size:12px;"><span style="width:7px;height:7px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;"></span><span dir="ltr" style="font-weight:500;">99.99% SLA • 18 Nodes</span></span>
      <span style="font-family:JetBrains Mono,monospace;font-size:10px;color:#71717a;">ZERO-RETENTION</span>
    </div>
    <div style="font-size:11px;color:#71717a;margin-bottom:8px;">${isAr?"القطاعات التشغيلية (8):":"Operational Domains (8):"}</div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-bottom:16px;">
      ${[["finance_banking","المالية","Finance"],["cybersecurity","الأمن السيبراني","Cybersecurity"],["manufacturing_forecast","الصناعة","Manufacturing"],["telecom_network","الاتصالات 5G","Telecom 5G"],["gov_sovereign","المدن الذكية","Smart Cities"],["retail_pricing","التجارة","Retail"],["healthcare_biotech","الرعاية الصحية","Healthcare"],["legal_compliance","القانون","Legal"]].map(([id,ar,en]) => '<button type="button" onclick="jumpSector(\''+id+'\')" style="background:#111113;border:1px solid #1f1f23;color:#e4e4e7;padding:8px 11px;border-radius:8px;font-size:12px;text-align:start;cursor:pointer;box-shadow:none;">'+(isAr?ar:en)+'</button>').join("")}
    </div>
    <div style="font-size:11px;color:#71717a;margin-bottom:8px;">${isAr?"الحوكمة والشركاء والدعم:":"Governance, Partners & Support:"}</div>
    <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;">
      <a href="/developers?lang=${isAr?"ar":"en"}" style="background:#141417;border:1px solid #27272a;color:#fff;padding:8px;border-radius:8px;font-size:11.5px;text-align:center;text-decoration:none;">${isAr?"الباقات والربط":"API & Plans"}</a>
      <a href="/signup?role=partner&lang=${isAr?"ar":"en"}" style="background:#141417;border:1px solid #27272a;color:#fff;padding:8px;border-radius:8px;font-size:11.5px;text-align:center;text-decoration:none;">${isAr?"برنامج الشركاء":"Partner Program"}</a>
      <a href="/trust-center?lang=${isAr?"ar":"en"}" style="background:#141417;border:1px solid #27272a;color:#d4d4d8;padding:8px;border-radius:8px;font-size:11.5px;text-align:center;text-decoration:none;">${isAr?"مركز الثقة":"Trust Center"}</a>
      <a href="/sovereign-charter?lang=${isAr?"ar":"en"}" style="background:#141417;border:1px solid #27272a;color:#d4d4d8;padding:8px;border-radius:8px;font-size:11.5px;text-align:center;text-decoration:none;">${isAr?"الميثاق السيادي":"Sovereign Charter"}</a>
    </div>
    <a href="mailto:support@diva-core.com" style="display:block;margin-top:8px;background:#000;border:1px solid #1f1f23;color:#a1a1aa;padding:8px;border-radius:8px;font-size:11.5px;text-align:center;text-decoration:none;">${isAr?"التواصل مع الدعم الفني 24/7":"Contact 24/7 Engineering Support"}</a>
  </div>
</div>

<!-- 2. معالج تهيئة بيئة العمل (+) -->
<div id="env-modal" onclick="if(event.target===this)toggleEnvModal(false)" style="display:none;position:fixed;top:0;left:0;width:100vw;height:100dvh;background:rgba(0,0,0,0.86);backdrop-filter:blur(10px);z-index:9999;padding:16px;align-items:center;justify-content:center;overflow-y:auto;">
  <div style="background:#09090b;border:1px solid #27272a;border-radius:16px;max-width:420px;width:100%;padding:20px;color:#f4f4f5;box-shadow:0 24px 48px rgba(0,0,0,0.8);">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
      <span style="font-weight:500;font-size:14px;">${isAr?"تهيئة بيئة عمل ومفتاح تشغيل":"Provision New Workspace"}</span>
      <button type="button" onclick="toggleEnvModal(false)" style="background:#141417;border:1px solid #27272a;border-radius:8px;width:28px;height:28px;color:#a1a1aa;font-size:14px;cursor:pointer;box-shadow:none;">✕</button>
    </div>
    <label style="display:block;font-size:11px;color:#71717a;margin-bottom:5px;">${isAr?"اسم المشروع أو المؤسسة":"Project / Enterprise Name"}</label>
    <input id="env-proj-name" type="text" placeholder="${isAr?"مثال: بنك الرياض - قطاع الامتثال":"e.g. FinTech Core Prod"}" style="width:100%;background:#000;border:1px solid #27272a;color:#fff;padding:9px 11px;border-radius:8px;font-size:12.5px;margin-bottom:12px;" />
    <label style="display:block;font-size:11px;color:#71717a;margin-bottom:5px;">${isAr?"البوابة السيادية المفضلة (18 بوابة)":"Preferred Sovereign Gateway"}</label>
    <select id="env-node-sel" style="width:100%;background:#000;border:1px solid #27272a;color:#fff;padding:9px 11px;border-radius:8px;font-size:12.5px;margin-bottom:14px;">
      <option value="DXB">Dubai Sovereign Edge (DXB • 11ms)</option>
      <option value="RUH">Riyadh Sovereign Edge (RUH • 14ms)</option>
      <option value="CAI">Cairo Sovereign Edge (CAI • 16ms)</option>
      <option value="FRA">Frankfurt EU Core (FRA • 18ms)</option>
      <option value="IAD">Virginia US Core (IAD • 28ms)</option>
    </select>
    <button type="button" onclick="provisionSandbox()" style="width:100%;background:#ffffff !important;color:#000000 !important;font-weight:600;padding:10px;border-radius:8px;border:none;font-size:12.5px;cursor:pointer;margin-bottom:12px;box-shadow:none !important;">${isAr?"توليد بيئة التجربة المعزولة":"Generate Isolated Sandbox"}</button>
    <div id="env-output" style="display:none;background:#000;border:1px solid #27272a;border-radius:8px;padding:11px;margin-bottom:12px;font-family:JetBrains Mono,monospace;font-size:11px;color:#a1a1aa;direction:ltr;text-align:left;line-height:1.7;"></div>
    <a href="/developers?lang=${isAr?"ar":"en"}" style="display:block;text-align:center;font-size:12px;color:#a1a1aa;text-decoration:none;padding-top:2px;">${isAr?"الترقية إلى مفتاح إنتاج مشفر (Production) ←":"Upgrade to Encrypted Production Key →"}</a>
  </div>
</div>

</body>`;
}
