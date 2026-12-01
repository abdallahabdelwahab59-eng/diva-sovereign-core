D="diva-core.com"
P="/api/v2/edge"

echo "1️⃣ [GOVERNOR] فحص صحة الموارد وحجم القاعدة الفعلي:"
curl -s "https://${D}${P}/governor"

echo -e "\n\n2️⃣ [SHIELD WAF] محاكاة هجوم اختراق حقيقي (SQL Injection) — يجب أن يرد بـ 403:"
curl -s -o /dev/null -w "HTTP_STATUS: %{http_code} (BLOCKED)\n" "https://${D}${P}/steel-shield?id=1'%20OR%20'1'='1"

echo -e "\n3️⃣ [CRYPTO VAULT] تشفير عسكري حي بـ AES-GCM-256:"
curl -s "https://${D}${P}/crypto-vault?text=INVESTOR_CONFIDENTIAL_2026"

echo -e "\n4️⃣ [REPORTER] إثبات التناغم — التقرير يلتقط الهجوم الذي حدث للتو ويوثقه في D1:"
curl -s "https://${D}${P}/reporter"

echo -e "\n5️⃣ [MATRIX] لوحة القيادة المركزية:"
curl -s "https://${D}${P}/sovereign-matrix"
