#!/usr/bin/env bash
set -e
BASE="https://diva-core.com"
echo "=== 1. Checking static route wiring in server.ts ==="
for r in /workspace /trust-center /signup /login /sovereign-charter /api/health /api/v1/health; do
  grep -q "$r" server.ts && echo "OK (static): $r" || { echo "MISSING: $r"; exit 1; }
done
echo "=== 2. Checking wrangler dry-run bundle ==="
npx wrangler deploy server.ts --config wrangler.toml --env="" --dry-run >/dev/null
echo "OK (bundle dry-run)"
echo "=== 3. Checking live production endpoints ==="
for p in "/" "/workspace" "/trust-center" "/signup" "/login" "/sovereign-charter?lang=ar" "/sovereign-charter?lang=en" "/api/health" "/api/v1/health"; do
  u="${BASE}${p}"
  code=$(curl -s -o /dev/null -w "%{http_code}" "$u")
  echo "$code -> $u"
  [ "$code" = "200" ] || { echo "FAIL: $u returned $code"; exit 1; }
done
echo "ALL CHECKS PASSED (200 OK)"
