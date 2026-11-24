export async function handleMediaStream(request: Request, env: any): Promise<Response> {
  const CORS_HEADERS = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, Range',
    'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const url = new URL(request.url);
  const assetId = url.searchParams.get('assetId');
  const tenantId = url.searchParams.get('tenantId');
  const exp = url.searchParams.get('exp');
  const sig = url.searchParams.get('sig');

  // 1. التحقق من وجود المعاملات الأمنية
  if (!assetId || !tenantId || !exp || !sig) {
    return new Response(JSON.stringify({ error: "Unauthorized: Missing security tokens" }), {
      status: 401,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
    });
  }

  // 2. التحقق من وقت انتهاء الصلاحية (15 دقيقة)
  const now = Math.floor(Date.now() / 1000);
  if (now > parseInt(exp, 10)) {
    return new Response(JSON.stringify({ error: "Link expired. Please request a new playback URL." }), {
      status: 410,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
    });
  }

  // 3. التحقق من صحة التوقيع الرقمي (HMAC Validation)
  try {
    const encoder = new TextEncoder();
    const payload = `${assetId}:${tenantId}:${exp}`;
    const secretKey = env.RADAR_SECRET_TOKEN || 'diva-sovereign-secret';
    
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secretKey),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );

    const signatureBytes = new Uint8Array(sig.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
    const isValidSig = await crypto.subtle.verify('HMAC', key, signatureBytes, encoder.encode(payload));

    if (!isValidSig) {
      return new Response(JSON.stringify({ error: "Forbidden: Invalid signature" }), {
        status: 403,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
      });
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ error: "Forbidden: Signature verification failed" }), {
      status: 403,
      headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
    });
  }

  // 4. الفحص اللحظي لحالة الاشتراك في D1
  if (env.DB) {
    const subCheck = await env.DB.prepare(
      "SELECT status FROM tenant_subscriptions WHERE tenant_id = ? AND status = 'ACTIVE' LIMIT 1"
    ).bind(tenantId).first();

    if (!subCheck && tenantId !== 'default_tenant') {
      return new Response(JSON.stringify({ error: "Subscription suspended or inactive" }), {
        status: 403,
        headers: { 'Content-Type': 'application/json', ...CORS_HEADERS }
      });
    }
  }

  // 5. جلب رابط الملف الداخلي الخفي من D1 مع بقاء القوالب الأصلية ثابتة 100%
  let internalFileUrl = "https://diva-core.com/storage/video/sample-output.mp4";
  if (env.DB) {
    const assetRecord: any = await env.DB.prepare(
      "SELECT file_url FROM media_assets WHERE id = ? OR tenant_id = ? LIMIT 1"
    ).bind(assetId, tenantId).first();

    if (assetRecord?.file_url) {
      internalFileUrl = assetRecord.file_url;
    }
  }

  // 6. بث محتوى الملف كمستجيب وكيل (Proxy Streaming) لحماية الرابط الأصلي ودعم الـ Ranges المتطورة للمتصفحات
  // قمنا بتمرير الـ Range Headers لكي يتمكن العميل من تقديم أو تأخير الفيديو بسلاسة فائقة
  const rangeHeader = request.headers.get('Range');
  const fetchHeaders: HeadersInit = {};
  if (rangeHeader) {
    fetchHeaders['Range'] = rangeHeader;
  }

  const fileResponse = await fetch(internalFileUrl, { headers: fetchHeaders });
  const responseHeaders = new Headers(fileResponse.headers);

  // منع الكاش والـ Hotlinking مع حقن صلاحيات العبور للواجهة الرسومية
  responseHeaders.set('Cache-Control', 'private, no-cache, no-store, must-revalidate');
  responseHeaders.set('Content-Disposition', 'inline');
  responseHeaders.set('X-Content-Type-Options', 'nosniff');
  
  // دمج هيدرز الـ CORS الخاصة بالبث لضمان عمل مشغلات الـ HTML5 UI بامتياز
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    responseHeaders.set(key, value);
  }

  return new Response(fileResponse.body, {
    status: fileResponse.status,
    headers: responseHeaders
  });
}

