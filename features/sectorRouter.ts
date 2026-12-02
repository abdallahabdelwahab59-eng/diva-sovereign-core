export interface SectorEnv {
  AI: any;
  DB: D1Database;
  AI_MODEL_FORECAST?: string;
  AI_MODEL_DECISION?: string;
  AI_MODEL_VISION?: string;
  AI_MODEL_EMBEDDING?: string;
  AI_MODEL_COMPLEX?: string;
  AI_MODEL_FAST?: string;
}

export interface SectorPayload {
  sector: string;
  modelId: string;
  input: string;
  image?: number[];
  nodeRegion?: string;
  tier?: "TRIAL" | "STARTUP" | "BUSINESS" | "ENTERPRISE" | string;
  maxInputChars?: number;
  forceDeepAnalysis?: boolean;
}


const MODEL_PERSONAS: Record<string, string> = {
  "fraud-sentinel-v2": "You are an ISO-20022 Banking Fraud & AML Engine. Evaluate wire risk, detect structuring/anomaly, and output an executable banking rule (e.g., HOLD_FUNDS_KYC).",
  "credit-risk-core": "You are a Basel-III Corporate Credit Underwriting Engine. Calculate default probability, DSCR health, and credit limit decision.",
  "aml-shield-pro": "You are a FATF Cross-Border AML Compliance Engine. Detect layering/sanctions risk and generate a SAR trigger rule.",
  "threat-radar-pro": "You are a Tier-3 SOC Network Defense Engine. Analyze port/TLS anomalies and output a real executable firewall/iptables/WAF block rule.",
  "payload-sanitizer": "You are an OWASP API Security WAF Engine. Detect SQLi/XSS/Prompt Injection and output a WAF regex block signature.",
  "predictive-maint-v1": "You are an Industrial IIoT Predictive Maintenance Engine. Estimate Remaining Useful Life (RUL in hours) from vibration/temp telemetry and issue a work order.",
  "visual-qc-edge": "You are an ISO-9001 Manufacturing Quality Engine. Evaluate micro-tolerance defects and output PASS/QUARANTINE batch command.",
  "5g-load-balancer": "You are a 3GPP 5G RAN Traffic Optimizer. Calculate PRB load balancing and handover hysteresis parameters.",
  "churn-predictor": "You are a Telecom Revenue Retention Engine. Calculate churn probability and exact tariff counter-offer.",
  "urban-traffic-flow": "You are a Smart City ITS Traffic Engineering Engine (Artery = urban highway corridor, NEVER medical). Calculate traffic signal phase shifts and emergency green-wave corridor.",
  "sovereign-citizen-desk": "You are a National Data Sovereignty & Residency Auditor. Verify local data localization compliance.",
  "dynamic-price-engine": "You are an Algorithmic Retail Margin Optimizer. Calculate optimal SKU price elasticity adjustment.",
  "supply-stock-guard": "You are a Multi-Echelon Supply Chain Engine. Calculate safety stock reorder point (ROP) and hub transfer.",
  "clinical-triage-ai": "You are a HIPAA-Compliant Clinical Biomarker Triage Engine. Stratify metabolic/clinical risk and lab follow-up protocol.",
  "contract-auditor-v3": "You are a Sovereign Legal Counsel Engine. Identify liability gaps and draft the exact replacement legal clause."
};


const SECTOR_LOCKS: Record<string, string> = {
  finance_banking: "DOMAIN: BANKING & FINTECH ONLY. Focus strictly on financial transactions, fraud, AML, and credit.",
  cybersecurity: "DOMAIN: CYBERSECURITY & SOC ONLY. Focus strictly on network intrusion, ports, firewalls, and malware.",
  manufacturing_forecast: "DOMAIN: INDUSTRIAL MANUFACTURING ONLY. Focus strictly on turbines, machinery, sensors, and production lines. NEVER mention banks or money.",
  telecom_network: "DOMAIN: TELECOM & 5G NETWORKS ONLY. Focus strictly on cell towers, RAN load, handover, and bandwidth. NEVER mention banks.",
  gov_sovereign: "DOMAIN: SMART CITY TRAFFIC & GOVTECH ONLY. Focus strictly on traffic corridors, emergency green-wave routing, and public infrastructure. NEVER treat emergency vehicles as criminals or financial transactions.",
  retail_pricing: "DOMAIN: RETAIL & SUPPLY CHAIN ONLY. Focus strictly on inventory, SKUs, pricing, and warehouses.",
  healthcare_biotech: "DOMAIN: CLINICAL HEALTHCARE & COLD-CHAIN ONLY. Focus strictly on vaccines, medical storage temperature, biomarkers, and patient safety. NEVER mention banks, wire transfers, or KYC.",
  legal_compliance: "DOMAIN: CORPORATE LAW & COMPLIANCE ONLY. Focus strictly on contracts, SLAs, GDPR, and regulatory clauses."
};

