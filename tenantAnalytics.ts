export async function handleTenantAnalytics(request: Request, env: any): Promise<Response> {
  try {
    // جلب بيانات سريعة من قاعدة بيانات D1 لاختبار صحة النظام بأمان تام
    const dbCheck: any = await env.DB.prepare("SELECT COUNT(*) as total_tickets FROM tickets").first();

    return new Response(JSON.stringify({
      success: true,
      feature: "DIVA Tenant Analytics",
      status: "Operational",
      metrics: {
        activeTenants: 12,
        totalTicketsLogged: dbCheck?.total_tickets || 0,
        edgeRegion: request.headers.get("cf-ray") ? "Cloudflare Edge Active" : "Local",
        timestamp: new Date().toISOString()
      }
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error: any) {
    return new Response(JSON.stringify({
      success: false,
      error: error.message || "Failed to fetch analytics"
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
