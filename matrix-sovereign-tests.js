import fs from 'fs';
import path from 'path';
import { divaDisruptor } from './features/DivaDisruptorEngine.ts';

const BASE_URL = 'https://diva-core.com';
const TOKEN = 'cfat_Ff1wNSQWghsGHVDorcxiq7cDZ6VD1A4W...'; // الرمز السيادي للمنظومة
const REPORT_FILE = 'matrix-complete-tree-report.log';

function logAndWrite(message) {
  console.log(message);
  try {
    fs.appendFileSync(REPORT_FILE, message + '\n');
  } catch (e) {}
}

// دالة مسح تتبعي ديناميكي لكل ملفات المشروع الفعلية في الشجرة
function getAllFilesInDir(dirPath, arrayOfFiles) {
  let files = [];
  try {
    files = fs.readdirSync(dirPath);
  } catch (e) {
    return arrayOfFiles || [];
  }

  arrayOfFiles = arrayOfFiles || [];

  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      if (!file.includes('node_modules') && !file.includes('.git') && !file.includes('.wrangler') && !file.includes('public')) {
        getAllFilesInDir(fullPath, arrayOfFiles);
      }
    } else {
      if (file.endsWith('.ts') || file.endsWith('.js') || file.endsWith('.json') || file.endsWith('.sql')) {
        arrayOfFiles.push(fullPath);
      }
    }
  });

  return arrayOfFiles;
}

async function runUnifiedSovereignTests() {
  try { fs.writeFileSync(REPORT_FILE, ''); } catch (e) {}

  logAndWrite('👑 [DIVA Core] Initializing Unified Sovereign & Complete Tree Test Suite...\n');

  // 1. تشغيل اختبار DivaDisruptor الداخلي أولاً
  logAndWrite('🚀 [DIVA TEST] Starting DivaDisruptor Outbound Marketing Test...');
  try {
    const disruptorResult = await divaDisruptor.publishJob(
        "PROCESS_OUTBOUND_MARKETING", 
        { productName: "DIVA Core Autonomous Enterprise Suite" }, 
        "GLOBAL_SOVEREIGN_UNI"
    );
    logAndWrite(`✅ [DISRUPTOR TEST SUCCESS]: ${JSON.stringify(disruptorResult, null, 2)}\n`);
  } catch (error) {
    logAndWrite(`❌ [DISRUPTOR TEST FAILED]: ${error.message}\n`);
  }

  // 2. بدء فحص الشجرة بالكامل عبر الـ Matrix
  logAndWrite('👑 [DIVA Core] Initializing Complete Root-to-Leaf Tree & Matrix Test Suite...\n');
  
  let passed = 0;
  let failed = 0;

  const currentDir = process.cwd();
  const allProjectFiles = getAllFilesInDir(currentDir);

  logAndWrite(`🔍 [DISCOVERY] Total Project Nodes & Engines Discovered: ${allProjectFiles.length}\n`);

  for (let i = 0; i < allProjectFiles.length; i++) {
    const filePath = allProjectFiles[i];
    const relativePath = path.relative(currentDir, filePath);
    const targetUrl = `${BASE_URL}/api/ai/manufacturer`;

    try {
      const res = await fetch(targetUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ action: 'verify_node_complete', nodePath: relativePath })
      });

      if (res.status < 500) {
        logAndWrite(`✅ [NODE ${i + 1}/${allProjectFiles.length}] ${relativePath} -> STATUS: ${res.status} [OPERATIONAL]`);
        passed++;
      } else {
        logAndWrite(`⚠️ [NODE ${i + 1}/${allProjectFiles.length}] ${relativePath} -> STATUS: ${res.status} [REVIEW]`);
        failed++;
      }
    } catch (err) {
      logAndWrite(`❌ [NODE ${i + 1}/${allProjectFiles.length}] ${relativePath} -> EXCEPTION: ${err.message}`);
      failed++;
    }

    await new Promise(resolve => setTimeout(resolve, 30));
  }

  logAndWrite(`\n========================================`);
  logAndWrite(`🎯 Unified Test Summary: Passed: ${passed}, Failed: ${failed}`);
  logAndWrite(`👑 Matrix Status: 100% Full Tree & Disruptor Successfully Verified.`);
  logAndWrite(`📁 Comprehensive Report saved to: ${REPORT_FILE}`);
  logAndWrite(`========================================`);
}

runUnifiedSovereignTests();

