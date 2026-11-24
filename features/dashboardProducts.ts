export async function handleDashboardProducts(request: Request, env: any): Promise<Response> {
  try {
    // 1. التحقق العسكري الصارم من اتصال قاعدة البيانات
    if (!env || !env.DB) {
      throw new Error("CRITICAL_ERROR: D1 Database binding is missing or disconnected!");
    }

    // 2. تنفيذ استعلام جلب المنتجات بترتيب تنازلي لضمان ظهور الأحدث أولاً
    const { results } = await env.DB.prepare(
      `SELECT id, name, category, status, created_at FROM products ORDER BY id DESC`
    ).all();

    // 3. التحقق من سلامة النتائج المسترجعة
    if (!results) {
      throw new Error("VERIFICATION_FAILED: Unable to retrieve products dataset from D1.");
    }

    // 4. إرجاع البيانات ببروتوكول موثق ومنضبط
    return new Response(JSON.stringify({
      success: true,
      protocol: "STRICT_MILITARY_DASHBOARD_SYNC",
      total_products: results.length,
      products: results,
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || "Failed to fetch dashboard products securely"
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
}
