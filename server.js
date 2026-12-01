import type { ExecutionContext } from '@cloudflare/workers-types';
import { handleAuthEndpoint } from './features/authEngine';
import { handleComplianceEndpoint } from './features/complianceEngine';
import { handleTenantsEndpoint } from './features/tenantsEngine';
import { handleContractsEndpoint } from './features/contractsEngine';
import { handleProductManufacturer } from './features/productManufacturer';
import { registeredFeatures, dispatchDynamicEngine, handleFeaturesRegistry } from './registry';
import { HarmonicOrchestrator } from './src/orchestrator';
import { extractEdgeGeo } from './features/edgeHelper';
import { sendOutgoingEmail } from './services/emailService';

// استيراد بقية الخدمات والمحركات الحيوية
import { handleTenantAnalytics } from './features/tenantAnalytics';
import { handleSystemAudit } from './features/systemAudit';
import { handleSecurityAudit } from './features/securityAudit';
import { handleAutoHeal } from './features/autoHeal';
import { handleLiveTelemetry } from './features/liveTelemetry';
import { handleGlobalVision } from './features/globalVision';
import { handleQuantumShield } from './services/quantumShield';
import { handleRevenueSplitter } from './services/revenueSplitter';
import { handleGlobalScaleSync } from './services/globalScaleSync';
import { handleTenantRegistration } from './features/tenantRegistration';
import { handleProjects } from './features/projects';
import { handleBilling } from './features/billing';
import { handleApiKeys } from './features/keys';
import { handleAuditLogs } from './features/audit';
import { handleDocs } from './features/docs';
import { handleMetering } from './features/metering';
import { handleSubscriptions } from './features/subscriptions';
import { handleMediaStream } from './features/mediaStream';
import { handleFactoryComponents } from './features/factoryComponents';
import { handleDashboardMetrics } from './features/dashboardApi';
import { generateSignedMediaUrl } from './features/securityUtils';
import { handleAffiliateVault } from './features/affiliateVault';
import { handleAiChat } from './features/aiChat';

