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
          { role: "system", content: "Reply in Arabic if lang is ar, otherwise English. Always reply in clean Arabic if lang is ar. You are DIVA Core Sovereign Engine." },
          { role: "user", content: input },
        ],
      });
    } else {
      usedModel = env.AI_MODEL_FAST || "@cf/qwen/qwen2.5-coder-32b-instruct";
      response = await env.AI.run(usedModel, {
        messages: [
          { role: "system", content: "You are DIVA Core Engine." },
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

