import { createHash } from 'crypto';

// محاكاة لسلسلة سجلات التتبع المانعة للتلاعب (Immutable Audit Log Chain)
class ImmutableAuditTrail {
    constructor() {
        this.chain = [];
    }

    // إضافة حدث جديد مع ربطه بالـ Hash الخاص بالحدث السابق
    addLog(tenantId, action, payload) {
        const previousHash = this.chain.length > 0 ? this.chain[this.chain.length - 1].currentHash : '0000000000000000000000000000000000000000000000000000000000000000';
        const timestamp = new Date().toISOString();
        
        const logData = {
            index: this.chain.length + 1,
            timestamp,
            tenantId,
            action,
            payload,
            previousHash
        };

        const currentHash = createHash('sha256').update(JSON.stringify(logData)).digest('hex');
        
        const block = { ...logData, currentHash };
        this.chain.push(block);
        return block;
    }

    // التحقق الكريبتوغرافي من سلامة السلسلة بالكامل وسد أي محاولة تلاعب
    verifyIntegrity() {
        for (let i = 0; i < this.chain.length; i++) {
            const currentBlock = this.chain[i];
            const previousHash = i > 0 ? this.chain[i - 1].currentHash : '0000000000000000000000000000000000000000000000000000000000000000';

            // إعادة حساب الـ Hash للتحقق
            const { currentHash, ...dataToVerify } = currentBlock;
            const recalculatedHash = createHash('sha256').update(JSON.stringify({ ...dataToVerify, previousHash })).digest('hex');

            if (currentHash !== recalculatedHash) {
                return { valid: false, tamperedIndex: i + 1, reason: "تم اكتشاف تغيير في بيانات السجل نفسه!" };
            }

            if (currentBlock.previousHash !== previousHash) {
                return { valid: false, tamperedIndex: i + 1, reason: "تم كسر سلسلة الربط مع السجل السابق!" };
            }
        }
        return { valid: true };
    }
}

// تشغيل الاختبار
async function runAuditTest() {
    console.log("🛡️ [IMMUTABLE AUDIT TEST] Starting Cryptographic Hash Chain Test...\n");
    const audit = new ImmutableAuditTrail();

    // 1. إضافة عمليات سيادية
    audit.addLog("GOV_TENANT_01", "ACCESS_SANDBOX", { user: "CTO_BANK_A", ip: "192.168.1.1" });
    audit.addLog("GOV_TENANT_01", "EXECUTE_TRANSACTION", { amount: 500000, currency: "USD" });
    audit.addLog("GOV_TENANT_02", "DEPLOY_EDGE_WORKER", { workerId: "radar-sec-node" });

    console.log(`✅ Logging Completed. Total Blocks: ${audit.chain.length}`);

    // 2. فحص النزاهة قبل التلاعب
    let verification = audit.verifyIntegrity();
    console.log("🔍 Initial Audit Chain Integrity:", verification.valid ? "PASSED (100% Valid & Untampered) ✨" : "FAILED");

    // 3. محاكاة محاولة تلاعب خبيثة بسجل سابق
    console.log("\n⚠️ [SECURITY SIMULATION] Simulating unauthorized data alteration in Log #2...");
    audit.chain[1].payload.amount = 9999999; // محاولة تعديل المبلغ سراً

    // 4. إعادة الفحص للكشف عن الاختراق
    verification = audit.verifyIntegrity();
    if (!verification.valid) {
        console.log(`🚨 [ALERT DETECTED] Tampering Detected at Block #${verification.tamperedIndex}!`);
        console.log(`📌 Reason: ${verification.reason}`);
        console.log("🛡️ System Cryptographic Shield Successfully Isolated The Violation!");
    }
}

runAuditTest();
