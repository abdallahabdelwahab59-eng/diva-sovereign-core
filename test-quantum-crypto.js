import { randomBytes, createCipheriv, createDecipheriv } from 'crypto';

class SovereignTenantVault {
    constructor() {
        // محاكاة مخزن مفاتيح لامركزي لكل مستأجر (لا يمتلكه مدير النظام المركزي)
        this.tenantMasterKeys = new Map();
    }

    // توليد مفتاح سيادي خاص بالمستأجر (Quantum-Resistant Simulation Key)
    registerTenant(tenantId) {
        const tenantKey = randomBytes(32); // 256-bit secure key
        this.tenantMasterKeys.set(tenantId, tenantKey);
        return `Tenant [${tenantId}] Sovereign Key Generated & Isolated Successfully.`;
    }

    // تشفير بيانات المستأجر ببياناته الخاصة حصرياً
    encryptData(tenantId, plainText) {
        const key = this.tenantMasterKeys.get(tenantId);
        if (!key) throw new Error("Unauthorized Tenant: Key not found!");

        const iv = randomBytes(16);
        const cipher = createCipheriv('aes-256-gcm', key, iv);
        let encrypted = cipher.update(plainText, 'utf8', 'hex');
        encrypted += cipher.final('hex');
        const authTag = cipher.getAuthTag().toString('hex');

        return {
            iv: iv.toString('hex'),
            encryptedData: encrypted,
            authTag
        };
    }

    // فك التشفير بالمفتاح الخاص بالمستأجر فقط
    decryptData(tenantId, encryptedPayload) {
        const key = this.tenantMasterKeys.get(tenantId);
        if (!key) throw new Error("Decryption Failed: Invalid Tenant Sovereign Key!");

        const decipher = createDecipheriv(
            'aes-256-gcm', 
            key, 
            Buffer.from(encryptedPayload.iv, 'hex')
        );
        decipher.setAuthTag(Buffer.from(encryptedPayload.authTag, 'hex'));
        
        let decrypted = decipher.update(encryptedPayload.encryptedData, 'hex', 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    }
}

async function runQuantumCryptoTest() {
    console.log("🛡️ [PQC TEST] Starting Sovereign Tenant-Specific Encryption Test...\n");
    const vault = new SovereignTenantVault();

    // 1. تسجيل مستأجر سيادي (مثل بنك أو مستشفى حكومي)
    console.log(vault.registerTenant("GOV_BANK_SECURE_01"));

    // 2. بيانات حساسة جداً تابعة للمستأجر
    const sensitivePayload = JSON.stringify({ recordId: 99482, asset: "Gold_Reserve_Data", classification: "TOP_SECRET" });
    console.log(`📦 Plaintext Payload: ${sensitivePayload}`);

    // 3. التشفير السيادي
    const encrypted = vault.encryptData("GOV_BANK_SECURE_01", sensitivePayload);
    console.log(`🔒 Encrypted Payload (Zero-Knowledge to Central Admin):`, encrypted);

    // 4. محاولة فك التشفير بنجاح
    const decrypted = vault.decryptData("GOV_BANK_SECURE_01", encrypted);
    console.log(`🔓 Decrypted Successfully by Tenant: ${decrypted}`);

    // 5. محاولة اختراق فك التشفير بمستأجر وهمي آخر
    try {
        vault.registerTenant("HACKER_TENANT");
        vault.decryptData("HACKER_TENANT", encrypted);
    } catch (err) {
        console.log(`🚨 [SECURITY ISOLATION PASSED]: ${err.message}`);
    }
}

runQuantumCryptoTest();
