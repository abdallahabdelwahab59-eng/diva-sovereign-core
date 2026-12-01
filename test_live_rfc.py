import urllib.request, json
payload = {'deviceId': 'SAT-PIPE-01', 'coordinates': {'lat': 30.0444, 'lng': 31.2357}, 'metrics': {'pressure': 450}, 'timestamp': '2026-11-04T00:00:00Z'}
body = json.dumps(payload).encode('utf-8')
req = urllib.request.Request('https://diva-core.com/api/v2/satellite/telemetry-ingest', data=body, headers={'Content-Type': 'application/json', 'Authorization': 'Bearer Diva_sovereign_secret_key_2026_fallback', 'x-satellite-hmac': 'invalid_signature_test', 'User-Agent': 'DIVA-RFCTester/1.0'}, method='POST')
try:
    with urllib.request.urlopen(req) as res:
        print('Live Response:', res.read().decode('utf-8'))
except Exception as e:
    print('Live RFC 7807 Response:', e.read().decode('utf-8') if hasattr(e, 'read') else str(e))
