import https from 'https';

const TOTAL = 50000;
const CONCURRENCY = 150;
const agent = new https.Agent({ keepAlive: true, maxSockets: CONCURRENCY });

let completed = 0;
let success = 0;
let failed = 0;
let started = 0;
let active = 0;
const start = Date.now();

console.log(`============================================================`);
console.log(`  DIVA SOVEREIGN EDGE - LIVE 50,000 REQUESTS BENCHMARK      `);
console.log(`============================================================`);

function sendRequest() {
  if (started >= TOTAL) return;
  started++;
  active++;

  const req = https.request({
    hostname: 'diva-core.com',
    path: '/api/health',
    method: 'GET',
    agent: agent
  }, (res) => {
    res.resume();
    if (res.statusCode === 200) success++;
    else failed++;
    onFinish();
  });

  req.on('error', () => {
    failed++;
    onFinish();
  });

  req.end();
}

function onFinish() {
  active--;
  completed++;
  if (completed % 10000 === 0) {
    console.log(`[PROGRESS] Processed ${completed} / ${TOTAL} live requests...`);
  }
  if (completed === TOTAL) {
    const timeSec = ((Date.now() - start) / 1000).toFixed(2);
    const rps = Math.round(TOTAL / timeSec);
    console.log(`------------------------------------------------------------`);
    console.log(`Total Live Requests : ${TOTAL}`);
    console.log(`HTTP 200 Success    : ${success}`);
    console.log(`Network Dropped     : ${failed}`);
    console.log(`Total Time          : ${timeSec}s`);
    console.log(`Live Throughput     : ${rps} req/s`);
    console.log(`============================================================`);
    agent.destroy();
  } else {
    sendRequest();
  }
}

for (let i = 0; i < CONCURRENCY; i++) sendRequest();