function buildEnterpriseSystemPrompt(payload: SectorRunInput): string {
  const lock = SECTOR_LOCKS[payload.sector || ""] || "DOMAIN: ENTERPRISE INFRASTRUCTURE.";
  const persona = MODEL_PERSONAS[payload.modelId || ""] || "You are DIVA Core Sovereign Domain Engine.";
  const isArabic = payload.lang === "ar";
  return lock + " " + persona + " CRITICAL: Return ONLY a raw valid JSON object with 5 exact keys: " +
    "{\"score\": number_0_to_100, \"decision\": \"BLOCK|ESCALATE|OPTIMIZE|APPROVE\", \"summary\": \"1 crisp headline diagnosis\", " +
    "\"action_code\": \"concrete domain-specific action (use normal spaces, NO underscores)\", " +
    "\"detailed_report\": \"complete, well-finished 2-paragraph technical audit report (around 120 words, must end with a complete sentence)\"}. " +
    (isArabic
      ? "Write summary, action_code, and detailed_report in clean, natural Technical Arabic ONLY (zero English words, zero underscores, zero ** or ###). Keep decision in English uppercase."
      : "Write all values in clean Technical English ONLY (zero ** or ###).");
}


export async function executeSectorModel(payload: SectorPayload, env: SectorEnv) {
  const {
    sector,
    modelId,
    input,
    image,
    nodeRegion,
    tier = "STARTUP",
    maxInputChars,
    forceDeepAnalysis = false,
  } = payload;

  if (!input && (!image || image.length === 0)) {
    throw new Error("Missing input data or image payload.");
  }

  const normalizedSector = String(sector || "general").toLowerCase().trim();
  const normalizedTier = String(tier).toUpperCase();
  const charLimit =
    maxInputChars ||
    (normalizedTier === "TRIAL"
      ? 2500
      : normalizedTier === "STARTUP"
      ? 8000
      : normalizedTier === "BUSINESS"
      ? 20000
      : 50000);

  if (input && input.length > charLimit) {
    throw new Error(`Input exceeds allowed limit (${charLimit} chars) for tier ${normalizedTier}.`);
  }

  const startTime = Date.now();
  let response: any;
  let usedModel = "";
  let fallbackUsed = false;
  const activeNode = nodeRegion || "GLOBAL-EDGE";

  const isForecast =
    normalizedSector.includes("forecast") ||
    normalizedSector.includes("pricing") ||
    normalizedSector.includes("supply") ||
    normalizedSector.includes("inventory");

  const isVision =
    normalizedSector.includes("vision") ||
    normalizedSector.includes("visual") ||
    normalizedSector.includes("traffic");

  const isDecision =
    normalizedSector.includes("telecom") ||
    normalizedSector.includes("network") ||
    normalizedSector.includes("decision");

  const isComplexDomain =
    forceDeepAnalysis ||
    normalizedSector.includes("gov") ||
    normalizedSector.includes("finance") ||
    normalizedSector.includes("bank") ||
    normalizedSector.includes("cyber") ||
    normalizedSector.includes("security") ||
    normalizedSector.includes("legal") ||
    normalizedSector.includes("compliance");

  try {
    if (isForecast) {
      usedModel = env.AI_MODEL_FORECAST || "@cf/cloudflare/clairic";
      response = await env.AI.run(usedModel, {
        prompt: `Sector: ${sector} | Model: ${modelId} | Region: ${activeNode}\n${input}`,
      });
    } else if (isVision) {
      usedModel = env.AI_MODEL_VISION || "@cf/moondream/moondream3.1-9B-A2B";
      response = await env.AI.run(usedModel, {
        image: image || [],
        prompt: input || "Inspect visual data",
      });
    } else if (isDecision) {
      usedModel = env.AI_MODEL_DECISION || "@cf/cloudflare/clef-flash";
      response = await env.AI.run(usedModel, {
        prompt: `Decision & Optimization (${sector} / ${modelId}):\n${input}`,
      });
    } else if (isComplexDomain) {
      const canUseComplex = normalizedTier === "BUSINESS" || normalizedTier === "ENTERPRISE";
      usedModel = canUseComplex
        ? env.AI_MODEL_COMPLEX || "@cf/meta/llama-3.3-70b-instruct-fp8-fast"
        : env.AI_MODEL_FAST || "@cf/qwen/qwen2.5-coder-32b-instruct";

      response = await env.AI.run(usedModel, {
        messages: [
          { role: "system", content: buildEnterpriseSystemPrompt(payload) },
          { role: "user", content: input },
        ],
      });
    } else {
      usedModel = env.AI_MODEL_FAST || "@cf/qwen/qwen2.5-coder-32b-instruct";
      response = await env.AI.run(usedModel, {
        messages: [
          { role: "system", content: buildEnterpriseSystemPrompt(payload) },
          { role: "user", content: input },
        ],
      });
    }
  } catch (_primaryError) {
    fallbackUsed = true;
    usedModel = env.AI_MODEL_FAST || "@cf/qwen/qwen2.5-coder-32b-instruct";
    const fallbackPrompt =
      input && input.trim().length > 0
        ? input
        : "Visual inspection fallback requested without text payload; state that image input requires direct vision model availability.";

    response = await env.AI.run(usedModel, {
      messages: [
        {
          role: "system",
          content: `DIVA Core Recovery Mode [${sector}]: Provide concise analytical response.`,
        },
        { role: "user", content: fallbackPrompt },
      ],
    });
  }

  const latencyMs = Date.now() - startTime;

  return {
    status: "SUCCESS",
    sector,
    modelId,
    tier: normalizedTier,
    engine: usedModel,
    fallback_used: fallbackUsed,
    node: activeNode,
    latency_ms: latencyMs,
    output: response,
  };
}

