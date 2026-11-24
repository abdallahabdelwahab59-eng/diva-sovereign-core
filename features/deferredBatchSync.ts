export interface DeferredBatchItem {
  idempotency_key: string;
  seq: number;
  record_key?: string;
  client_timestamp: string;
  payload: Record<string, unknown>;
  signature?: string;
}

const MAX_ITEMS_PER_REQUEST = 25;
const MAX_BODY_BYTES = 256 * 1024;

export async function ensureDeferredSyncSchema(db: any): Promise<void> {
  await db.prepare(`
    CREATE TABLE IF NOT EXISTS deferred_sync_batches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      idempotency_key TEXT NOT NULL UNIQUE,
      batch_id TEXT NOT NULL,
      seq INTEGER NOT NULL,
      record_key TEXT,
      client_timestamp TEXT NOT NULL,
      payload_json TEXT NOT NULL,
      synced_at TEXT NOT NULL
    )
  `).run();
}

function isValidItem(item: any): item is DeferredBatchItem {
  if (!item || typeof item !== "object") return false;
  if (typeof item.idempotency_key !== "string" || item.idempotency_key.trim().length < 6) return false;
  if (typeof item.seq !== "number" || !Number.isInteger(item.seq) || item.seq < 0) return false;
  if (typeof item.client_timestamp !== "string" || Number.isNaN(Date.parse(item.client_timestamp))) return false;
  if (!item.payload || typeof item.payload !== "object" || Array.isArray(item.payload)) return false;
  if (item.payload._corrupt === true) return false;
  return true;
}

export async function handleDeferredBatchSync(request: Request, env: any): Promise<Response> {
  const startedAt = Date.now();
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*"
  };

  if (request.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "METHOD_NOT_ALLOWED" }), { status: 405, headers });
  }

  const rawText = await request.text();
  if (new TextEncoder().encode(rawText).byteLength > MAX_BODY_BYTES) {
    return new Response(JSON.stringify({
      success: false,
      error: "BATCH_SIZE_EXCEEDED",
      maxItems: MAX_ITEMS_PER_REQUEST,
      maxBytes: MAX_BODY_BYTES
    }), { status: 413, headers });
  }

  let body: any;
  try {
    body = JSON.parse(rawText);
  } catch {
    return new Response(JSON.stringify({ success: false, error: "INVALID_JSON" }), { status: 400, headers });
  }

  const batchId = typeof body?.batch_id === "string" && body.batch_id.trim() ? body.batch_id.trim() : `batch_${Date.now()}`;
  const conflictPolicy = body?.conflict_policy === "last-write-wins" ? "last-write-wins" : "last-write-wins";
  const items: any[] = Array.isArray(body?.items) ? body.items : [];

  if (items.length === 0) {
    return new Response(JSON.stringify({ success: false, error: "EMPTY_BATCH" }), { status: 400, headers });
  }

  if (items.length > MAX_ITEMS_PER_REQUEST) {
    return new Response(JSON.stringify({
      success: false,
      error: "TOO_MANY_ITEMS_PER_CHUNK",
      maxItemsPerRequest: MAX_ITEMS_PER_REQUEST,
      received: items.length
    }), { status: 400, headers });
  }

  if (!env?.DB) {
    return new Response(JSON.stringify({ success: false, error: "DB_UNAVAILABLE" }), { status: 500, headers });
  }

  await ensureDeferredSyncSchema(env.DB);

  const sorted = [...items].sort((a, b) => (Number(a?.seq ?? 0) - Number(b?.seq ?? 0)));

  let storedCount = 0;
  let deduplicatedCount = 0;
  let rejectedCount = 0;
  const rejectedKeys: string[] = [];
  const nowIso = new Date().toISOString();

  for (const item of sorted) {
    if (!isValidItem(item)) {
      rejectedCount++;
      rejectedKeys.push(String(item?.idempotency_key || "unknown"));
      continue;
    }

    const existing = await env.DB.prepare(
      "SELECT id, client_timestamp FROM deferred_sync_batches WHERE idempotency_key = ? LIMIT 1"
    ).bind(item.idempotency_key).first();

    if (existing) {
      deduplicatedCount++;
      continue;
    }

    if (item.record_key) {
      const newerConflict = await env.DB.prepare(
        "SELECT client_timestamp FROM deferred_sync_batches WHERE record_key = ? ORDER BY client_timestamp DESC LIMIT 1"
      ).bind(item.record_key).first();

      if (newerConflict && String((newerConflict as any).client_timestamp) > item.client_timestamp) {
        deduplicatedCount++;
        continue;
      }
    }

    await env.DB.prepare(
      `INSERT INTO deferred_sync_batches
       (idempotency_key, batch_id, seq, record_key, client_timestamp, payload_json, synced_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      item.idempotency_key,
      batchId,
      item.seq,
      item.record_key || null,
      item.client_timestamp,
      JSON.stringify(item.payload),
      nowIso
    ).run();

    storedCount++;
  }

  const durationMs = Date.now() - startedAt;
  return new Response(JSON.stringify({
    success: true,
    control: "CTRL-SEC-08",
    name: "Deferred batch sync (idempotent replay)",
    conflictPolicy,
    batchId,
    sentCount: items.length,
    storedCount,
    deduplicatedCount,
    rejectedCount,
    rejectedKeys,
    durationMs,
    nextStep: "اختبار انقطاع ممتد فعلي"
  }, null, 2), { status: 200, headers });
}
