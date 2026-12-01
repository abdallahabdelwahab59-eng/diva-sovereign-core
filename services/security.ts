
// تعديل أمني صارم لحماية النظام
export function verifySystemAccess(request: Request, env: any): boolean {
  const authHeader = request.headers.get('Authorization');
  const expectedKey = env.SYSTEM_API_KEY || env.DIVA_API_KEY;

  // 🚨 حماية صارمة: إذا لم يتم ضبط مفتاح في بيئة النظام، نرفض الطلب فوراً منعاً للثغرات
  if (!expectedKey) {
    console.error("CRITICAL SECURITY ERROR: SYSTEM_API_KEY is not configured in environment variables!");
    return false; 
  }

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }

  const token = authHeader.split(' ')[1];
  return token === expectedKey;
}
