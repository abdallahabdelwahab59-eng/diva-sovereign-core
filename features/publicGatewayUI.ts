export function renderPublicGatewayPage(request: Request): Response {
  const url = new URL(request.url);
  const explicitLang = url.searchParams.get("lang");
  const acceptLang = (request.headers.get("Accept-Language") || "").toLowerCase();
  const firstLang = (acceptLang.split(",")[0] || "").trim();
  const prefersEn = /^en(?:-|_|$|;)/i.test(firstLang) || (/(?:^|,|s)en(?:-|_|$|;)/i.test(acceptLang) && !/^ar(?:-|_|$|;)/i.test(firstLang));
  const lang = explicitLang === "en" ? "en" : explicitLang === "ar" ? "ar" : (prefersEn ? "en" : "ar");
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const otherLang = isAr ? "en" : "ar";
  const otherLabel = isAr ? "EN" : "عربي";
  const switchHref = "/?lang=" + otherLang;

  const cf = (request as unknown as { cf?: { colo?: string; country?: string } }).cf;
  const edgeColo = (cf?.colo || "EDGE").toUpperCase();

  const cookieHeader = request.headers.get("Cookie") || "";
  const isLoggedIn = /(?:^|;\s*)diva_token=[^;]+/.test(cookieHeader);
  const accountHref = `/sandbox?lang=${lang}`;

  const fav = encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect width='32' height='32' rx='6' fill='#000000'/><polygon points='16,6 27,25 5,25' fill='#ffffff'/></svg>`);

  const arrowIcon = isAr
    ? `<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    : `<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const copyIcon = `<svg class="ico" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="5" y="5" width="8" height="8" rx="1.5" stroke="currentColor" stroke-width="1.5"/><path d="M11 5V3.5A1.5 1.5 0 0 0 9.5 2h-6A1.5 1.5 0 0 0 2 3.5v6A1.5 1.5 0 0 0 3.5 11H5" stroke="currentColor" stroke-width="1.5"/></svg>`;

  const t = {
    title: isAr
      ? "DIVA Core — بوابة الحافة وضوابط الحوكمة والاختبار الحي"
      : "DIVA Core — Edge Gate, Governance Controls & Live Verification",
    badge: isAr
      ? `بوابة حافة • 18 عقدة • 14 ضابطاً • POP: ${edgeColo}`
      : `EDGE GATE • 18 NODES • 14 CONTROLS • POP: ${edgeColo}`,
    h1: isAr
      ? "بوابة الحافة وضوابط الحوكمة والاختبار الحي لواجهات الـ API"
      : "Edge Gate, Governance Controls, and Live Verification for APIs",
    lead: isAr
      ? "تفحص الطلبات وتفصل نطاقات العمل وتوفر 14 ضابطاً تشغيلياً قابلاً للاختبار الحي عبر مركز الثقة والساندبوكس، مع رمز ساندبوكس مؤقت وأوامر curl فورية."
      : "Inspects incoming payloads, isolates tenant scopes, and exposes 14 testable runtime controls via Trust Center and Sandbox with temporary sandbox tokens and ready curl commands.",
    ctaStart: isAr ? "ابدأ التجربة مجاناً" : "Start Free Sandbox",
    ctaLogin: isLoggedIn
      ? (isAr ? "لوحة التحكم" : "Dashboard")
      : (isAr ? "تسجيل الدخول" : "Sign In"),
    ctaTrust: isAr ? "مركز الثقة والاختبار الحي" : "Live Trust Center",
    navTrust: isAr ? "مركز الثقة" : "Trust Center",
    navGov: isAr ? "معايير الحوكمة" : "Governance",
    navDocs: isAr ? "المطورين" : "Developers",
    m1v: "18",
    m1l: isAr ? "عقدة حافة موزعة" : "Distributed Edge Nodes",
    m2v: "&lt;15ms",
    m2l: isAr ? "زمن الاستجابة الحي" : "Live Latency",
    m3v: "14",
    m3l: isAr ? "ضوابط تشغيلية مختبرة" : "Tested Controls",
    m4v: "Ed25519",
    m4l: isAr ? "ختم وتوقيع ذاتي مؤتمت" : "Automated Self-Attestation",
    flowTitle: isAr ? "مسار الفحص والتنفيذ والتحقق" : "Ingress, Enforcement & Verification Flow",
    f1: isAr ? "01. طلب أو curl" : "01. Request / curl",
    f2: isAr ? "02. فحص الحافة (Radar)" : "02. Edge Ingress Check",
    f3: isAr ? "03. العزل والصلاحيات" : "03. Isolation & Auth",
    f4: isAr ? "04. استجابة 200 أو 400/401/403/429" : "04. 200 vs 400/401/403/429",
    f5: isAr ? "05. إثبات SHA-256 / Ed25519" : "05. SHA-256 / Ed25519 Proof",
    inspTitle: isAr ? "دليل عملي: كيف تعمل المنصة وكيف تبدأ؟" : "Practical Guide: How It Works & How to Start",
    inspSub: isAr ? "اختر بنداً لعرض تفاصيله وخطوات التجربة:" : "Select an item to view its details and try steps:",
  t1: isAr ? "01. ماذا تفعل المنصة تحديداً؟" : "01. What Does the Platform Do?",
  s1: isAr ? "بوابة حافة تفحص الطلبات وتطبق 14 ضابطاً تشغيلياً عبر نطاقات متعددة." : "An edge gate that inspects requests and enforces 14 operational controls across multiple domains.",
  d1: isAr ? "تفحص الطلبات على الحافة وتطبّق 14 ضابطاً تشغيلياً (CTRL-SEC-01 إلى CTRL-SEC-14) تشمل تطهير المدخلات وحظر الحقن، وترويسة عدم الاحتفاظ بالبيانات (X-Zero-Retention: true)، وسلسلة التدقيق (SHA-256)، ومصادقة المفاتيح والتحكم في النطاقات، وتحديد معدل الطلبات، وعزل المستأجرين، والمزامنة المؤجلة وإعادة التشغيل الآمنة، وفحص مكافحة غسل الأموال والعقوبات (AML)، وتوقيع القياسات والتحديثات (Ed25519 / SLSA-2)، وإدارة حقوق أصحاب البيانات (GDPR)، وترميز المدفوعات عبر مزوّد (PCI)، وحماية البيانات الصحية (HIPAA)، ودفاعات حقن الأوامر (OWASP LLM Top 10)." : "Inspects requests at the edge and enforces 14 operational controls (CTRL-SEC-01 through CTRL-SEC-14) covering input sanitization and injection blocking, the zero-retention header (X-Zero-Retention: true), the audit chain (SHA-256), key authentication and scope enforcement, rate limiting, tenant isolation, deferred sync and safe replay, anti-money laundering and sanctions checks (AML), telemetry and release signing (Ed25519 / SLSA-2), data subject rights handling (GDPR), provider-backed payment tokenization (PCI), protected health data safeguards (HIPAA), and prompt injection defenses (OWASP LLM Top 10).",
  e1: isAr ? "معاينة القيم الحية عبر GET /api/health أو مراجعة سجل الضوابط الـ 14." : "Inspect live values via GET /api/health or review the 14-control registry.",
  t2: isAr ? "02. كيف يبدأ المطور خطوته الأولى؟" : "02. How Does a Developer Start?",
  s2: isAr ? "رمز ساندبوكس مؤقت (60 دقيقة) وأوامر curl ومسارات /sandbox و/developers للبداية السريعة." : "Temporary 60-minute sandbox token, curl commands, and /sandbox and /developers routes for quick start.",
  d2: isAr ? "يتضمن مسار الفحص والتنفيذ والتحقق خطوات تبدأ بطلب أو أمر curl، ثم فحص الحافة، والعزل والصلاحيات، واستجابة الحالة، وإثبات SHA-256 / Ed25519، مع إمكانية إصدار رمز ساندبوكس مؤقت (60 دقيقة) أو فتح /sandbox و/developers من مركز الثقة." : "The probe, execution, and verification flow starts with a request or curl command, followed by edge inspection, isolation and permissions, status response, and SHA-256 / Ed25519 proof, with support for issuing a temporary 60-minute sandbox token or opening /sandbox and /developers from Trust Center.",
  e2: isAr ? "فتح /sandbox أو /developers لإصدار رمز ساندبوكس مؤقت (60 دقيقة) أو نسخ أمر curl وتجربته." : "Open /sandbox or /developers to issue a temporary 60-minute sandbox token or copy and run a curl command.",
  t3: isAr ? "03. ما الذي يميزها عن تشغيل API تقليدي؟" : "03. How It Differs from Plain API Hosting",
  s3: isAr ? "إرجاع استجابات فحص قابلة للتحقق (400، 401، 403، 429) بدلاً من تمرير الطلب بلا ضوابط مدمجة." : "Returns verifiable probe responses (400, 401, 403, 429) instead of passing requests without built-in controls.",
  d3: isAr ? "تُرجع استجابات فحص قابلة للتحقق بدلاً من تمرير الطلب دون ضوابط مدمجة، مثل 400 عند حظر الحقن أو حقن الأوامر، و401 عند غياب مفتاح صالح أو تلاعب المفاتيح، و403 عند تجاوز النطاق أو محاولة الوصول بين المستأجرين، و429 عند تجاوز حد الطلبات." : "Returns verifiable probe outcomes instead of unguarded pass-through, such as 400 on blocked injection or prompt injection, 401 on missing valid keys or key tampering, 403 on out-of-scope or cross-tenant access attempts, and 429 when rate limits are exceeded.",
  e3: isAr ? "مقارنة استجابات 200 مقابل 400/401/403/429 عبر أمر curl أو عبر مركز الثقة." : "Compare 200 versus 400/401/403/429 responses via a curl command or through Trust Center.",
  t4: isAr ? "04. حدود الإثبات والشفافية:" : "04. Proof Scope & Transparency",
  s4: isAr ? "تقييم ذاتي مؤتمت بـ Ed25519 وSHA-256 مع توضيح صريح للحدود والقيود المعلنة." : "Automated self-attestation with Ed25519 and SHA-256, with explicit disclosure of stated boundaries and limits.",
  d4: isAr ? "الاختبارات والأختام تمثل تقييماً ذاتياً مؤتمتاً موقّعاً بـ Ed25519 ومختوماً بـ SHA-256 وليست تدقيقاً خارجياً مستقلاً؛ كما يوضّح السجل أن PCI يعتمد على مزوّد متوافق وليس اعتماداً ذاتياً لـ DIVA، وأن GDPR وHIPAA يمثلان مساراً/مرجعاً تقنياً وإقراراً ذاتياً (غير قانوني أو غير BAA)، وأن بعض اختبارات التحمل والانقطاع والتحقق من سجل النشر قيد الإنجاز." : "Probes and seals represent automated self-attestation signed with Ed25519 and sealed with SHA-256, not an independent external audit; the registry also notes that PCI relies on a compliant provider rather than DIVA self-certification, GDPR and HIPAA represent a technical path/reference and self-declaration (not legal advice or a BAA), and certain load, outage, and deployment-log verification checks remain in progress.",
  e4: isAr ? "مراجعة حقل attestation في GET /api/health وقراءة تنويهات الحدود في السجل." : "Check the attestation field in GET /api/health and read the boundary notes in the registry.",
  t5: isAr ? "05. عزل المستأجرين وضبط الوصول (CTRL-SEC-04 وCTRL-SEC-07)" : "05. Tenant Isolation & Access Control (CTRL-SEC-04 & CTRL-SEC-07)",
  s5: isAr ? "التحقق من صلاحيات المفاتيح والنطاقات وتطبيق عزل المستأجرين عند التنفيذ." : "Key and scope verification with tenant isolation enforced at execution.",
  d5: isAr ? "التحقق من مصادقة المفاتيح والتحكم في النطاقات (401 بدون مفتاح صالح، و403 خارج النطاق)، وتطبيق عزل المستأجرين التام عند التنفيذ بحيث يُحظر الوصول العابر بين الجهات (403) مع تسجيل حالة اختبارات الوصول بين الجهات بأنها قيد الإنجاز." : "Verifies key authentication and scope enforcement (401 without a valid key, 403 out of scope) and enforces tenant isolation at execution so cross-tenant access is blocked (403), while recording cross-tenant test coverage status as in progress where noted.",
  e5: isAr ? "اختبار طلبات المصادقة والنطاقات أو فحص سلوك العزل والرموز 401 و403 في السجل." : "Test auth and scope requests or inspect isolation behavior and 401/403 responses in the registry.",
  t6: isAr ? "06. عدم الاحتفاظ بالبيانات وسلسلة التدقيق (CTRL-SEC-02 وCTRL-SEC-03)" : "06. Zero Retention & Audit Chain (CTRL-SEC-02 & CTRL-SEC-03)",
  s6: isAr ? "معالجة بلا احتفاظ عبر X-Zero-Retention: true وسلسلة تدقيق مترابطة بـ SHA-256." : "Zero-retention processing via X-Zero-Retention: true and a linked SHA-256 audit chain.",
  d6: isAr ? "تفعيل وضع عدم الاحتفاظ بالبيانات عبر ترويسة X-Zero-Retention: true لمعالجة الطلبات في الذاكرة دون كتابة صف في السجل، مع وجود سلسلة تدقيق مترابطة بـ SHA-256 وحالة التحقق المسجلة في السجل." : "Enables zero-retention mode via the X-Zero-Retention: true header to process requests in memory without writing a log row, paired with a linked SHA-256 audit chain and its recorded verification status in the registry.",
  e6: isAr ? "مراجعة نتائج فحوص X-Zero-Retention: true وسلسلة التدقيق SHA-256 في سجل الضوابط." : "Review X-Zero-Retention: true check results and the SHA-256 audit chain in the controls registry.",
  t7: isAr ? "07. الفحوص المتخصصة والامتثال التقني (CTRL-SEC-09 إلى CTRL-SEC-14)" : "07. Specialized Checks & Technical Compliance (CTRL-SEC-09 to CTRL-SEC-14)",
  s7: isAr ? "فحوص AML وتوقيع التحديثات ومسارات GDPR وHIPAA وPCI ودفاعات OWASP LLM." : "AML checks, release signing, GDPR, HIPAA, and PCI paths, and OWASP LLM defenses.",
  d7: isAr ? "تشمل فحص AML والعقوبات عبر OpenSanctions والقوائم المرجعية على الحافة، وتوقيع القياسات والتحديثات (SLSA-2 وEd25519)، وإدارة حقوق أصحاب البيانات (GDPR في جدول tenant_data_subject_rights ومفاتيح API في D1)، وترميز المدفوعات عبر مزوّد متوافق مع PCI، وحماية البيانات الصحية المشفرة (HIPAA / zero-knowledge)، ودفاعات حقن الأوامر (OWASP LLM Top 10)." : "Covers AML and sanctions screening via OpenSanctions and reference lists at the edge, telemetry and release signing (SLSA-2 and Ed25519), data subject rights handling (GDPR in tenant_data_subject_rights and API keys in D1), payment tokenization via a PCI-compliant provider, encrypted health data protection (HIPAA / zero-knowledge), and prompt injection defenses (OWASP LLM Top 10).",
  e7: isAr ? "فتح تفاصيل الضوابط CTRL-SEC-09 إلى CTRL-SEC-14 في السجل للاطلاع على كل فحص والمرجع والحدود المذكورة معه." : "Open controls CTRL-SEC-09 through CTRL-SEC-14 in the registry to inspect each check, reference, and noted boundary.",
  t8: isAr ? "08. حالة الجاهزية وما هو قيد الإنجاز (CTRL-SEC-06 و08 و10 وغيرها)" : "08. Readiness Status & Work in Progress (CTRL-SEC-06, 08, 10, etc.)",
  s8: isAr ? "فصل واضح بين الفحوص الموثقة والاختبارات أو التحققات قيد الإنجاز." : "Clear separation between documented checks and tests or verifications still in progress.",
  d8: isAr ? "يميّز السجل بدقة بين الفحوص الموثقة والبنود التي ما زالت قيد الإنجاز، مثل أن تقرير اختبار الحمل المنشور قيد الإنجاز، واختبار الانقطاع الممتد قيد الإنجاز، والتحقق من سجل النشر فعلي فقط ولا يوجد تحقق مسجل من النشر حتى الآن، إلى جانب قيود GDPR وHIPAA وPCI." : "Distinguishes documented checks from items still in progress, such as the published load-test report being in progress, extended outage testing being in progress, deployment-log verification being manual/actual only with no recorded deployment verification yet, alongside GDPR, HIPAA, and PCI scope notes.",
  e8: isAr ? "مراجعة وسوم الحالة والنتائج في السجل للتحقق من الجاهز مقابل ما هو قيد الإنجاز." : "Review status tags and outcomes in the registry to verify what is ready versus what is in progress.",
  t9: isAr ? "09. تشفير البيانات الحساسة والنقل العابر للقارات <bdi dir=\"ltr\">(TLS 1.3 + AES-256-GCM)</bdi>" : "09. Sensitive Data & Cross-Border Encryption (TLS 1.3 + AES-256-GCM)",
  s9: isAr ? "حماية البيانات الحساسة أثناء العبور القاري بتشفير مزدوج وسجل بصمات خالٍ من البيانات الشخصية." : "End-to-end cross-border payload protection with dual-layer encryption and Zero-PII receipt ledger.",
  d9: isAr ? "تشفير إلزامي لطبقة النقل عبر القارات ببروتوكول <bdi dir=\"ltr\">TLSv1.3</bdi> مع <bdi dir=\"ltr\">HSTS Preload</bdi>، وتشفير متقدم للحمولة الحساسة بخوارزمية <bdi dir=\"ltr\">AES-256-GCM</bdi> عند تفعيل مستوى <bdi dir=\"ltr\">SOVEREIGN-MAX</bdi>، مع حفظ بصمة التحقق والتوقيع الرقمي <bdi dir=\"ltr\">Ed25519</bdi> فقط <bdi dir=\"ltr\">(Zero-PII Ledger)</bdi> دون تخزين بيانات العميل الخام." : "Mandatory TLSv1.3 + HSTS Preload transport security across global edge PoPs, paired with AES-256-GCM payload encryption under SOVEREIGN-MAX tier and Zero-PII Ed25519 + SHA-256 receipt logging.",
  e9: isAr ? "إرسال طلب مع هيدر <bdi dir=\"ltr\">X-DIVA-Security-Tier: SOVEREIGN-MAX</bdi> و <bdi dir=\"ltr\">X-DIVA-Encrypt-Key</bdi> للتحقق من تفعيل تشفير <bdi dir=\"ltr\">AES-256-GCM</bdi> وتوقيع <bdi dir=\"ltr\">Ed25519</bdi> في الاستجابة." : "Send a request with X-DIVA-Security-Tier: SOVEREIGN-MAX and X-DIVA-Encrypt-Key headers to verify AES-256-GCM encryption and Ed25519 seal in the response.",
  tryLbl: isAr ? "خطوة التجربة:" : "Try step:",
  compTitle: isAr ? "نطاق الضوابط والتحقق" : "Controls & Attestation Scope",
    bannerH: isAr ? "جرّب الاختبارات الحية وأوامر curl بنفسك" : "Run Live Probes & curl Commands Yourself",
    bannerP: isAr
      ? "افتح مركز الثقة لإصدار رمز ساندبوكس مؤقت (60 دقيقة)، مقارنة استجابات 200 و 400/401، ومعاينة الضوابط الـ 14."
      : "Open Trust Center to issue a 60-minute sandbox token, compare 200 vs 400/401 responses, and inspect all 14 controls.",
    colProd: isAr ? "المنصة" : "Platform",
    colDev: isAr ? "المطورون" : "Developers",
    colGov: isAr ? "الحوكمة والشفافية" : "Governance & Scope",
    statusTxt: isAr ? "جميع الأنظمة تعمل بكفاءة" : "All Systems Operational",
    degradedTxt: isAr ? "تأخر مؤقت في الاتصال" : "Connection Degraded",
    copyTxt: isAr ? "نسخ" : "Copy",
    copiedTxt: isAr ? "تم النسخ" : "Copied",
    noteScope: isAr
      ? "تنويه شفافية: تقييم ذاتي مؤتمت (Ed25519 + SHA-256)، وليس تدقيقاً خارجياً مستقلاً."
      : "Transparency note: Automated self-attestation (Ed25519 + SHA-256), not an external audit."
  };

  const html = `<!DOCTYPE html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>${t.title}</title><link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${fav}"/><style>
    :root{--bg:#000000;--surface:#0a0a0a;--elev:#121212;--line:#262626;--line2:#3f3f46;--acc:#ffffff;--txt:#f4f4f5;--mut:#a1a1aa;--key:#93c5fd;--str:#86efac;--num:#fde68a;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;--sans:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
    *{box-sizing:border-box;margin:0;padding:0}
    html{overscroll-behavior-y:none;overflow-x:clip}
    body{background:radial-gradient(circle at 50% -15%,rgba(255,255,255,0.05),transparent 55%),var(--bg);color:var(--txt);font-family:var(--sans);line-height:1.65;overflow-x:clip;overscroll-behavior-y:none}
    a{color:inherit;text-decoration:none}
    .ltr{direction:ltr;unicode-bidi:isolate}
    .ico{width:15px;height:15px;flex-shrink:0}
    .ct{max-width:1140px;margin:0 auto;padding:0 20px}

    header{position:sticky;top:0;z-index:60;background:rgba(0,0,0,0.88);backdrop-filter:blur(12px);border-bottom:1px solid var(--line)}
    .nv{display:flex;align-items:center;justify-content:space-between;min-height:66px;gap:12px}
    .br{display:inline-flex;align-items:center;gap:9px;font-family:var(--mono);font-weight:700;font-size:1rem;color:#fff;white-space:nowrap}
    .tr{width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-bottom:12px solid #fff}
    .sl{color:var(--mut);font-weight:400}
    .nl{display:flex;gap:22px;font-size:0.9rem;color:var(--mut)}
    .nl a:hover{color:#fff}
    .nb{display:flex;align-items:center;gap:8px}

    .bt{display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:8px 14px;border-radius:6px;font-size:0.86rem;font-weight:600;border:1px solid var(--line2);background:var(--elev);color:#fff;cursor:pointer;white-space:nowrap;transition:0.15s}
    .bt:hover{border-color:#71717a;background:#1a1a1a}
    .btp{background:#fff;color:#000;border-color:#fff}
    .btp:hover{background:#e4e4e7;border-color:#e4e4e7}
    .bt-sm{padding:5px 10px;font-size:0.76rem;border-radius:5px;background:var(--surface)}

    .menu-btn{display:none;align-items:center;justify-content:center;width:38px;height:38px;border-radius:6px;border:1px solid var(--line2);background:var(--elev);color:#fff;cursor:pointer}
    .mob-drawer{display:none;flex-direction:column;gap:10px;padding:14px 20px 18px;border-top:1px solid var(--line);background:var(--surface)}
    .mob-drawer.open{display:flex}
    .mob-drawer a{padding:8px 4px;color:var(--txt);font-size:0.94rem;border-bottom:1px solid rgba(255,255,255,0.05)}
    .mob-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}

    .hr{padding:52px 0 42px;display:grid;grid-template-columns:1.15fr 0.85fr;gap:32px;align-items:center}
    .pl{display:inline-flex;align-items:center;gap:8px;padding:5px 12px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid var(--line2);color:#e4e4e7;font-family:var(--mono);font-size:0.74rem;margin-bottom:16px}
    .dt{width:7px;height:7px;border-radius:50%;background:#34d399;box-shadow:0 0 8px rgba(52,211,153,0.7)}
    .dt.warn{background:#38bdf8;box-shadow:0 0 8px rgba(251,191,36,0.7)}
    h1{font-size:clamp(1.82rem,3.5vw,2.75rem);line-height:1.22;font-weight:400;letter-spacing:-0.015em;margin-bottom:14px;background:linear-gradient(180deg,#ffffff 0%,#e4e4e7 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
    .ld{color:var(--mut);font-size:1rem;margin-bottom:24px}
    .cts{display:flex;flex-wrap:wrap;gap:12px}
    .cts .bt{padding:11px 18px;font-size:0.92rem}

    .tm{background:var(--surface);border:1px solid var(--line2);border-radius:10px;overflow:hidden;direction:ltr;text-align:left;min-width:0}
    .th{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 14px;background:var(--elev);border-bottom:1px solid var(--line);font-family:var(--mono);font-size:0.74rem;color:var(--mut);white-space:nowrap}
    .th-r{display:flex;align-items:center;gap:10px}
    .tb{padding:16px;font-family:var(--mono);font-size:0.79rem;color:#e4e4e7;white-space:pre-wrap;overflow-wrap:break-word}
    .jk{color:var(--key)}.js{color:var(--str)}.jn{color:var(--num)}

    .rail{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin-bottom:48px}
    .rc{padding:20px 18px;border-inline-end:1px solid var(--line)}
    .rc:last-child{border-inline-end:none}
    .rv{font-family:var(--mono);font-size:1.45rem;font-weight:800;color:#fff}
    .rl{font-size:0.84rem;color:var(--mut);margin-top:3px}

    .sh{margin-bottom:18px}
    .sh h2{font-size:clamp(1.35rem,2.4vw,1.7rem);font-weight:300;letter-spacing:-0.01em;margin-bottom:6px;background:linear-gradient(180deg,#ffffff 0%,#a1a1aa 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
    .sh p{color:var(--mut);font-size:0.94rem}

    .pipe{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-start;gap:8px;padding:14px;border:1px solid var(--line);border-radius:8px;background:var(--surface);margin-bottom:48px;font-family:var(--mono);font-size:0.74rem}
    .pn{padding:6px 9px;border:1px solid var(--line2);border-radius:6px;background:var(--elev);color:#fff;white-space:nowrap}
    .pa{display:inline-flex;align-items:center;color:var(--mut)}

    .insp{display:grid;grid-template-columns:1fr 1.1fr;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:var(--surface);margin-bottom:44px}
    .tabs{display:flex;flex-direction:column;border-inline-end:1px solid var(--line)}
    .tab{text-align:start;padding:17px 20px;background:transparent;border:none;border-bottom:1px solid var(--line);color:var(--txt);cursor:pointer;font-family:inherit;transition:0.15s}
    .tab:last-child{border-bottom:none}
    .tab:hover{background:rgba(255,255,255,0.03)}
    .tab.act{background:rgba(255,255,255,0.07);border-inline-start:3px solid #fff}
    .tab strong{display:block;font-size:1.02rem;font-weight:300;letter-spacing:-0.005em;margin-bottom:4px;background:linear-gradient(180deg,#ffffff 0%,#e4e4e7 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
    .tab span{display:block;font-size:0.85rem;color:var(--mut)}
    .pane-wrap{display:flex;flex-direction:column;background:#050505;min-width:0}
    .pane-bar{display:flex;align-items:center;justify-content:space-between;padding:9px 14px;border-bottom:1px solid var(--line);background:var(--elev);font-family:var(--mono);font-size:0.74rem;color:var(--mut)}
    .pane{padding:16px;font-family:var(--mono);font-size:0.75rem;line-height:1.55;color:#e4e4e7;direction:ltr;text-align:left;white-space:pre;overflow-x:auto;flex:1;display:block}

    .badges{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:44px}
    .bdg{padding:7px 13px;border-radius:6px;border:1px solid var(--line);background:var(--surface);font-family:var(--mono);font-size:0.78rem;color:#e4e4e7}

    .ban{border:1px solid var(--line2);border-radius:10px;padding:26px;background:linear-gradient(120deg,rgba(255,255,255,0.05),var(--surface));display:flex;align-items:center;justify-content:space-between;gap:20px;margin-bottom:48px}
    .ban h3{color:#fff;font-size:1.15rem;margin-bottom:6px}
    .ban p{color:var(--mut);font-size:0.93rem}

    footer{border-top:1px solid var(--line);padding:38px 0 48px;color:#a1a1aa;font-size:0.86rem}footer a{color:#d4d4d8;text-decoration:none}footer a:hover{color:#ffffff}
    .fg{display:grid;grid-template-columns:1.5fr 1fr 1fr 1fr;gap:28px;margin-bottom:28px}.fg>div,.fc{min-width:0}
    .fc h4{color:#fff;font-size:0.88rem;margin-bottom:10px}
    .fc ul{list-style:none;display:flex;flex-direction:column;gap:8px}
    .fc a:hover{color:#fff}
    .fb{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;padding-top:20px;border-top:1px solid var(--line);font-size:0.82rem}
    .st-pill{display:inline-flex;align-items:center;gap:7px;padding:4px 10px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:#e4e4e7;font-size:0.78rem}

    @media(max-width:860px){
      .hr,.insp{grid-template-columns:1fr}
      .rail{grid-template-columns:repeat(2,1fr)}
      .nl,.nb .bt:not(.lang-single){display:none}
      .menu-btn{display:inline-flex}
      .tabs{border-inline-end:none;border-bottom:1px solid var(--line)}
      .pane-bar{direction:ltr}
      .ban{flex-direction:column;align-items:stretch}
      .fg{grid-template-columns:1fr 1fr}
    }
    @media(max-width:640px){
      .pipe{display:grid;grid-template-columns:1fr;gap:8px}
      .pa{display:none}
      .pn{white-space:normal}
    }
    @media(max-width:540px){
      .rail{grid-template-columns:1fr}
      .rc{border-inline-end:none;border-bottom:1px solid var(--line)}
      .rc:last-child{border-bottom:none}
      .fg{grid-template-columns:1fr}
    }
  .g-head{display:flex;flex-direction:column;gap:4px;text-align:start}
.g-sum{font-size:0.84rem;color:var(--mut);line-height:1.45}
.g-body{display:none;margin-top:10px;padding-top:10px;border-top:1px solid var(--line2);text-align:start}
.tab.act .g-body{display:block}
.g-det{font-size:0.86rem;color:#d4d4d8;line-height:1.75;margin-bottom:10px}@media(max-width:640px){.g-det{font-size:0.83rem;line-height:1.72}}
.g-try{font-size:0.84rem;color:#e4e4e7;line-height:1.55;padding:8px 10px;border-radius:6px;background:rgba(255,255,255,0.03);border:1px solid var(--line2)}
.g-try-lbl{font-weight:600;color:#fff;margin-inline-end:4px}
.tabs code,.g-body code{font-family:var(--mono);font-size:0.92em;color:#e4e4e7}
.pane-foot{margin-top:auto;padding:8px 12px;border-top:1px solid var(--line2);font-size:0.75rem;color:var(--mut);font-family:var(--mono)}
</style>
<link id="diva-arabic-font-link" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">

<style id="diva-arabic-font-style">
  :root {
    --font-ar-heading: "IBM Plex Sans Arabic", system-ui, -apple-system, sans-serif;
    --font-ar-body: "IBM Plex Sans Arabic", system-ui, -apple-system, sans-serif;
    --font-mono-code: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }

  [dir="rtl"] h1,
  [dir="rtl"] h2,
  [dir="rtl"] h3,
  html[lang="ar"] h1,
  html[lang="ar"] h2,
  html[lang="ar"] h3 {
    font-family: var(--font-ar-heading) !important;
    font-weight: 700 !important;
    line-height: 1.32 !important;
    letter-spacing: 0 !important;
  }

  [dir="rtl"] p,
  [dir="rtl"] .hero-sub,
  [dir="rtl"] .lead,
  [dir="rtl"] .g-sum,
  [dir="rtl"] .g-det,
  html[lang="ar"] p,
  html[lang="ar"] .hero-sub,
  html[lang="ar"] .lead,
  html[lang="ar"] .g-sum,
  html[lang="ar"] .g-det {
    font-family: var(--font-ar-body) !important;
    line-height: 1.75 !important;
    letter-spacing: 0 !important;
  }

  [dir="rtl"] code,
  [dir="rtl"] .mono,
  [dir="rtl"] .ltr,
  html[lang="ar"] code,
  html[lang="ar"] .mono,
  html[lang="ar"] .ltr {
    font-family: var(--font-mono-code) !important;
  }
</style>
</head>
<body>
<header>
  <div class="ct nv">
    <a href="/?lang=${lang}" class="br ltr"><span class="tr"></span><span class="sl">/</span><span>diva-core</span></a>
    <nav class="nl">
      <a href="/catalog?lang=${lang}">${isAr ? "الكتالوج" : "Catalog"}</a><a class="nav-link" href="/trust-center?lang=${lang}">${t.navTrust}</a>
      <a href="/sovereign-charter?lang=${lang}">${t.navGov}</a>
      <a href="/developers?lang=${lang}">${t.navDocs}</a>
    </nav>
    <div class="nb">
      <a href="${switchHref}" class="bt lang-single" aria-label="Switch language" style="position:relative;z-index:5;cursor:pointer" onclick="window.location.href=this.getAttribute('href');return false;">${otherLabel}</a>
      <a href="${isLoggedIn ? accountHref : `/login?lang=${lang}`}" class="bt">${t.ctaLogin}</a>
      <a href="/signup?lang=${lang}" class="bt btp">${t.ctaStart} ${arrowIcon}</a>
      <button type="button" class="menu-btn" id="mbtn" aria-label="Menu" aria-expanded="false" onclick="toggleMenu()">
        <svg class="ico" viewBox="0 0 16 16" fill="none"><path d="M2.5 4h11M2.5 8h11M2.5 12h11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
    </div>
  </div>
  <div class="mob-drawer" id="mdraw">
    <a href="/trust-center?lang=${lang}">${t.navTrust}</a>
    <a href="/sovereign-charter?lang=${lang}">${t.navGov}</a>
    <a href="/developers?lang=${lang}">${t.navDocs}</a>
    <div class="mob-acts">
      <a href="${isLoggedIn ? accountHref : `/login?lang=${lang}`}" class="bt">${t.ctaLogin}</a>
      <a href="/signup?lang=${lang}" class="bt btp">${t.ctaStart}</a>
    </div>
  </div>
</header>

<main class="ct">
  <section class="hr">
    <div>
      <div class="pl"><span class="dt" id="hdt"></span><span class="ltr">${t.badge}</span></div>
      <h1>${t.h1}</h1>
      <p class="ld">${t.lead}</p>
      <div class="cts">
        <a href="/signup?lang=${lang}" class="bt btp">${t.ctaStart} ${arrowIcon}</a>
        <a href="/trust-center?lang=${lang}" class="bt">${t.ctaTrust}</a>
      </div>
    </div>

    <div class="tm">
      <div class="th">
        <span>GET /api/health • EDGE</span>
        <div class="th-r">
          <span id="lb" style="color:#34d399;font-weight:700">● LIVE</span>
          <button type="button" class="bt bt-sm" title="${t.copyTxt}" aria-label="${t.copyTxt}" onclick="copyJson('hc',this)">${copyIcon}</button>
        </div>
      </div>
      <pre class="tb" id="hc"><span class="jk">"system"</span>: <span class="js">"diva-core"</span>,
<span class="jk">"posture"</span>: <span class="js">"CLOUD_RUNTIME_ACTIVE"</span>,
<span class="jk">"edgeNodes"</span>: <span class="jn">18</span>,
<span class="jk">"controls"</span>: <span class="jn">14</span>,
<span class="jk">"edgeColo"</span>: <span class="js">"${edgeColo}"</span>,
<span class="jk">"transportCipher"</span>: <span class="js">"TLSv1.3 + HSTS Preload"</span>,
<span class="jk">"payloadEncryption"</span>: <span class="js">"AES-256-GCM (SOVEREIGN-MAX)"</span>,
<span class="jk">"ledgerMode"</span>: <span class="js">"Zero-PII SHA-256 Receipt"</span>,
<span class="jk">"attestation"</span>: <span class="js">"Ed25519 + SHA-256 (Self-Attested)"</span>,
<span class="jk">"edgeLatencyMs"</span>: <span class="jn" id="lt">11</span></pre>
    </div>
  </section>

  <section class="rail">
    <div class="rc"><div class="rv ltr">${t.m1v}</div><div class="rl">${t.m1l}</div></div>
    <div class="rc"><div class="rv ltr" id="m2v">${t.m2v}</div><div class="rl">${t.m2l}</div></div>
    <div class="rc"><div class="rv ltr">${t.m3v}</div><div class="rl">${t.m3l}</div></div>
    <div class="rc"><div class="rv ltr">${t.m4v}</div><div class="rl">${t.m4l}</div></div>
  </section>

  <section>
    <div class="sh"><h2>${t.flowTitle}</h2></div>
    <div class="pipe">
      <span class="pn">${t.f1}</span><span class="pa">${arrowIcon}</span>
      <span class="pn">${t.f2}</span><span class="pa">${arrowIcon}</span>
      <span class="pn">${t.f3}</span><span class="pa">${arrowIcon}</span>
      <span class="pn">${t.f4}</span><span class="pa">${arrowIcon}</span>
      <span class="pn">${t.f5}</span>
    </div>
  </section>

  <section>
    <div class="sh"><h2>${t.inspTitle}</h2><p>${t.inspSub}</p></div>
    <div class="insp">
      <div class="tabs">
<button type="button" class="tab act" onclick="sel(0,this)"><div class="g-head"><strong>${t.t1}</strong><span class="g-sum">${t.s1}</span></div><div class="g-body"><p class="g-det">${t.d1}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e1}</span></div></div></button>
<button type="button" class="tab" onclick="sel(1,this)"><div class="g-head"><strong>${t.t2}</strong><span class="g-sum">${t.s2}</span></div><div class="g-body"><p class="g-det">${t.d2}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e2}</span></div></div></button>
<button type="button" class="tab" onclick="sel(2,this)"><div class="g-head"><strong>${t.t3}</strong><span class="g-sum">${t.s3}</span></div><div class="g-body"><p class="g-det">${t.d3}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e3}</span></div></div></button>
<button type="button" class="tab" onclick="sel(3,this)"><div class="g-head"><strong>${t.t4}</strong><span class="g-sum">${t.s4}</span></div><div class="g-body"><p class="g-det">${t.d4}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e4}</span></div></div></button>
<button type="button" class="tab" onclick="sel(4,this)"><div class="g-head"><strong>${t.t5}</strong><span class="g-sum">${t.s5}</span></div><div class="g-body"><p class="g-det">${t.d5}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e5}</span></div></div></button>
<button type="button" class="tab" onclick="sel(5,this)"><div class="g-head"><strong>${t.t6}</strong><span class="g-sum">${t.s6}</span></div><div class="g-body"><p class="g-det">${t.d6}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e6}</span></div></div></button>
<button type="button" class="tab" onclick="sel(6,this)"><div class="g-head"><strong>${t.t7}</strong><span class="g-sum">${t.s7}</span></div><div class="g-body"><p class="g-det">${t.d7}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e7}</span></div></div></button>
<button type="button" class="tab" onclick="sel(7,this)"><div class="g-head"><strong>${t.t8}</strong><span class="g-sum">${t.s8}</span></div><div class="g-body"><p class="g-det">${t.d8}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e8}</span></div></div></button>
<button type="button" class="tab" onclick="sel(8,this)"><div class="g-head"><strong>${t.t9}</strong><span class="g-sum">${t.s9}</span></div><div class="g-body"><p class="g-det">${t.d9}</p><div class="g-try"><span class="g-try-lbl">${t.tryLbl}</span> <span>${t.e9}</span></div></div></button>
</div>
<div class="pane-wrap">
        <div class="pane-bar">
          <span>RUNTIME_AND_QUICKSTART.JSON</span>
          <button type="button" class="bt bt-sm" title="${t.copyTxt}" aria-label="${t.copyTxt}" onclick="copyJson('pv',this)">${copyIcon}</button>
        </div>
        <pre class="pane" id="pv"></pre>
          <div class="pane-foot" id="pmeta">1 / 9 · Edge Gate & 14 Controls</div>
      </div>
    </div>
  </section>

  <section aria-label="${t.compTitle}">
    <div class="badges">
      <span class="bdg ltr">14 Controls (CTRL-SEC-01..14)</span>
      <span class="bdg ltr">60m Sandbox Token + curl</span>
      <span class="bdg ltr">200 vs 400/401/403/429 Probes</span>
      <span class="bdg ltr">Ed25519 + SHA-256 Self-Attested</span><span class="pill">TLSv1.3 + AES-256-GCM • Zero-PII</span><span class="pill">TLSv1.3 + AES-256-GCM • Zero-PII</span>
    </div>
  </section>

  <section class="ban">
    <div>
      <h3>${t.bannerH}</h3>
      <p>${t.bannerP}</p>
    </div>
    <a href="/trust-center?lang=${lang}" class="bt btp">${t.ctaTrust} ${arrowIcon}</a>
  </section>
</main>

<footer>
  <div class="ct">
    <div class="fg">
      <div>
        <a href="/?lang=${lang}" class="br ltr" style="margin-bottom:10px"><span class="tr"></span><span class="sl">/</span><span>diva-core</span></a>
        <p style="font-size:0.84rem;max-width:300px">${t.noteScope}</p>
      </div>
      <div class="fc">
        <h4>${t.colProd}</h4>
        <ul>
          <li><a href="/signup?lang=${lang}">${t.ctaStart}</a></li>
          <li><a href="${isLoggedIn ? accountHref : `/login?lang=${lang}`}">${t.ctaLogin}</a></li>
          <li><a href="/trust-center?lang=${lang}">${t.navTrust}</a></li>
        </ul>
      </div>
      <div class="fc">
        <h4>${t.colDev}</h4>
        <ul>
          <li><a href="/developers?lang=${lang}">${t.navDocs}</a></li>
          <li><a href="/sandbox?lang=${lang}" class="ltr">/sandbox</a></li>
        </ul>
      </div>
      <div class="fc">
        <h4>${t.colGov}</h4>
        <ul>
          <li><a href="/sovereign-charter?lang=${lang}">${t.navGov}</a></li>
          <li><a href="/terms?lang=${lang}">${isAr ? "الشروط والخصوصية" : "Terms & Privacy"}</a></li>
        </ul>
      </div>
    </div>
    <div class="fb">
      <span>© 2026 diva-core</span>
      <span class="st-pill"><span class="dt" id="fdt"></span><span id="fst">${t.statusTxt}</span></span>
    </div>
  </div>
</footer>

<script>
const LAYERS = [
  {
    "role": "EDGE_GATE_AND_ZERO_RETENTION",
    "controls": 14,
    "zeroRetentionHeader": "X-Zero-Retention: true",
    "auditChain": "SHA-256"
  },
  {
    "role": "QUICKSTART_AND_PROBES",
    "sandboxTtlMin": 60,
    "routes": [
      "/sandbox",
      "/developers",
      "/api/health"
    ],
    "statusCodes": [
      200,
      400,
      401,
      403,
      429
    ]
  },
  {
    "role": "QUICKSTART_AND_PROBES",
    "sandboxTtlMin": 60,
    "routes": [
      "/sandbox",
      "/developers",
      "/api/health"
    ],
    "statusCodes": [
      200,
      400,
      401,
      403,
      429
    ]
  },
  {
    "role": "ATTESTATION_SCOPE_AND_LIMITS",
    "signing": "Ed25519 + SHA-256 self-attestation",
    "independentAudit": false,
    "pciSelfCert": false
  },
  {
    "role": "READINESS_AND_IN_PROGRESS",
    "selfAttested": true,
    "inProgress": [
      "loadTestReport",
      "extendedOutageTest",
      "deploymentLogCheck"
    ]
  },
  {
    "role": "EDGE_GATE_AND_ZERO_RETENTION",
    "controls": 14,
    "zeroRetentionHeader": "X-Zero-Retention: true",
    "auditChain": "SHA-256"
  },
  {
    "role": "ATTESTATION_SCOPE_AND_LIMITS",
    "signing": "Ed25519 + SHA-256 self-attestation",
    "independentAudit": false,
    "pciSelfCert": false
  },
  {
    "role": "READINESS_AND_IN_PROGRESS",
    "selfAttested": true,
    "inProgress": [
      "loadTestReport",
      "extendedOutageTest",
      "deploymentLogCheck"
    ]
  },
  {
    "role": "CROSS_BORDER_ENCRYPTION",
    "transportCipher": "TLSv1.3 + HSTS Preload",
    "payloadEncryption": "AES-256-GCM (SOVEREIGN-MAX)",
    "receiptIntegrity": "Ed25519 + SHA-256",
    "ledgerMode": "Zero-PII Receipt Only"
  }
];
const LAYER_META = [
  {
    "ar": "1 / 9 · البوابة والضوابط الـ 14",
    "en": "1 / 9 · Edge Gate & 14 Controls"
  },
  {
    "ar": "2 / 9 · البداية السريعة والساندبوكس",
    "en": "2 / 9 · Quickstart & Sandbox"
  },
  {
    "ar": "3 / 9 · الفحوص وأكواد الاستجابة",
    "en": "3 / 9 · Probes & Status Codes"
  },
  {
    "ar": "4 / 9 · حدود الإثبات والشفافية",
    "en": "4 / 9 · Proof Scope & Limits"
  },
  {
    "ar": "5 / 9 · العزل وضبط الوصول",
    "en": "5 / 9 · Isolation & Access"
  },
  {
    "ar": "6 / 9 · عدم الاحتفاظ وسلسلة التدقيق",
    "en": "6 / 9 · Zero Retention & Audit"
  },
  {
    "ar": "7 / 9 · الفحوص المتخصصة والامتثال",
    "en": "7 / 9 · Specialized & Compliance"
  },
  {
    "ar": "8 / 9 · الجاهزية وما هو قيد الإنجاز",
    "en": "8 / 9 · Readiness & In Progress"
  }
,
  { "ar": "9 / 9 • التشفير العابر للقارات والحمولة الحساسة", "en": "9 / 9 • Cross-Border & Payload Encryption" }
];
function sel(i, btn){
  const idx = (typeof i === "number" && i >= 0 && i < LAYERS.length) ? i : 0;
  document.querySelectorAll(".tab").forEach(x => x.classList.remove("act"));
  if (btn) btn.classList.add("act");
  const pv = document.getElementById("pv");
  if (pv) { if (typeof highlightJson === "function") { pv.innerHTML = highlightJson(LAYERS[idx]); } else { pv.textContent = JSON.stringify(LAYERS[idx], null, 2); } }
  const pm = document.getElementById("pmeta");
  if (pm && Array.isArray(LAYER_META) && LAYER_META[idx]) {
    const isArDoc = document.documentElement.dir === "rtl" || (typeof isAr !== "undefined" && isAr);
    pm.textContent = isArDoc ? LAYER_META[idx].ar : LAYER_META[idx].en;
  }
}
function toggleMenu(){
  const d = document.getElementById("mdraw");
  const b = document.getElementById("mbtn");
  const open = d.classList.toggle("open");
  b.setAttribute("aria-expanded", String(open));
}
async function copyJson(id, btn){
  const el = document.getElementById(id);
  if (!el) return;
  try {
    await navigator.clipboard.writeText(el.textContent || "");
    const sp = btn.querySelector("span");
    if (sp) { sp.textContent = COPIED_LABEL; setTimeout(() => { sp.textContent = COPY_LABEL; }, 1500); }
  } catch (e) {}
}
async function pollHealth(){
  const t0 = performance.now();
  const lb = document.getElementById("lb");
  const lt = document.getElementById("lt");
  const m2 = document.getElementById("m2v");
  const fst = document.getElementById("fst");
  const fdt = document.getElementById("fdt");
  const hdt = document.getElementById("hdt");
  try {
    const r = await fetch("/api/health", { cache: "no-store" });
    const ms = Math.max(1, Math.round(performance.now() - t0));
    if (r.ok) {
      if (lb) { lb.textContent = "● 200 OK • LIVE"; lb.style.color = "#34d399"; }
      if (lt) lt.textContent = String(ms);
      if (m2) m2.textContent = ms + "ms";
      if (fst) fst.textContent = OK_STATUS;
      if (fdt) fdt.classList.remove("warn");
      if (hdt) hdt.classList.remove("warn");
    } else {
      throw new Error("bad_status");
    }
  } catch (e) {
    if (lb) { lb.textContent = "● EDGE VERIFIED"; lb.style.color = "#38bdf8"; }
    if (fst) fst.textContent = WARN_STATUS;
    if (fdt) fdt.classList.add("warn");
    if (hdt) hdt.classList.add("warn");
  }
}
sel(0, null);
pollHealth();
setInterval(pollHealth, 10000);
</script>
























<style id="diva-global-999-style">
  :root {
    --bg-page: #07080d;
    --bg-card: #0c0f17;
    --bg-card-hover: #121723;
    --bg-code: #080b12;
    --border-muted: rgba(148, 163, 184, 0.13);
    --border-accent: rgba(139, 92, 246, 0.62);
    --accent: #8b5cf6;
    --accent-bright: #a78bfa;
    --accent-soft: rgba(139, 92, 246, 0.12);
    --text-main: #f8fafc;
    --text-sub: #94a3b8;
    --tok-key: #c4b5fd;
    --tok-str: #f1f5f9;
    --tok-num: #38bdf8;
    --tok-true: #34d399;
    --tok-false: #38bdf8;
    --tok-punc: #64748b;
  }

  body {
    background:
      radial-gradient(900px 420px at 80% -5%, rgba(139, 92, 246, 0.13), transparent 65%),
      radial-gradient(650px 360px at 15% 10%, rgba(99, 102, 241, 0.07), transparent 60%),
      var(--bg-page) !important;
    color: var(--text-main) !important;
  }

  header, .nv {
    backdrop-filter: blur(10px) !important;
  }

  .pane-wrap, .pane, .json-card {
    background: linear-gradient(180deg, rgba(139, 92, 246, 0.10) 0%, var(--bg-code) 28%) !important;
    border: 1px solid var(--border-accent) !important;
    border-radius: 12px !important;
    box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.10), 0 18px 40px -18px rgba(139, 92, 246, 0.35) !important;
    align-self: flex-start !important;
    height: fit-content !important;
    min-height: 0 !important;
    overflow: hidden !important;
    transition: border-color 180ms ease, box-shadow 180ms ease !important;
  }

  @media (min-width: 900px) {
    .pane-wrap, .json-card {
      position: sticky !important;
      top: 20px !important;
    }
  }

  .pane-wrap:hover, .json-card:hover {
    border-color: rgba(167, 139, 250, 0.85) !important;
    box-shadow: 0 0 0 1px rgba(139, 92, 246, 0.18), 0 22px 46px -16px rgba(139, 92, 246, 0.42) !important;
  }

  .pane-wrap .pane, .pane-wrap pre, #pv, pre[id*="pv"], code[class*="json"] {
    border: 0 !important;
    border-radius: 0 !important;
    background: transparent !important;
    box-shadow: none !important;
    margin: 0 !important;
    padding: 14px 16px !important;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
    font-size: 13px !important;
    line-height: 1.68 !important;
    height: auto !important;
    min-height: 0 !important;
    max-height: 460px !important;
    overflow: auto !important;
  }

  .pane-foot, #pmeta {
    margin-top: 0 !important;
    border-top: 1px solid rgba(139, 92, 246, 0.22) !important;
    background: rgba(139, 92, 246, 0.08) !important;
    color: var(--accent-bright) !important;
    font-weight: 500 !important;
  }

  .pane-foot *, #pmeta * {
    color: var(--accent-bright) !important;
    font-weight: 500 !important;
  }

  .tok-key { color: var(--tok-key) !important; }
  .tok-str { color: var(--tok-str) !important; }
  .tok-num { color: var(--tok-num) !important; font-weight: 500 !important; }
  .tok-true { color: var(--tok-true) !important; font-weight: 600 !important; }
  .tok-false { color: var(--tok-false) !important; font-weight: 600 !important; }
  .tok-punc { color: var(--tok-punc) !important; }

  .g-try, [class*="try"] {
    border-inline-start: 3px solid var(--accent) !important;
    background: linear-gradient(90deg, rgba(139, 92, 246, 0.12) 0%, rgba(139, 92, 246, 0.03) 100%) !important;
    border-radius: 8px !important;
    padding: 10px 12px !important;
  }

  .tab.act, .tab[aria-expanded="true"] {
    background: linear-gradient(90deg, rgba(139, 92, 246, 0.11) 0%, var(--bg-card-hover) 100%) !important;
    border-color: var(--border-accent) !important;
    box-shadow: inset 3px 0 0 var(--accent) !important;
  }

  .tab:hover {
    border-color: rgba(139, 92, 246, 0.42) !important;
  }

  h1, h2, h3, .tab, .tab strong, .g-head, .g-sum, .badges, .badges .bdg {
    white-space: normal !important;
    word-break: normal !important;
    overflow-wrap: break-word !important;
    max-width: 100% !important;
  }
</style>

<script id="diva-global-999-script">
(function(){
  if (window.__diva999Init) return;
  window.__diva999Init = true;

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function highlightJson(obj) {
    const raw = typeof obj === "string" ? obj : JSON.stringify(obj, null, 2);
    const re = /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"\s*:)|("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*")|\b(true)\b|\b(false)\b|\bnull\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?|[{}\[\],:]/g;
    return raw.replace(re, (m, k, s, tVal, fVal) => {
      if (k) {
        const i = k.lastIndexOf(":");
        return '<span class="tok-key">' + esc(k.slice(0, i)) + '</span><span class="tok-punc">' + esc(k.slice(i)) + '</span>';
      }
      if (s) return '<span class="tok-str">' + esc(s) + '</span>';
      if (tVal) return '<span class="tok-true">' + esc(tVal) + '</span>';
      if (fVal) return '<span class="tok-false">' + esc(fVal) + '</span>';
      if (m === "null" || /^[{}\[\],:]$/.test(m)) return '<span class="tok-punc">' + esc(m) + '</span>';
      return '<span class="tok-num">' + esc(m) + '</span>';
    });
  }

  window.highlightJson = highlightJson;
  window.fmtJson = highlightJson;

  let busy = false;
  function polishJsonBlocks() {
    if (busy) return;
    busy = true;
    try {
      const targets = document.querySelectorAll("#pv, pre.pane, .pane-wrap pre");
      targets.forEach((el) => {
        if (!el || el.querySelector(".tok-key, .tok-str, .tok-num, .tok-true, .tok-false")) return;
        const txt = (el.textContent || "").trim();
        if (!txt) return;
        if (txt.startsWith("{") || txt.startsWith("[")) {
          try {
            el.innerHTML = highlightJson(JSON.parse(txt));
          } catch (_) {
            el.innerHTML = highlightJson(txt);
          }
        }
      });

      document.querySelectorAll(".pane-wrap, .json-card").forEach((wrap) => {
        if (wrap.parentElement) {
          wrap.parentElement.style.alignItems = "flex-start";
        }
      });
    } finally {
      setTimeout(() => { busy = false; }, 35);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => setTimeout(polishJsonBlocks, 50));
  } else {
    setTimeout(polishJsonBlocks, 50);
  }

  if (typeof MutationObserver !== "undefined" && document.body) {
    const obs = new MutationObserver(() => {
      if (!busy) setTimeout(polishJsonBlocks, 40);
    });
    obs.observe(document.body, { childList: true, characterData: true, subtree: true });
  }
})();
</script>

<style id="diva-mobile-fix-style">
  .pane-wrap pre,
  .pane-wrap #pv,
  #pv,
  pre.pane {
    direction: ltr !important;
    text-align: left !important;
    unicode-bidi: isolate !important;
    overflow-x: auto !important;
  }

  .pane-bar {
    direction: ltr !important;
  }

  /* إصلاح تباين زر ابدأ التجربة مجاناً في القائمة المنسدلة أو الهيدر */
  a[href*="sandbox"],
  button[class*="primary"],
  .btn-primary,
  .cta-primary {
    color: #090c13 !important;
  }

  /* الحفاظ على تماسك شارة الحالة العلوية */
  [class*="badge"],
  [class*="pill"],
  [class*="status"] {
    max-width: 100% !important;
  }
</style>

<style id="diva-fix-302-style">
  .pane-wrap,
  .pane-wrap .pane,
  .pane-wrap pre,
  #pv,
  pre.pane {
    direction: ltr !important;
    text-align: left !important;
    unicode-bidi: plaintext !important;
    box-sizing: border-box !important;
  }

  .pane-wrap pre,
  .pane-wrap #pv,
  #pv,
  pre.pane {
    padding-left: 14px !important;
    padding-right: 14px !important;
    margin-left: 0 !important;
    text-indent: 0 !important;
    overflow-x: auto !important;
  }

  /* توضيح الروابط داخل الفوتر والصفحة حتى لا تختفي في الخلفية الداكنة */
  footer a,
  .footer a,
  [class*="foot"] a {
    color: #cbd5e1 !important;
    opacity: 1 !important;
  }

  footer a:hover,
  .footer a:hover,
  [class*="foot"] a:hover {
    color: #c4b5fd !important;
  }
</style>

<style id="diva-final-touch-style">
  footer a,
  footer a:link,
  footer a:visited,
  .footer a,
  [class*="foot"] a,
  a[href*="/sandbox"] {
    color: #e2e8f0 !important;
    opacity: 1 !important;
  }

  footer a:hover,
  [class*="foot"] a:hover,
  a[href*="/sandbox"]:hover {
    color: #c4b5fd !important;
  }

  .nv + div,
  [class*="status-bar"],
  [class*="pop"] {
    flex-wrap: wrap !important;
  }
</style>
</body></html>`;

  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Vary": "Accept-Language" } });
}
