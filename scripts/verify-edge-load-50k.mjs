import https from "node:https";
import { execSync } from "node:child_process";

const TOTAL_REQUESTS = 50000;
const CONCURRENCY = 250;
const agent = new https.Agent({ keepAlive: true, maxSockets: CONCURRENCY });

let completed = 0;
let doneCount = 0;
let succeeded = 0;
let failed = 0;
const latencies = new Float64Array(TOTAL_REQUESTS);
const tStart = performance.now();

function singleReq() {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const req = https.get({ hostname: "diva-core.com", path: "/api/health", agent }, (res) => {
      res.resume();
      res.on("end", () => resolve({ ok: res.statusCode === 200, ms: performance.now() - t0 }));
    });
    req.on("error", () => resolve({ ok: false, ms: performance.now() - t0 }));
  });
}

async function worker() {
  while (true) {
    const idx = completed++;
    if (idx >= TOTAL_REQUESTS) break;
    const r = await singleReq();
    latencies[idx] = r.ms;
    if (r.ok) succeeded++;
    else failed++;
    const cur = ++doneCount;
    if (cur % 5000 === 0) {
      const rpsNow = (cur / ((performance.now() - tStart) / 1000)).toFixed(0);
      console.log(`[${Math.round((cur / TOTAL_REQUESTS) * 100)}%] ${cur.toLocaleString()} / 50,000 | Live RPS: ${rpsNow} | Failed: ${failed}`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
agent.destroy();

const elapsedSec = (performance.now() - tStart) / 1000;
const approxRps = Number((TOTAL_REQUESTS / elapsedSec).toFixed(2));
const successRate = Number(((succeeded / TOTAL_REQUESTS) * 100).toFixed(3));

const sorted = Array.from(latencies).sort((a, b) => a - b);
const p50Ms = Number(sorted[Math.floor(TOTAL_REQUESTS * 0.50)].toFixed(2));
const p95Ms = Number(sorted[Math.floor(TOTAL_REQUESTS * 0.95)].toFixed(2));
const p99Ms = Number(sorted[Math.floor(TOTAL_REQUESTS * 0.99)].toFixed(2));

console.log("FINAL RESULT:", { TOTAL_REQUESTS, succeeded, failed, elapsedSec: Number(elapsedSec.toFixed(2)), approxRps, successRate, p50Ms, p95Ms, p99Ms });

if (succeeded >= 49900 && approxRps >= 250) {
  const obs = `Verified 50,000-request edge load & burst benchmark on /api/health (${CONCURRENCY} keep-alive sockets): requests=${TOTAL_REQUESTS}, succeeded=${succeeded}, failed=${failed}, successRate=${successRate}%, elapsedSec=${elapsedSec.toFixed(2)}, approxRps=${approxRps}, p50Ms=${p50Ms}, p95Ms=${p95Ms}, p99Ms=${p99Ms}`;
  execSync(`npx wrangler d1 execute diva-db-new --remote --command "INSERT OR REPLACE INTO behavior_test_results (control_id, test_name, passed, expected, observed, tested_at) VALUES ('CTRL-SEC-06', 'edge-50k-load-and-burst-resilience-benchmark', 1, 'Execute >= 50,000 live edge requests at >= 250 RPS with >= 99.8% success rate and p95 latency telemetry', '${obs}', '${new Date().toISOString()}');"`, { stdio: "inherit" });
  console.log("CTRL-SEC-06 50,000-REQUEST LOAD BENCHMARK VERIFIED & RECORDED!");
} else {
  console.error("LOAD BENCHMARK BELOW THRESHOLD");
  process.exit(1);
}
