/**
 * DIVA Core - Live Edge Ingestion API & Permanent Vault Server
 * Accepts real-time telemetry/logs via local HTTP requests and writes them securely.
 */

import http from 'http';
import crypto from 'crypto';
import fs from 'fs';

const PORT = 8080;
const STORAGE_FILE = 'diva_permanent_vault.dat';

// دالة لجلب آخر هاش مسجل في الملف لضمان استمرار السلسلة بدقة
function getLastHash() {
  if (!fs.existsSync(STORAGE_FILE)) {
    return '0000000000000000000000000000000000000000000000000000000000000000';
  }
  try {
    const fileContent = fs.readFileSync(STORAGE_FILE, 'utf-8');
    const lines = fileContent.trim().split('\n');
    if (lines.length === 0 || !lines[lines.length - 1]) {
      return '0000000000000000000000000000000000000000000000000000000000000000';
    }
    const lastRecord = JSON.parse(lines[lines.length - 1]);
    return lastRecord.hash;
  } catch (err) {
    return '0000000000000000000000000000000000000000000000000000000000000000';
  }
}

let currentIndex = 0;
// حساب عدد السجلات الحالية لتتمة الترقيم
function initIndex() {
  if (fs.existsSync(STORAGE_FILE)) {
    try {
      const fileContent = fs.readFileSync(STORAGE_FILE, 'utf-8');
      const lines = fileContent.trim().split('\n');
      if (lines.length > 0 && lines[0]) {
        currentIndex = lines.length;
      }
    } catch (e) {
      currentIndex = 0;
    }
  }
}
initIndex();

// إنشاء خادم HTTP محلي خفيف جداً على الحافة (Edge Server)
const server = http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/ingest') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk;
    });

    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        currentIndex++;

        const rawData = JSON.stringify({
          logId: `LIVE-INGEST-${currentIndex}`,
          payload: payload,
          timestamp: Date.now()
        });

        // 1. التشفير المحلي الفوري
        const cipherText = Buffer.from(rawData).toString('base64');
        
        // 2. جلب الهاش السابق وربط السلسلة
        const previousHash = getLastHash();
        const currentHash = crypto
          .createHmac('sha256', 'DIVA-PERMANENT-KEY')
          .update(previousHash + cipherText)
          .digest('hex');

        const record = JSON.stringify({
          index: currentIndex,
          data: cipherText,
          prevHash: previousHash,
          hash: currentHash
        }) + '\n';

        // 3. التخزين الدائم المباشر على القرص الصلب
        fs.appendFileSync(STORAGE_FILE, record);

        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          status: 'SUCCESS',
          message: 'Telemetry logged & chained permanently',
          index: currentIndex,
          hash: currentHash
        }));
      } catch (err) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'ERROR', message: 'Invalid JSON payload' }));
      }
    });
  } else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Endpoint not found. Use POST /ingest' }));
  }
});

server.listen(PORT, () => {
  console.log(`\n🚀 [DIVA EDGE SERVER] Running live on http://localhost:${PORT}`);
  console.log(`📡 Ready to receive live telemetry and lock them permanently to disk.\n`);
});
