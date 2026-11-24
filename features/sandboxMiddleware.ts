import { Context, Next } from 'hono';

// تعريف الواجهة الخاصة بالبيئات وموارد Wrangler
export interface Env {
  DB: any;
  RADAR_SECRET_TOKEN: string;
  ENVIRONMENT: string;
}

/**
 * Enterprise Isolation & Validation Middleware
 * مخصص للعمل مع بيئة الـ Sandbox المعزولة بناءً على إعدادات wrangler.toml لديك
 */
export const sandboxIsolationMiddleware = async (c: Context<{ Bindings: Env }>, next: Next) => {
  const authHeader = c.req.header('Authorization');

  // 1. التحقق الصارم من وجود وتنسيق التوكن (Bearer Token)
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return c.json(
      {
        success: false,
        error: 'Unauthorized',
        message: 'Missing or malformed Authorization header.',
        code: 'AUTH_HEADER_INVALID'
      },
      401
    );
  }

  const token = authHeader.split(' ')[1];
  const validSandboxToken = c.env.RADAR_SECRET_TOKEN || 'sandbox_secret_test_token_123';

  // 2. التحقق من مطابقة التوكن الأمني المعرف في wrangler.toml
  if (token !== validSandboxToken) {
    return c.json(
      {
        success: false,
        error: 'Forbidden',
        message: 'Invalid sandbox test token provided.',
        code: 'ACCESS_DENIED'
      },
      403
    );
  }

  // 3. عزل قاعدة البيانات
  c.set('db', c.env.DB);
  
  // 4. إضافة ترويسات الأمان والتتبع السيادي
  c.header('X-Environment-Mode', c.env.ENVIRONMENT || 'staging');
  c.header('X-Content-Type-Options', 'nosniff');
  c.header('X-Frame-Options', 'DENY');

  await next();
};

