// ./services/dbService.ts
export async function saveRadarAudits(env: any, results: any[]): Promise<void> {
  if (!env || !env.DB || !Array.isArray(results) || results.length === 0) return;

  const stmt = env.DB.prepare(`
    INSERT INTO radar_audit_logs (radar_id, name, status, status_code, latency, error, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);

  const timestamp = new Date().toISOString();
  
  const batchStmts = results.map((r: any) => 
    stmt.bind(
      r.id || 0,
      r.name || 'Unknown Radar',
      r.status || 'UNKNOWN',
      r.statusCode || 0,
      r.latency || 0,
      r.error || null,
      timestamp
    )
  );

  await env.DB.batch(batchStmts);
}
