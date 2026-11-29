import type { ResolvedMarketQuote } from "./marketQuoteResolver";

export interface QuantSignalOutput {
  signalCode: "LOCK / HEDGE" | "ACCUMULATE" | "HOLD / WATCH" | "REDUCE / HEDGE";
  hedgeRatio: number;
  validityHours: number;
  rangePositionPct: number;
  volatilityPct: number;
  momentumScore: number;
  regime: "LOW_VOL_TREND" | "HIGH_VOL_EXPANSION" | "RANGE_BOUND" | "MEAN_REVERSION";
  directive: string;
}

async function computeAuditSha256(payload: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();
}

export async function extractTenantContext(request: Request, body: any): Promise<{ tenantId: string; actorSeat: string }> {
  const headerTenant = request.headers.get("X-Tenant-ID") || request.headers.get("x-tenant-id") || "";
  const cookie = request.headers.get("Cookie") || "";
  const cookieTenant = (cookie.match(/diva_tenant=([a-zA-Z0-9_-]{3,64})/) || []).at(1) || "";
  const bodyTenant = String(body?.tenant_id || body?.tenantId || "").trim();
  const cfUser = request.headers.get("CF-Access-Authenticated-User-Email") || "";
  const dirSess = (cookie.match(/diva_dir_sess=([A-F0-9]{16,32})/i) || []).at(1) || "";

  let derivedTenant = "";
  if (!headerTenant && !cookieTenant && !bodyTenant) {
    const seed = cfUser || dirSess || request.headers.get("CF-Connecting-IP") || "";
    if (seed) {
      const h = await computeAuditSha256("TENANT_ISO|" + seed);
      derivedTenant = "tenant-org-" + h.slice(0, 12).toLowerCase();
    }
  }

  const tenantId = (headerTenant || cookieTenant || bodyTenant || derivedTenant || "tenant-sovereign-primary").slice(0, 64);
  const actorSeat = (
    request.headers.get("X-User-Seat") ||
    String(body?.user_seat_id || (dirSess ? "SEAT-" + dirSess.slice(0, 6) : "DIRECTOR-SEAT-01"))
  ).slice(0, 64);

  return { tenantId, actorSeat };
}

