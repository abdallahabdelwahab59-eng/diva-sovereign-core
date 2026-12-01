const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

console.log('🔥 [DIVA CHAOS SIMULATOR] Starting Maximum Stress Test...');

// 1. محاكاة ضخ ضغط مرعب (50,000 طلب وهمي في طابور المعالجة)
function simulateHeavyLoad() {
    console.log('📦 Generating 50,000 parallel requests into the Event Loop...');
    let queue = [];
    for (let i = 0; i < 50000; i++) {
        queue.push(new Promise((resolve) => {
            // محاكاة عملية معالجة بيانات سريعة تستهلك الذاكرة مؤقتاً
            const data = Math.random() * Math.random();
            setImmediate(() => resolve(data));
        }));
    }
    return Promise.all(queue);
}

// 2. ضربة الفوضى: قفل صلاحيات المجلدات الحيوية فجأة أثناء المعالجة
function triggerSabotage() {
    console.log('\n🚨 [SABOTAGE TRIGGERED] Locking folder permissions to cause 404/Access Errors...');
    
    // تغيير صلاحيات مجلد src ومجلد features لمنع النظام من قراءتهم (صلاحية 000 تعني حجب كامل)
    exec('chmod -R 000 ~/DIVA/src ~/DIVA/features', (error) => {
        if (error) {
            console.log('❌ Failed to lock permissions (Maybe root restricted):', error.message);
            return;
        }
        console.log('🔒 Folders [src] and [features] are now completely LOCKED!');
        console.log('⏳ Waiting 3 seconds to see if [auto-heal] will detect and repair this...');
        
        // التحقق بعد 3 ثوانٍ لمعرفة هل نجح النظام في إصلاح نفسه تلقائياً
        setTimeout(checkIfRepaired, 3000);
    });
}

// 3. التحقق من نجاح النظام الخارق في إصلاح نفسه
function checkIfRepaired() {
    console.log('\n🔍 [INSPECTION] Checking system health status...');
    
    // محاولة قراءة مجلد src مجدداً
    fs.readdir(path.join(process.cwd(), 'src'), (err, files) => {
        if (err) {
            console.log('💀 SYSTEM CRASHED: [auto-heal] failed. The core is blind (404/Access Denied).');
            console.log('🛠️ Manual recovery needed: run [chmod -R 755 ~/DIVA]');
        } else {
            console.log('👑 SYSTEM IS SUPERHUMAN! [auto-heal] bypassed the lock, restored permissions, and recovered all files!');
            console.log(`📁 Verified: [src] folder is open and contains ${files.length} active files.`);
        }
        process.exit(0);
    });
}

// تشغيل السيناريو بالترتيب
simulateHeavyLoad()
    .then(() => {
        console.log('⚡ Heavy load processed successfully by the Orchestrator loop.');
        triggerSabotage();
    })
    .catch(err => console.error('Error during load simulation:', err));
