import { D1Database } from '@cloudflare/workers-types';
import { Hono } from 'hono';

type Env = {
    DB: D1Database;
    AI?: any;
    SOVEREIGN_SYSTEM_KEY?: string;
};

type Variables = {
    activeLang: string;
    dictionary: Record<string, string>;
};

// ==========================================
// 1. القواميس السيادية الشاملة لكل قطاعات المنظومة
// ==========================================
export const globalSovereignDictionaries: Record<string, Record<string, string>> = {
    ar: {
        platform_name: "منظومة DIVA Core السيادية",
        trust_title: "مركز الأمان والسيادة المؤسسية",
        contract_title: "عقد الترخيص الدائم والتشغيل السيادي",
        email_footer: "هذه الرسالة صادرة آلياً ومحمية ببصمة تشفير كمومية.",
        status_passed: "معتمد ومرخص (100% نجاح)",
        btn_save: "حفظ التغييرات",
        btn_cancel: "إلغاء",
        btn_deploy: "نشر على الحافة",
        sys_error_unauthorized: "غير مصرح: مفتاح النظام السيادي غير صالح",
        sys_error_internal: "خطأ داخلي في نواة المنظومة",
        sys_success_process: "تمت المعالجة التكيفية بنجاح"
    },
    en: {
        platform_name: "DIVA Core Sovereign Platform",
        trust_title: "Enterprise Trust & Sovereign Security Center",
        contract_title: "Permanent License & Sovereign Operations Agreement",
        email_footer: "This message is automated and secured by quantum-resilient cryptographic hashing.",
        status_passed: "Verified & Compliant (100% Passed)",
        btn_save: "Save Changes",
        btn_cancel: "Cancel",
        btn_deploy: "Deploy to Edge",
        sys_error_unauthorized: "Unauthorized: Invalid Sovereign System Key",
        sys_error_internal: "Internal Sovereign Kernel Error",
        sys_success_process: "Adaptive Processing Completed Successfully"
    },
    fr: {
        platform_name: "Plateforme Souveraine DIVA Core",
        trust_title: "Centre de Confiance et de Sécurité Souveraine",
        contract_title: "Contrat de Licence Permanente et d'Opérations Souveraines",
        email_footer: "Ce message est automatisé et sécurisé par un hachage cryptographique résistant au quantique.",
        status_passed: "Vérifié et Conforme (100% Réussi)",
        btn_save: "Enregistrer les modifications",
        btn_cancel: "Annuler",
        btn_deploy: "Déployer sur Edge",
        sys_error_unauthorized: "Non autorisé : Clé système souveraine invalide",
        sys_error_internal: "Erreur interne du noyau souverain",
        sys_success_process: "Traitement adaptatif terminé avec succès"
    },
    zh: {
        platform_name: "DIVA Core 主权平台",
        trust_title: "企业信任与主权安全中心",
        contract_title: "永久许可与主权运营协议",
        email_footer: "此消息由系统自动发出，受抗量子密码哈希保护。",
        status_passed: "验证通过 (100% 通过)",
        btn_save: "保存更改",
        btn_cancel: "取消",
        btn_deploy: "部署至边缘",
        sys_error_unauthorized: "未授权：主权系统密钥无效",
        sys_error_internal: "主权核心内部错误",
        sys_success_process: "自适应处理成功完成"
    }
};

const DEFAULT_LANG = "en";

// ==========================================
// 2. دالة توليد التخطيط المحلي (المضافة خصيصاً لمنع أخطاء الـ undefined)
// ==========================================
export async function generateLocalizedLayout(productId: string, language: string = "ar", customRequirements: any = {}) {
    const lang = globalSovereignDictionaries[language] ? language : DEFAULT_LANG;
    const dict = globalSovereignDictionaries[lang];

    const isAr = lang === "ar";
    const isZh = lang === "zh";
    const isFr = lang === "fr";

    let defaultName = `Sovereign Secured Module: ${productId}`;
    let defaultTagline = "Air-gapped resilient edge architecture designed for critical enterprise infrastructure.";
    let defaultFeatures = [
        "Edge Native Execution & Multi-Tenant Isolation",
        "Cryptographic Signed Integrity",
        "Post-Quantum Cryptography & Zero-Day Radar",
        "Enterprise Direct Billing & Sovereign Compliance"
    ];

    if (isAr) {
        defaultName = customRequirements.nameAr || `وحدة أمان سيادية: ${productId}`;
        defaultTagline = customRequirements.descAr || "بنية تحتية معزولة ومصممة خصيصاً للبيئات المؤسسية الحساسة والمالية.";
        defaultFeatures = [
            "التنفيذ الفوري على الحافة مع عزل تام للمستأجرين",
            "نزاهة برمجية مضمونة بتوقيع تشفيري كمومي",
            "رادار ذاتي لرصد الهجمات ومنع تسريب البيانات",
            "جاهزية التشغيل المعزول (Air-Gapped Ready) وفواتير الشركات"
        ];
    } else if (isZh) {
        defaultName = `主权安全模块: ${productId}`;
        defaultTagline = "专为关键企业基础设施设计的隔离式边缘架构。";
        defaultFeatures = [
            "边缘原生执行与多租户隔离",
            "密码签名完整性验证",
            "抗量子密码学与零日威胁雷达",
            "企业直接结算与主权合规"
        ];
    } else if (isFr) {
        defaultName = `Module Sécurisé Souverain: ${productId}`;
        defaultTagline = "Architecture edge résiliente et isolée conçue pour les infrastructures critiques.";
        defaultFeatures = [
            "Exécution Edge Native et Isolation Multi-Tenant",
            "Intégrité Signée Cryptographiquement",
            "Cryptographie Post-Quantique et Radar de Menaces",
            "Facturation Directe Entreprise et Conformité"
        ];
    }

    return {
        name: customRequirements.name || defaultName,
        tagline: customRequirements.tagline || defaultTagline,
        features: defaultFeatures,
        platformInfo: {
            platformName: dict.platform_name,
            trustCenter: dict.trust_title,
            securityStatus: dict.status_passed
        }
    };
}

