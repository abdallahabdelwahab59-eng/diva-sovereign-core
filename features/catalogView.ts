
function getEngineSvg(id, scope) {
  const cls = scope === "ai" ? "eng-icon-wrap eng-icon-ai" : scope === "audit" ? "eng-icon-wrap eng-icon-audit" : scope === "fintech" ? "eng-icon-wrap eng-icon-fintech" : "eng-icon-wrap";
  const svgs = {
    "EDGE-GATE-V1": '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    "TENANT-ISOLATOR-V1": '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    "SOV-ONPREM-V1": '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>',
    "FIN-COMPLY-V1": '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    "TRADE-IBAN-V1": '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    "INSUR-CLAIM-V1": '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    "AI-FIREWALL-V1": '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
    "AGENT-GUARD-V1": '<path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2M20 14h2M15 13v2M9 13v2"/>',
    "ZERO-PII-PROOF-V1": '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
    "KYC-DOC-SEAL-V1": '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="m9 15 2 2 4-4"/>'
  };
  const body = svgs[id] || '<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>';
  return `<div class="${cls}"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg></div>`;
}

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
      titleAr: "بوابة التشفير السيادي وعزل البيئات (<span dir='ltr' style='display:inline-block'>DIVA Sovereign Gate™</span>)", titleEn: "DIVA Sovereign Gate™ — Encrypted Edge Gateway",
      probAr: "تمنع اختراق البيانات أثناء النقل أو تداخل حسابات العملاء عبر تشفير مزدوج بمعيار AES-256-GCM وتوقيع رقمي Ed25519 على الحافة، مما يضمن للشركات الكبرى امتثالاً سيادياً كاملاً وتحكماً لحظياً في كل طلب قبل وصوله لخوادمك الداخلية.",
      probEn: "Prevents data interception and cross-tenant leaks via hardware-grade AES-256-GCM encryption and Ed25519 edge signing—giving enterprises sovereign control and deterministic inspection on every request before it touches core servers.",
      flowAr: "الطلب ← 14 ضابط حوكمة + AES-256-GCM ← توقيع Ed25519 (Zero-PII)",
      flowEn: "Ingress → 14 Controls + AES-256-GCM → Ed25519 Seal (Zero-PII)" },
    { id: "TENANT-ISOLATOR-V1", scope: "infra", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "درع عزل المستأجرين والصلاحيات (<span dir='ltr' style='display:inline-block'>DIVA TenantShield™</span>)", titleEn: "DIVA TenantShield™ — Multi-Tenant Isolation & RBAC",
      probAr: "يمنع أي تسرب أو تداخل بين بيانات العملاء والمؤسسات على الحافة عبر ربط كل طلب بمفتاح مستأجر معزول وتحقق فوري من الصلاحيات (403 Boundary Enforcement) قبل الوصول للذاكرة.",
      probEn: "Eliminates cross-tenant data leakage at the edge via strict cryptographic key-to-tenant binding and instant 403 boundary enforcement before memory execution.",
      flowAr: "مفتاح العميل + المنطقة ← مطابقة النطاق ← حظر أي تجاوز فوراً (HTTP 403)",
      flowEn: "Client Key + Region → Scope Verification → Instant 403 Boundary Enforcement" },
    { id: "SOV-ONPREM-V1", scope: "infra", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "نواة السحابة السيادية المعزولة (<span dir='ltr' style='display:inline-block'>DIVA SovereignCore™</span>)", titleEn: "DIVA SovereignCore™ — Air-Gapped On-Premise Cloud",
      probAr: "ينشر منظومة الحوكمة والتشفير الكاملة داخل مراكز بيانات البنوك والجهات الحكومية بدون أي اتصال خارجي (Zero External Egress) مع مزامنة مشفرة للسياسات فقط.",
      probEn: "Deploys the full governance and encryption runtime inside bank or government data centers with zero external data egress and signed policy-only sync.",
      flowAr: "حاوية معزولة محلياً ← تحديث قواعد المخاطر فقط ← صفر خروج للبيانات خارج الشبكة",
      flowEn: "Air-Gapped Container → Policy Sync Only → Zero External Data Egress" },
    { id: "FIN-COMPLY-V1", scope: "fintech", status: "LIVE", ver: "v3.1",
      titleAr: "محرك الامتثال المالي ومكافحة غسل الأموال (<span dir='ltr' style='display:inline-block'>DIVA FinComply™</span>)", titleEn: "DIVA FinComply™ — Automated AML & ISO 20022 Engine",
      probAr: "يفحص المعاملات المالية العابرة للحدود لحظياً ضد قوائم العقوبات الدولية وقواعد مكافحة غسل الأموال (AML) وفق معيار ISO 20022، مما يجنّب البنوك وشركات التقنية المالية (FinTech) الغرامات التنظيمية ويُسرّع اعتماد المدفوعات بأمان.",
      probEn: "Screens cross-border financial transactions in real time against global sanctions lists and AML rules under ISO 20022 standards—helping banks and FinTechs eliminate regulatory fines and accelerate compliant settlements.",
      flowAr: "بيانات التحويل ← تقييم خطورة (0-100) ← قرار ALLOW/REVIEW/BLOCK + Audit Ref",
      flowEn: "Wire Telemetry → Risk Score (0-100) → ALLOW/REVIEW/BLOCK + Audit Ref" },
    { id: "TRADE-IBAN-V1", scope: "fintech", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "مدقق التجارة العابرة للحدود والحسابات (<span dir='ltr' style='display:inline-block'>DIVA TradeVerify™</span>)", titleEn: "DIVA TradeVerify™ — Cross-Border Trade & IBAN Verifier",
      probAr: "يكتشف التلاعب بفواتير الاستيراد والتصدير أو تغيير أرقام الحسابات البنكية (IBAN) غير المصرح به قبل تنفيذ التحويلات الدولية وفق معيار ISO 20022.",
      probEn: "Detects trade invoice manipulation and unauthorized beneficiary IBAN changes before cross-border settlement under ISO 20022 banking standards.",
      flowAr: "الفاتورة + أمر الدفع ← مطابقة ISO 20022 والمستفيد ← إيصال مطابقة موقّع للبنك",
      flowEn: "Invoice + Wire → ISO 20022 & Beneficiary Check → Signed Bank Verification" },
    { id: "INSUR-CLAIM-V1", scope: "fintech", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "حارس مطالبات التأمين والرعاية الصحية (<span dir='ltr' style='display:inline-block'>DIVA ClaimGuard™</span>)", titleEn: "DIVA ClaimGuard™ — Insurance & Healthcare Claim Sentinel",
      probAr: "يكشف المطالبات المكررة والتلاعب بالفواتير الطبية عبر شركات التأمين باستخدام بصمات مشفرة تحافظ على سرية بيانات المرضى (HIPAA) دون كشف السجلات الخام.",
      probEn: "Detects duplicate claims and billing anomalies across insurers using privacy-preserving cryptographic hashes without exposing raw patient records.",
      flowAr: "بيانات المطالبة المشفرة ← تحليل التكرار والوتيرة ← توصية اعتماد أو مراجعة",
      flowEn: "Hashed Claim → Velocity & Pattern Scoring → Approval or Audit Flag" },
    { id: "AI-FIREWALL-V1", scope: "ai", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "جدار حماية الذكاء الاصطناعي وحوكمة الوكلاء (<span dir='ltr' style='display:inline-block'>DIVA AI Guard™</span>)", titleEn: "DIVA AI Guard™ — Real-Time Prompt & Agent Firewall",
      probAr: "يحمي نماذج الذكاء الاصطناعي ووكلاء الأتمتة من هجمات حقن الأوامر (Prompt Injection) وتسريب البيانات الحساسة، ويفرض حدود صلاحيات صارمة (OWASP LLM Top 10) في أقل من 12ms لضمان تشغيل آمن وموثوق في بيئات الإنتاج.",
      probEn: "Shields LLMs and autonomous agents from Prompt Injection, data exfiltration, and unauthorized tool execution—enforcing OWASP LLM Top 10 guardrails in under 12ms for safe, production-grade AI deployment.",
      flowAr: "طلب الذكاء الاصطناعي ← تنقية PII + حظر الحقن ← تمرير آمن + شهادة تدقيق",
      flowEn: "LLM Prompt → PII Redaction + Injection Shield → Safe Relay + Audit Receipt" },
    { id: "AGENT-GUARD-V1", scope: "ai", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "حارس سياسات وكلاء الذكاء الاصطناعي (<span dir='ltr' style='display:inline-block'>DIVA AgentPolicy™</span>)", titleEn: "DIVA AgentPolicy™ — Autonomous AI Agent Policy Guard",
      probAr: "يفرض حدود الإنفاق والصلاحيات الحتمية على وكلاء الذكاء الاصطناعي المستقلين قبل تنفيذ أي إجراء مالي أو برمجي مع توقيع رقمي لكل قرار بالسماح أو الحظر.",
      probEn: "Enforces deterministic spending limits and permission guardrails on autonomous AI agents before tool execution, issuing signed ALLOW/BLOCK receipts.",
      flowAr: "أمر الوكيل ← مطابقة السقف والصلاحية ← السماح أو الحظر الفوري بتوقيع Ed25519",
      flowEn: "Agent Action → Policy & Threshold Check → Signed ALLOW or BLOCK Gate" },
    { id: "ZERO-PII-PROOF-V1", scope: "audit", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "محرك الخصوصية الصفرية والتدقيق المشفر (<span dir='ltr' style='display:inline-block'>DIVA Zero-Retention™</span>)", titleEn: "DIVA Zero-Retention™ — Stateless Privacy & Audit Ledger",
      probAr: "يعالج البيانات الحساسة (الطبية والمالية والشخصية) في الذاكرة اللحظية دون تخزين حرف واحد (0 Bytes Stored)، ويُصدر شهادة تدقيق رياضية غير قابلة للتلاعب (SHA-256) تثبت امتثالك لقوانين GDPR و HIPAA أمام المدققين.",
      probEn: "Processes sensitive healthcare, financial, and personal payloads strictly in volatile memory (0 Bytes Stored) while issuing tamper-proof SHA-256 audit receipts—proving GDPR and HIPAA compliance without data liability.",
      flowAr: "بصمة العملية (Hash) ← التحقق من قواعد الخصوصية ← شهادة سلسلة SHA-256 للرقابة",
      flowEn: "Payload Hash → Privacy Rule Verification → SHA-256 Chain Audit Proof" },
    { id: "KYC-DOC-SEAL-V1", scope: "audit", status: "IN_PROGRESS", ver: "v1.0-dev",
      titleAr: "مُوثّق العقود وهويات العملاء (<span dir='ltr' style='display:inline-block'>DIVA DocSeal™</span>)", titleEn: "DIVA DocSeal™ — KYC/KYB Document & Contract Sealer",
      probAr: "يختم وثائق اعرف عميلك (KYC/KYB) والعقود الرقمية ببصمة زمنية وتوقيع Ed25519 غير قابل للتلاعب بعد التوقيع مع التحقق الفوري دون تخزين المستندات الأصلية.",
      probEn: "Seals approved KYC/KYB records and digital contracts with UTC timestamps and Ed25519 signatures against post-signing tampering with zero raw storage.",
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
  const visibleModels = activeScope === "overview" ? models : models.filter(m => m.scope === activeScope);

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
  .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%, 310px), 1fr));gap:14px}
  .card{background:#0a0a0a;border:1px solid #1f1f1f;border-radius:8px;padding:16px;display:flex;flex-direction:column;justify-content:space-between;gap:14px;transition:border-color .15s}
  .card:hover{border-color:#383838}
  .c-top{display:flex;align-items:center;justify-content:space-between;gap:8px}
  .c-id{font-family:monospace;font-size:11.5px;color:#888}
  .dot-live,.dot-dev{display:inline-flex;align-items:center;gap:6px;font-size:11.5px;color:#a1a1aa}
  .dot-live::before{content:"";width:6px;height:6px;border-radius:50%;background:#E4E4E7}
  .dot-dev::before{content:"";width:6px;height:6px;border-radius:50%;background:#52525b}
  .card h3{font-size:15px;font-weight:600;color:#fff;margin-top:8px}
  .card p{font-size:13px;color:#888;line-height:1.55;margin-top:5px}
  .flow{background:#000;border:1px solid #1a1a1a;border-radius:6px;padding:9px 11px;font-family:monospace;font-size:11.5px;color:#a1a1aa;line-height:1.5}
  .flow-k{display:block;font-size:10px;color:#666;margin-bottom:3px;text-transform:uppercase}
  .c-foot{display:flex;align-items:center;justify-content:space-between;border-top:1px solid #161616;padding-top:10px;font-size:12px;color:#71717a}
  footer{border-top:1px solid #1f1f1f;padding:14px 20px;text-align:center;font-size:11.5px;color:#52525b}

  body { background: #070709 !important; color: #ededed; }
  .topbar { background: rgba(7,7,9,0.85) !important; backdrop-filter: blur(14px) !important; border-bottom: 1px solid rgba(255,255,255,0.08) !important; }
  .sidebar { background: rgba(10,10,13,0.72) !important; border-color: rgba(255,255,255,0.08) !important; }
  .nav-item.active { background: rgba(255,255,255,0.14) !important; color: #D4D4D8 !important; border: 1px solid rgba(255,255,255,0.35); }
  .card { display: flex !important; flex-direction: column !important; justify-content: space-between !important; background: linear-gradient(145deg, rgba(18,18,23,0.84) 0%, rgba(9,9,12,0.96) 100%) !important; backdrop-filter: blur(16px); border: 1px solid rgba(255,255,255,0.09) !important; border-radius: 14px !important; padding: 18px !important; transition: transform .2s, border-color .2s; }
  .card:hover { transform: translateY(-2px); border-color: rgba(255,255,255,0.42) !important; }
  .flow { background: rgba(0,0,0,0.55) !important; border: 1px solid rgba(255,255,255,0.07) !important; border-radius: 10px !important; }
  .cat-toolbar { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 18px; align-items: center; }
  .cat-search { flex: 1; min-width: 210px; background: rgba(15,15,19,0.9); border: 1px solid rgba(255,255,255,0.12); color: #fff; padding: 9px 14px; border-radius: 10px; font-size: 13px; outline: none; }
  .cat-search:focus { border-color: #D4D4D8; }
  .filter-pill { background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); color: #a1a1aa; padding: 7px 12px; border-radius: 9px; font-size: 12px; cursor: pointer; }
  .filter-pill.active { background: rgba(255,255,255,0.15); border-color: rgba(255,255,255,0.4); color: #D4D4D8; font-weight: 600; }
  .try-btn { display: inline-flex; align-items: center; gap: 5px; padding: 6px 11px; border-radius: 8px; background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.35); color: #D4D4D8; font-size: 11.5px; font-weight: 600; text-decoration: none; }
  .copy-id { background: transparent; border: 1px solid rgba(255,255,255,0.1); color: #a1a1aa; border-radius: 6px; padding: 2px 7px; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; font-family: monospace; font-size: 11px; }


  .eng-head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; gap: 8px; }
  .eng-icon-wrap {
    width: 38px; height: 38px; border-radius: 10px; display: flex; align-items: center; justify-content: center; flex-shrink: 0;
    background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.28); color: #D4D4D8;
    box-shadow: inset 0 1px 0 rgba(255,255,255,0.1);
  }
  .eng-icon-ai { background: rgba(96, 165, 250, 0.1); border-color: rgba(96, 165, 250, 0.28); color: #60a5fa; }
  .eng-icon-audit { background: rgba(192, 132, 252, 0.1); border-color: rgba(192, 132, 252, 0.28); color: #c084fc; }
  .flow {
    background: linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(0,0,0,0.65) 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.18) !important;
    border-radius: 10px !important; padding: 11px 13px !important;
  }
  .c-foot {
    display: flex !important; justify-content: space-between !important; align-items: center !important;
    padding-top: 12px !important; margin-top: auto !important; border-top: 1px solid rgba(255,255,255,0.07) !important;
  }
  .live-test-pill {
    display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; border-radius: 8px;
    background: rgba(255, 255, 255, 0.15); border: 1px solid rgba(255, 255, 255, 0.38);
    color: #D4D4D8; font-size: 11.5px; font-weight: 600; text-decoration: none; transition: background .2s;
  }
  .live-test-pill:hover { background: rgba(255, 255, 255, 0.28); }
  .spec-pill {
    display: inline-flex; align-items: center; gap: 5px; padding: 5px 11px; border-radius: 8px;
    background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.12);
    color: #d4d4d8; font-size: 11.5px; font-weight: 500; text-decoration: none;
  }


  .spec-modal-backdrop {
    position: fixed; inset: 0; z-index: 100; display: none; align-items: center; justify-content: center;
    background: rgba(3, 3, 5, 0.82); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); padding: 16px;
  }
  .spec-modal-box { max-height: 86vh; display: flex; flex-direction: column; overflow: hidden;
    width: 100%; max-width: 560px; border-radius: 18px; overflow: hidden;
    background: linear-gradient(145deg, rgba(20, 20, 26, 0.95) 0%, rgba(9, 9, 12, 0.98) 100%);
    border: 1px solid rgba(255, 255, 255, 0.14);
    box-shadow: 0 25px 60px -15px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  }
  .spec-pill { cursor: pointer; font-family: inherit; }
  .spec-pill:hover { border-color: rgba(255, 255, 255, 0.28); color: #fff; }


  .card { position: relative; overflow: hidden; }
  .card::before {
    content: ""; position: absolute; top: 0; left: 0; right: 0; height: 95px; pointer-events: none;
    background: radial-gradient(85% 100% at 50% 0%, rgba(255, 255, 255, 0.16) 0%, transparent 100%);
  }
  .card[data-scope="ai"]::before {
    background: radial-gradient(85% 100% at 50% 0%, rgba(96, 165, 250, 0.18) 0%, transparent 100%);
  }
  .card[data-scope="audit"]::before {
    background: radial-gradient(85% 100% at 50% 0%, rgba(192, 132, 252, 0.18) 0%, transparent 100%);
  }
  .card[data-scope="fintech"]::before {
    background: radial-gradient(85% 100% at 50% 0%, rgba(255, 255, 255, 0.17) 0%, transparent 100%);
  }


  .spec-modal-box { position: relative; }
  .spec-modal-glow { height: 145px !important;
    position: absolute; top: 0; left: 0; right: 0; height: 110px; pointer-events: none;
    background: radial-gradient(85% 100% at 50% 0%, rgba(255,255,255,0.22) 0%, transparent 100%);
  }


  .card[data-scope="fintech"]::before {
    background: radial-gradient(85% 100% at 50% 0%, rgba(190, 24, 93, 0.28) 0%, transparent 100%) !important;
  }
  .card[data-scope="fintech"]:hover { border-color: rgba(244, 114, 182, 0.45) !important; }
  .eng-icon-fintech { background: rgba(244, 114, 182, 0.14) !important; border-color: rgba(244, 114, 182, 0.35) !important; color: #f472b6 !important; }


  /* GLOBAL RESPONSIVE GUARD: 320px MOBILE TO 4K DESKTOP */
  *, *::before, *::after { box-sizing: border-box; }
  pre, code { max-width: 100%; overflow-x: auto; -webkit-overflow-scrolling: touch; }
  img, svg { max-width: 100%; }
  @media (max-width: 480px) {
    h1 { font-size: 24px !important; line-height: 1.25 !important; }
    h2 { font-size: 17px !important; }
    .bento-card, .domain-pro-card, .card { padding: 15px !important; }
  }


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


  /* STRICT MOBILE CARD & GRID FIT */
  @media (max-width: 768px) {
    .domains-grid, [style*="grid-template-columns:repeat(2"], [style*="grid-template-columns: repeat(2"] {
      grid-template-columns: 1fr !important;
    }
    .domain-pro-card, .bento-card, .card {
      width: 100% !important;
      max-width: 100% !important;
      min-width: 0 !important;
      overflow: hidden !important;
    }
    .domain-pro-card h3, .domain-pro-card p, .card h3, .card p {
      overflow-wrap: break-word !important;
      word-break: break-word !important;
    }
    /* إخفاء الأسهم الأفقية الزائدة في مسار التدفق على الهاتف */
    .flow-arrow, [class*="arrow"] { display: none !important; }
  }

@media(max-width:768px){.domain-pro-card,.bento-card,.card{width:100%!important;max-width:100%!important;min-width:0!important}.domain-pro-card>div:first-child{flex-wrap:wrap!important}}
</style><meta name="description" content="${isAr ? "DIVA Core: سحابة سيادية موحدة لتشغيل واجهات APIs والذكاء الاصطناعي والامتثال المالي (ISO 20022)، بمعالجة صفرية بدون تخزين بيانات و14 ضابطاً أمنياً وتوقيع تشفيري لحظي." : "DIVA Core: Unified Sovereign Engine Cloud for AI Governance, ISO 20022 FinComply, and encrypted edge APIs—enforcing 14 runtime controls, zero-retention, and Ed25519 receipts."}"><link rel="canonical" href="https://diva-core.com"><link rel="alternate" hreflang="en" href="https://diva-core.com"><link rel="alternate" hreflang="ar" href="https://diva-core.com">
</head><body>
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
    
    <div class="cat-toolbar">
      <input type="search" id="diva-cat-search" class="cat-search" oninput="filterDivaCat()" placeholder="${isAr ? 'ابحث بالمحرك أو الرمز أو المعيار (ISO 20022, LLM, AES-256)...' : 'Search engine, ID, or standard (ISO 20022, LLM, AES-256)...'}" />
      <div style="display:flex;gap:6px">
        <button type="button" class="filter-pill active" onclick="setDivaCatSt('ALL', this)">${isAr ? 'الكل (10)' : 'All (10)'}</button>
        <button type="button" class="filter-pill" onclick="setDivaCatSt('LIVE', this)">${isAr ? '● يعمل الآن' : '● Live'}</button>
        <button type="button" class="filter-pill" onclick="setDivaCatSt('DEV', this)">${isAr ? 'قيد التطوير' : 'In Progress'}</button>
      </div>
    </div>
    <div class="grid" id="diva-cat-grid">
      ${visibleModels.map(m => {
        const isLive = m.status === "LIVE";
        return `<article class="card" data-scope="${m.scope}" data-status="${isLive ? "LIVE" : "DEV"}" data-search="${(m.id + " " + m.titleAr + " " + m.titleEn + " " + m.probAr + " " + m.probEn + " " + m.flowEn).toLowerCase()}">
          <div>
            <div class="eng-head-row">
              <div style="display:flex;align-items:center;gap:10px">
                ${getEngineSvg(m.id, m.scope)}
                <button type="button" class="copy-id" onclick="navigator.clipboard.writeText('${m.id}');this.style.color='#D4D4D8';setTimeout(()=>this.style.color='#a1a1aa',1200)">
                  <span>${m.id}</span>
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                </button>
              </div>
              <span class="${isLive ? "dot-live" : "dot-dev"}">${isLive ? (isAr ? "متاح ويعمل" : "Verified & Live") : (isAr ? "قيد التطوير" : "In Progress")}</span>
            </div>
            <h3>${isAr ? m.titleAr : m.titleEn}</h3>
            <p>${isAr ? m.probAr : m.probEn}</p>
          </div>
          <div style="margin-top:14px">
            <div class="flow"><span class="flow-k">${isAr ? "مسار التنفيذ:" : "ARCHITECTURE FLOW"}</span>${isAr ? m.flowAr : m.flowEn}</div>
            <div class="c-foot" style="margin-top:12px">
              <span class="ltr-term" style="font-size:11px;color:#71717a">${m.ver}</span>
              ${isLive ? `<a class="live-test-pill" href="/trust-center?engine=${m.id}&lang=${isAr ? "ar" : "en"}"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg><span>${isAr ? "اختبر في Sandbox" : "Test in Sandbox"}</span></a>` : `<button type="button" class="spec-pill" data-id="${m.id}" data-scope="${m.scope}" data-title="${(isAr ? m.titleAr : m.titleEn).replace(/"/g, '&quot;')}" data-desc="${(isAr ? m.probAr : m.probEn).replace(/"/g, '&quot;')}" data-flow="${(isAr ? m.flowAr : m.flowEn).replace(/"/g, '&quot;')}" data-ver="${m.ver}" onclick="openDivaSpecModal(this)">${isAr ? "معاينة المواصفات ←" : "Inspect Spec →"}</button>`}
            </div>
          </div>
        </article>`;
      }).join("")}
    </div>
  </main>
</div>
<footer>diva-core ▲ • © 2026 • ZERO-PII ISOLATED ARCHITECTURE • ED25519 + SHA-256 • TLS 1.3</footer>

<script>
  let _catSt = 'ALL';
  function setDivaCatSt(st, btn) {
    _catSt = st;
    document.querySelectorAll('.filter-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    filterDivaCat();
  }
  function filterDivaCat() {
    const q = (document.getElementById('diva-cat-search').value || '').toLowerCase().trim();
    document.querySelectorAll('#diva-cat-grid .card').forEach(el => {
      const ok1 = _catSt === 'ALL' || el.dataset.status === _catSt;
      const ok2 = !q || el.dataset.search.includes(q);
      el.style.display = (ok1 && ok2) ? 'flex' : 'none';
    });
  }
</script>

<div id="diva-spec-modal" class="spec-modal-backdrop" onclick="if(event.target===this)this.style.display='none'">
  <div class="spec-modal-box">
    <div style="display:flex;justify-content:space-between;align-items:center;padding:14px 18px;background:#09090b;border-bottom:1px solid rgba(255,255,255,0.08)">
      <div style="display:flex;align-items:center;gap:8px">
        <span id="sm-id" style="font-family:monospace;font-size:11.5px;color:#D4D4D8;background:rgba(255,255,255,0.12);padding:3px 8px;border-radius:6px;border:1px solid rgba(255,255,255,0.28)"></span>
        <span id="sm-ver" style="font-family:monospace;font-size:11px;color:#71717a"></span>
      </div>
      <button type="button" onclick="document.getElementById('diva-spec-modal').style.display='none'" style="background:transparent;border:none;color:#a1a1aa;font-size:18px;cursor:pointer;padding:2px 6px">✕</button>
    </div>
    <div style="padding:18px;overflow-y:auto;-webkit-overflow-scrolling:touch;flex:1">
      <h3 id="sm-title" style="margin:0 0 8px;font-size:16px;color:#fff"></h3>
      <p id="sm-desc" style="margin:0 0 14px;font-size:13px;color:#a1a1aa;line-height:1.6"></p>
      
      <div style="font-size:11px;font-family:monospace;color:#D4D4D8;margin-bottom:6px">${isAr ? "القيمة الهندسية وحالات الاستخدام:" : "ENTERPRISE VALUE & USE CASES:"}</div>
      <div id="sm-value" style="padding:10px 12px;border-radius:9px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.2);font-size:12px;color:#e4e4e7;line-height:1.65;margin-bottom:14px"></div>
      <div style="font-size:11px;font-family:monospace;color:#D4D4D8;margin-bottom:6px">${isAr ? "مسار التنفيذ والامتثال:" : "ARCHITECTURE PIPELINE:"}</div>
      <div id="sm-flow" style="padding:10px 12px;border-radius:9px;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.08);font-family:monospace;font-size:11.5px;color:#d4d4d8;margin-bottom:14px"></div>
      <div style="font-size:11px;font-family:monospace;color:#60a5fa;margin-bottom:6px">${isAr ? "نموذج استجابة الحافة المتوقعة (JSON SCHEMA):" : "EXPECTED EDGE CONTRACT (JSON SCHEMA):"}</div>
      <pre id="sm-json" dir="ltr" style="margin:0;padding:12px;border-radius:9px;background:#070709;border:1px solid rgba(255,255,255,0.08);font-size:11.5px;color:#e4e4e7;overflow-x:auto;font-family:monospace"></pre>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:12px 18px;background:#09090b;border-top:1px solid rgba(255,255,255,0.08);gap:10px">
      <span style="font-size:11.5px;color:#a1a1aa">${isAr ? "متاح للتجربة المبكرة للمؤسسات" : "Available for Enterprise Early Access"}</span>
      <a href="/console?lang=${isAr ? 'ar' : 'en'}&earlyAccess=1" style="padding:7px 14px;border-radius:8px;background:#fff;color:#09090b;font-size:12px;font-weight:700;text-decoration:none">${isAr ? "طلب تفعيل مبكر ←" : "Request Early Access →"}</a>
    </div>
  </div>
</div>
<script>
  const _engineDeepSpecs = {
    "TENANT-ISOLATOR-V1": {
      ar: "• عزل صارم لمفاتيح API بين المستأجرين على طبقة الحافة • منع أي تسرب بيانات عابر للحسابات (403 Boundary) • مثالي لمنصات SaaS متعددة الشركات.",
      en: "• Cryptographic tenant-to-key binding at the edge • Zero cross-tenant memory bleed (403 Boundary) • Built for multi-tenant Enterprise SaaS."
    },
    "SOV-ONPREM-V1": {
      ar: "• تشغيل معزول بالكامل داخل مراكز بيانات البنك أو الجهة الحكومية • صفر اتصال خارجي (Zero External Egress) • مزامنة سياسات مشفرة فقط.",
      en: "• Air-gapped deployment inside sovereign or bank data centers • Zero external data egress • Cryptographically signed policy-only updates."
    },
    "TRADE-IBAN-V1": {
      ar: "• مطابقة لحظية لفواتير التجارة الدولية وأرقام الحسابات البنكية (IBAN) • كشف الاحتيال قبل تسوية التحويلات • متوافق مع معيار ISO 20022.",
      en: "• Real-time trade invoice & beneficiary IBAN verification • Blocks wire fraud before settlement • Full ISO 20022 compliance."
    },
    "INSUR-CLAIM-V1": {
      ar: "• اكتشاف المطالبات الطبية المكررة عبر شركات التأمين دون كشف هوية المرضى • التزام كامل بمعايير خصوصية الرعاية الصحية HIPAA.",
      en: "• Cross-insurer duplicate claim detection using zero-knowledge hashes • Full HIPAA privacy protection without exposing patient records."
    },
    "AI-FIREWALL-V1": {
      ar: "• صد هجمات حقن الأوامر (Prompt Injection) وتنقيح البيانات الحساسة في < 12ms • تطبيق ضوابط OWASP LLM Top 10 على نماذج الذكاء الاصطناعي.",
      en: "• Blocks Prompt Injection & redacts PII/secrets in < 12ms • Enforces OWASP LLM Top 10 guardrails on production AI models."
    },
    "AGENT-GUARD-V1": {
      ar: "• وضع حدود إنفاق وصلاحيات حتمية لوكلاء الذكاء الاصطناعي المستقلين • توقيع رقمي لكل قرار تنفيذ (ALLOW/BLOCK) لمنع الأخطاء المالية.",
      en: "• Deterministic spending caps & tool permissions for autonomous AI agents • Cryptographically signed ALLOW/BLOCK execution receipts."
    },
    "ZERO-PII-PROOF-V1": {
      ar: "• معالجة البيانات في الذاكرة اللحظية بدون تخزين حرف واحد (0 Bytes Stored) • إصدار شهادة تدقيق SHA-256 لإثبات امتثال GDPR و HIPAA.",
      en: "• Volatile in-memory processing with 0 Bytes stored • Issues tamper-proof SHA-256 audit receipts for GDPR & HIPAA compliance."
    },
    "KYC-DOC-SEAL-V1": {
      ar: "• ختم وثائق الهوية (KYC/KYB) والعقود الرقمية ببصمة Ed25519 وختم زمني UTC • كشف أي تعديل لاحق على المستندات دون تخزين الأصل.",
      en: "• Seals KYC/KYB documents & contracts with Ed25519 + UTC timestamps • Detects post-signing tampering with zero raw document storage."
    }
  };

  function openDivaSpecModal(btn) {
    const id = btn.dataset.id;
    const scope = btn.dataset.scope;
    const isRtl = document.documentElement.dir === 'rtl';
    const colors = { ai: 'rgba(96,165,250,0.24)', audit: 'rgba(192,132,252,0.24)', fintech: 'rgba(190,24,93,0.32)', infra: 'rgba(255,255,255,0.22)' };
    const box = document.querySelector('.spec-modal-box');
    let glow = box.querySelector('.spec-modal-glow');
    if (!glow) { glow = document.createElement('div'); glow.className = 'spec-modal-glow'; box.prepend(glow); }
    glow.style.background = "radial-gradient(85% 100% at 50% 0%, " + (colors[scope] || colors.infra) + " 0%, transparent 100%)";

    document.getElementById('sm-id').textContent = id;
    document.getElementById('sm-ver').textContent = btn.dataset.ver;
    document.getElementById('sm-title').textContent = btn.dataset.title.replace(/<[^>]*>/g, "");
    document.getElementById('sm-desc').textContent = btn.dataset.desc;
    document.getElementById('sm-flow').textContent = btn.dataset.flow;
    const spec = _engineDeepSpecs[id];
    document.getElementById('sm-value').textContent = spec ? (isRtl ? spec.ar : spec.en) : (isRtl ? "✓ جاهز للتشغيل السيادي المعزول ببصمة Ed25519." : "✓ Ready for sovereign edge execution with Ed25519 attestation.");

    const schema = {
      engine: id,
      scope: scope.toUpperCase(),
      endpoint: "POST https://diva-core.com",
      headers: { "X-Zero-Retention": true, "X-DIVA-Security-Tier": "SOVEREIGN-MAX" },
      attestation: { signing: "Ed25519", hash: "SHA-256", persistedBytes: 0 }
    };
    document.getElementById('sm-json').textContent = JSON.stringify(schema, null, 2);
    document.getElementById('diva-spec-modal').style.display = 'flex';
  }
</script>
</body></html>`;
}
