class EdgeThreatRadar {
    constructor() {
        this.blockedIPs = new Set();
        this.anomalyThreshold = 3; // الحد الأقصى للطلبات الشاذة قبل الحظر الفوري
        this.requestTracker = new Map();
    }

    // محاكاة فحص حركة المرور عند الحافة (Edge Middleware)
    inspectTraffic(ip, actionType) {
        if (this.blockedIPs.has(ip)) {
            return { status: "BLOCKED", message: `Access Denied: IP ${ip} is isolated by Sovereign Edge Radar.` };
        }

        // تتبع الأنماط الشاذة أو هجمات الحرمان من الخدمات / الاستطلاع
        let count = this.requestTracker.get(ip) || 0;
        if (actionType === "SUSPICIOUS_PROBE" || actionType === "BRUTE_FORCE") {
            count++;
            this.requestTracker.set(ip, count);
        }

        if (count >= this.anomalyThreshold) {
            this.blockedIPs.add(ip);
            return { status: "AUTO_ISOLATED", message: `🚨 Threat Detected! IP ${ip} automatically quarantined in sub-milliseconds.` };
        }

        return { status: "ALLOWED", message: "Traffic verified and routed through secure path." };
    }
}

async function runThreatRadarTest() {
    console.log("🛡️ [THREAT RADAR TEST] Initializing Autonomous Edge Defense...\n");
    const radar = new EdgeThreatRadar();

    const maliciousIP = "194.25.10.88";

    console.log(radar.inspectTraffic(maliciousIP, "NORMAL_REQUEST"));
    console.log(radar.inspectTraffic(maliciousIP, "SUSPICIOUS_PROBE"));
    console.log(radar.inspectTraffic(maliciousIP, "SUSPICIOUS_PROBE"));
    // الطلب الثالث سيؤدي لتجاوز الحد والحظر الذاتي الفوري
    console.log(radar.inspectTraffic(maliciousIP, "BRUTE_FORCE"));

    // محاولة دخول جديدة من نفس الـ IP بعد العزل
    console.log("\n🧪 Testing subsequent request from quarantined IP:");
    console.log(radar.inspectTraffic(maliciousIP, "NORMAL_REQUEST"));
}

runThreatRadarTest();
