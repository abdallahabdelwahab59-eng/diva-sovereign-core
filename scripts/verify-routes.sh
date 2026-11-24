#!/usr/bin/env bash
set -euo pipefail

cd /public/DIVA

echo "=== 1. Checking static route wiring in server.ts ==="
required_routes=(
  "/workspace"
  "/trust-center
  /signup"
  "/sovereign-charter"
  "/api/health"
  "/api/v1/health"
)

for r in "${required_routes[@]}"; do
  grep -q "$r" server.ts || { echo "MISSING ROUTE IN server.ts: $r"; exit 1; }
  echo "OK (static): $r"
done

echo "=== 2. Checking wrangler dry-run bundle ==="
npx wrangler deploy server.ts --config wrangler.toml --dry-run >/dev/null
echo "OK (bundle dry-run)"

echo "=== 3. Checking live production endpoints ==="
urls=(
  "https://diva-core.com/"
  "https://diva-core.com/workspace"
  "https://diva-core.com/trust-center"
  "https://diva-core.com/sovereign-charter?lang=ar"
  "https://diva-core.com/sovereign-charter?lang=en"
  "https://diva-core.com/api/health"
  "https://diva-core.com/api/v1/health"
)

for u in "${urls[@]}"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$u")
  echo "$code -> $u"
  [ "$code" = "200" ] || { echo "FAILED LIVE CHECK: $u (got $code)"; exit 1; }
done

echo "ALL CHECKS PASSED (200 OK)"

echo "=== 4. Deep Body Integrity Check (No PORTAL_ERR / ReferenceError) ==="
BODY_CHECK=$(curl -s "https://diva-core.com")
if echo "$BODY_CHECK" | grep -qE "PORTAL_ERR|ReferenceError|TypeError|CRITICAL_SERVER_EXCEPTION"; then
  echo "FATAL: Runtime error detected in production HTML body!"
  exit 1
fi
echo "OK: Clean HTML payload verified (Zero runtime errors)"
