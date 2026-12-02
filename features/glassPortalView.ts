import { GLASS_CSS } from "./glassTheme";
import { SECTORS_DATA, GATEWAYS_BY_REGION } from "./glassCatalog";

export function buildGlassPortalHtml(params: { isAr: boolean; lang: string; otherLang: string; liveLatencyMs: number; trialResultHtml: string }) {
  const { isAr, lang, otherLang, liveLatencyMs, trialResultHtml } = params;
  const sectorsJson = JSON.stringify(SECTORS_DATA);
  const gatewaysJson = JSON.stringify(GATEWAYS_BY_REGION);

  return `<body dir="${isAr ? "rtl" : "ltr"}">
<style>${GLASS_CSS}</style>
<div class="star-grid"></div>
<div class="container">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:12px;">
    <div style="display:flex;gap:8px;">
      <a href="/workspace?lang=${lang}" style="color:#cbd5e1;text-decoration:none;padding:6px 12px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">${isAr ? "مساحة العمل" : "Workspace"}</a>
      <a href="/trust-center" style="color:#cbd5e1;text-decoration:none;padding:6px 12px;border-radius:10px;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.08);">${isAr ? "مركز الثقة" : "Trust Center"}</a>
    </div>
    <a href="/?lang=${otherLang}" style="color:#2dd4bf;text-decoration:none;padding:6px 12px;border-radius:10px;background:rgba(45,212,191,0.1);border:1px solid rgba(45,212,191,0.25);">${isAr ? "English" : "العربية"}</a>
  </div>

  <!-- الشاشة ١: الرئيسية -->
  <div id="view-home">
    <h1 class="hero-title">DIVA Core</h1>
    <div class="hero-sub">SOVEREIGN EDGE COMMAND</div>
    <div style="text-align:center;">
      <span onclick="switchView('nodes')" style="cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:5px 14px;border-radius:999px;font-family:'Inter',sans-serif;font-size:11px;font-weight:700;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.35);color:#34d399;">
        ● ACTIVE // 18 NODES (${liveLatencyMs}ms)
      </span>
    </div>
    <div class="sla-box">
      <div style="font-family:'Inter',sans-serif;font-size:38px;font-weight:800;line-height:1.1;">99.998%</div>
      <div style="font-size:13px;color:#94a3b8;margin-top:4px;">${isAr ? "استقرار النظام السيادي" : "Sovereign System Stability"}</div>
    </div>
    <div id="home-sectors-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:16px;margin-bottom:32px;"></div>

    <!-- تفعيل المفتاح التجريبي -->
    <div class="glass-tile" style="cursor:default;margin-top:10px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <strong style="font-size:16px;">${isAr ? "تفعيل مفتاح التشغيل السيادي (14 يومًا)" : "Provision Live Sovereign Key (14 Days)"}</strong>
        <span style="font-size:11px;color:#f97316;font-family:'Inter',sans-serif;font-weight:700;">AES-256</span>
      </div>
      <form method="POST" action="/?lang=${lang}" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;">
        <input name="company_name" required placeholder="${isAr ? "اسم المؤسسة" : "Organization"}" style="background:rgba(6,10,14,0.8);border:1px solid rgba(255,255,255,0.12);color:#fff;padding:11px 14px;border-radius:14px;font-family:inherit;" />
        <input name="work_email" type="email" required placeholder="${isAr ? "البريد الرسمي" : "Work Email"}" style="background:rgba(6,10,14,0.8);border:1px solid rgba(255,255,255,0.12);color:#fff;padding:11px 14px;border-radius:14px;font-family:inherit;" />
        <input type="hidden" name="sector_scope" value="all:*" />
        <button type="submit" class="btn-glow">${isAr ? "إصدار المفتاح" : "Get Live Key"}</button>
      </form>
      ${trialResultHtml}
    </div>
  </div>
  <!-- الشاشة ٢: كتالوج موديلات القطاع -->
  <div id="view-sector" style="display:none;">
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:24px;">
      <button type="button" onclick="switchView('home')" style="width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.14);color:#fff;font-size:18px;cursor:pointer;">${isAr ? "→" : "←"}</button>
      <div>
        <h2 id="sec-title" style="margin:0;font-size:28px;font-weight:800;"></h2>
        <div id="sec-sub" style="font-family:'Inter',sans-serif;font-size:11px;letter-spacing:0.2em;color:#94a3b8;"></div>
      </div>
    </div>
    <div id="cyber-mesh-box" class="glass-tile" style="display:none;margin-bottom:20px;cursor:default;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <span style="font-weight:700;font-size:14px;">${isAr ? "تأمين ناقلات الشبكة العالمية" : "Global Carrier Mesh Security"}</span>
        <span style="font-family:'Inter',sans-serif;font-size:11px;color:#34d399;">● ENCRYPTED</span>
      </div>
      <div style="position:relative;height:200px;display:flex;align-items:center;justify-content:center;">
        <canvas id="diva-3d-sphere" width="250" height="200"></canvas>
        <div style="position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;font-family:'Inter',sans-serif;font-size:10px;color:#94a3b8;"><span>ROUTING: ANYCAST-TLS</span><span>CARRIERS: VERIFIED</span></div>
      </div>
    </div>
    <div id="sec-models-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(270px,1fr));gap:16px;"></div>
  </div>
  <!-- الشاشة ٣: مساحة عمل وتشغيل الموديل -->
  <div id="view-workspace" style="display:none;">
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:22px;">
      <button type="button" onclick="switchView('sector')" style="width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.14);color:#fff;font-size:18px;cursor:pointer;">${isAr ? "→" : "←"}</button>
      <div>
        <h2 id="ws-title" style="margin:0;font-size:26px;font-weight:800;"></h2>
        <div id="ws-sub" style="font-family:'Inter',sans-serif;font-size:11px;letter-spacing:0.15em;color:#34d399;"></div>
      </div>
    </div>

    <div class="glass-tile" style="cursor:default;margin-bottom:16px;">
      <div style="font-weight:700;font-size:15px;margin-bottom:10px;">${isAr ? "اختيار البوابة الجغرافية" : "Select Sovereign Edge Gateway"}</div>
      <select id="ws-node" style="width:100%;padding:12px 14px;border-radius:14px;background:rgba(6,10,14,0.85);border:1px solid rgba(16,185,129,0.35);color:#f8fafc;font-family:inherit;font-size:14px;">
        <option value="MENA-DXB">● 01. بوابة الشرق الأوسط السيادية (MENA Core - Dubai)</option>
        <option value="MENA-RUH">● 02. بوابة الرياض السيادية (MENA - Riyadh)</option>
        <option value="EU-FRA">● 03. بوابة أوروبا السيادية (EU Core - Frankfurt)</option>
        <option value="US-IAD">● 04. بوابة أمريكا الشمالية (US Core - Virginia)</option>
        <option value="APAC-SIN">● 05. بوابة آسيا والمحيط الهادئ (APAC - Singapore)</option>
      </select>
    </div>

    <div class="glass-tile" style="cursor:default;margin-bottom:16px;">
      <div style="font-weight:700;font-size:15px;margin-bottom:10px;">${isAr ? "إدخال البيانات المشفرة ومفتاح الربط" : "Encrypted Payload & API Key"}</div>
      <input id="ws-key" placeholder="${isAr ? "الصق مفتاح التشغيل (ak_live_...)" : "Paste ak_live_... API Key"}" style="width:100%;margin-bottom:10px;padding:12px 14px;border-radius:14px;background:rgba(6,10,14,0.85);border:1px solid rgba(255,255,255,0.12);color:#2dd4bf;font-family:'Inter',sans-serif;font-size:13px;" />
      <textarea id="ws-input" rows="4" style="width:100%;margin-bottom:16px;padding:14px;border-radius:16px;background:rgba(6,10,14,0.85);border:1px dashed rgba(255,255,255,0.2);color:#f8fafc;font-family:inherit;font-size:14px;"></textarea>
      <button type="button" onclick="runSovereignModel()" class="btn-glow" style="width:100%;padding:14px;font-size:16px;">${isAr ? "بدء التحليل الفوري" : "Start Instant Analysis"}</button>
    </div>

    <div class="glass-tile" style="cursor:default;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <span style="font-weight:700;font-size:15px;">${isAr ? "نتيجة الفحص ورمز الربط" : "Verification Output & Endpoint"}</span>
        <span id="ws-status" style="font-size:12px;color:#34d399;">READY</span>
      </div>
      <pre id="ws-result" style="margin:0;padding:14px;border-radius:14px;background:rgba(4,7,10,0.9);border:1px solid rgba(45,212,191,0.2);color:#a7f3d0;font-family:'Inter',monospace;font-size:12px;white-space:pre-wrap;overflow-x:auto;">Encrypted • POST /api/v1/sector-run</pre>
    </div>
  </div>
  <!-- الشاشة ٤: بوابات الفروع الـ 18 -->
  <div id="view-nodes" style="display:none;">
    <div style="display:flex;align-items:center;gap:14px;margin-bottom:22px;">
      <button type="button" onclick="switchView('home')" style="width:42px;height:42px;border-radius:50%;background:rgba(255,255,255,0.07);border:1px solid rgba(255,255,255,0.14);color:#fff;font-size:18px;cursor:pointer;">${isAr ? "→" : "←"}</button>
      <h2 style="margin:0;font-size:24px;font-weight:800;">${isAr ? "بوابات الفروع (18 بوابة نشطة)" : "Branch Gateways (18 Active Nodes)"}</h2>
    </div>
    <div id="regions-container"></div>
  </div>
</div>

<!-- الشريط السفلي العائم -->
<div class="floating-dock">
  <div onclick="switchView('nodes')" style="text-align:center;font-size:12px;color:#cbd5e1;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid rgba(255,255,255,0.08);cursor:pointer;">
    ^ ${isAr ? "بوابات الفروع (18 بوابة نشطة)" : "Branch Gateways (18 Active Nodes)"}
  </div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-size:12px;font-weight:700;">
    <div id="nav-home" onclick="switchView('home')" style="cursor:pointer;color:#f97316;">⌂<br/>${isAr ? "الرئيسية" : "Home"}</div>
    <div id="nav-sector" onclick="switchView('sector')" style="cursor:pointer;color:#94a3b8;">❖<br/>${isAr ? "الموديلات" : "Models"}</div>
    <div id="nav-nodes" onclick="switchView('nodes')" style="cursor:pointer;color:#94a3b8;">||| <br/>${isAr ? "البوابات" : "Gateways"}</div>
  </div>
</div>
<script>
const IS_AR = ${isAr ? "true" : "false"};
const SECTORS = ${sectorsJson};
const REGIONS = ${gatewaysJson};
let curSec = SECTORS[0], curMod = SECTORS[0].models[0];

function switchView(v) {
  ["home","sector","workspace","nodes"].forEach(id => document.getElementById("view-"+id).style.display = (id===v ? "block" : "none"));
  ["home","sector","nodes"].forEach(id => { const el=document.getElementById("nav-"+id); if(el) el.style.color=(id===v?"#f97316":"#94a3b8"); });
  window.scrollTo({top:0,behavior:"smooth"});
}

function renderHome() {
  document.getElementById("home-sectors-grid").innerHTML = SECTORS.map((s, idx) =>
    '<div class="glass-tile" onclick="openSec('+idx+')" style="display:flex;flex-direction:column;justify-content:space-between;min-height:145px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;"><div class="icon-glow">' + s.icon + '</div><span style="font-size:11px;color:#34d399;font-family:Inter,sans-serif;font-weight:700;">' + s.models.length + ' MODELS</span></div>' +
      '<div style="font-size:19px;font-weight:800;margin-top:18px;">' + (IS_AR ? s.ar : s.en) + '</div>' +
    '</div>'
  ).join("");
}

function openSec(idx) {
  curSec = SECTORS[idx];
  document.getElementById("sec-title").textContent = IS_AR ? curSec.ar : curSec.en;
  document.getElementById("sec-sub").textContent = curSec.en;
  const isCyber = curSec.id === "cybersecurity";
  document.getElementById("cyber-mesh-box").style.display = isCyber ? "block" : "none";
  document.getElementById("sec-models-grid").innerHTML = curSec.models.map((m, mi) =>
    '<div class="glass-tile" style="cursor:default;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;"><span style="font-family:Inter,sans-serif;font-size:11px;font-weight:700;color:#94a3b8;">DIVA Core</span><span style="padding:4px 10px;border-radius:999px;font-size:11px;background:rgba(16,185,129,0.14);border:1px solid rgba(16,185,129,0.3);color:#34d399;font-family:Inter,sans-serif;">' + m.tag + '</span></div>' +
      '<div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:18px;"><div class="icon-glow" style="flex-shrink:0;">' + curSec.icon + '</div><div><h3 style="margin:0 0 6px;font-size:18px;font-weight:800;">' + (IS_AR ? m.ar : m.en) + '</h3><p style="margin:0;font-size:13px;color:#94a3b8;line-height:1.55;">' + (IS_AR ? m.descAr : m.descEn) + '</p></div></div>' +
      '<button type="button" onclick="openWs('+mi+')" class="btn-glow" style="width:100%;">' + (IS_AR ? "تشغيل النموذج" : "Run Model") + '</button>' +
    '</div>'
  ).join("");
  switchView("sector");
  if (isCyber) startSphere();
}

function openWs(mi) {
  curMod = curSec.models[mi];
  document.getElementById("ws-title").textContent = IS_AR ? curMod.ar : curMod.en;
  document.getElementById("ws-sub").textContent = curMod.id.toUpperCase() + " // " + curMod.tag;
  document.getElementById("ws-input").value = curMod.sample;
  const k = new URLSearchParams(location.search).get("provisioned");
  if (k && !document.getElementById("ws-key").value) document.getElementById("ws-key").value = k;
  switchView("workspace");
}

function renderNodes() {
  document.getElementById("regions-container").innerHTML = REGIONS.map(r =>
    '<div class="glass-tile" style="cursor:default;margin-bottom:16px;"><div style="font-weight:800;font-size:15px;margin-bottom:12px;color:#e2e8f0;">' + (IS_AR ? r.regionAr : r.regionEn) + '</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(165px,1fr));gap:10px;">' +
      r.nodes.map(n => '<div style="padding:12px;border-radius:14px;background:rgba(6,10,14,0.7);border:1px solid rgba(255,255,255,0.08);display:flex;justify-content:space-between;align-items:center;"><div><div style="font-size:13px;font-weight:700;">' + (IS_AR ? n.nameAr : n.nameEn) + '</div><div style="font-size:11px;color:#34d399;">● ' + (IS_AR ? "نشطة" : "Active") + '</div></div><span style="font-family:Inter,sans-serif;font-size:11px;color:#94a3b8;">' + n.ms + '</span></div>').join("") +
    '</div></div>'
  ).join("");
}

async function runSovereignModel() {
  const key = document.getElementById("ws-key").value.trim();
  const input = document.getElementById("ws-input").value.trim();
  const node = document.getElementById("ws-node").value;
  const st = document.getElementById("ws-status");
  const out = document.getElementById("ws-result");
  if (!key) { st.style.color="#f97316"; st.textContent = IS_AR ? "أدخل المفتاح أولاً" : "API Key Required"; return; }
  st.style.color="#2dd4bf"; st.textContent = IS_AR ? "جاري التحليل..." : "Analyzing...";
  try {
    const r = await fetch("/api/v1/sector-run", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + key },
      body: JSON.stringify({ sector: curSec.id, modelId: curMod.id, input: input, nodeRegion: node, tier: "STARTUP", lang: IS_AR ? "ar" : "en" })
    });
    const d = await r.json();
    st.style.color = r.ok ? "#34d399" : "#f87171";
    st.textContent = r.ok ? ((d.node || node) + " • " + (d.latency_ms || 0) + "ms") : "ERROR";
    const txt = (d.output && (d.output.response || d.output.result)) ? (d.output.response || d.output.result) : JSON.stringify(d, null, 2);
    out.style.direction = "auto";
    out.style.textAlign = "start";
    out.textContent = String(txt).replace(/\*\*/g, "").replace(/###\s*/g, "");
  } catch (e) { st.style.color="#f87171"; st.textContent = e.message; }
}

function startSphere() {
  const c = document.getElementById("diva-3d-sphere"); if (!c || c.dataset.on) return; c.dataset.on = "1";
  const ctx = c.getContext("2d"), pts = [];
  for (let i=0;i<160;i++){const phi=Math.acos(-1+(2*i)/160),th=Math.sqrt(160*Math.PI)*phi;pts.push({x:Math.cos(th)*Math.sin(phi),y:Math.sin(th)*Math.sin(phi),z:Math.cos(phi)});}
  let rot=0;(function draw(){ctx.clearRect(0,0,c.width,c.height);rot+=0.008;const cx=c.width/2,cy=c.height/2,r=76;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle="rgba(45,212,191,0.2)";ctx.stroke();const proj=pts.map(p=>({x:cx+(p.x*Math.cos(rot)-p.z*Math.sin(rot))*r,y:cy+p.y*r,z:p.z*Math.cos(rot)+p.x*Math.sin(rot)}));proj.forEach((p,idx)=>{const a=(p.z+1)/2;ctx.fillStyle=idx%28===0?"rgba(45,212,191,"+(0.4+a*0.6)+")":"rgba(148,163,184,"+(a*0.45)+")";ctx.beginPath();ctx.arc(p.x,p.y,idx%28===0?3:1.3,0,Math.PI*2);ctx.fill();});const hubs=proj.filter((p,i)=>i%28===0&&p.z>0);for(let i=0;i<hubs.length-1;i++){ctx.beginPath();ctx.moveTo(hubs[i].x,hubs[i].y);ctx.quadraticCurveTo(cx,cy-26,hubs[i+1].x,hubs[i+1].y);ctx.strokeStyle="rgba(45,212,191,0.65)";ctx.lineWidth=1.4;ctx.stroke();}requestAnimationFrame(draw);})();
}

renderHome(); renderNodes();
</script>
</body>`;
}
