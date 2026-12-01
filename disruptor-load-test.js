import { divaDisruptor } from './features/DivaDisruptorEngine.ts';

async function runMassiveLoadTest() {
    console.log("⚡ [MASSIVE LOAD TEST] Starting 2 Million Requests Disruptor Test...");
    
    const totalRequests = 50000000;
    const batchSize = 5000; // تقسيم الطلبات على دفعات لحماية الذاكرة
    const startTime = performance.now();
    
    let processedCount = 0;

    for (let i = 0; i < totalRequests; i += batchSize) {
        const currentBatchSize = Math.min(batchSize, totalRequests - i);
        const promises = [];

        for (let j = 0; j < currentBatchSize; j++) {
            const requestId = i + j;
            promises.push(
                divaDisruptor.publishJob(
                    "MEASURE_MASSIVE_EDGE_LATENCY", 
                    { testId: requestId }, 
                    "GLOBAL_SOVEREIGN_UNI"
                )
            );
        }

        await Promise.all(promises);
        processedCount += currentBatchSize;
        
if (processedCount % 10000000 === 0 || processedCount === totalRequests) {
  console.log(`🚀 [PROGRESS] Processed ${processedCount} / ${totalRequests} requests...`);
}

    }

    const endTime = performance.now();
    const totalTimeSec = ((endTime - startTime) / 1000).toFixed(2);

    console.log(`✅ [2M LOAD TEST COMPLETED SUCCESSFULLY]`);
    console.log(`📊 Total Requests: ${totalRequests}`);
    console.log(`⏱️ Total Time: ${totalTimeSec} seconds`);
}

runMassiveLoadTest();
