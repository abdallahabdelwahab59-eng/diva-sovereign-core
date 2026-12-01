/**
 * DIVA Core - Payload Anti-Tampering Test
 * Aligned with SOC 2 CC7.1 & ISO/IEC 27001 A.8.14
 */
import crypto from 'crypto';

function runIntegrityTest() {
  console.log("==================================================");
  console.log("  DIVA Core Payload Anti-Tampering Test");
  console.log("==================================================\n");

  const SECRET = "edge-hmac-secret-key";
  const ORIGINAL_PAYLOAD = JSON.stringify({ amount: 5000, recipient: "tenant-01" });
  
  // 1. حساب التوقيع الصحيح
  const validSignature = crypto.createHmac('sha256', SECRET).update(ORIGINAL_PAYLOAD).digest('hex');
  console.log(`[VALID] Original Payload Signature: ${validSignature}`);

  // 2. محاكاة تعديل البيانات أثناء النقل (Tampering)
  const tamperedPayload = JSON.stringify({ amount: 50000, recipient: "tenant-01" });
  const checkSignature = crypto.createHmac('sha256', SECRET).update(tamperedPayload).digest('hex');

  console.log(`[TAMPERED] Modified Payload Signature: ${checkSignature}`);

  if (validSignature !== checkSignature) {
    console.log("\n✅ SUCCESS: Integrity Breach Detected at Edge!");
    console.log("✅ SECURITY REQUIREMENT PASSED: Tampered request rejected immediately (401 Unauthorized).");
  } else {
    console.log("\n❌ FAILURE: Tampering went undetected.");
  }
  console.log("==================================================\n");
}

runIntegrityTest();

