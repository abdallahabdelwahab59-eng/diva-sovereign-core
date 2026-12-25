export interface SovereignPricingResult {
  startupSaaSPriceUSD: number;
  businessSaaSPriceUSD: number;
  onPremiseShadowValuationUSD: number;
  publicOnPremiseLabel: string;
  regionCode: string;
  pppMultiplier: number;
  commissionRate: string;
  complexityScore: number;
}

export function resolveRegionalPPP(countryCode: string): { region: string; multiplier: number } {
  const cc = (countryCode || "US").toUpperCase();
  const tier1 = new Set(["US","CA","GB","DE","FR","CH","NL","SE","NO","DK","AU","SG","JP","IE","BE","AT","FI","LU"]);
  const gcc = new Set(["SA","AE","QA","KW","BH","OM"]);
  const menaLatam = new Set(["EG","JO","MA","TN","DZ","LB","IQ","BR","MX","AR","CL","CO","TR","ZA","MY","TH","PL","RO"]);
  if (tier1.has(cc)) return { region: "GLOBAL_TIER_1", multiplier: 1.0 };
  if (gcc.has(cc)) return { region: "GCC_ENTERPRISE", multiplier: 0.95 };
  if (menaLatam.has(cc)) return { region: "MENA_EMERGING_MARKETS", multiplier: 0.65 };
  return { region: "GLOBAL_DEVELOPING_195", multiplier: 0.55 };
}


async function readProductionPricingSignals(env: any): Promise<{
  readinessStatus: string;
  liveMultiplierAdjustment: number;
  fxRatesCount: number;
}> {
  let readinessStatus = "UNKNOWN";
  let liveMultiplierAdjustment = 1.0;
  let fxRatesCount = 0;

  try {
    const db = env?.DB;
    if (db && typeof db.prepare === "function") {
      try {
        const memRow = await db
          .prepare("SELECT value FROM diva_model_memory WHERE key = ? LIMIT 1")
          .bind("READINESS_LATEST_STATUS")
          .first();
        if (memRow?.value) {
          const parsed = typeof memRow.value === "string" ? JSON.parse(memRow.value) : memRow.value;
          const st = String(parsed?.status || parsed?.state || "").toUpperCase();
          if (st) readinessStatus = st;
          if (st === "UNHEALTHY") liveMultiplierAdjustment = 0.9;
          else if (st === "DEGRADED" || st === "TIMEOUT") liveMultiplierAdjustment = 0.95;
          else if (st === "HEALTHY" || st === "READY" || st === "OK") liveMultiplierAdjustment = 1.0;
        }
      } catch (_) {}

      try {
        const fxRow = await db
          .prepare("SELECT value FROM diva_model_memory WHERE key = ? LIMIT 1")
          .bind("FX_RATES_USD_LATEST")
          .first();
        if (fxRow?.value) {
          const fxParsed = typeof fxRow.value === "string" ? JSON.parse(fxRow.value) : fxRow.value;
          const ratesObj = fxParsed?.rates && typeof fxParsed.rates === "object" ? fxParsed.rates : fxParsed;
          if (ratesObj && typeof ratesObj === "object") {
            fxRatesCount = Object.keys(ratesObj).length;
          }
        }
      } catch (_) {}
    }
  } catch (_) {}

  return { readinessStatus, liveMultiplierAdjustment, fxRatesCount };
}

export async function calculateSovereignPrice(
  params: { codeLength?: number; tier?: string; customRequirements?: any; countryCode?: string },
  env?: any
): Promise<SovereignPricingResult> {
  const codeLength = Number(params.codeLength || 1200);
  const tier = (params.tier || "ENTERPRISE").toUpperCase();
  const reqs = params.customRequirements || {};
  const { region, multiplier } = resolveRegionalPPP(params.countryCode || "US");

  let complexityScore = 1.0;
  if (tier === "PRO") complexityScore += 0.8;
  if (tier === "ENTERPRISE") complexityScore += 1.5;
  if (codeLength > 3000) complexityScore += 0.4;

  const activeNodes = Number(reqs.active_nodes_count || reqs.activeNodesCount || 1);
  const dataVolume = Number(reqs.data_volume_gb || reqs.dataVolumeGb || 10);
  complexityScore += Math.min(activeNodes * 0.02, 2.5);
  complexityScore += Math.min(dataVolume * 0.001, 2.0);
  complexityScore = Number(complexityScore.toFixed(2));

  const prodSignals = await readProductionPricingSignals(env);
  const effectiveMultiplier = multiplier * prodSignals.liveMultiplierAdjustment;
  const startupSaaSPriceUSD = Math.round(Math.min(Math.max(299 * complexityScore * effectiveMultiplier, 199), 4900));
  const businessSaaSPriceUSD = Math.round(Math.min(Math.max(899 * complexityScore * effectiveMultiplier, 599), 14500));
  const onPremiseShadowValuationUSD = Math.round(Math.min(Math.max(18000 * complexityScore * prodSignals.liveMultiplierAdjustment, 18000), 990000));

  return {
    startupSaaSPriceUSD,
    businessSaaSPriceUSD,
    onPremiseShadowValuationUSD,
    publicOnPremiseLabel: "CUSTOM_SOVEREIGN_QUOTE",
    regionCode: region,
    pppMultiplier: multiplier,
    commissionRate: "20% - 30%",
    complexityScore
  };
}

export async function handlePricingEngine(request: Request, env: any): Promise<Response> {
  const headers = { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" };
  try {
    const cfCountry = String((request as any).cf?.country || new URL(request.url).searchParams.get("country") || "US");
    if (request.method === "GET") {
      const sample = await calculateSovereignPrice({ countryCode: cfCountry }, env);
      return new Response(JSON.stringify({
        success: true,
        protocol: "HYBRID_SAAS_AND_PRIVATE_ON_PREMISE",
        detectedCountry: cfCountry,
        publicPricing: {
          startupSaaS: `$${sample.startupSaaSPriceUSD}/mo`,
          businessSaaS: `$${sample.businessSaaSPriceUSD}/mo`,
          onPremiseServerLicense: "Custom Sovereign Quote (Hardware-Bound EULA)"
        }
      }, null, 2), { status: 200, headers });
    }
    const body: any = await request.json().catch(() => ({}));
    const res = await calculateSovereignPrice({
      codeLength: body.codeLength || 1500,
      tier: body.tier || "ENTERPRISE",
      customRequirements: body.customRequirements || {},
      countryCode: body.countryCode || cfCountry
    }, env);

    const hasMaster = request.headers.get("x-master-token") === env?.RADAR_SECRET_TOKEN;
    return new Response(JSON.stringify({
      success: true,
      protocol: "HYBRID_SAAS_AND_PRIVATE_ON_PREMISE",
      detectedCountry: cfCountry,
      regionCode: res.regionCode,
      publicTiers: {
        startupSaaSUSD: res.startupSaaSPriceUSD,
        businessSaaSUSD: res.businessSaaSPriceUSD,
        onPremiseServerLicense: "CUSTOM_SOVEREIGN_QUOTE"
      },
      ...(hasMaster ? { founderShadowValuationUSD: res.onPremiseShadowValuationUSD } : {})
    }, null, 2), { status: 200, headers });
  } catch (err: any) {
    return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500, headers });
  }
}
