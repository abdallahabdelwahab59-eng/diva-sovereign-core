// === DIVA Sovereign Security & Signed Media Engine ===

/**
 * توليد رابط وسائط موقع ومحمي بمدة صلاحية محدودة
 */
export async function generateSignedMediaUrl(
  assetId: string, 
  tenantId: string, 
  secretKey: string, 
  expiresInSeconds: number = 900 // 15 دقيقة افتراضياً
): Promise<string> {
  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const payload = `${assetId}:${tenantId}:${expiresAt}`;
  
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secretKey),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
  const signatureArray = Array.from(new Uint8Array(signatureBuffer));
  const signatureHex = signatureArray.map(b => b.toString(16).padStart(2, '0')).join('');

  return `https://diva-core.com/api/media/stream?assetId=${assetId}&tenantId=${tenantId}&exp=${expiresAt}&sig=${signatureHex}`;
}

/**
 * التحقق من صحة التوقيع وصلاحية الوقت لرابط الوسائط المحمي
 */
export async function verifySignedMediaUrl(
  requestUrl: string, 
  secretKey: string
): Promise<{ isValid: boolean; error?: string; assetId?: string; tenantId?: string }> {
  try {
    const url = new URL(requestUrl);
    const assetId = url.searchParams.get('assetId');
    const tenantId = url.searchParams.get('tenantId');
    const expStr = url.searchParams.get('exp');
    const providedSig = url.searchParams.get('sig');

    if (!assetId || !tenantId || !expStr || !providedSig) {
      return { isValid: false, error: 'Missing security parameters in URL.' };
    }

    const expiresAt = parseInt(expStr, 10);
    const currentTimestamp = Math.floor(Date.now() / 1000);

    // 1. التحقق من انتهاء الصلاحية
    if (currentTimestamp > expiresAt) {
      return { isValid: false, error: 'Signed URL has expired.' };
    }

    // 2. إعادة بناء الـ Payload والتحقق من التوقيع المشفر
    const payload = `${assetId}:${tenantId}:${expiresAt}`;
    const encoder = new TextEncoder();
    
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secretKey),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    
    const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(payload));
    const signatureArray = Array.from(new Uint8Array(signatureBuffer));
    const expectedSig = signatureArray.map(b => b.toString(16).padStart(2, '0')).join('');

    // 3. مقارنة التوقيع بأمان تام
    if (providedSig !== expectedSig) {
      return { isValid: false, error: 'Invalid cryptographic signature.' };
    }

    return { isValid: true, assetId, tenantId };

  } catch (error: any) {
    return { isValid: false, error: error.message || 'Verification error.' };
  }
}
