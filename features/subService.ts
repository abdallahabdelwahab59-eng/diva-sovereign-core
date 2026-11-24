// features/subscriptions.ts

// تعريف حدود الباقات (Monthly Rate Limits & Thresholds)
export const SUBSCRIPTION_PLANS: Record<string, { name: string; maxRequests: number; maxProjects: number }> = {
  FREE: { name: 'Starter Free', maxRequests: 100, maxProjects: 2 },
  PRO: { name: 'Professional Tier', maxRequests: 10000, maxProjects: 20 },
  ENTERPRISE: { name: 'Enterprise Unlimited', maxRequests: 1000000, maxProjects: 999 }
};

/**
 * دالة للتحقق من حدود الاشتراك قبل تنفيذ الطلب على الـ Edge
 */
export async function checkTenantSubscriptionLimit(env: any, tenantId: string, resourceType: string = 'api_requests'): Promise<{ allowed: boolean; plan: string; currentUsage: number; maxLimit: number }> {
  try {
    // 1. جلب باقة المستأجر (الافتراضي FREE إذا لم تكن محددة)
    const tenantRes = await env.DB.prepare(
      `SELECT plan FROM diva_tenants WHERE id = ?`
    ).bind(tenantId).first();

    const planKey = (tenantRes?.plan as string) || 'FREE';
    const planConfig = SUBSCRIPTION_PLANS[planKey] || SUBSCRIPTION_PLANS.FREE;

    // 2. جلب الاستهلاك الحالي من جدول الـ Metering
    const usageRes = await env.DB.prepare(
      `SELECT usage_count FROM diva_metering WHERE tenant_id = ? AND resource_type = ?`
    ).bind(tenantId, resourceType).first();

    const currentUsage = (usageRes?.usage_count as number) || 0;

    // 3. مقارنة الاستهلاك بالحد المسموح للباقة
    if (currentUsage >= planConfig.maxRequests) {
      return {
        allowed: false,
        plan: planConfig.name,
        currentUsage,
        maxLimit: planConfig.maxRequests
      };
    }

    return {
      allowed: true,
      plan: planConfig.name,
      currentUsage,
      maxLimit: planConfig.maxRequests
    };
  } catch (error) {
    console.error('[DIVA SUBSCRIPTION ERROR]:', error);
    // في حالة الخطأ نتيح الطلب لضمان عدم توقف الخدمة (Fail-Safe)
    return { allowed: true, plan: 'UNKNOWN', currentUsage: 0, maxLimit: Infinity };
  }
}

/**
 * دالة التعامل مع مسار الاشتراكات وتعديل خطة المستأجر
 */
export async function handleSubscriptions(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);

  if (request.method === 'POST') {
    try {
      const body = await request.json() as { tenant_id: string; plan: string };
      if (!body.tenant_id || !body.plan) {
        return new Response(JSON.stringify({ success: false, error: 'Missing tenant_id or plan' }), { status: 400 });
      }

      const planKey = body.plan.toUpperCase();
      if (!SUBSCRIPTION_PLANS[planKey]) {
        return new Response(JSON.stringify({ success: false, error: 'Invalid plan tier' }), { status: 400 });
      }

      // تحديث باقة المستأجر
      await env.DB.prepare(
        `UPDATE diva_tenants SET plan = ? WHERE id = ?`
      ).bind(planKey, body.tenant_id).run();

      return new Response(JSON.stringify({
        success: true,
        message: `Tenant ${body.tenant_id} upgraded to ${SUBSCRIPTION_PLANS[planKey].name}`
      }), { status: 200, headers: { 'Content-Type': 'application/json' } });

    } catch (err: any) {
      return new Response(JSON.stringify({ success: false, error: err.message }), { status: 500 });
    }
  }

  return new Response(JSON.stringify({ success: false, error: 'Method not allowed' }), { status: 405 });
}