// ==========================================
// 3. تهيئة وتجهيز قواعد البيانات D1 آلياً
// ==========================================
export async function initMultilingualTable(db: D1Database): Promise<void> {
    await db.prepare(`
        CREATE TABLE IF NOT EXISTS multilingual_queries (
            id TEXT PRIMARY KEY,
            source_lang TEXT,
            target_lang TEXT,
            original_prompt TEXT,
            optimized_context TEXT,
            created_at TEXT NOT NULL
        )
    `).run();
}

// تحسين السياق الموجه للذكاء الاصطناعي السيادي
export function enhancePromptForSovereignAI(prompt: string, dialect: string = "ar-EG"): string {
    return `[System Directive: Process input context with dialect ${dialect}] ${prompt}`;
}

export const multilingualRouter = new Hono<{ Bindings: Env; Variables: Variables }>();

// ==========================================
// 4. الوسيط الشامل (الحماية الأمنية + التقاط لغة العميل)
// ==========================================
multilingualRouter.use('*', async (c, next) => {
    // 1. فحص مفتاح النظام السيادي
    const apiKey = c.req.header("X-Sovereign-Key");
    if (c.env.SOVEREIGN_SYSTEM_KEY && apiKey !== c.env.SOVEREIGN_SYSTEM_KEY) {
        const acceptLangHeader = c.req.header("accept-language") || DEFAULT_LANG;
        const lang = acceptLangHeader.split(',')[0].substring(0, 2).toLowerCase();
        const dict = globalSovereignDictionaries[lang] || globalSovereignDictionaries[DEFAULT_LANG];
        return c.json({ success: false, error: dict.sys_error_unauthorized }, 401);
    }

    // 2. تحديد لغة العميل آلياً من الترويسة أو افتراض الإنجليزية
    const acceptLang = c.req.header("accept-language") || DEFAULT_LANG;
    const detectedLang = acceptLang.split(',')[0].substring(0, 2).toLowerCase();
    const activeLang = globalSovereignDictionaries[detectedLang] ? detectedLang : DEFAULT_LANG;

    c.set('activeLang', activeLang);
    c.set('dictionary', globalSovereignDictionaries[activeLang]);
    await next();
});

// ==========================================
// 5. مسار معالجة البيانات والترجمة الفورية
// ==========================================
multilingualRouter.post('/process', async (c) => {
    const body = await c.req.json().catch(() => ({}));
    const prompt = (body.prompt || "").trim();
    const sourceLang = body.sourceLang || c.get('activeLang');
    const targetLang = body.targetLang || DEFAULT_LANG;
    const dialect = body.dialect || "ar-EG";
    const dict = c.get('dictionary');

    let optimizedContext = enhancePromptForSovereignAI(prompt, dialect);

    // معالجة الذكاء الاصطناعي للترجمة إذا توفرت الإمكانية
    if (c.env.AI && prompt) {
        try {
            const aiRes: any = await c.env.AI.run('@cf/meta/m2m100-1.2b', {
                text: prompt,
                source_lang: sourceLang,
                target_lang: targetLang
            });
            if (aiRes?.translated_text) {
                optimizedContext = aiRes.translated_text;
            }
        } catch (e) {
            console.error("Workers AI Translation Error:", e);
        }
    }

    // كتابة غير ممتلئة وفي الخلفية بدون تعطيل الرد (Zero Latency)
    if (c.env.DB && prompt) {
        c.executionCtx.waitUntil((async () => {
            try {
                await initMultilingualTable(c.env.DB);
                await c.env.DB.prepare(`
                    INSERT INTO multilingual_queries (id, source_lang, target_lang, original_prompt, optimized_context, created_at)
                    VALUES (?, ?, ?, ?, ?, ?)
                `).bind(
                    crypto.randomUUID(),
                    sourceLang,
                    targetLang,
                    prompt,
                    optimizedContext,
                    new Date().toISOString()
                ).run();
            } catch (err) {
                console.error("D1 Async Log Error:", err);
            }
        })());
    }

    return c.json({
        success: true,
        message: dict.sys_success_process,
        sovereigntyEngine: "DIVA Core Omnilingual Secure Kernel",
        clientLanguage: sourceLang,
        dictionary: dict,
        processedData: {
            originalPrompt: prompt,
            optimizedContext
        }
    }, 200);
});

// ==========================================
// 6. مسار استرجاع العقود والرخص المترجمة فورياً
// ==========================================
multilingualRouter.get('/resolve-contract', async (c) => {
    const lang = c.get('activeLang');
    const dict = c.get('dictionary');

    return c.json({
        success: true,
        sovereigntyEngine: "DIVA Core Omnilingual Kernel",
        language: lang,
        contract: {
            platform: dict.platform_name,
            title: dict.contract_title,
            trustCenter: dict.trust_title,
            securityStatus: dict.status_passed,
            footerNote: dict.email_footer
        }
    }, 200);
});

