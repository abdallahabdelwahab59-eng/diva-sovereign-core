export const SECTORS_DATA = [
  {
    id: "finance_banking", ar: "القطاع المالي", en: "FINTECH & BANKING MODELS",
    icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
    models: [
      { id: "fraud-sentinel-v2", ar: "كشف الاحتيال الفوري", en: "Instant Fraud Detection", tag: "12ms • AES-256", descAr: "تحليل المعاملات البنكية لحظيًا لمنع الاحتيال قبل اتمام التحويل.", descEn: "Real-time wire transaction anomaly scoring.", sample: "Analyze wire transfer: $48,500 from new device IP.", sampleAr: "تحليل تحويل بنكي بقيمة 48,500 دولار من جهاز وعنوان IP جديدين." },
      { id: "credit-risk-core", ar: "تقييم المخاطر الائتمانية", en: "Credit Risk Scoring", tag: "18ms • ZERO-RETENTION", descAr: "تقييم الملاءة المالية والمخاطر الائتمانية للشركات بدقة سيادية.", descEn: "Sovereign corporate credit liquidity evaluation.", sample: "Evaluate corporate liquidity ratio 1.4, debt-to-equity 0.8.", sampleAr: "تقييم الملاءة المالية لشركة بنسبة سيولة 1.4 ونسبة دين إلى حقوق ملكية 0.8." },
      { id: "aml-shield-pro", ar: "مكافحة غسل الأموال", en: "AML Compliance Guard", tag: "15ms • AES-256", descAr: "رصد الأنماط المالية المشبوهة والتدقيق التلقائي وفق المعايير الدولية.", descEn: "Automated cross-border AML pattern detection.", sample: "Audit multi-hop cross-border ledger transfers.", sampleAr: "تدقيق سلسلة تحويلات مالية دولية متعددة الأطراف للكشف عن الاشتباه." }
    ]
  },
  {
    id: "cybersecurity", ar: "الأمن السيبراني", en: "CYBERSECURITY & MESH SHIELD",
    icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    models: [
      { id: "threat-radar-pro", ar: "رادار التهديدات الصفرية", en: "Zero-Day Threat Radar", tag: "9ms • ANYCAST-TLS", descAr: "مراقبة ناقلات الشبكة العالمية واكتشاف الاختراقات في أجزاء من الثانية.", descEn: "Global carrier mesh threat telemetry.", sample: "Inspect outbound TLS spike on port 8443 from internal subnet.", sampleAr: "فحص ارتفاع مفاجئ في حركة البيانات الصادرة المشفرة على المنفذ 8443 من الشبكة الداخلية." },
      { id: "payload-sanitizer", ar: "درع حماية البيانات", en: "Prompt & Payload Shield", tag: "7ms • ZERO-TRUST", descAr: "تنقية المدخلات وحماية نماذج الذكاء الاصطناعي من الحقن والاختراق.", descEn: "Real-time API payload sanitization.", sample: "Scan incoming API JSON payload for injection signatures.", sampleAr: "فحص حزمة بيانات JSON الواردة للكشف عن محاولات الحقن أو الاختراق." }
    ]
  },
  {
    id: "manufacturing_forecast", ar: "الصناعة والتصنيع الذكي", en: "SMART MANUFACTURING",
    icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
    models: [
      { id: "predictive-maint-v1", ar: "الصيانة التنبؤية للآلات", en: "Predictive Turbine AI", tag: "15ms • EDGE-IOT", descAr: "قراءة مستشعرات خطوط الإنتاج للتنبؤ بالأعطال قبل توقف المصنع.", descEn: "Industrial sensor anomaly and downtime forecasting.", sample: "Sensor telemetry: vibration 4.8mm/s, temp 94C, RPM drop 3%.", sampleAr: "قراءة مستشعرات التوربين: اهتزاز 4.8 مم/ث، حرارة 94 درجة، وانخفاض الدوران 3%." },
      { id: "visual-qc-edge", ar: "مراقبة الجودة البصرية", en: "Visual Quality Guard", tag: "14ms • VISION-AI", descAr: "فحص المنتجات بسرعة فائقة لاكتشاف أدق العيوب التصنيعية.", descEn: "High-speed optical defect detection.", sample: "Evaluate assembly line micro-fracture tolerance 0.02mm.", sampleAr: "فحص خط الإنتاج للكشف عن تشققات دقيقة تتجاوز حد 0.02 مم." }
    ]
  },
  {
    id: "telecom_network", ar: "الاتصالات والشبكات", en: "TELECOM & 5G INFRASTRUCTURE",
    icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0M12 20h.01"/></svg>`,
    models: [
      { id: "5g-load-balancer", ar: "تحسين شبكات الجيل الخامس", en: "5G Mesh Optimizer", tag: "8ms • LOW-LATENCY", descAr: "إدارة وتوجيه حركة البيانات الضخمة لمنع اختناقات الشبكة.", descEn: "Dynamic 5G cell load balancing.", sample: "Cell cluster at 89% capacity; optimize handover routing.", sampleAr: "إشغال برج الاتصالات وصل إلى 89%؛ إعادة توجيه الأحمال لمنع الانقطاع." },
      { id: "churn-predictor", ar: "تخصيص خدمات المشتركين", en: "Subscriber Retention AI", tag: "16ms • ANALYTICS", descAr: "تحليل أنماط الاستخدام لتقديم باقات ذكية وتقليل تسرب العملاء.", descEn: "Usage pattern segmentation and bundle personalization.", sample: "Data usage up 40%, voice down 20%; recommend bundle.", sampleAr: "ارتفاع استهلاك البيانات 40% وانخفاض المكالمات 20%؛ اقتراح باقة مخصصة." }
    ]
  },
  {
    id: "gov_sovereign", ar: "الحكومات والمدن الذكية", en: "GOVTECH & SMART CITIES",
    icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>`,
    models: [
      { id: "urban-traffic-flow", ar: "إدارة المرور والنقل العام", en: "Smart Corridor Traffic", tag: "11ms • REAL-TIME", descAr: "تحليل التدفق المروري لحظيًا وتوجيه سيارات الطوارئ لأسرع مسار.", descEn: "Real-time urban traffic flow and emergency routing.", sample: "Artery congestion index 0.82; calculate green-wave route.", sampleAr: "مؤشر الازدحام المروري 0.82 على المحور الرئيسي؛ حساب مسار الموجة الخضراء للطوارئ." },
      { id: "sovereign-citizen-desk", ar: "الخدمات المدنية السيادية", en: "Sovereign Policy Engine", tag: "22ms • LOCAL-ONLY", descAr: "معالجة بيانات المؤسسات الحكومية محليًا بأعلى درجات التشفير.", descEn: "Sovereign local data residency processing.", sample: "Verify cross-border data residency compliance.", sampleAr: "التحقق من امتثال استضافة البيانات للقوانين السيادية المحلية." }
    ]
  },
  {
    id: "retail_pricing", ar: "التجارة الإلكترونية", en: "GLOBAL RETAIL & E-COMMERCE",
    icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
    models: [
      { id: "dynamic-price-engine", ar: "التسعير الديناميكي اللحظي", en: "Dynamic Price Core", tag: "13ms • FORECAST", descAr: "تعديل الأسعار لحظيًا بناءً على العرض والطلب وحركة المنافسين.", descEn: "Real-time market demand price optimization.", sample: "SKU-902 stock 140 units, competitor price +8%, demand high.", sampleAr: "مخزون المنتج 140 وحدة، سعر المنافس أعلى بـ 8%، والطلب مرتفع." },
      { id: "supply-stock-guard", ar: "إدارة المخزون الذكي", en: "Inventory Velocity AI", tag: "17ms • SUPPLY-CHAIN", descAr: "التنبؤ الدقيق بالمبيعات الموسمية لتقليل فائض أو نقص المستودعات.", descEn: "Multi-warehouse seasonal inventory forecasting.", sample: "Forecast Q4 warehouse replenishment across 12 hubs.", sampleAr: "التنبؤ باحتياجات إعادة تخزين المستودعات للربع الرابع عبر 12 مركز توزيع." }
    ]
  },
  {
    id: "healthcare_biotech", ar: "الرعاية الصحية", en: "HEALTHCARE & BIOTECH",
    icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    models: [
      { id: "clinical-triage-ai", ar: "تحليل السجلات الطبية", en: "Anonymized Clinical Core", tag: "19ms • HIPAA-SAFE", descAr: "تحليل المؤشرات السريرية مع إخفاء هوية المرضى بالكامل.", descEn: "Anonymized clinical biomarker synthesis.", sample: "Structure anonymized lab biomarkers for risk stratification.", sampleAr: "تحليل المؤشرات الحيوية المخبرية مجهولة الهوية لتصنيف مستوى الخطورة." }
    ]
  },
  {
    id: "legal_compliance", ar: "القانون والامتثال", en: "LEGAL & COMPLIANCE",
    icon: `<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" viewBox="0 0 24 24"><path d="M12 3v18M3 7h18M6 7l-3 7h6l-3-7zm12 0l-3 7h6l-3-7z"/></svg>`,
    models: [
      { id: "contract-auditor-v3", ar: "مراجعة العقود الدولية", en: "Sovereign Contract Audit", tag: "21ms • GDPR-READY", descAr: "تدقيق العقود والتأكد من توافقها مع القوانين المحلية في كل دولة.", descEn: "Cross-border contract regulatory auditing.", sample: "Audit SLA liability clause for global data protection alignment.", sampleAr: "مراجعة بند المسؤولية في اتفاقية مستوى الخدمة للتوافق مع قوانين حماية البيانات." }
    ]
  }
];

