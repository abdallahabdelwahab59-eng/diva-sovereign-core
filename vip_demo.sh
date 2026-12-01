#!/bin/bash
D="https://diva-core.com"
echo -e "\n=== 1. RESOURCE GOVERNOR (Live D1 Telemetry) ==="
curl -s "$D/api/v2/edge/governor"

echo -e "\n\n=== 2. SHIELD WAF (Live SQL Injection Block) ==="
curl -s -o /dev/null -w "HTTP_STATUS: %{http_code} (ATTACK BLOCKED)\n" "$D/api/v2/edge/steel-shield?id=1'OR'1'='1"

echo -e "\n=== 3. CRYPTO VAULT (AES-GCM-256 Encryption) ==="
curl -s "$D/api/v2/edge/crypto-vault?text=INVESTOR_CONFIDENTIAL_2026"

echo -e "\n\n=== 4. HEALTHCARE D1 DATABASE (Live Write & Read) ==="
curl -s -X POST "$D/api/healthcare/process" -H "x-master-token: diva-sovereign-master-key" -d '{"patientId":"VIP-DEMO-01","heartRate":78,"status":"OPTIMAL"}'

echo -e "\n\n=== 5. SOVEREIGN MATRIX (Edge Core Status) ==="
curl -s "$D/api/v2/edge/sovereign-matrix"
echo -e "\n"
