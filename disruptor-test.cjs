const { DivaDisruptor } = require('./features/DivaDisruptorEngine.ts');

async function runDisruptorTest() {
    console.log("🚀 [DIVA TEST] Starting DivaDisruptor Outbound Marketing Test...");

    const aiResponseText = "DIVA Core Autonomous Enterprise Suite - Global Next-Gen AI Solutions";

    try {
        const result = await DivaDisruptor.publishJob(
            "PROCESS_OUTBOUND_MARKETING", 
            { productName: aiResponseText }, 
            "GLOBAL_SOVEREIGN_UNI"
        );

        console.log("✅ [TEST SUCCESS] Job published successfully!");
        console.log("📊 [RESULT DATA]:", JSON.stringify(result, null, 2));
    } catch (error) {
        console.error("❌ [TEST FAILED] Error executing disruptor job:", error.message);
    }
}

runDisruptorTest();

