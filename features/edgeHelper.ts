// features/edgeHelper.ts

export interface EdgeGeoData {
  colo?: string;
  country?: string;
  city?: string;
  continent?: string;
  timezone?: string;
  clientTcpRtt?: number;
}

/**
 * دالة لاستخراج بيانات الـ Edge الجغرافية من طلب Cloudflare
 */
export function extractEdgeGeo(request: Request): EdgeGeoData {
  const cf = (request as any).cf;
  
  if (!cf) {
    return {
      colo: 'LOCAL',
      country: 'UNKNOWN',
      city: 'UNKNOWN',
    };
  }

  return {
    colo: cf.colo || 'UNKNOWN',
    country: cf.country || 'UNKNOWN',
    city: cf.city || 'UNKNOWN',
    continent: cf.continent || 'UNKNOWN',
    timezone: cf.timezone || 'UNKNOWN',
    clientTcpRtt: cf.clientTcpRtt || 0,
  };
}

/**
 * دالة لتوليد استجابة تترأسها معلومات الـ Edge الأقرب للمستخدم
 */
export function formatEdgeResponse(data: any, geo: EdgeGeoData, status = 200): Response {
  return new Response(
    JSON.stringify({
      ...data,
      _edge: {
        node: geo.colo,
        region: geo.country,
        city: geo.city,
        latency_rtt_ms: geo.clientTcpRtt,
      },
    }),
    {
      status,
      headers: {
        'Content-Type': 'application/json',
        'X-DIVA-Edge-Node': geo.colo || 'UNKNOWN',
        'X-DIVA-Region': geo.country || 'UNKNOWN',
      },
    }
  );
}
