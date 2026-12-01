export async function logSentinelAnomaly(
  db: D1Database, 
  status: string, 
  anomaly: string, 
  action: string, 
  metadata: Record<string, any>
) {
  await db.prepare(`
    INSERT INTO sentinel_logs (sentinel_status, anomaly_detected, action_taken, payload_metadata)
    VALUES (?, ?, ?, ?)
  `).bind(
    status,
    anomaly,
    action,
    JSON.stringify(metadata)
  ).run();
}