export function analyzeMarketQuantSignal(quote: ResolvedMarketQuote, lang: string): QuantSignalOutput {
  const px = Number(quote.price || 0);
  const prev = Number(quote.prevClose || px || 1);
  const hi = Math.max(Number(quote.high || px), px);
  const lo = Math.min(Number(quote.low || px), px);
  const chgPct = Number(quote.changePct || 0);

  // 1. موقع السعر النسبي داخل المدى اليومي (0% عند القاع -> 100% عند القمة)
  const span = Math.max(hi - lo, px * 0.0005);
  const rangePositionPct = Math.round(Math.max(0, Math.min(100, ((px - lo) / span) * 100)));

  // 2. التقلب النسبي اليومي %
  const volatilityPct = Number(((span / Math.max(prev, 0.0001)) * 100).toFixed(2));

  // 3. تحليل زخم المسار من سلسلة نقاط السعر (sparkline)
  const pts = Array.isArray(quote.sparkline) && quote.sparkline.length >= 3 ? quote.sparkline : [prev, px];
  const firstHalf = pts.slice(0, Math.ceil(pts.length / 2));
  const secondHalf = pts.slice(Math.floor(pts.length / 2));
  const avg1 = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
  const avg2 = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
  const rawMom = ((avg2 - avg1) / Math.max(avg1, 0.0001)) * 1000;
  const momentumScore = Math.max(-100, Math.min(100, Math.round(rawMom * 12 + chgPct * 18)));

  // 4. تحديد نظام السوق ونسبة التحوط وصلاحية التسعير ديناميكياً
  let regime: QuantSignalOutput["regime"] = "RANGE_BOUND";
  if (volatilityPct >= 1.8) regime = "HIGH_VOL_EXPANSION";
  else if (Math.abs(momentumScore) >= 35) regime = "LOW_VOL_TREND";
  else if (rangePositionPct >= 82 || rangePositionPct <= 18) regime = "MEAN_REVERSION";

  let signalCode: QuantSignalOutput["signalCode"] = "HOLD / WATCH";
  let hedgeRatio = 50;
  let validityHours = 24;

  if (chgPct > 0.2 && rangePositionPct >= 65) {
    signalCode = "LOCK / HEDGE";
    hedgeRatio = Math.min(95, Math.max(65, Math.round(65 + volatilityPct * 8 + rangePositionPct * 0.15)));
    validityHours = volatilityPct >= 1.5 ? 6 : 12;
  } else if (chgPct < -0.2 && rangePositionPct <= 35) {
    signalCode = "ACCUMULATE";
    hedgeRatio = Math.min(85, Math.max(55, Math.round(55 + (100 - rangePositionPct) * 0.25)));
    validityHours = 18;
  } else if (volatilityPct >= 2.0) {
    signalCode = "REDUCE / HEDGE";
    hedgeRatio = 80;
    validityHours = 4;
  } else {
    signalCode = "HOLD / WATCH";
    hedgeRatio = Math.max(35, Math.min(60, Math.round(40 + volatilityPct * 6)));
    validityHours = 24;
  }

  const l = ["ar", "en", "fr", "ja"].includes(lang) ? lang : "en";
  const directives: Record<string, Record<QuantSignalOutput["signalCode"], string>> = {
    ar: {
      "LOCK / HEDGE": `زخم صاعد (${momentumScore > 0 ? "+" : ""}${momentumScore}) عند ${rangePositionPct}% من المدى؛ يُوصى بتثبيت ${hedgeRatio}% من العقود لمدة ${validityHours} ساعة.`,
      "ACCUMULATE": `تراجع قرب قاع المدى (${rangePositionPct}%) بتقلب ${volatilityPct}%؛ نافذة تجميع وتثبيت تدريجي بنسبة ${hedgeRatio}%.`,
      "REDUCE / HEDGE": `اتساع التقلب اليومي (${volatilityPct}%)؛ يُنصح برفع التحوط الوقائي إلى ${hedgeRatio}% وتقليص الانكشاف المفتوح.`,
      "HOLD / WATCH": `توازن سعري عند ${rangePositionPct}% من المدى بتقلب منضبط (${volatilityPct}%)؛ الإبقاء على تحوط أساسي ${hedgeRatio}%.`
    },
    en: {
      "LOCK / HEDGE": `Upward momentum (${momentumScore > 0 ? "+" : ""}${momentumScore}) at ${rangePositionPct}% of range; lock ${hedgeRatio}% of exposure for ${validityHours}h.`,
      "ACCUMULATE": `Pullback near range floor (${rangePositionPct}%) with ${volatilityPct}% volatility; staged accumulation at ${hedgeRatio}% hedge.`,
      "REDUCE / HEDGE": `Elevated volatility expansion (${volatilityPct}%); raise defensive hedge to ${hedgeRatio}% and cap open risk.`,
      "HOLD / WATCH": `Balanced pricing at ${rangePositionPct}% of daily range (${volatilityPct}% vol); maintain ${hedgeRatio}% baseline hedge.`
    },
    fr: {
      "LOCK / HEDGE": `Momentum haussier (${momentumScore > 0 ? "+" : ""}${momentumScore}) à ${rangePositionPct}% du range ; verrouillez ${hedgeRatio}% pour ${validityHours}h.`,
      "ACCUMULATE": `Repli près du plancher (${rangePositionPct}%) avec volatilité de ${volatilityPct}% ; accumulation progressive (${hedgeRatio}%).`,
      "REDUCE / HEDGE": `Expansion de volatilité (${volatilityPct}%) ; relevez la couverture défensive à ${hedgeRatio}% immédiatement.`,
      "HOLD / WATCH": `Équilibre à ${rangePositionPct}% du range (volatilité ${volatilityPct}%) ; maintenez une couverture de ${hedgeRatio}%.`
    },
    ja: {
      "LOCK / HEDGE": `上昇モメンタム(${momentumScore > 0 ? "+" : ""}${momentumScore})・レンジ位置${rangePositionPct}%。${validityHours}時間、${hedgeRatio}%のヘッジ固定を推奨。`,
      "ACCUMULATE": `レンジ下限付近(${rangePositionPct}%・変動率${volatilityPct}%)への押し目。${hedgeRatio}%の段階的調達を推奨。`,
      "REDUCE / HEDGE": `ボラティリティ拡大(${volatilityPct}%)を検知。防御ヘッジ比率を${hedgeRatio}%へ引き上げてください。`,
      "HOLD / WATCH": `レンジ内均衡(${rangePositionPct}%・変動率${volatilityPct}%)。基準ヘッジ${hedgeRatio}%を維持して監視。`
    }
  };

  return {
    signalCode,
    hedgeRatio,
    validityHours,
    rangePositionPct,
    volatilityPct,
    momentumScore,
    regime,
    directive: directives[l][signalCode]
  };
}

export async function recordIsolatedQuantAudit(
  db: any,
  params: {
    tenantId: string;
    actorSeat: string;
    symbol: string;
    provider: string;
    price: number;
    quant: QuantSignalOutput;
  }
): Promise<string> {
  const seal = await computeAuditSha256(
    `QUANT|${params.tenantId}|${params.symbol}|${params.price}|${params.quant.signalCode}|${params.quant.hedgeRatio}|${Date.now()}`
  );
  if (!db) return seal;

  try {
    const unixNow = Math.floor(Date.now() / 1000);
    const summary = `${params.symbol} @ ${params.price} (${params.provider}) -> ${params.quant.signalCode} [${params.quant.hedgeRatio}% | Pos:${params.quant.rangePositionPct}% | Vol:${params.quant.volatilityPct}%] | SEAL:${seal.slice(0, 16)}`;
    await db
      .prepare(
        `INSERT INTO system_immutable_audit_trail (tenant_id, user_seat_id, action_type, actor, action, target, target_table, created_at)
         VALUES (?, ?, 'QUANT_SIGNAL_TELEMETRY', ?, ?, ?, 'market_quant_signals', ?)`
      )
      .bind(params.tenantId, params.actorSeat, params.actorSeat, summary, params.symbol, unixNow)
      .run()
      .catch(() => {});
  } catch {
    // عزل كامل للأخطاء حتى لا يتأثر عرض السعر الحي أبداً
  }
  return seal;
}
