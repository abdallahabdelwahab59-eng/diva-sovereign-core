#!/usr/bin/env bash
set -euo pipefail
BASE="https://diva-core.com"
echo "[1/3] Checking Tenant Progressive Security Policy Endpoint..."
P_CODE=$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/v1/security/tenant-policy?email=probe@diva-core.com")
echo "  -> /api/v1/security/tenant-policy => HTTP $P_CODE"
test "$P_CODE" = "200"

echo "[2/3] Checking Billing Webhook Validation Guard..."
W_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/v1/billing/webhook" -H "Content-Type: application/json" -d '{}')
echo "  -> /api/v1/billing/webhook (empty guard) => HTTP $W_CODE"
test "$W_CODE" = "400"

echo "[3/3] Checking Enterprise Wire Transfer Validation Guard..."
WIRE_CODE=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/v1/billing/wire-request" -H "Content-Type: application/json" -d '{}')
echo "  -> /api/v1/billing/wire-request (empty guard) => HTTP $WIRE_CODE"
test "$WIRE_CODE" = "400"
echo "ALL ECONOMIC KERNEL & WIRE TRANSFER GUARDS VERIFIED."