export const GATEWAYS_BY_REGION = [
  { regionAr: "منطقة الشرق الأوسط (MENA)", regionEn: "Middle East (MENA)", nodes: [
    { nameAr: "بوابة دبي السيادية (DXB)", nameEn: "Dubai Edge (DXB)", ms: "11ms" },
    { nameAr: "بوابة الرياض السيادية (RUH)", nameEn: "Riyadh Edge (RUH)", ms: "14ms" },
    { nameAr: "بوابة القاهرة السيادية (CAI)", nameEn: "Cairo Edge (CAI)", ms: "16ms" },
    { nameAr: "بوابة أبوظبي السيادية (AUH)", nameEn: "Abu Dhabi Edge (AUH)", ms: "12ms" },
    { nameAr: "بوابة الدوحة السيادية (DOH)", nameEn: "Doha Edge (DOH)", ms: "15ms" },
    { nameAr: "بوابة المنامة السيادية (BAH)", nameEn: "Manama Edge (BAH)", ms: "17ms" }
  ]},
  { regionAr: "أوروبا (Europe)", regionEn: "Europe (EU Sovereign)", nodes: [
    { nameAr: "بوابة فرانكفورت (FRA)", nameEn: "Frankfurt Core (FRA)", ms: "18ms" },
    { nameAr: "بوابة لندن (LHR)", nameEn: "London Edge (LHR)", ms: "20ms" },
    { nameAr: "بوابة باريس (CDG)", nameEn: "Paris Edge (CDG)", ms: "21ms" },
    { nameAr: "بوابة زيورخ (ZRH)", nameEn: "Zurich Sovereign (ZRH)", ms: "19ms" },
    { nameAr: "بوابة أمستردام (AMS)", nameEn: "Amsterdam Edge (AMS)", ms: "20ms" },
    { nameAr: "بوابة ستوكهولم (ARN)", nameEn: "Stockholm Edge (ARN)", ms: "24ms" }
  ]},
  { regionAr: "أمريكا الشمالية وآسيا (Americas & APAC)", regionEn: "Americas & APAC", nodes: [
    { nameAr: "بوابة فرجينيا (IAD)", nameEn: "Virginia Core (IAD)", ms: "28ms" },
    { nameAr: "بوابة أوريغون (PDX)", nameEn: "Oregon Edge (PDX)", ms: "34ms" },
    { nameAr: "بوابة دالاس (DFW)", nameEn: "Dallas Edge (DFW)", ms: "31ms" },
    { nameAr: "بوابة سنغافورة (SIN)", nameEn: "Singapore Edge (SIN)", ms: "26ms" },
    { nameAr: "بوابة طوكيو (NRT)", nameEn: "Tokyo Edge (NRT)", ms: "32ms" },
    { nameAr: "بوابة مومباي (BOM)", nameEn: "Mumbai Edge (BOM)", ms: "22ms" }
  ]}
];
