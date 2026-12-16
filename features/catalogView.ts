export function renderCatalogPage(opts: { lang?: string } = {}): string {
  const isAr = (opts.lang || "ar").toLowerCase() === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const toggleLang = isAr ? "en" : "ar";
  const models = [
    { id: "EDGE-GATE-V1", cat: "infra", status: "LIVE", icon: "shield",
      titleAr: "بوابة الحافة والتشفير السيادي", titleEn: "Sovereign Edge & Encryption Gate",
      probAr: "حماية واجهات البرمجة ومنع تسرب البيانات وإصدار إيصال رقمي لكل طلب.",
      probEn: "Protects APIs on the edge, prevents data leakage, and issues cryptographic receipts.",
      flowAr: "الطلب ← 14 ضابط حوكمة + AES-256-GCM ← توقيع Ed25519 (Zero-PII)",
      flowEn: "Ingress → 14 Controls + AES-256-GCM → Ed25519 Seal (Zero-PII)", href: "#ready" },
    { id: "FIN-COMPLY-V1", cat: "fintech", status: "LIVE", icon: "dollar",
      titleAr: "محرك الامتثال المالي ومكافحة الاحتيال", titleEn: "Financial Compliance & Fraud Sentinel",
      probAr: "فحص التحويلات العابرة للحدود وكشف التجزئة ومطابقة ISO 20022 وFATF-R16.",
      probEn: "Screens cross-border wires, structuring velocity, and ISO 20022 / FATF-R16.",
      flowAr: "بيانات التحويل ← تقييم خطورة (0-100) ← قرار ALLOW/REVIEW/BLOCK + Audit Ref",
      flowEn: "Wire Telemetry → Risk Score (0-100) → ALLOW/REVIEW/BLOCK + Audit Ref", href: "#ready" },
    { id: "AI-FIREWALL-V1", cat: "ai", status: "IN_PROGRESS", icon: "cpu",
      titleAr: "جدار حماية الذكاء الاصطناعي ومنع تسرب الأسرار", titleEn: "Enterprise AI Firewall & PII Redactor",
      probAr: "منع تسرب بيانات العملاء والأسرار المؤسسية لنماذج الذكاء الاصطناعي وحظر حقن الأوامر.",
      probEn: "Redacts sensitive PII before LLM execution and blocks adversarial prompt injections.",
      flowAr: "طلب الذكاء الاصطناعي ← تنقية PII + حظر الحقن ← تمرير آمن + شهادة تدقيق",
      flowEn: "LLM Prompt → PII Redaction + Injection Shield → Safe Relay + Audit Receipt", href: "#spec" },
    { id: "AGENT-GUARD-V1", cat: "ai", status: "IN_PROGRESS", icon: "pulse",
      titleAr: "حارس وكلاء الذكاء الاصطناعي المستقلين", titleEn: "Autonomous AI Agent Policy Guard",
      probAr: "منع وكلاء الذكاء الاصطناعي من تنفيذ تحويلات أو إجراءات تتجاوز صلاحياتهم المالية.",
      probEn: "Enforces deterministic spending and permission guardrails on autonomous AI agents.",
      flowAr: "أمر الوكيل ← مطابقة السقف والصلاحية ← السماح أو الحظر الفوري بتوقيع Ed25519",
      flowEn: "Agent Action → Policy & Threshold Check → Signed ALLOW or BLOCK Gate", href: "#spec" },
    { id: "TRADE-IBAN-V1", cat: "fintech", status: "IN_PROGRESS", icon: "cart",
      titleAr: "مدقق الفواتير والتحويلات التجارية الدولية", titleEn: "Cross-Border Trade & IBAN Verifier",
      probAr: "كشف تزوير فواتير الاستيراد والتصدير والتلاعب المفاجئ في حسابات المستفيدين.",
      probEn: "Detects trade invoice manipulation and unauthorized beneficiary IBAN changes.",
      flowAr: "الفاتورة + أمر الدفع ← مطابقة ISO 20022 والمستفيد ← إيصال مطابقة موقّع للبنك",
      flowEn: "Invoice + Wire → ISO 20022 & Beneficiary Check → Signed Bank Verification", href: "#spec" },
    { id: "ZERO-PII-PROOF-V1", cat: "audit", status: "IN_PROGRESS", icon: "scale",
      titleAr: "مُصدر شهادات الامتثال بدون تخزين بيانات", titleEn: "Zero-PII Cryptographic Compliance Prover",
      probAr: "إثبات التزام التطبيقات بقوانين حماية البيانات أمام المدققين دون كشف بيانات المستخدمين.",
      probEn: "Proves regulatory privacy compliance to auditors using cryptographic hashes only.",
      flowAr: "بصمة العملية (Hash) ← التحقق من قواعد الخصوصية ← شهادة سلسلة SHA-256 للرقابة",
      flowEn: "Payload Hash → Privacy Rule Verification → SHA-256 Chain Audit Proof", href: "#spec" },
    { id: "KYC-DOC-SEAL-V1", cat: "audit", status: "IN_PROGRESS", icon: "gov",
      titleAr: "موثّق مستندات الهوية والعقود الرقمية", titleEn: "KYC/KYB Document & Contract Sealer",
      probAr: "منع التلاعب في نسخ العقود الرقمية ومستندات التحقق من الهوية بعد اعتمادها.",
      probEn: "Seals approved KYC/KYB records and digital contracts against post-signing tampering.",
      flowAr: "بصمة المستند ← ربط بطابع زمني UTC وتوقيع Ed25519 ← تحقق فوري دون حفظ الملف",
      flowEn: "Document Digest → UTC Timestamp + Ed25519 Seal → Zero-Storage Verification", href: "#spec" },
    { id: "INSUR-CLAIM-V1", cat: "fintech", status: "IN_PROGRESS", icon: "pulse",
      titleAr: "محرك كشف الاحتيال في مطالبات التأمين", titleEn: "Insurance & Healthcare Claim Sentinel",
      probAr: "رصد تكرار المطالبات التأمينية الوهمية وتضخيم الفواتير الطبية عبر بصمات مشفرة.",
      probEn: "Detects duplicate claims and billing anomalies across insurers via privacy-safe hashes.",
      flowAr: "بيانات المطالبة المشفرة ← تحليل التكرار والوتيرة ← توصية اعتماد أو مراجعة",
      flowEn: "Hashed Claim → Velocity & Pattern Scoring → Approval or Audit Flag", href: "#spec" },
    { id: "TENANT-ISOLATOR-V1", cat: "infra", status: "IN_PROGRESS", icon: "signal",
      titleAr: "درع عزل المستأجرين وحوكمة الصلاحيات", titleEn: "Multi-Tenant Isolation & RBAC Shield",
      probAr: "منع تداخل بيانات العملاء في المنصات السحابية متعددة المستأجرين على طبقة الحافة.",
      probEn: "Prevents cross-tenant data leakage at the edge via strict key-to-tenant binding.",
      flowAr: "مفتاح العميل + المنطقة ← مطابقة النطاق ← حظر أي تجاوز فوراً (HTTP 403)",
      flowEn: "Client Key + Region → Scope Verification → Instant 403 Boundary Enforcement", href: "#spec" },
    { id: "SOV-ONPREM-V1", cat: "infra", status: "IN_PROGRESS", icon: "gov",
      titleAr: "حزمة النشر السيادي الخاص للمؤسسات", titleEn: "Sovereign Private-Cloud / On-Premise Core",
      probAr: "تشغيل محرك الحوكمة والتشفير داخل مراكز بيانات البنوك والجهات الحكومية بالكامل.",
      probEn: "Deploys the full governance and encryption runtime inside bank or government data centers.",
      flowAr: "حاوية معزولة محلياً ← تحديث قواعد المخاطر فقط ← صفر خروج للبيانات خارج الشبكة",
      flowEn: "Air-Gapped Container → Policy Sync Only → Zero External Data Egress", href: "#spec" }
  ];
  const icons: Record<string, string> = {
    dollar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    cpu: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>`,
    signal: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
    gov: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`,
    cart: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
    pulse: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>`,
    scale: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3v18"/><path d="M3 7h18"/><path d="M7 21h10"/></svg>`
  };
  const categories = [
    { key: "all", ar: "جميع المحركات السيادية (10)", en: "All Sovereign Engines (10)" },
    { key: "infra", ar: "نطاق البنية التحتية والتشفير (3)", en: "Edge & Encryption Scope (3)" },
    { key: "fintech", ar: "نطاق الامتثال المالي والاحتيال (3)", en: "Financial & Fraud Scope (3)" },
    { key: "ai", ar: "نطاق حوكمة الذكاء الاصطناعي (2)", en: "AI & Agent Guardrails (2)" },
    { key: "audit", ar: "نطاق التدقيق الرقمي والهوية (2)", en: "Zero-PII Audit & KYC (2)" }
  ];
  return `<!DOCTYPE html><html lang="${isAr ? "ar" : "en"}" dir="${dir}"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${isAr ? "كتالوج المحركات السيادية | diva-core" : "Sovereign Engines Catalog | diva-core"}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0a0f0d;color:#e5e7eb;font-family:system-ui,-apple-system,sans-serif;min-height:100vh;display:flex;flex-direction:column}
  a{text-decoration:none;color:inherit}
  .topbar{position:sticky;top:0;z-index:30;background:rgba(10,15,13,0.92);backdrop-filter:blur(12px);border-bottom:1px solid rgba(16,185,129,0.18);padding:12px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px}
  .logo-box{display:inline-flex;align-items:center;gap:8px;padding:6px 12px;border-radius:8px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);font-family:monospace;font-weight:700;font-size:14px;color:#f3f4f6}
  .nav-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .btn-sm{padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;border:1px solid rgba(255,255,255,0.14);background:rgba(255,255,255,0.04);color:#e5e7eb}
  .hero{max-width:1240px;width:100%;margin:22px auto 10px;padding:0 20px}
  .hero h1{font-size:21px;color:#fff;margin-bottom:6px}
  .hero p{font-size:13.5px;color:#9ca3af;max-width:800px;line-height:1.6}
  .layout{max-width:1240px;width:100%;margin:16px auto 40px;padding:0 20px;display:grid;grid-template-columns:250px 1fr;gap:20px;flex:1}
  @media(max-width:860px){.layout{grid-template-columns:1fr}}
  .sidebar{background:rgba(255,255,255,0.025);border:1px solid rgba(16,185,129,0.16);border-radius:14px;padding:14px;height:fit-content}
  .side-title{font-size:11px;color:#6b7280;margin:10px 0 8px;font-weight:700}
  .cat-btn{width:100%;text-align:${isAr ? "right" : "left"};padding:9px 12px;border-radius:9px;border:1px solid transparent;background:transparent;color:#d1d5db;font-size:13px;font-weight:600;cursor:pointer;margin-bottom:4px}
  .cat-btn.active{background:rgba(16,185,129,0.14);border-color:rgba(16,185,129,0.35);color:#34d399}
  .search-box{width:100%;padding:9px 12px;border-radius:9px;border:1px solid rgba(255,255,255,0.12);background:rgba(0,0,0,0.35);color:#fff;font-size:13px;outline:none}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px}
  .card{background:linear-gradient(180deg,rgba(16,24,20,0.92),rgba(10,15,13,0.96));border:1px solid rgba(16,185,129,0.22);border-radius:14px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:12px}
  .card.dev{border-color:rgba(56,189,248,0.22)}
  .card-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .icon-wrap{width:34px;height:34px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.28);color:#34d399}
  .card.dev .icon-wrap{background:rgba(56,189,248,0.1);border-color:rgba(56,189,248,0.25);color:#38bdf8}
  .code-pill{font-family:monospace;font-size:11px;padding:3px 8px;border-radius:6px;background:rgba(255,255,255,0.05);color:#9ca3af;border:1px solid rgba(255,255,255,0.09)}
  .st-live{font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(16,185,129,0.15);color:#34d399;border:1px solid rgba(16,185,129,0.35)}
  .st-dev{font-size:11px;font-weight:700;padding:3px 9px;border-radius:999px;background:rgba(56,189,248,0.12);color:#38bdf8;border:1px solid rgba(56,189,248,0.3)}
  .card h3{font-size:15.5px;color:#fff;margin-top:6px}
  .prob{font-size:13px;color:#9ca3af;line-height:1.55;margin-top:6px}
  .flow-box{background:rgba(0,0,0,0.42);border:1px solid rgba(255,255,255,0.08);border-radius:9px;padding:9px 11px;font-size:12px;color:#cbd5e1;line-height:1.5;margin-bottom:10px}
  .flow-lbl{display:block;font-size:10.5px;color:#6ee7b7;font-weight:700;margin-bottom:3px}
  .card.dev .flow-lbl{color:#7dd3fc}
  .act-btn{display:block;width:100%;text-align:center;padding:9px 12px;border-radius:9px;font-size:13px;font-weight:700;background:#10b981;color:#052e16}
  .act-btn.dev{background:rgba(56,189,248,0.09);color:#7dd3fc;border:1px solid rgba(56,189,248,0.25)}
  footer{border-top:1px solid rgba(255,255,255,0.08);padding:16px 20px;text-align:center;font-size:12px;color:#6b7280}
</style></head><body>
<header class="topbar">
  <a class="logo-box" href="/?lang=${isAr ? "ar" : "en"}"><span>diva-core</span><span>▲</span></a>
  <div class="nav-actions">
    <a class="btn-sm" href="/?lang=${isAr ? "ar" : "en"}">${isAr ? "الصفحة التعريفية" : "Gateway Home"}</a>
    <a class="btn-sm" href="/workspace?lang=${isAr ? "ar" : "en"}">${isAr ? "صالة التشغيل" : "Workspace"}</a>
    <a class="btn-sm" href="/catalog?lang=${toggleLang}">${isAr ? "EN" : "عربي"}</a>
  </div>
</header>
<section class="hero">
  <h1>${isAr ? "كتالوج المحركات السيادية ونطاقات التشغيل" : "Sovereign Engines & Operational Scopes Catalog"}</h1>
  <p>${isAr ? "بنية هندسية قائمة على التشفير العابر للقارات (TLSv1.3 + AES-256-GCM) والتوقيع الرقمي (Ed25519 + SHA-256) دون تخزين البيانات. المحركات المختبرة تعمل مباشرةً الآن، والمحركات المخططة تحمل شارة «قيد التنفيذ»." : "Unified sovereign architecture powered by TLSv1.3 + AES-256-GCM encryption, Ed25519 + SHA-256 receipts, and Zero-PII isolation. Verified engines are live now; upcoming modules are marked In Progress."}</p>
</section>
<main class="layout">
  <aside class="sidebar">
    <input id="q" class="search-box" type="search" placeholder="${isAr ? "ابحث باسم أو رمز المحرك..." : "Search engine name or ID..."}" />
    <div class="side-title">${isAr ? "نطاقات التشغيل" : "OPERATIONAL SCOPES"}</div>
    ${categories.map((c, idx) => `<button type="button" class="cat-btn ${idx === 0 ? "active" : ""}" data-cat="${c.key}">${isAr ? c.ar : c.en}</button>`).join("")}
  </aside>
  <section class="grid">
    ${models.map(m => {
      const isLive = m.status === "LIVE";
      return `<article class="card ${isLive ? "live" : "dev"}" data-cat="${m.cat}" data-search="${(m.id + " " + m.titleAr + " " + m.titleEn + " " + m.probAr + " " + m.probEn).toLowerCase()}">
        <div>
          <div class="card-top">
            <div style="display:flex;align-items:center;gap:8px;"><span class="icon-wrap">${icons[m.icon] || icons.shield}</span><span class="code-pill">${m.id}</span></div>
            <span class="${isLive ? "st-live" : "st-dev"}">${isLive ? (isAr ? "● مختبر ومتماسك • LIVE" : "● Verified & Live") : (isAr ? "◐ قيد التنفيذ • IN PROGRESS" : "◐ In Progress")}</span>
          </div>
          <h3>${isAr ? m.titleAr : m.titleEn}</h3>
          <p class="prob">${isAr ? m.probAr : m.probEn}</p>
        </div>
        <div>
          <div class="flow-box"><span class="flow-lbl">${isAr ? "آلية العمل الهندسية" : "ARCHITECTURE FLOW"}</span>${isAr ? m.flowAr : m.flowEn}</div>
          ${isLive ? `<span class="act-btn" style="cursor:default;">${isAr ? "● جاهز ومعتمد هندسياً" : "● Verified & Ready"}</span>` : `<span class="act-btn dev">${isAr ? "قيد التنفيذ والاختبار الهندسي" : "Under Engineering & Validation"}</span>`}
        </div>
      </article>`;
    }).join("")}
  </section>
</main>
<footer>diva-core ▲ • © 2026 • ZERO-PII ISOLATED ARCHITECTURE • ED25519 + SHA-256 • TLS 1.3</footer>
<script>(function(){var activeCat="all",qInput=document.getElementById("q"),cards=Array.prototype.slice.call(document.querySelectorAll(".card"));function filterCards(){var term=(qInput.value||"").toLowerCase().trim();cards.forEach(function(c){var mc=activeCat==="all"||c.getAttribute("data-cat")===activeCat;var mt=!term||(c.getAttribute("data-search")||"").indexOf(term)!==-1;c.style.display=(mc&&mt)?"flex":"none";});}document.querySelectorAll(".cat-btn").forEach(function(btn){btn.addEventListener("click",function(){document.querySelectorAll(".cat-btn").forEach(function(b){b.classList.remove("active");});btn.classList.add("active");activeCat=btn.getAttribute("data-cat");filterCards();});});qInput.addEventListener("input",filterCards);})();</script>
</body></html>`;
}
