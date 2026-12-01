import urllib.request, json, threading, time
def send_request(idx):
    payload = {'deviceId': f'SAT-PIPE-{idx:02d}', 'coordinates': {'lat': 30.0444, 'lng': 31.2357}, 'metrics': {'pressure': 450, 'temperature': 45, 'windSpeed': 12.5, 'vibrationLevel': 0.08}, 'timestamp': '2026-11-04T00:00:00Z'}
    body = json.dumps(payload).encode('utf-8')
    req = urllib.request.Request('https://diva-core.com/api/v2/satellite/telemetry-ingest', data=body, headers={'Content-Type': 'application/json', 'Authorization': 'Bearer Diva_sovereign_secret_key_2026_fallback', 'x-satellite-hmac': 'valid_dummy_sig', 'User-Agent': 'DIVA-LoadTester/1.0'}, method='POST')
    try:
        start = time.time()
        with urllib.request.urlopen(req) as res:
            duration = (time.time() - start) * 1000
            print(f'Request {idx}: Success ({duration:.2f}ms)')
    except Exception as e:
        print(f'Request {idx}: Rejected/Error (Expected due to dummy sig)')
threads = []
for i in range(5):
    t = threading.Thread(target=send_request, args=(i+1,))
    threads.append(t)
    t.start()
for t in threads:
    t.join()
