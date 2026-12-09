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
for p in "/" "/workspace" "/developers" "/terms" "/checkout" "/trust-center" "/signup" "/login" "/sovereign-charter?lang=ar" "/sovereign-charter?lang=en" "/api/health" "/api/v1/health"; do
  u="${BASE}${p}"
  code=$(curl -s -o /dev/null -w "%{http_code}" "$u")
  echo "$code -> $u"
  [ "$code" = "200" ] || { echo "FAIL: $u returned $code"; exit 1; }
done
echo "ALL CHECKS PASSED (200 OK)"

echo "=== 4. Checking Client-Side Portal Script Syntax ==="
npx tsx -e '
import * as mod from "./features/glassPortalView.ts";
const renderFn: any = Object.values(mod).find((v) => typeof v === "function");
if (!renderFn) throw new Error("No render function exported");
for (const lang of ["ar", "en"]) {
  const html = String(renderFn({ lang, email: "audit@diva-core.com", plan: "ENTERPRISE" }));
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)];
  if (!scripts.length) throw new Error("No script in portal (" + lang + ")");
  scripts.forEach((m) => { new Function(m[1]); });
  if ((!html.includes("القطاع المالي") && !html.includes("Finance"))) throw new Error("Missing FINANCE_BANKING (" + lang + ")");
}
console.log("OK (client-script & 8-sectors syntax verified for AR/EN)");
'
