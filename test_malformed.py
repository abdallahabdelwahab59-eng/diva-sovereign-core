import urllib.request, json
payload = {'deviceId': 'SAT-PIPE-01'}
body = json.dumps(payload).encode('utf-8')
req = urllib.request.Request('https://diva-core.com/api/v2/satellite/telemetry-ingest', data=body, headers={'Content-Type': 'application/json', 'Authorization': 'Bearer Diva_sovereign_secret_key_2026_fallback', 'x-satellite-hmac': 'valid_dummy_sig', 'User-Agent': 'DIVA-Tester/1.0'}, method='POST')
try:
    with urllib.request.urlopen(req) as res:
        print('Response:', res.read().decode('utf-8'))
except Exception as e:
    print('Malformed Test Result:', e.read().decode('utf-8') if hasattr(e, 'read') else str(e))
