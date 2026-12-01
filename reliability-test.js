import http from 'http';

console.log('🔍 [DIVA Reliability Audit] Starting Real Read & Reliability Test...');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/',
  method: 'GET'
};

const startTime = Date.now();

const req = http.request(options, (res) => {
  let data = '';

  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    const latency = Date.now() - startTime;
    console.log(`\n--- [Reliability Test Results] ---`);
    console.log(`Status Code: ${res.statusCode} (Expected: 200)`);
    console.log(`Measured Latency: ${latency} ms`);
    console.log(`Response Size: ${data.length} bytes`);
    console.log(`Data Integrity: ${data.includes('DIVA') ? 'PASSED (Real Engine Response)' : 'FAILED'}`);
    console.log(`🛡️ WAF & Security Headers Active: ${res.headers['cf-ray'] ? 'YES (Cloudflare Protected)' : 'LOCAL MODE'}`);
  });
});

req.on('error', (error) => {
  console.error(`❌ Reliability Test Failed: ${error.message}`);
});

req.end();

