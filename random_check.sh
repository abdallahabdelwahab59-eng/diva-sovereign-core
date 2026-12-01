#!/bin/bash
TESTS=(
  "AI_PROMPT_INJECTION_TEST"
  "DATA_RESIDENCY_COMPLIANCE_TEST"
  "SWIFT_MESSAGE_INTEGRITY_TEST"
  "TLS13_FORWARD_SECRECY_TEST"
  "BURST_CONCURRENCY_BURST_TEST"
  "MULTI_TENANT_ISOLATION_TEST"
  "GPS_SPOOFING_DETECTION_TEST"
  "AUTO_HEAL_TRIGGER_TEST"
  "AFFILIATE_VAULT_SETTLEMENT_TEST"
  "PRICING_ENGINE_COMPLEXITY_CALC"
)

for TEST in "${TESTS[@]}"; do
  echo "🔍 Testing: $TEST"
  curl -s -X POST "https://diva-core.com/sandbox/process" \
    -H "Authorization: Bearer sandbox_secret_test_token_123" \
    -H "Content-Type: application/json" \
    -d "{\"action\": \"$TEST\"}"
  echo -e "\n--------------------------------------------------"
done
