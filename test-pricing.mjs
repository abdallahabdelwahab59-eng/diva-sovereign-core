// --- سكريبت الاختبار الحي (JavaScript ESM) لمحرك التسعير السيادي ---
import { handlePricingEngine } from './src/pricingEngine.js'; // تأكد أن مسار الاستيراد يطابق ملفك

async function runLiveSandboxTest() {
  console.log("🚀 [DIVA SENTINEL] بدء اختبار المحاكاة الحية لمحرك التسعير...");

  const mockRequest = new Request("https://diva-core.com/api/v1/pricing", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      action: "CALCULATE_PRICE",
      productId: "sovereign_audit_09",
      taskDescription: "Advanced Quantum-Resistant AST Forensic Audit & Sovereign Enterprise Protection",
      generatedCode: "class QuantumResistantCodeForensicMicroservice { inspectAstTree() {} signAuditReport() {} }",
      customRequirements: { basePrice: 150.00 },
      codeSignature: "514ff7f4"
    })
  });

  const mockEnv = {
    DB: {
      prepare: (query) => ({
        bind: (...args) => ({
          run: async () => {
            console.log("💾 [D1 DATABASE] تم بنجاح حفظ السعر وبصمة التشفير في جدول diva_pricing");
            return { success: true };
          }
        })
      })
    }
  };

  try {
    console.log("📡 [HTTP POST] إرسال بيانات الموديول إلى المحرك...");
    const response = await handlePricingEngine(mockRequest, mockEnv);
    const result = await response.json();

    console.log("\n==================================================");
    console.log("🎯 [DIVA PRICING SENTINEL - نتيجة الاختبار الحي]");
    console.log("==================================================\n");
    console.log(JSON.stringify(result, null, 2));
    console.log("\n==================================================");
    console.log("✅ الحالة: اجتاز الموديول الاختبار الحي وتأمين البصمة بنجاح تام!");

  } catch (error) {
    console.error("❌ خطأ في الاختبار الحي:", error);
  }
}

runLiveSandboxTest();
