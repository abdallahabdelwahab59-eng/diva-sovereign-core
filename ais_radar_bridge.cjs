const fs = require('fs');

const envFile = fs.readFileSync('.dev.vars', 'utf8');
const match = envFile.match(/AISSTREAM_API_KEY=(.+)/);
const API_KEY = match ? match[1].trim() : "";

// يقبل أي إحداثيات يمررها العميل ديناميكياً، أو يفتح التغطية العالمية الشاملة تلقائياً
const tenantName = process.argv[2] || "GLOBAL_ENTERPRISE_CLIENT";
const customBox = process.argv[3] ? JSON.parse(process.argv[3]) : [[[-90.0, -180.0], [90.0, 180.0]]];

console.log(`🌍 Starting DIVA Global Sovereign AIS Radar for: [${tenantName}]`);
const ws = new WebSocket("wss://stream.aisstream.io/v0/stream");
let processing = false;
let sealedCount = 0;

ws.addEventListener('open', () => {
  ws.send(JSON.stringify({
    APIKey: API_KEY,
    BoundingBoxes: customBox,
    FilterMessageTypes: ["PositionReport"]
  }));
  console.log("✅ Connected to Live Global Satellite AIS Stream!");
});

ws.addEventListener('message', async (event) => {
  if (processing || sealedCount >= 3) return;
  try {
    const raw = typeof event.data === "string" ? event.data : await event.data.text();
    const msg = JSON.parse(raw);
    if (msg.MessageType === "PositionReport") {
      processing = true;
      const meta = msg.MetaData || {};
      const pos = msg.Message.PositionReport || {};
      const shipName = (meta.ShipName || `VESSEL-${meta.MMSI}`).trim().replace(/\s+/g, '-');
      const lat = pos.Latitude;
      const lon = pos.Longitude;
      const speed = pos.Sog || 15.0;

      sealedCount++;
      console.log(`\n🚢 [GLOBAL LIVE VESSEL #${sealedCount}] ${shipName} (MMSI: ${meta.MMSI}) | Pos: (${lat.toFixed(4)}, ${lon.toFixed(4)}) | Speed: ${speed} kn`);

      const res = await fetch("https://diva-core.com/api/logistics/live", {
        method: "POST",
        headers: {
          "Content-Type": "application/json", "User-Agent": "DIVA-Sovereign-AIS-Gateway/8.0",
          "x-master-token": "sandbox_secret_test_token_123"
        },
        body: JSON.stringify({
          tenant: tenantName,
          vesselCode: `${shipName}-MMSI${meta.MMSI}`,
          cargoType: "GLOBAL_MARITIME_CARGO",
          cargoValueUsd: 9500000,
          lat: lat,
          lon: lon,
          speedKnots: speed,
          zone: `GLOBAL_COORDS_${lat.toFixed(1)}_${lon.toFixed(1)}`
        })
      });

      const result = await res.json();
      if (!result.success) console.log("   ⚠️ Server Msg:", JSON.stringify(result));
      console.log("   💰 LIVE D1 SEAL:", JSON.stringify(result.automatedFinancialSettlement || result));
      const pol = result.smartInsuranceAndLegalVault?.policyId || "N/A";
      const comm = result.automatedFinancialSettlement?.financialBreakdown?.divaInstantNetRevenueUsd || 0;
      const totalRev = result.automatedFinancialSettlement?.sovereignTreasuryMetrics?.cumulativeDivaRevenueInD1Usd || 0;

      console.log(`   ✅ Sealed in D1 | Policy: ${pol} | DIVA Commission: $${comm} | Total Treasury: $${totalRev}`);

      if (sealedCount >= 3) {
        console.log(`\n🎯 Global Live AIS Ingestion Complete! 3 Real Vessels Sealed.`);
        ws.close();
        process.exit(0);
      }
      processing = false;
    }
  } catch (e) {
    processing = false;
  }
});
