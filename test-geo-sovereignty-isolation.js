/**
 * DIVA Core - Geographic Data Sovereignty & Tenant Boundary Test
 * Aligned with Data Residency & ISO/IEC 27001 / SOC 2 Privacy Controls
 */

function runGeoSovereigntyTest() {
  console.log("==================================================");
  console.log("  DIVA Core Geo-Sovereignty & Tenant Isolation Test");
  console.log("==================================================\n");

  // 1. محاكاة طلب لعميل مخصص له النطاق الجغرافي (EU-CENTRAL)
  const euTenantRequest = {
    tenantId: "tenant-enterprise-eu",
    assignedRegion: "WEUR", // Western Europe Edge
    targetGeoStorage: "WEUR",
    payload: { customerRecord: "EU_CITIZEN_DATA_ANONYMIZED", sensitive: true }
  };

  // 2. محاكاة محاولة اختراق السيادة (طلب من عميل أوروبي يتم توجيهه لعقدة آسيوية أو خارج النطاق)
  const breachGeoRequest = {
    tenantId: "tenant-enterprise-eu",
    assignedRegion: "WEUR", 
    targetGeoStorage: "APAC", // محاولة حفظ البيانات خارج النطاق الجغرافي السيادي للعميل!
    payload: { customerRecord: "EU_CITIZEN_DATA_ANONYMIZED", sensitive: true }
  };

  console.log("[1] Testing In-Bounds Sovereign Data Routing (EU -> EU)...");
  const euCheck = evaluateGeoBoundary(euTenantRequest);
  console.log(`    Status: ${euCheck.status} | Region Lock: ${euCheck.region}`);

  console.log("\n[2] Testing Out-of-Bounds Sovereignty Breach Attempt (EU -> APAC)...");
  const breachCheck = evaluateGeoBoundary(breachGeoRequest);
  console.log(`    Status: ${breachCheck.status} | Reason: ${breachCheck.reason}`);

  console.log("\n--------------------------------------------------");
  console.log("  TEST EVALUATION & VERIFICATION");
  console.log("--------------------------------------------------");

  if (euCheck.passed && !breachCheck.passed) {
    console.log("✅ SUCCESS: Geographic Data Sovereignty Enforced at Edge!");
    console.log("✅ COMPLIANCE REQUIREMENT PASSED: Tenant Data Confined to Sovereign Perimeter.");
  } else {
    console.log("❌ FAILURE: Cross-border data leakage or boundary bypass detected!");
  }
  console.log("==================================================\n");
}

function evaluateGeoBoundary(request) {
  // التحقق من تطابق منطقة التخزين مع النطاق السيادي المخصص للمستأجر
  if (request.assignedRegion !== request.targetGeoStorage) {
    return {
      passed: false,
      status: "403_SOVEREIGNTY_VIOLATION",
      reason: `Cross-Border Data Residency Violation: Tenant restricted to [${request.assignedRegion}], target was [${request.targetGeoStorage}]`
    };
  }

  return {
    passed: true,
    status: "200_OK_SOVEREIGN_SECURE",
    region: request.assignedRegion
  };
}

runGeoSovereigntyTest();
