#!/bin/bash
D="https://diva-core.com"
T="sandbox_secret_test_token_123"

echo "============================================================"
echo "  DIVA CORE - DEEP ARCHITECTURE & SECURITY STRESS TEST      "
echo "============================================================"

run_test() {
  local name=$1
  local method=$2
  local path=$3
  local data=$4
  echo -e "\n>>> [$name] -> $method $path"
  if [ "$method" == "GET" ]; then
    curl -s -w "\n[HTTP_CODE: %{http_code} | LATENCY: %{time_total}s]\n" -H "x-master-token: $T" "$D$path"
  else
    curl -s -w "\n[HTTP_CODE: %{http_code} | LATENCY: %{time_total}s]\n" -X POST -H "Content-Type: application/json" -H "x-master-token: $T" -d "$data" "$D$path"
  fi
}

echo -e "\n>>> [1. UNAUTHORIZED INTRUSION TEST] -> POST /api/ai/chat (Fake Token)"
curl -s -w "\n[HTTP_CODE: %{http_code} | LATENCY: %{time_total}s]\n" -X POST -H "x-master-token: fake_hacker_token_999" -d '{"message":"intrusion_attempt"}' "$D/api/ai/chat"

run_test "2. AI CHAT ENGINE" "POST" "/api/ai/chat" '{"message":"System readiness check for enterprise deployment"}'
run_test "3. AI PRODUCT MANUFACTURER" "POST" "/api/ai/manufacturer" '{"product":"Sovereign Edge Node","tier":"ENTERPRISE"}'
run_test "4. AI PRIVACY GUARD (PII)" "POST" "/api/ai/privacy-guard" '{"text":"Patient John Doe SSN 123-45-6789"}'
run_test "5. SYSTEM AUDIT ENGINE" "GET" "/api/system/audit" ""
run_test "6. AI SELF-EVOLVE ENGINE" "POST" "/api/ai/self-evolve" '{"mode":"DIAGNOSTIC"}'
run_test "7. TENANTS MANAGEMENT" "GET" "/api/v1/tenants" ""
run_test "8. COMPLIANCE & GOVERNANCE" "POST" "/api/compliance/check" '{"checkType":"SOVEREIGN_POLICY"}'
run_test "9. SMART CONTRACTS ENGINE" "POST" "/api/v1/contracts" '{"tenant_id":"GLOBAL_SOVEREIGN_UNI","userEmail":"admin@diva-core.com"}'
run_test "10. METERING & BILLING" "GET" "/api/v1/metering" ""
run_test "11. FEATURES REGISTRY" "GET" "/api/registry" ""
run_test "12. AI PREDICT ENGINE" "POST" "/api/ai/predict" '{"scope":"GLOBAL_METRICS"}'

echo -e "\n============================================================"
echo "  STRESS TEST COMPLETE - READY FOR FINAL EVALUATION         "
echo "============================================================"
