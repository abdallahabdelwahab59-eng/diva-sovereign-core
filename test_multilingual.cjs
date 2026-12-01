const crypto = require('crypto');

// 🎯 الرابط السحابي المباشر والمضمون 100% للـ Worker المرفوع في صورتك مع المسار الصحيح
const API_URL = "https://diva-core.com";

const SYSTEM_KEY = "Diva_sovereign_secret_key_2026"; 

function generateSignature(bodyString, secret) {
    return crypto.createHash('sha256').update(bodyString + secret).digest('hex');
}

async function runTest(testName, acceptLanguageHeader, payload) {
    const bodyStr = JSON.stringify(payload);
    const sig = generateSignature(bodyStr, SYSTEM_KEY);

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-Sovereign-Key": SYSTEM_KEY,
                "X-Quantum-Resilient-Sig": sig,
                "Accept-Language": acceptLanguageHeader
            },
            body: bodyStr
        });

        const textData = await response.text();
        
        console.log(`\n--------------------------------------------------`);
        console.log(`🌐 اختبار: ${testName} [رمز اللغة: ${acceptLanguageHeader.split(',')}]`);
        console.log(`🔄 الحالة (Status): ${response.status}`);

        // التحقق مما إذا كان الطلب واجه حظر أو مشكلة مسار أخرى
        if (textData.trim().startsWith("<")) {
            console.log(`⚠️ تنبيه: السيرفر ما زال يرجع صفحة HTML. مقتطف: ${textData.substring(0, 100)}...`);
            return;
        }

        const data = JSON.parse(textData);
        if (data.success) {
            console.log(`✅ النتيجة: تمت المعالجة والتوطين بنجاح!`);
            console.log(`📝 النص المحسن للـ AI: ${data.processedData.optimizedContext}`);
        } else {
            console.log(`❌ فشل من النظام: ${data.error}`);
        }
    } catch (error) {
        console.error(`💥 فشل في الفحص [${testName}]:`, error.message);
    }
}

async function startSovereignSuite() {
    console.log("🔒 بدء تشغيل مصفوفة الـ 10 لغات الكبرى على الرابط المباشر لـ DIVA Core...");

    await runTest("1. العميل الأيسلندي", "is-IS,is;q=0.9", { prompt: "Virkja dulkóðun.", targetLang: "en" });
    await runTest("2. العميل الفيتنامي", "vi-VN,vi;q=0.8", { prompt: "Hệ thống an toàn.", targetLang: "ar" });
    await runTest("3. العميل السواحيلي", "sw-KE,sw;q=0.7", { prompt: "Ulinzi kamili.", targetLang: "en" });
    await runTest("4. العميل التركي", "tr-TR,tr;q=0.9", { prompt: "Güvenlik çekirdeği aktif.", targetLang: "ar" });
    await runTest("5. العميل الياباني", "ja-JP,ja;q=0.9", { prompt: "量子暗号化エンジン起動。", targetLang: "en" });
    await runTest("6. العميل الكوري", "ko-KR,ko;q=0.9", { prompt: "주권 보안 센터 활성화.", targetLang: "ar" });
    await runTest("7. العميل الهندي", "hi-IN,hi;q=0.8", { prompt: "डेटा संप्रभुता सक्रिय है।", targetLang: "en" });
    await runTest("8. العميل اليوناني", "el-GR,el;q=0.9", { prompt: "Ενεργοποίηση ασφάλειας.", targetLang: "ar" });
    await runTest("9. العميل العبري", "he-IL,he;q=0.8", { prompt: "מערכת הגנה פעילה.", targetLang: "en" });
    await runTest("10. العميل التาอ์", "th-TH,th;q=0.9", { prompt: "เปิดใช้งานระบบความปลอดภัย", targetLang: "ar" });

    console.log(`\n==================================================`);
    console.log("🏁 مصفوفة الـ 10 لغات انتهت بالكامل يا توت!");
}

startSovereignSuite();

