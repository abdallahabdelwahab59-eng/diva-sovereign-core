import urllib.request
import json

# حزمة بيانات الاختبار لاختبار حماية الستاليت
payload = {
    'deviceId': 'SAT-PIPE-01', 
    'coordinates': {'lat': 30.0444, 'lng': 31.2357}, 
    'metrics': {'pressure': 450, 'temperature': 45, 'windSpeed': 12.5, 'vibrationLevel': 0.08}, 
    'timestamp': '2026-11-04T00:00:00Z'
}

body = json.dumps(payload).encode('utf-8')

# إرسال الطلب مع توقيع أمني وهمي لاختبار الرفض والتسجيل الصامت
req = urllib.request.Request(
    'https://diva-core.com/api/v2/satellite/telemetry-ingest', 
    data=body, 
    headers={
        'Content-Type': 'application/json', 
        'Authorization': 'Bearer Diva_sovereign_secret_key_2026_fallback', 
        'x-satellite-hmac': 'fake_signature_hash_1234567890abcdef', 
        'User-Agent': 'DIVA-Security-Tester/1.0'
    }, 
    method='POST'
)

try:
    with urllib.request.urlopen(req) as res:
        print('Response:', res.read().decode('utf-8'))
except Exception as e:
    error_msg = e.read().decode('utf-8') if hasattr(e, 'read') else str(e)
    print('Security Test Result (Expected Rejection):', error_msg)
