export function renderCatalogPage(opts: { lang?: string; scope?: string } = {}): string {
  const isAr = (opts.lang || "ar").toLowerCase() === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const toggleLang = isAr ? "en" : "ar";
  const activeScope = (opts.scope || "overview").toLowerCase();

  const scopes = [
    { key: "overview", icon: "grid", ar: "نظرة عامة", en: "Overview",
      descAr: "البنية الموحدة للمحركات السيادية ونطاقات التشغيل المعتمدة في diva-core.",
      descEn: "Unified sovereign architecture and operational scopes across diva-core." },
    { key: "infra", icon: "shield", ar: "البنية والتشفير", en: "Edge & Encryption",
      descAr: "محركات حماية الحافة والتشفير العابر للقارات وعزل المستأجرين.",
      descEn: "Edge perimeter enforcement, cross-border encryption, and tenant isolation." },
    { key: "fintech", icon: "dollar", ar: "الامتثال المالي", en: "Financial Compliance",
      descAr: "محركات تقييم المخاطر المالية وكشف الاحتيال ومطابقة ISO 20022 وFATF-R16.",
      descEn: "Financial risk scoring, fraud detection, and ISO 20022 / FATF-R16 compliance." },
    { key: "ai", icon: "cpu", ar: "حوكمة الذكاء الاصطناعي", en: "AI & Agents",
      descAr: "ضوابط حماية النماذج ومنع تسرب الأسرار ومراقبة وكلاء الذكاء الاصطناعي.",
      descEn: "Prompt firewall, PII redaction, and autonomous AI agent guardrails." },
    { key: "audit", icon: "scale", ar: "التدقيق والهوية", en: "Zero-PII Audit",
      descAr: "إصدار شهادات الامتثال وتوثيق العقود والهوية دون تخزين البيانات الخام.",
      descEn: "Cryptographic compliance receipts and document sealing without storing raw data." }
  ];

  const models = [
    { id: "EDGE-GATE-V1", scope: "infra", status: "LIVE", ver: "v2.4",
      titleAr: "بوابة الحافة والتشفير السيادي", titleEn: "Sovereign Edge & Encryption Gate",
      probAr: "حماية واجهات البرمجة ومنع تسرب البيانات وإصدار إيصال رقمي لكل طلب.",
      probEn: "Protects APIs on the edge, prevents data leakage, and issues cryptographic receipts.",
      flowAr: "الطلب ← 14 ضابط حوكمة + AES-256-GCM ← توقيع Ed25519 (Zero-PII)",
      flowEn: "Ingress → 14 Controls + AES-256-GCM → Ed25519 Seal (Zero-PII)" },
    { id: "TENANT-ISOLATOR-V1", scope: "infra", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "درع عزل المستأجرين وحوكمة الصلاحيات", titleEn: "Multi-Tenant Isolation & RBAC Shield",
      probAr: "منع تداخل بيانات العملاء في المنصات السحابية متعددة المستأجرين على طبقة الحافة.",
      probEn: "Prevents cross-tenant data leakage at the edge via strict key-to-tenant binding.",
      flowAr: "مفتاح العميل + المنطقة ← مطابقة النطاق ← حظر أي تجاوز فوراً (HTTP 403)",
      flowEn: "Client Key + Region → Scope Verification → Instant 403 Boundary Enforcement" },
    { id: "SOV-ONPREM-V1", scope: "infra", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "حزمة النشر السيادي الخاص للمؤسسات", titleEn: "Sovereign Private-Cloud / On-Premise Core",
      probAr: "تشغيل محرك الحوكمة والتشفير داخل مراكز بيانات البنوك والجهات الحكومية بالكامل.",
      probEn: "Deploys the full governance and encryption runtime inside bank or government data centers.",
      flowAr: "حاوية معزولة محلياً ← تحديث قواعد المخاطر فقط ← صفر خروج للبيانات خارج الشبكة",
      flowEn: "Air-Gapped Container → Policy Sync Only → Zero External Data Egress" },
    { id: "FIN-COMPLY-V1", scope: "fintech", status: "LIVE", ver: "v3.1",
      titleAr: "محرك الامتثال المالي ومكافحة الاحتيال", titleEn: "Financial Compliance & Fraud Sentinel",
      probAr: "فحص التحويلات العابرة للحدود وكشف التجزئة ومطابقة ISO 20022 وFATF-R16.",
      probEn: "Screens cross-border wires, structuring velocity, and ISO 20022 / FATF-R16.",
      flowAr: "بيانات التحويل ← تقييم خطورة (0-100) ← قرار ALLOW/REVIEW/BLOCK + Audit Ref",
      flowEn: "Wire Telemetry → Risk Score (0-100) → ALLOW/REVIEW/BLOCK + Audit Ref" },
    { id: "TRADE-IBAN-V1", scope: "fintech", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "مدقق الفواتير والتحويلات التجارية الدولية", titleEn: "Cross-Border Trade & IBAN Verifier",
      probAr: "كشف تزوير فواتير الاستيراد والتصدير والتلاعب المفاجئ في حسابات المستفيدين.",
      probEn: "Detects trade invoice manipulation and unauthorized beneficiary IBAN changes.",
      flowAr: "الفاتورة + أمر الدفع ← مطابقة ISO 20022 والمستفيد ← إيصال مطابقة موقّع للبنك",
      flowEn: "Invoice + Wire → ISO 20022 & Beneficiary Check → Signed Bank Verification" },
    { id: "INSUR-CLAIM-V1", scope: "fintech", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "محرك كشف الاحتيال في مطالبات التأمين", titleEn: "Insurance & Healthcare Claim Sentinel",
      probAr: "رصد تكرار المطالبات التأمينية الوهمية وتضخيم الفواتير الطبية عبر بصمات مشفرة.",
      probEn: "Detects duplicate claims and billing anomalies across insurers via privacy-safe hashes.",
      flowAr: "بيانات المطالبة المشفرة ← تحليل التكرار والوتيرة ← توصية اعتماد أو مراجعة",
      flowEn: "Hashed Claim → Velocity & Pattern Scoring → Approval or Audit Flag" },
    { id: "AI-FIREWALL-V1", scope: "ai", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "جدار حماية الذكاء الاصطناعي ومنع تسرب الأسرار", titleEn: "Enterprise AI Firewall & PII Redactor",
      probAr: "منع تسرب بيانات العملاء والأسرار المؤسسية لنماذج الذكاء الاصطناعي وحظر حقن الأوامر.",
      probEn: "Redacts sensitive PII before LLM execution and blocks adversarial prompt injections.",
      flowAr: "طلب الذكاء الاصطناعي ← تنقية PII + حظر الحقن ← تمرير آمن + شهادة تدقيق",
      flowEn: "LLM Prompt → PII Redaction + Injection Shield → Safe Relay + Audit Receipt" },
    { id: "AGENT-GUARD-V1", scope: "ai", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "حارس وكلاء الذكاء الاصطناعي المستقلين", titleEn: "Autonomous AI Agent Policy Guard",
      probAr: "منع وكلاء الذكاء الاصطناعي من تنفيذ تحويلات أو إجراءات تتجاوز صلاحياتهم المالية.",
      probEn: "Enforces deterministic spending and permission guardrails on autonomous AI agents.",
      flowAr: "أمر الوكيل ← مطابقة السقف والصلاحية ← السماح أو الحظر الفوري بتوقيع Ed25519",
      flowEn: "Agent Action → Policy & Threshold Check → Signed ALLOW or BLOCK Gate" },
    { id: "ZERO-PII-PROOF-V1", scope: "audit", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "مُصدر شهادات الامتثال بدون تخزين بيانات", titleEn: "Zero-PII Cryptographic Compliance Prover",
      probAr: "إثبات التزام التطبيقات بقوانين حماية البيانات أمام المدققين دون كشف بيانات المستخدمين.",
      probEn: "Proves regulatory privacy compliance to auditors using cryptographic hashes only.",
      flowAr: "بصمة العملية (Hash) ← التحقق من قواعد الخصوصية ← شهادة سلسلة SHA-256 للرقابة",
      flowEn: "Payload Hash → Privacy Rule Verification → SHA-256 Chain Audit Proof" },
    { id: "KYC-DOC-SEAL-V1", scope: "audit", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "موثّق مستندات الهوية والعقود الرقمية", titleEn: "KYC/KYB Document & Contract Sealer",
      probAr: "منع التلاعب في نسخ العقود الرقمية ومستندات التحقق من الهوية بعد اعتمادها.",
      probEn: "Seals approved KYC/KYB records and digital contracts against post-signing tampering.",
      flowAr: "بصمة المستند ← ربط بطابع زمني UTC وتوقيع Ed25519 ← تحقق فوري دون حفظ الملف",
      flowEn: "Document Digest → UTC Timestamp + Ed25519 Seal → Zero-Storage Verification" }
  ];
  const icons: Record<string, string> = {
    grid: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
    shield: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    dollar: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><line x1="12" y1="2" x2="12" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    cpu: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/></svg>`,
    scale: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M12 3v18"/><path d="M3 7h18"/><path d="M7 21h10"/></svg>`
  };

  const currentScopeObj = scopes.find(s => s.key === activeScope) || scopes[0];
  const visibleModels = activeScope === "overview" ? models.filter(m => m.status === "LIVE") : models.filter(m => m.scope === activeScope);

  return `<!DOCTYPE html><html lang="${isAr ? "ar" : "en"}" dir="${dir}"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${(isAr ? currentScopeObj.ar : currentScopeObj.en) + " | diva-core"}</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#000;color:#ededed;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;min-height:100vh;display:flex;flex-direction:column}
  a{text-decoration:none;color:inherit}
  .topbar{position:sticky;top:0;z-index:30;background:rgba(0,0,0,0.85);backdrop-filter:blur(10px);border-bottom:1px solid #1f1f1f;height:52px;padding:0 18px;display:flex;align-items:center;justify-content:space-between}
  .brand{display:flex;align-items:center;gap:10px;font-size:13.5px;font-weight:600;color:#fff}
  .sep{color:#333}
  .crumb{color:#888;font-weight:500}
  .nav-r{display:flex;align-items:center;gap:8px}
  .pill-btn{padding:5px 10px;border-radius:6px;font-size:12px;color:#a1a1aa;border:1px solid #262626;background:#0a0a0a;transition:border-color .15s,color .15s}
  .pill-btn:hover{border-color:#52525b;color:#fff}
  .shell{display:flex;flex:1;max-width:1360px;width:100%;margin:0 auto}
  .sidebar{width:215px;flex-shrink:0;border-${isAr ? "left" : "right"}:1px solid #1f1f1f;padding:14px 10px;background:#000}
  @media(max-width:768px){.shell{flex-direction:column}.sidebar{width:100%;border-inline-end:none;border-bottom:1px solid #1f1f1f;display:flex;overflow-x:auto;gap:6px;padding:10px}.side-lbl{display:none}}
  .side-lbl{font-size:11px;color:#666;padding:6px 10px;font-weight:500}
  .nav-item{display:flex;align-items:center;gap:9px;padding:7px 10px;border-radius:6px;font-size:13px;color:#888;white-space:nowrap;transition:background .12s,color .12s;margin-bottom:2px}
  .nav-item:hover{background:#111;color:#ededed}
  .nav-item.active{background:#161616;color:#fff;font-weight:500}
  .main{flex:1;padding:24px 24px 48px;min-width:0}
  .head-row{border-bottom:1px solid #1f1f1f;padding-bottom:16px;margin-bottom:20px;display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap}
  .head-row h1{font-size:20px;font-weight:600;color:#fff;letter-spacing:-0.3px}
  .head-row p{font-size:13px;color:#888;margin-top:4px}
  .count-tag{font-family:monospace;font-size:11.5px;color:#888;border:1px solid #262626;background:#0a0a0a;padding:3px 9px;border-radius:999px}
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(310px,1fr));gap:14px}
  .card{background:#0a0a0a;border:1px solid #1f1f1f;border-radius:8px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;transition:border-color .15s}
  .card:hover{border-color:#383838}
  .c-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .c-id{font-family:monospace;font-size:11.5px;color:#888}
  .dot-live,.dot-dev{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:#a1a1aa}
  .dot-live::before{content:"";width:6px;height:6px;border-radius:50%;background:#10b981}
  .dot-dev::before{content:"";width:6px;height:6px;border-radius:50%;background:#52525b}
  .card h3{font-size:15px;font-weight:600;color:#fff;margin-top:8px}
  .card p{font-size:13px;color:#888;line-height:1.55;margin-top:5px}
  .flow{background:#000;border:1px solid #1a1a1a;border-radius:6px;padding:9px 11px;font-family:monospace;font-size:11.5px;color:#a1a1aa;line-height:1.5}
  .flow-k{display:block;font-size:10px;color:#666;margin-bottom:3px;text-transform:uppercase}
  .c-foot{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #161616;padding-top:10px;font-size:12px;color:#71717a}
  footer{border-top:1px solid #1f1f1f;padding:14px 20px;text-align:center;font-size:11.5px;color:#52525b}
</style></head><body>
<header class="topbar">
  <div class="brand">
    <a href="/?lang=${isAr ? "ar" : "en"}" style="display:inline-flex;align-items:center;gap:6px;font-family:monospace;"><span>diva-core</span><span>▲</span></a>
    <span class="sep">/</span>
    <span class="crumb">${isAr ? "الكتالوج" : "Catalog"}</span>
    ${activeScope !== "overview" ? `<span class="sep">/</span><span style="color:#ededed;">${isAr ? currentScopeObj.ar : currentScopeObj.en}</span>` : ""}
  </div>
  <div class="nav-r">
    <a class="pill-btn" href="/?lang=${isAr ? "ar" : "en"}">${isAr ? "الصفحة التعريفية" : "Home"}</a>
    <a class="pill-btn" href="/catalog/${activeScope}?lang=${toggleLang}">${isAr ? "EN" : "عربي"}</a>
  </div>
</header>
<div class="shell">
  <aside class="sidebar">
    <div class="side-lbl">${isAr ? "التخصصات الهندسية" : "SPECIALIZATIONS"}</div>
    ${scopes.map(s => `<a class="nav-item ${s.key === activeScope ? "active" : ""}" href="/catalog/${s.key}?lang=${isAr ? "ar" : "en"}">${icons[s.icon]}<span>${isAr ? s.ar : s.en}</span></a>`).join("")}
  </aside>
  <main class="main">
    <div class="head-row">
      <div>
        <h1>${isAr ? currentScopeObj.ar : currentScopeObj.en}</h1>
        <p>${isAr ? currentScopeObj.descAr : currentScopeObj.descEn}</p>
      </div>
      <span class="count-tag">${visibleModels.length} ${isAr ? "محركات" : "ENGINES"}</span>
    </div>
    <div class="grid">
      ${visibleModels.map(m => {
        const isLive = m.status === "LIVE";
        return `<article class="card">
          <div>
            <div class="c-top">
              <span class="c-id">${m.id}</span>
              <span class="${isLive ? "dot-live" : "dot-dev"}">${isLive ? (isAr ? "مختبر ومتماسك" : "Verified & Live") : (isAr ? "قيد التنفيذ" : "In Progress")}</span>
            </div>
            <h3>${isAr ? m.titleAr : m.titleEn}</h3>
            <p>${isAr ? m.probAr : m.probEn}</p>
          </div>
          <div>
            <div class="flow"><span class="flow-k">${isAr ? "مسار التنفيذ" : "ARCHITECTURE FLOW"}</span>${isAr ? m.flowAr : m.flowEn}</div>
            <div class="c-foot" style="margin-top:10px;">
              <span>${m.ver}</span>
              <span>${isLive ? (isAr ? "نشط في الإنتاج" : "Production Ready") : (isAr ? "قيد التطوير الهندسي" : "Engineering Phase")}</span>
            </div>
          </div>
        </article>`;
      }).join("")}
    </div>
  </main>
</div>
<footer>diva-core ▲ • © 2026 • ZERO-PII ISOLATED ARCHITECTURE • ED25519 + SHA-256 • TLS 1.3</footer>
</body></html>`;
}
