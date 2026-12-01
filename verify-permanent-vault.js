/**
 * DIVA Core - Permanent Vault Verification & Tamper Detection Engine
 * Reads the permanent edge vault, recalculates hash chains, and verifies 100% integrity.
 */

import fs from 'fs';
import crypto from 'crypto';
import readline from 'readline';

const STORAGE_FILE = 'diva_permanent_vault.dat';

async function verifyVaultIntegrity() {
  if (!fs.existsSync(STORAGE_FILE)) {
    console.log('❌ Error: Vault storage file not found!');
    return;
  }

  console.log('\n🔍 [DIVA VAULT VERIFICATION] Reading and auditing permanent storage file...\n');

  const fileStream = fs.createReadStream(STORAGE_FILE);
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  });

  let previousHash = '0000000000000000000000000000000000000000000000000000000000000000';
  let totalRecordsChecked = 0;
  let isTampered = false;
  let corruptedIndex = -1;

  const startTime = performance.now();

  for await (const line of rl) {
    if (!line.trim()) continue;

    try {
      const record = JSON.parse(line);
      totalRecordsChecked++;

      // إعادة حساب الهاش بنفس المفتاح للتحقق من تطابقه الرياضي
      const recalculatedHash = crypto
        .createHmac('sha256', 'DIVA-PERMANENT-KEY')
        .update(record.prevHash + record.data)
        .digest('hex');

      // التحقق من صحة التسلسل والهاش
      if (record.prevHash !== previousHash || record.hash !== recalculatedHash) {
        isTampered = true;
        corruptedIndex = record.index;
        break;
      }

      previousHash = record.hash;
    } catch (err) {
      console.log(`⚠️ Parse error at line: ${line}`);
    }
  }

  const endTime = performance.now();
  const checkTimeSec = ((endTime - startTime) / 1000).toFixed(4);

  console.log('=============== 🛡️ VAULT AUDIT REPORT ===============');
  console.log(`📦 Total Records Audited          : ${totalRecordsChecked.toLocaleString()}`);
  console.log(`⏱️ Audit Execution Time           : ${checkTimeSec} seconds`);
  console.log(`🔒 Chain & Cryptographic Status   : ${isTampered ? '❌ COMPROMISED' : '✅ SECURE & 100% INTACT'}`);
  
  if (isTampered) {
    console.log(`🚨 TAMPER ALERT: Data modification detected at record index #${corruptedIndex}!`);
  } else {
    console.log(`✨ RESULT: Vault integrity verified. Zero unauthorized modifications found.`);
  }
  console.log('=====================================================\n');
}

verifyVaultIntegrity();
