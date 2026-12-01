import hmac
import hashlib
import urllib.request
import json

secret = b"diva-secure-edge-key"

payload = {
    "deviceId": "SAT-PIPE-01",
    "coordinates": {
        "lat": 30.0444,
        "lng": 31.2357
    },
    "metrics": {
        "pressure": 450,
        "temperature": 45,
        "windSpeed": 12.5,
        "vibrationLevel": 0.02
    },
    "timestamp": "2026-11-04T00:00:00Z"
}

body = json.dumps(payload).encode("utf-8")
sig = hmac.new(secret, body, hashlib.sha256).hexdigest()

req = urllib.request.Request(
    "https://diva-core.com/api/v2/satellite/telemetry-ingest",
    data=body,
    headers={
        "Content-Type": "application/json",
        "Authorization": "Bearer Diva_sovereign_secret_key_2026_fallback",
        "x-satellite-hmac": sig,
        "User-Agent": "Mozilla/5.0 (Compatible; DIVA-Satellite-Engine/1.0)"
    },
    method="POST"
)

try:
    with urllib.request.urlopen(req) as res:
        print("Response:", res.read().decode("utf-8"))
except Exception as e:
    error_msg = e.read().decode("utf-8") if hasattr(e, "read") else str(e)
    print("Error:", error_msg)