const app = {
  async fetch(request: Request, env: any, ctx: ExecutionContext): Promise<Response> {
    try {
      const geo = extractEdgeGeo(request);
      console.log(`[DIVA EDGE] Request processed from region: ${geo?.country || 'Unknown'}`);
      const url = new URL(request.url);

      // 1. مسار الجذور والترحيب (Public Home)
      if (url.pathname === '/') {
        return new Response(JSON.stringify({
          status: "online",
          platform: "DIVA Core Global SaaS",
          version: "2.0.0-sovereign",
          message: "Optimized AI Mesh fully operational"
        }), { status: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' } });
      }

      // 2. مسارات الاستثناء العامة (لا تتطلب توكن إلزامي)
      const isPublicRoute = 
        url.pathname === '/' || 
        url.pathname === '/api/v1/registry' ||
        url.pathname === '/api/features' ||
        url.pathname.startsWith('/api/v1/auth') ||
        url.pathname.startsWith('/api/v1/compliance') ||
        url.pathname.startsWith('/api/engine/') ||
        url.pathname === '/api/v1/webhooks/stripe' ||
        url.pathname === '/api/personalization/save' ||
        url.pathname === '/api/multilingual/process' ||
        url.pathname === '/api/health';

      // 3. بوابة الأمان والتحقق من التوكن للمسارات المحمية
      if (!isPublicRoute) {
        const authHeader = request.headers.get("Authorization");
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
          return new Response(JSON.stringify({
            success: false,
            error: "Unauthorized: Missing, malformed or invalid token"
          }), { status: 401, headers: { "Content-Type": "application/json", 'Access-Control-Allow-Origin': '*' } });
        }
      }

      // 4. التوجيه المباشر للمحركات والخدمات الأساسية
      if (url.pathname.startsWith('/api/v1/auth')) return await handleAuthEndpoint(request, env);
      if (url.pathname.startsWith('/api/v1/compliance')) return await handleComplianceEndpoint(request, env);
      if (url.pathname.startsWith('/api/v1/contracts')) return await handleContractsEndpoint(request, env);
      if (url.pathname.startsWith('/api/v1/tenants')) return await handleTenantsEndpoint(request, env);

      // 5. الموجه المركزي الديناميكي للمحركات (Master Dynamic Engine Dispatcher)
      if (url.pathname.startsWith('/api/engine/')) {
        const engineKey = url.pathname.replace('/api/engine/', '');
        return await dispatchDynamicEngine(engineKey, request, env);
      }

      // 6. مسارات التشغيل والمصنع السيادي (المصنع 173)
      if (url.pathname === '/api/ai/manufacturer') return await handleProductManufacturer(request, env);
      if (url.pathname === '/api/ai/chat') return await handleAiChat(request, env);

      // 7. الدليل المركزي والريجيستري
      if (url.pathname === '/api/v1/registry' || url.pathname === '/api/features') {
        return await handleFeaturesRegistry(request, env);
      }

      // 8. توجيه باقي موديولات النظام المتقدمة
      if (url.pathname === '/api/tenant/health') return await handleTenantAnalytics(request, env);
      if (url.pathname === '/api/system/audit') return await handleSystemAudit(request, env);
      if (url.pathname === '/api/security/logs') return await handleSecurityAudit(request, env);
      if (url.pathname === '/api/core/heal') return await handleAutoHeal(request, env);
      if (url.pathname === '/api/core/telemetry') return await handleLiveTelemetry(request, env);
      if (url.pathname === '/api/core/vision') return await handleGlobalVision(request, env);
      if (url.pathname === '/api/security/quantum') return await handleQuantumShield(request, env);
      if (url.pathname === '/api/business/revenue') return await handleRevenueSplitter(request, env);
      if (url.pathname === '/api/scale/global-sync') return await handleGlobalScaleSync(request, env);
      if (url.pathname === '/api/v1/tenants/register') return await handleTenantRegistration(request, env);
      if (url.pathname === '/api/v1/projects') return await handleProjects(request, env);
      if (url.pathname === '/api/v1/billing') return await handleBilling(request, env);
      if (url.pathname === '/api/v1/keys') return await handleApiKeys(request, env);
      if (url.pathname === '/api/v1/audit-logs') return await handleAuditLogs(request, env);
      if (url.pathname.startsWith('/api/v1/docs')) return await handleDocs(request, env);
      if (url.pathname.startsWith('/api/v1/metering')) return await handleMetering(request, env);
      if (url.pathname.startsWith('/api/v1/subscriptions')) return await handleSubscriptions(request, env);
      if (url.pathname === '/api/media/stream') return await handleMediaStream(request, env);
      if (url.pathname === '/api/factory/components') return await handleFactoryComponents(request, env);

      // 9. لوحات القيادة والأمان المتقدم
      if (url.pathname.startsWith('/api/dashboard') || url.pathname.startsWith('/api/v1/dashboard')) {
        const result = await handleDashboardMetrics(request, env);
        if (result instanceof Response) return result;
        return new Response(JSON.stringify(result || { success: true }), {
          status: 200, headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
        });
      }

      if (url.pathname.startsWith('/api/security')) {
        const result = await generateSignedMediaUrl(request, env);
        if (result instanceof Response) return result;
        return new Response(JSON.stringify(result), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }

      if (url.pathname.startsWith('/api/v1/affiliate')) {
        const result = await handleAffiliateVault(request, env);
        if (result instanceof Response) return result;
        return new Response(JSON.stringify(result), { status: 200, headers: { 'Content-Type': 'application/json' } });
      }

      return new Response(JSON.stringify({ success: false, error: "Endpoint Not Found" }), {
        status: 404,
        headers: { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }
      });

    } catch (globalError: any) {
      // حائط صد نهائي لمنع خطأ 1101 نهائياً وإرجاع تفاصيل الخطأ بوضوح
      return new Response(JSON.stringify({
        success: false,
        CRITICAL_SERVER_EXCEPTION: true,
        errorMessage: globalError.message || "Unknown Core Error",
        errorStack: globalError.stack || ""
      }), {
        status: 200,
        headers: { 
          'Content-Type': 'application/json', 
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': '*'
        }
      });
    }
  },

  async email(message: any, env: any, ctx: any) {
    try {
      await sendOutgoingEmail({
        to: "admin@diva-core.com",
        subject: message.headers.get("subject") || "Notification",
        html: `<p>New incoming email from: ${message.from}</p>`,
        apiKey: env.RESEND_API_KEY
      });
    } catch (err) {
      console.error("Email processing error:", err);
    }
  }
};

export default app;



