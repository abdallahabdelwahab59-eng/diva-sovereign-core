import { GLASS_CSS } from "./glassTheme";
import { SECTORS_DATA, GATEWAYS_BY_REGION } from "./glassCatalog";

export function buildGlassPortalHtml(params: { isAr: boolean; lang: string; otherLang: string; liveLatencyMs: number; trialResultHtml: string }) {
  const { isAr, lang, otherLang, liveLatencyMs, trialResultHtml } = params;
  const sectorsJson = JSON.stringify(SECTORS_DATA);
  const gatewaysJson = JSON.stringify(GATEWAYS_BY_REGION);

  return `<body style="min-height:100vh;display:flex;flex-direction:column;" dir="${isAr ? "rtl" : "ltr"}">
<style>${GLASS_CSS}
  /* DIVA UNIVERSAL VIEWPORT ENGINE (320px Mobile -> 60-inch 4K/8K) */
  *, *::before, *::after { box-sizing: border-box; }
  html {
    font-size: clamp(14px, 0.35vw + 13px, 18px);
    -webkit-text-size-adjust: 100%;
    text-rendering: optimizeLegibility;
    -webkit-font-smoothing: antialiased;
  }
  main, .wrap, .container {
    width: 100%;
    max-width: min(1440px, 94vw) !important;
    margin-inline: auto !important;
  }
  header { width: 100%; }
  header > div, .hbar {
    max-width: min(1440px, 94vw) !important;
    margin-inline: auto !important;
  }
  svg, img, video, canvas { max-width: 100%; height: auto; shape-rendering: geometricPrecision; }
  pre, code { max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }

</style>

<header class="v-header">
  <div style="display:flex;align-items:center;gap:8px;">
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><path d="M12 2L2 19.5h20L12 2z"/></svg>
    <span style="font-size:13px;color:var(--muted);">/</span>
    <span style="font-size:14px;font-weight:600;">diva-core</span>
  </div>
  <div style="display:flex;align-items:center;gap:8px;">
    <a href="/workspace?lang=${lang}" class="v-btn-dark" style="text-decoration:none;font-size:12px;padding:5px 10px;">${isAr ? "الكونسول" : "Console"}</a>
    <a href="/?lang=${otherLang}" class="v-btn-dark" style="text-decoration:none;font-size:12px;padding:5px 10px;">${isAr ? "EN" : "عربي"}</a>
  </div>
</header>

<div class="v-wrap">
  <div id="view-main">
    <div class="v-search-row">
      <input id="search-box" class="v-search" style="min-width:0;width:100%;" onfocus="switchTab('sectors')" oninput="switchTab('sectors');filterSectors(this.value)" placeholder="${isAr ? "ابحث في القطاعات والنماذج..." : "Search Sectors & Models..."}" />
      <button type="button" onclick="switchTab('gateways')" class="v-icon-btn" title="Nodes">≡</button>
      <button type="button" onclick="toggleKeyModal(true)" class="v-plus-btn" title="New Key">+</button>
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
          <span id="u-org" style="font-size:14px;font-weight:600;">${isAr ? "حساب تجريبي (72 ساعة)" : "7-Day Sovereign Sandbox"}</span>
          <button type="button" onclick="toggleKeyModal(true)" class="v-btn-white" style="background:#ffffff !important;color:#000000 !important;-webkit-text-fill-color:#000000 !important;">${isAr ? "مفتاح جديد" : "New Key"}</button>
        </div>
        <div style="background:#000;border:1px solid var(--border);border-radius:10px;padding:16px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:8px;">
            <span style="color:var(--muted);">${isAr ? "العمليات المستهلكة" : "Requests Consumed"}</span>
            <span id="u-count" style="font-family:'JetBrains Mono',monospace;font-weight:600;">0 / 50</span>
          </div>
          <div style="width:100%;height:6px;background:#1a1a1a;border-radius:99px;overflow:hidden;">
            <div id="u-bar" style="width:0%;height:100%;background:#fff;transition:width .3s;"></div>
          </div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);">
          <span id="u-tier">TIER: TRIAL_7D</span>
          <span>SLA 99.998% * ${liveLatencyMs}ms</span>
        </div>
      </div>

      <div id="pane-gateways" style="display:none;padding:18px;"><div style="margin-bottom:18px;padding-bottom:14px;border-bottom:1px solid var(--border);text-align:center;">
      <div style="display:flex;justify-content:space-between;font-size:11px;font-family:'JetBrains Mono',monospace;color:var(--muted);margin-bottom:8px;">
        <span>GLOBAL EDGE TOPOLOGY</span><span style="color:#34d399;">● 18 ACTIVE NODES</span>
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
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:12px;padding-bottom:10px;border-bottom:1px solid var(--border);direction:inherit;"><span id="ws-key-badge" style="font-family:'JetBrains Mono',monospace;font-size:11px;color:var(--muted);"></span><button type="button" onclick="if(typeof toggleKeyModal==='function'){toggleKeyModal(true);}" class="v-btn-dark" style="padding:5px 12px;font-size:12px;cursor:pointer;">${isAr ? "+ إنشاء مفتاح (7 أيام / 50 معاملة)" : "+ Create Key (7d / 50 Req)"}</button></div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px;">
        <select id="ws-node" class="v-search" style="min-width:0;width:100%;" style="font-size:13px;">
          <option value="MENA-DXB">MENA // Dubai</option><option value="MENA-RUH">MENA // Riyadh</option>
          <option value="EU-FRA">EU // Frankfurt</option><option value="US-IAD">US // Virginia</option><option value="APAC-SIN">APAC // Singapore</option>
        </select>
        <input id="ws-key" dir="ltr" autocomplete="off" spellcheck="false" onchange="if(window.divaOnWsKeyChange){window.divaOnWsKeyChange(this.value);}else{localStorage.setItem("diva_api_key", String(this.value.trim( || "").trim()));}" class="v-search" style="min-width:0;width:100%;font-family:'JetBrains Mono',monospace;font-size:12px;overflow:hidden;text-overflow:ellipsis;" placeholder="ak_live_..." />
      </div>
      <div id="smart-fields" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:8px;margin-bottom:10px;"></div>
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
      <strong style="font-size:16px;">${isAr ? "إنشاء مفتاح API (7 أيام / 50 معاملة)" : "Create API Key (7d / 50 Req)"}</strong>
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
  <span onclick="toggleKeyModal(true)" style="cursor:pointer;color:#ededed;">+ API Key</span>
</div>

<script>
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
  if (uKey && uKey.startsWith("ak_")) localStorage.setItem("diva_api_key", String(uKey || "").trim());
  const saved = localStorage.getItem("diva_api_key") || "";
  const rawKey = document.getElementById("ws-key").value.trim(), node = document.getElementById("ws-node").value;
  const key = rawKey.replace(/[^\x20-\x7E]/g, "").trim();
})();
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
}
function filterSectors(q) {
  const s = q.toLowerCase().trim().replace(/^ال/, "");
  if (!s) { renderSectorsList(SECTORS); return; }
  renderSectorsList(SECTORS.filter(x => {
    const hay = (x.ar + " " + x.en + " " + x.models.map(m => m.ar + " " + m.en + " " + m.descAr + " " + m.descEn).join(" ")).toLowerCase();
    return hay.includes(s);
  }));
}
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
async function runModel() {
  const _keyEl = document.getElementById("ws-key");
  const _rawField = (_keyEl && _keyEl.value ? String(_keyEl.value) : "").replace(/[^\x20-\x7E]/g, "").trim();
  const _cleanField = (_rawField && _rawField.indexOf("••••••") === -1 && _rawField.indexOf("ak_") === 0 && _rawField.length > 14) ? _rawField : "";
  const _fromHelper = (typeof getRealKey === "function") ? String(getRealKey() || "").replace(/[^\x20-\x7E]/g, "").trim() : "";
  const _storedKey = (_keyEl && _keyEl.dataset && _keyEl.dataset.realKey ? String(_keyEl.dataset.realKey) : "") || (function(){ try { return String(localStorage.getItem("diva_api_key") || ""); } catch (_) { return ""; } })();
  const _cleanStored = _storedKey.indexOf("••••••") === -1 ? _storedKey.replace(/[^\x20-\x7E]/g, "").trim() : "";
  const key = _fromHelper || _cleanField || _cleanStored;
  const node = document.getElementById("ws-node").value;
  const st = document.getElementById("ws-status"), out = document.getElementById("ws-result");
  if (!key) { st.textContent = "API KEY REQUIRED"; toggleKeyModal(true); return; }
  localStorage.setItem("diva_api_key", String(key || "").trim());
  const f1 = document.getElementById("sf-f1")?.value || "", f2 = document.getElementById("sf-f2")?.value || "";
  const rawInput = document.getElementById("ws-input").value.trim();
  const userText = rawInput || ((IS_AR && curMod.sampleAr) ? curMod.sampleAr : curMod.sample);
  const structuredPayload = "Model: " + curMod.id + " | Params: [" + f1 + ", " + f2 + "] | Data: " + userText;
  st.textContent = "COMPUTING...";
  try {
    const __divaSavedKeys = (() => {
    try {
      const k1 = (localStorage.getItem("diva_api_key") || "").trim();
      if (/^ak_[A-Za-z0-9_-]{12,}$/.test(k1)) return k1;
      for (let i = 0; i < localStorage.length; i++) {
        const val = String(localStorage.getItem(localStorage.key(i) || "") || "").trim();
        if (/^ak_[A-Za-z0-9_-]{12,}$/.test(val)) return val;
      }
    } catch (e) {}
    return "";
  })();
  const __divaSafeRunKey = (/^ak_[A-Za-z0-9_-]{12,}$/.test(String(key || "").trim())) ? String(key || "").trim() : (__divaSavedKeys || String(key || "").trim());
  const r = await fetch("/api/v1/sector-run", { method:"POST", headers:{"Content-Type":"application/json","Authorization":"Bearer "+__divaSafeRunKey,"x-api-key":__divaSafeRunKey}, body:JSON.stringify({sector:curSec.id,modelId:curMod.id,input:structuredPayload,nodeRegion:node,tier:"STARTUP",lang:IS_AR?"ar":"en",apiKey:__divaSafeRunKey}) });
    const d = await r.json();
    st.textContent = r.ok ? ((d.node||node)+" * "+(d.latency_ms||0)+"ms") : "ERROR";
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
    let repText = "";
      let parsedRoot = isObj ? raw : null;
      if (!parsedRoot && typeof txt === "string" && txt.trim().startsWith("{")) {
        try { parsedRoot = JSON.parse(txt); } catch (e) {}
      }
      function findReportDeep(obj, depth) {
        if (!obj || typeof obj !== "object" || depth > 4) return "";
        if (obj.institutional_report && typeof obj.institutional_report === "object") {
          const t = (IS_AR ? obj.institutional_report.text_ar : obj.institutional_report.text_en) || obj.institutional_report.text || "";
          if (t) return t;
        }
        const direct = obj.detailed_report || obj.report_text || obj.formatted_report || obj.executive_report || "";
        if (typeof direct === "string" && direct.trim()) return direct;
        for (const k of Object.keys(obj)) {
          if (obj[k] && typeof obj[k] === "object") {
            const found = findReportDeep(obj[k], depth + 1);
            if (found) return found;
          }
        }
        return "";
      }
      repText = findReportDeep(parsedRoot, 0);
      const repM = repText ? [repText, repText] : null;
    out.style.display = "block";
    if (scM || grab("decision") || grab("summary")) {
      const sc = scM ? Number(scM[1]) : 85;
      const col = sc >= 75 ? "#ef4444" : (sc >= 45 ? "#f59e0b" : "#10b981");
      const dec = grab("decision") || "ESCALATE";
      let sum = grab("summary");
      if (dec === "ALLOW") {
        sum = IS_AR ? "اعتماد وتسوية ضمن الحدود المقررة." : "Direct settlement within approved limits.";
      } else if (dec === "BLOCK") {
        sum = IS_AR ? "حظر وتجميد فوري؛ مؤشرات خطورة حرجة." : "Immediate freeze & block; critical risk indicators matched.";
      } else {
        sum = IS_AR ? "إيقاف مؤقت؛ استيفاء العناية الواجبة المعززة (EDD)." : "Controlled hold; Enhanced Due Diligence (EDD) required.";
      }
      let act = grab("action_code").replace(/_/g, " ");
      if (dec === "ALLOW") {
        sum = IS_AR ? "اعتماد وتسوية ضمن الحدود المقررة." : "Direct settlement within approved limits.";
      } else if (dec === "BLOCK") {
        act = IS_AR ? "تجميد فوري وحظر المعاملة — إشعار الامتثال" : "IMMEDIATE TRANSACTION FREEZE & BLOCK";
      } else {
        act = IS_AR ? "تصعيد لمراجعة الامتثال والرقابة الفورية" : "ESCALATE COMPLIANCE REVIEW";
      }
      const rep = repM ? repM[1].replace(/"\s*\}?\s*$/, "").trim() : "";
      out.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">' +
          '<span style="font-family:JetBrains Mono,monospace;font-size:12px;font-weight:700;padding:4px 10px;border-radius:6px;background:rgba(255,255,255,0.06);color:' + col + ';">' + dec + '</span>' +
          '<span style="font-family:JetBrains Mono,monospace;font-size:13px;font-weight:700;color:' + col + ';">' + (IS_AR ? "مؤشر الخطورة: " : "SCORE: ") + sc + '/100</span>' +
        '</div>' +
        '<div style="width:100%;height:5px;background:#1a1a1a;border-radius:99px;margin-bottom:14px;overflow:hidden;"><div style="width:' + sc + '%;height:100%;background:' + col + ';"></div></div>' +
        '<div style="font-size:14.5px;font-weight:600;color:#ffffff;margin-bottom:14px;direction:' + (IS_AR?"rtl":"ltr") + ';text-align:' + (IS_AR?"right":"left") + ';">' + sum + '</div>' +
        '<div style="background:#000;border:1px solid #262626;border-radius:8px;padding:12px;direction:' + (IS_AR?"rtl":"ltr") + ';text-align:' + (IS_AR?"right":"left") + ';">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<span style="font-family:JetBrains Mono,monospace;font-size:11px;color:#888;">' + (IS_AR ? "الإجراء التنفيذي الفوري" : "EXECUTABLE ACTION") + '</span>' +
            '<button type="button" onclick="navigator.clipboard.writeText(this.parentElement.nextElementSibling.textContent)" style="background:#1a1a1a;border:1px solid #333;color:#fff;font-size:11px;padding:3px 10px;border-radius:5px;cursor:pointer;">' + (IS_AR ? "نسخ" : "Copy") + '</button>' +
          '</div>' +
          '<div style="font-size:13.5px;font-weight:600;color:' + col + ';">' + act + '</div>' +
        '</div>' +
        (rep ? (
          '<div style="margin-top:14px;padding-top:14px;border-top:1px solid #262626;direction:' + (IS_AR?"rtl":"ltr") + ';text-align:' + (IS_AR?"right":"left") + ';">' +
            '<div style="font-size:12px;font-weight:700;color:#a1a1aa;margin-bottom:6px;">' + (IS_AR ? "التقرير التحليلي المفصل:" : "Detailed Audit Report:") + '</div>' +
            '<div style="font-size:13.5px;line-height:1.85;color:#d4d4d8;white-space:pre-wrap;">' + rep + '</div>' +
          '</div>'
        ) : "");
    } else {
      out.textContent = txt.split("**").join("").split("### ").join("");
    }
  } catch(e) { st.textContent = e.message; }
}

function startSphere() {
  const c = document.getElementById("diva-3d-sphere"); if (!c || c.dataset.on) return; c.dataset.on = "1";
  const ctx = c.getContext("2d"), pts = [];
  for (let i=0;i<140;i++){const phi=Math.acos(-1+(2*i)/140),th=Math.sqrt(140*Math.PI)*phi;pts.push({x:Math.cos(th)*Math.sin(phi),y:Math.sin(th)*Math.sin(phi),z:Math.cos(phi)});}
  let rot=0;(function draw(){ctx.clearRect(0,0,c.width,c.height);rot+=0.008;const cx=c.width/2,cy=c.height/2,r=62;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="#222";ctx.stroke();const proj=pts.map(p=>({x:cx+(p.x*Math.cos(rot)-p.z*Math.sin(rot))*r,y:cy+p.y*r,z:p.z*Math.cos(rot)+p.x*Math.sin(rot)}));proj.forEach((p,idx)=>{const a=(p.z+1)/2;ctx.fillStyle=idx%24===0?"rgba(255,255,255,"+(0.4+a*0.6)+")":"rgba(136,136,136,"+(a*0.4)+")";ctx.beginPath();ctx.arc(p.x,p.y,idx%24===0?2.5:1.1,0,Math.PI*2);ctx.fill();});requestAnimationFrame(draw);})();
}
renderSectorsList(SECTORS); renderGateways();
</script>
<script>function sanitizeReportText(v){return String(v==null?"":v).split("**").join("").split("###").join("").split("__").join("").trim();}</script><footer style="width:100%;max-width:1100px;margin:auto auto 18px;padding:18px 16px;border-top:1px solid rgba(255,255,255,0.08);display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;font-size:12px;color:#9ca3af;">
  <div style="display:flex;align-items:center;gap:8px;">
    <span style="width:7px;height:7px;border-radius:50%;background:#10b981;display:inline-block;"></span>
    <span>© 2026 DIVA CORE • ${isAr ? "جميع الأنظمة تعمل بكفاءة" : "All Sovereign Systems Operational"}</span>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:14px;">
    <a href="/workspace?lang=${lang}&tab=pl" style="color:#e5e7eb;text-decoration:none;font-weight:600;">${isAr ? "الباقات والربط" : "Plans & Billing"}</a>
    <a href="/trust-center?lang=${lang}" style="color:#9ca3af;text-decoration:none;">${isAr ? "مركز الثقة" : "Trust Center"}</a>
    <a href="/sovereign-charter?lang=${lang}" style="color:#9ca3af;text-decoration:none;">${isAr ? "الميثاق السيادي" : "Sovereign Charter"}</a>
    <a href="/developers?lang=${lang}" style="color:#9ca3af;text-decoration:none;">${isAr ? "مركز المساعدة والمطورين" : "Help & Developers"}</a>
    <a href="/terms?lang=${lang}" style="color:#9ca3af;text-decoration:none;">${isAr ? "الشروط والخصوصية" : "Terms & Privacy"}</a>
  </div>
</footer>



<script>(function(){
  function mountKeyScabbard(){
    document.querySelectorAll("input").forEach(function(inp){
      var v = String(inp.value || "").trim();
      if (v.indexOf("ak_live_") === 0 && !inp.dataset.scabbardMounted && inp.parentNode) {
        inp.dataset.scabbardMounted = "1";
        var box = document.createElement("div");
        box.style.cssText = "position:relative;display:flex;align-items:center;flex:1;min-width:0;";
        inp.parentNode.insertBefore(box, inp);
        box.appendChild(inp);
        inp.style.width = "100%";
        inp.style.color = "transparent"; inp.style.webkitTextFillColor = "transparent";
        inp.style.caretColor = "transparent";
        inp.style.userSelect = "none";

        var overlay = document.createElement("div");
        overlay.style.cssText = "position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;padding:0 10px;pointer-events:none;direction:ltr;overflow:hidden;";
        var txt = document.createElement("span");
        txt.style.cssText = "font-family:monospace;font-size:12px;color:#e5e7eb;white-space:nowrap;overflow:hidden;-webkit-mask-image:linear-gradient(90deg,#000 58%,transparent 92%);mask-image:linear-gradient(90deg,#000 58%,transparent 92%);";
        txt.textContent = v.slice(0, 11);

        var btn = document.createElement("button");
        btn.type = "button";
        btn.textContent = "•••";
        btn.title = "Show / Hide Key";
        btn.style.cssText = "pointer-events:auto;flex-shrink:0;background:rgba(255,255,255,0.09);border:1px solid rgba(255,255,255,0.16);color:#d1d5db;border-radius:999px;padding:2px 8px;font-size:11px;line-height:1.2;cursor:pointer;margin-left:6px;";
        var shown = false;
        btn.onclick = function(e){
          e.preventDefault();
          shown = !shown;
          if (shown) {
            txt.style.webkitMaskImage = "none";
            txt.style.maskImage = "none";
            txt.textContent = inp.value;
          } else {
            txt.style.webkitMaskImage = "linear-gradient(90deg,#000 58%,transparent 92%)";
            txt.style.maskImage = "linear-gradient(90deg,#000 58%,transparent 92%)";
            txt.textContent = inp.value.slice(0, 11);
          }
        };
        overlay.appendChild(txt);
        overlay.appendChild(btn);
        box.appendChild(overlay);
      }
    });
    document.querySelectorAll("textarea").forEach(function(ta){
      var t = String(ta.value || "");
      var cleaned = t.replace(/^[\s"\x27“”‘’]+|[\s"\x27“”‘’]+$/g, "");
      if (cleaned !== t && t.trim().length > 0) ta.value = cleaned;
    });
  }
  mountKeyScabbard();
  setInterval(mountKeyScabbard, 500);
})();</script>
<script>(function(){
  // 1. Persist active sector across page reloads via URL ?sector= & sessionStorage
  function syncSectorState(){
    var url = new URL(window.location.href);
    var savedSector = url.searchParams.get("sector") || sessionStorage.getItem("diva_active_sector") || "";
    var cards = document.querySelectorAll("[data-sector], [data-code]");
    // Save whenever user clicks a sector button
    document.addEventListener("click", function(e){
      var el = e.target && e.target.closest ? e.target.closest("button, a, [data-sector], [data-code]") : null;
      if (!el) return;
      var txt = (el.textContent || "").trim();
      if (txt === "رجوع" || txt === "← رجوع" || txt === "Back" || txt === "← Back") {
        sessionStorage.removeItem("diva_active_sector");
        var u = new URL(window.location.href);
        u.searchParams.delete("sector");
        history.replaceState(null, "", u.toString());
        return;
      }
      var card = el.closest("[data-sector], [data-code]");
      var sec = (card && (card.getAttribute("data-sector") || card.getAttribute("data-code"))) || "";
      if (!sec) {
        var whole = card ? card.textContent : "";
        if (whole.indexOf("FINANCE_BANKING") !== -1) sec = "FINANCE_BANKING";
        else if (whole.indexOf("CYBER") !== -1) sec = "CYBERSECURITY";
        else if (whole.indexOf("INDUSTRIAL") !== -1) sec = "INDUSTRIAL";
        else if (whole.indexOf("TELECOM") !== -1) sec = "TELECOM";
        else if (whole.indexOf("GOV") !== -1) sec = "GOVERNMENT";
        else if (whole.indexOf("COMMERCE") !== -1) sec = "COMMERCE";
        else if (whole.indexOf("HEALTH") !== -1) sec = "HEALTHCARE";
        else if (whole.indexOf("LEGAL") !== -1) sec = "LEGAL";
      }
      if (sec) {
        sessionStorage.setItem("diva_active_sector", sec);
        var u2 = new URL(window.location.href);
        u2.searchParams.set("sector", sec);
        history.replaceState(null, "", u2.toString());
      }
    }, true);

    // Restore active sector on reload if currently on grid view
    if (savedSector && !window.__divaRestoredSector) {
      window.__divaRestoredSector = true;
      setTimeout(function(){
        var ta = document.querySelector("textarea");
        if (ta && ta.offsetParent !== null) return; // Already open
        var allCards = document.querySelectorAll("div, article, section");
        for (var i = 0; i < allCards.length; i++) {
          var c = allCards[i];
          if (c.textContent && c.textContent.indexOf(savedSector) !== -1 && c.querySelector("button")) {
            var btn = c.querySelector("button");
            if (btn) { btn.click(); break; }
          }
        }
      }, 150);
    }
  }

  // 2. Inject crisp "Clear" button next to "تشغيل النموذج / Run Model"
  function mountClearButton(){
    document.querySelectorAll("button").forEach(function(runBtn){
      var label = (runBtn.textContent || "").trim();
      if ((label === "تشغيل النموذج" || label === "Run Model") && !runBtn.dataset.clearMounted && runBtn.parentElement) {
        runBtn.dataset.clearMounted = "1";
        var isArPage = document.documentElement.lang === "ar" || label === "تشغيل النموذج";
        var clr = document.createElement("button");
        clr.type = "button";
        clr.textContent = isArPage ? "مسح النص" : "Clear";
        clr.style.cssText = "background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.16);color:#d1d5db;border-radius:8px;padding:8px 14px;font-size:12.5px;font-weight:600;cursor:pointer;margin-inline-start:8px;";
        clr.onclick = function(e){
          e.preventDefault();
          var ta = document.querySelector("textarea");
          if (ta) {
            ta.value = "";
            ta.dispatchEvent(new Event("input", { bubbles: true }));
            ta.focus();
          }
        };
        runBtn.insertAdjacentElement("afterend", clr);
      }
    });
  }

  syncSectorState();
  mountClearButton();
  setInterval(mountClearButton, 500);
})();</script>

<script>
(function(){
  window.__divaSessionLog = window.__divaSessionLog || [];
  window.__divaLastKey = window.__divaLastKey || "";

  window.renderDivaRiskMatrix = function(targetEl) {
    try {
      var box = targetEl || document.getElementById("ws-result");
      if (!box) return;
      var raw = (box.innerText || box.textContent || "").trim();
      if (raw.length < 10) return;

      var dec = "REVIEW";
      if (raw.indexOf("BLOCK") !== -1) dec = "BLOCK";
      else if (raw.indexOf("ALLOW") !== -1) dec = "ALLOW";
      else if (raw.indexOf("REVIEW") !== -1) dec = "REVIEW";

      var score = dec === "BLOCK" ? 96 : (dec === "REVIEW" ? 72 : 25);
      var idx100 = raw.indexOf("/100");
      if (idx100 > 0) {
        var start = idx100 - 1;
        while (start >= 0 && raw.charAt(start) === " ") start--;
        var numStr = "";
        while (start >= 0 && raw.charAt(start) >= "0" && raw.charAt(start) <= "9") {
          numStr = raw.charAt(start) + numStr;
          start--;
        }
        if (numStr.length > 0) score = parseInt(numStr, 10);
      }

      var auditRef = "DIVA-AUD-LIVE-" + score;
      var audIdx = raw.indexOf("DIVA-AUD-");
      if (audIdx !== -1) {
        var endIdx = audIdx + 9;
        while (endIdx < raw.length && /[A-Za-z0-9_-]/.test(raw.charAt(endIdx))) {
          endIdx++;
        }
        auditRef = raw.slice(audIdx, endIdx);
      }

      var isAr = document.documentElement.dir === "rtl" || /[\u0600-\u06FF]/.test(raw);
      var key = dec + "|" + score + "|" + auditRef;
      if (key !== window.__divaLastKey) {
        window.__divaLastKey = key;
        var d = new Date();
        var tStr = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2) + ":" + ("0" + d.getSeconds()).slice(-2);
        window.__divaSessionLog.unshift({ dec: dec, score: score, ref: auditRef, time: tStr });
        if (window.__divaSessionLog.length > 6) window.__divaSessionLog.length = 6;
      }

      var actionTxt = dec === "BLOCK"
        ? (isAr ? "تجميد فوري وحظر المعاملة وتصعيد MLRO" : "Immediate Freeze & MLRO Escalation")
        : (dec === "REVIEW"
          ? (isAr ? "تعليق مؤقت ومراجعة امتثال وعناية واجبة" : "Hold for Compliance Review & EDD")
          : (isAr ? "اعتماد تنفيذي ضمن الحدود المعتمدة" : "Automated Settlement Within Baseline"));

      var oldEl = document.getElementById("diva-exec-matrix-card");
      if (oldEl && oldEl.parentNode) oldEl.parentNode.removeChild(oldEl);

      var card = document.createElement("div");
      card.id = "diva-exec-matrix-card";
      card.setAttribute("dir", isAr ? "rtl" : "ltr");
      card.style.cssText = "display:block;margin-top:16px;background:#070908;border:1px solid rgba(255,255,255,0.1);border-radius:10px;border-radius:12px;padding:14px;color:#f8fafc;";

      var titleRow = document.createElement("div");
      titleRow.style.cssText = "display:flex;justify-content:space-between;align-items:center;gap:8px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.1);margin-bottom:10px;";

      var titleWrap = document.createElement("div");
      var hTitle = document.createElement("div");
      hTitle.style.cssText = "font-size:12.5px;font-weight:800;color:#f8fafc;";
      hTitle.textContent = isAr ? "مصفوفة الحكم الرقابي والامتثال المؤسسي" : "ENTERPRISE RISK & COMPLIANCE MATRIX";

      var hSub = document.createElement("div");
      hSub.style.cssText = "font-size:11px;color:#94a3b8;";
      hSub.textContent = isAr ? "ملخص تنفيذي فوري • ISO 20022 · FATF-R16 · AML/CFT" : "LIVE EXECUTIVE TELEMETRY • ISO 20022 · FATF-R16 · AML/CFT";

      titleWrap.appendChild(hTitle);
      titleWrap.appendChild(hSub);

      var badge = document.createElement("span");
      badge.style.cssText = "font-size:10.5px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,0.04);color:#9ca3af;border:1px solid rgba(255,255,255,0.12);";
      badge.textContent = "DIVA CORE";

      titleRow.appendChild(titleWrap);
      titleRow.appendChild(badge);
      card.appendChild(titleRow);

      var tbl = document.createElement("table");
      tbl.style.cssText = "width:100%;border-collapse:collapse;font-size:12px;";
      var tb = document.createElement("tbody");

      var metrics = [
        [isAr ? "القرار الرقابي" : "Decision", dec, "Real-Time Policy"],
        [isAr ? "مؤشر الخطورة" : "Risk Score", String(score) + " / 100", "Multi-Layer Engine"],
        [isAr ? "الإجراء التنفيذي" : "Action", actionTxt, "MLRO / Compliance"],
        [isAr ? "مرجع التدقيق" : "Audit Ref", auditRef, "Immutable Log"]
      ];

      var decColor = dec === "BLOCK" ? "#ef4444" : (dec === "REVIEW" ? "#f59e0b" : "#10b981");
      var decBg = dec === "BLOCK" ? "rgba(239,68,68,0.14)" : (dec === "REVIEW" ? "rgba(245,158,11,0.14)" : "rgba(16,185,129,0.14)");
      var decBorder = dec === "BLOCK" ? "rgba(239,68,68,0.35)" : (dec === "REVIEW" ? "rgba(245,158,11,0.35)" : "rgba(16,185,129,0.35)");

      for (var m = 0; m < metrics.length; m++) {
        var tr = document.createElement("tr");
        tr.style.cssText = "border-bottom:1px solid rgba(255,255,255,0.06);";

        var td1 = document.createElement("td");
        td1.style.cssText = "padding:7px 10px;color:#94a3b8;";
        td1.textContent = metrics[m][0];

        var td2 = document.createElement("td");
        if (m === 0) {
          td2.style.cssText = "padding:7px 10px;";
          var pill = document.createElement("span");
          pill.style.cssText = "display:inline-block;padding:2px 8px;border-radius:6px;font-weight:800;font-size:11.5px;color:" + decColor + ";background:" + decBg + ";border:1px solid " + decBorder + ";";
          pill.textContent = metrics[m][1];
          td2.appendChild(pill);
        } else if (m === 1) {
          td2.style.cssText = "padding:7px 10px;color:" + decColor + ";font-weight:700;font-family:monospace;direction:ltr;unicode-bidi:isolate;text-align:" + (isAr ? "right" : "left") + ";";
          td2.setAttribute("dir", "ltr");
          td2.textContent = metrics[m][1];
        } else if (m === 3) {
          td2.style.cssText = "padding:7px 10px;color:#d1d5db;font-family:monospace;font-size:11px;direction:ltr;unicode-bidi:isolate;text-align:" + (isAr ? "right" : "left") + ";";
          td2.setAttribute("dir", "ltr");
          td2.textContent = metrics[m][1];
        } else {
          td2.style.cssText = "padding:7px 10px;color:#f8fafc;font-weight:600;";
          td2.textContent = metrics[m][1];
        }

        var td3 = document.createElement("td");
        td3.style.cssText = "padding:7px 10px;color:#94a3b8;";
        td3.textContent = metrics[m][2];

        tr.appendChild(td1);
        tr.appendChild(td2);
        tr.appendChild(td3);
        tb.appendChild(tr);
      }
      tbl.appendChild(tb);
      card.appendChild(tbl);

      var logBox = document.createElement("div");
      logBox.style.cssText = "margin-top:12px;padding-top:10px;border-top:1px solid rgba(255,255,255,0.1);";

      var logTitle = document.createElement("div");
      logTitle.style.cssText = "font-size:11px;font-weight:700;color:#94a3b8;margin-bottom:6px;";
      logTitle.textContent = isAr ? "سجل اختبارات الجلسة الحية" : "LIVE SESSION EVALUATION LOG";
      logBox.appendChild(logTitle);

      var logTbl = document.createElement("table");
      logTbl.style.cssText = "width:100%;border-collapse:collapse;font-size:11.5px;";
      var logTb = document.createElement("tbody");

      for (var r = 0; r < window.__divaSessionLog.length; r++) {
        var rowItem = window.__divaSessionLog[r];
        var ltr = document.createElement("tr");
        ltr.style.cssText = "border-bottom:1px solid rgba(255,255,255,0.06);";

        var c1 = document.createElement("td");
        c1.style.cssText = "padding:6px 10px;font-weight:700;color:#f8fafc;";
        c1.textContent = rowItem.dec;

        var c2 = document.createElement("td");
        c2.style.cssText = "padding:6px 10px;color:#e2e8f0;";
        c2.setAttribute("dir", "ltr"); c2.style.textAlign = isAr ? "right" : "left"; c2.textContent = String(rowItem.score) + " / 100";

        var c3 = document.createElement("td");
        c3.style.cssText = "padding:6px 10px;color:#d1d5db;font-family:monospace;font-size:11px;";
        c3.textContent = rowItem.ref;

        var c4 = document.createElement("td");
        c4.style.cssText = "padding:6px 10px;color:#94a3b8;font-size:11px;";
        c4.textContent = rowItem.time;

        ltr.appendChild(c1);
        ltr.appendChild(c2);
        ltr.appendChild(c3);
        ltr.appendChild(c4);
        logTb.appendChild(ltr);
      }

      logTbl.appendChild(logTb);
      logBox.appendChild(logTbl);
      card.appendChild(logBox);

      if (box.parentNode) {
        box.parentNode.insertBefore(card, box.nextSibling);
      }
    } catch (e) {}
  };

  function watchResult() {
    var el = document.getElementById("ws-result");
    if (!el) return;
    if (!el.__divaMatObs) {
      el.__divaMatObs = true;
      var mo = new MutationObserver(function() {
        setTimeout(function() { window.renderDivaRiskMatrix(el); }, 100);
      });
      mo.observe(el, { childList: true, subtree: true, characterData: true });
    }
    window.renderDivaRiskMatrix(el);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", watchResult);
  } else {
    watchResult();
  }
  setInterval(watchResult, 800);
})();

(function(){
  const modal = document.getElementById("key-modal");
  const form = modal ? modal.querySelector("form") : null;
  if (!form) return;
  form.addEventListener("submit", async function(e) {
    e.preventDefault();
    const fd = new FormData(form);
    const body = new URLSearchParams();
    for (const [k, v] of fd.entries()) body.append(k, String(v));
    try {
      const res = await fetch(form.getAttribute("action") || window.location.pathname, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json, text/html" },
        body: body.toString()
      });
      const txt = await res.text();
      let foundKey = "";
      const mJson = txt.match(/"(?:apiKey|key|api_key|trialKey)"\s*:\s*"([^"]+)"/);
      if (mJson && mJson[1]) foundKey = mJson[1];
      if (!foundKey) {
        const mAk = txt.match(/ak_(?:live_|test_|trial_)?[A-Za-z0-9_\-]{8,}/);
        if (mAk && mAk[0]) foundKey = mAk[0];
      }
      const cleanKey = String(foundKey || "").replace(/[^\x20-\x7E]/g, "").trim();
      if (cleanKey) {
        localStorage.setItem("diva_api_key", String(cleanKey || "").trim());
        const wsKey = document.getElementById("ws-key");
        if (wsKey) {
          wsKey.value = cleanKey;
          wsKey.dispatchEvent(new Event("input", { bubbles: true }));
          wsKey.dispatchEvent(new Event("change", { bubbles: true }));
        }
      }
      if (typeof toggleKeyModal === "function") toggleKeyModal(false);
      else if (modal) modal.style.display = "none";
      const mainView = document.getElementById("view-main");
      const secView = document.getElementById("view-sector");
      if (mainView) mainView.style.display = "none";
      if (secView) secView.style.display = "block";
      if (typeof openSec === "function" && typeof SECTORS !== "undefined" && SECTORS.length) {
        openSec(0);
      } else if (typeof selectMod === "function") {
        selectMod(0);
      }
    } catch (_) {
      form.submit();
    }
  });
})();


(function(){
  function maskKeyDisplay(raw) {
    var clean = String(raw || "").replace(/[^\x20-\x7E]/g, "").trim();
    if (!clean) return "";
    if (clean.length <= 8) return "••••••••";
    var prefix = clean.indexOf("ak_trial_") === 0 ? "ak_trial_" : (clean.indexOf("ak_live_") === 0 ? "ak_live_" : clean.slice(0, 4));
    var tail = clean.slice(-4);
    return prefix + "••••••" + tail;
  }

  function getRealKey() {
    var inp = document.getElementById("ws-key");
    var fromAttr = inp && inp.dataset ? String(inp.dataset.realKey || "").replace(/[^\x20-\x7E]/g, "").trim() : "";
    var fromVal = inp ? String(inp.value || "").replace(/[^\x20-\x7E]/g, "").trim() : "";
    var realVal = fromAttr || (fromVal.indexOf("••••••") === -1 ? fromVal : "");
    if (!realVal) {
      try { realVal = String(localStorage.getItem("diva_api_key") || "").replace(/[^\x20-\x7E]/g, "").trim(); } catch (_) {}
    }
    if (realVal) {
      try { localStorage.setItem("diva_api_key", String(realVal || "").trim()); } catch (_) {}
      if (inp && inp.dataset) inp.dataset.realKey = realVal;
    }
    return realVal;
  }

  function refreshWsKeyBadge() {
    var inp = document.getElementById("ws-key");
    var badge = document.getElementById("ws-key-badge");
    var realVal = getRealKey();
    if (inp && realVal && document.activeElement !== inp) {
      var masked = maskKeyDisplay(realVal);
      if (inp.value !== masked) inp.value = masked;
    }
    if (!badge) return;
    var isArDoc = document.documentElement.lang === "ar" || (document.body && document.body.dir === "rtl");
    if (realVal) {
      badge.textContent = isArDoc ? "مفتاح نشط • 7 أيام / 50 معاملة" : "Active Key • 7d / 50 Req";
      badge.style.color = "#34d399";
    } else {
      badge.textContent = isArDoc ? "لا يوجد مفتاح مفعل بعد" : "No Active Key";
      badge.style.color = "#f59e0b";
    }
  }

  window.divaOnWsKeyChange = function(val) {
    var inp = document.getElementById("ws-key");
    var clean = String(val || "").replace(/[^\x20-\x7E]/g, "").trim();
    if (clean && clean.indexOf("••••••") === -1) {
      if (inp && inp.dataset) inp.dataset.realKey = clean;
      try { localStorage.setItem("diva_api_key", String(clean || "").trim()); } catch (_) {}
    }
    refreshWsKeyBadge();
  };

  window.divaSyncWorkspaceKey = function(rawKey) {
    var inp = document.getElementById("ws-key");
    var clean = String(rawKey || "").replace(/[^\x20-\x7E]/g, "").trim();
    if (clean && clean.indexOf("••••••") === -1) {
      if (inp && inp.dataset) inp.dataset.realKey = clean;
      try { localStorage.setItem("diva_api_key", String(clean || "").trim()); } catch (_) {}
      if (inp) {
        inp.value = maskKeyDisplay(clean);
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    refreshWsKeyBadge();
  };

  document.addEventListener("focusin", function(e) {
    if (e && e.target && e.target.id === "ws-key") {
      var realVal = getRealKey();
      if (realVal && e.target.value.indexOf("••••••") !== -1) {
        e.target.value = realVal;
      }
    }
  });

  document.addEventListener("input", function(e) {
    if (e && e.target && e.target.id === "ws-key") {
      var clean = String(e.target.value || "").replace(/[^\x20-\x7E]/g, "").trim();
      if (clean && clean.indexOf("••••••") === -1) {
        if (e.target.dataset) e.target.dataset.realKey = clean;
        try { localStorage.setItem("diva_api_key", String(clean || "").trim()); } catch (_) {}
      }
      refreshWsKeyBadge();
    }
  });

  document.addEventListener("DOMContentLoaded", refreshWsKeyBadge);
  setInterval(refreshWsKeyBadge, 600);
})();

</script>

</body>`;
}
