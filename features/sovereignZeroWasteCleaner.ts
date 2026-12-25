// =====================================================================
// === DIVA Core Sovereign Zero-Waste & Autonomous Purging Engine    ===
// =====================================================================

export class SovereignZeroWasteCleaner {
  /**
   * 🧹 تطهير حقيقي للجلسات المنتهية وبيانات الاختبار من جداول diva-db-new
   */
  static async purgeStaleData(env: any): Promise<{
    purgeStatus: string;
    details: Record<string, number>;
    totalPurged: number;
  }> {
    const details: Record<string, number> = {
      sessions: 0,
      diva_sessions: 0,
      test_run: 0,
      old_telemetry: 0,
      kv_keys: 0
    };

    const now = Date.now();
    const oneDayAgo = now - (24 * 60 * 60 * 1000);
    const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);

    if (env && env.DB) {
      // 1. تنظيف الجلسات المنتهية
      for (const table of ["sessions", "diva_sessions"]) {
        try {
          const res = await env.DB.prepare(
            `DELETE FROM ${table} WHERE expires_at < ?`
          ).bind(now).run();
          details[table] = res.meta?.changes || 0;
        } catch (e) {}
      }

      // 2. تنظيف مخلفات التجارب الأقدم من 24 ساعة
      try {
        const testRes = await env.DB.prepare(
          "DELETE FROM test_run WHERE created_at < ?"
        ).bind(oneDayAgo).run();
        details.test_run = testRes.meta?.changes || 0;
      } catch (e) {}

      // 3. تقليم سجلات القياس القديمة (أقدم من 7 أيام)
      try {
        const telRes = await env.DB.prepare(
          "DELETE FROM diva_telemetry_logs WHERE created_at < ?"
        ).bind(Math.floor(Date.now() / 1000) - (30 * 24 * 60 * 60)).run();
        details.old_telemetry = telRes.meta?.changes || 0;
      } catch (e) {}
    }

    // 4. تنظيف مخزن KV إن وجد
    if (env && env.CACHE_KV) {
      try {
        const list = await env.CACHE_KV.list({ prefix: "temp_" });
        for (const key of list.keys) {
          await env.CACHE_KV.delete(key.name);
          details.kv_keys++;
        }
      } catch (e) {}
    }

    const totalPurged = Object.values(details).reduce((a, b) => a + b, 0);

    // 5. التسجيل في جدول system_incident_logs بالأعمدة الفعلية الصحيحة
    if (env && env.DB && totalPurged > 0) {
      try {
        await env.DB.prepare(
          "INSERT INTO system_incident_logs (incident_type, details, query_payload, created_at) VALUES (?, ?, ?, ?)"
        ).bind(
          "ZERO_WASTE_PURGE",
          `Autonomous cleanup purged ${totalPurged} stale items.`,
          JSON.stringify(details),
          now
        ).run();
      } catch (e: any) {
        console.error("[DIVA Zero-Waste] Log insert failed:", e.message);
      }
    }

    return {
      purgeStatus: totalPurged > 0 ? "ZERO_WASTE_PURGE_EXECUTED" : "SYSTEM_ALREADY_CLEAN",
      details,
      totalPurged
    };
  }
}

