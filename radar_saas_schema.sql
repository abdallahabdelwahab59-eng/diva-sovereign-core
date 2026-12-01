-- 1. جدول المستأجرين والشركات المشتركة (Tenants / SaaS Customers)
CREATE TABLE IF NOT EXISTS radar_tenants (
    tenant_id TEXT PRIMARY KEY,
    company_name TEXT NOT NULL,
    api_key TEXT UNIQUE NOT NULL,
    plan_tier TEXT DEFAULT 'SMB', -- الشرائح: SMB, MID_MARKET, ENTERPRISE
    monthly_request_limit INTEGER DEFAULT 1000000, -- حد الطلبات الشهري حسب الخطة
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. جدول السجلات الأمنية والتهديدات المحظورة (Audit & Threat Logs)
CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    action TEXT NOT NULL,             -- (RADAR_BLOCKED, RADAR_CHALLENGED, RADAR_ALLOWED)
    request_path TEXT,                -- المسار المستهدف (مثلاً /api/v2/gateway)
    request_method TEXT,              -- طريقة الطلب (POST, GET, ...)
    user_agent_raw TEXT,              -- المتصفح أو الأداة المستخدمة
    client_ip TEXT,                   -- آي بي العميل
    country TEXT,                     -- كود الدولة
    risk_score INTEGER,               -- الدرجة الكلية للخطورة
    risk_score_breakdown TEXT,        -- تفصيل النسب المئوية (JSON string)
    mitigation_action TEXT,           -- (BLOCKED, CHALLENGED, ALLOWED)
    threat_factors TEXT,              -- قائمة العوامل المكتشفة (JSON array)
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES radar_tenants(tenant_id) ON DELETE CASCADE
);

-- 3. جدول إحصائيات الاستهلاك والفوترة الشهرية (Usage & Billing Analytics)
CREATE TABLE IF NOT EXISTS radar_usage_stats (
    id TEXT PRIMARY KEY,
    tenant_id TEXT NOT NULL,
    total_requests INTEGER DEFAULT 0,
    blocked_threats INTEGER DEFAULT 0,
    challenged_requests INTEGER DEFAULT 0,
    allowed_requests INTEGER DEFAULT 0,
    billing_period TEXT NOT NULL,     -- صيغة الشهر (مثلاً: '2026-10')
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (tenant_id) REFERENCES radar_tenants(tenant_id) ON DELETE CASCADE,
    UNIQUE(tenant_id, billing_period)
);

-- 4. إنشاء الفهارس (Indexes) لضمان أداء خارق وسرعة استعلامات الـ Dashboard والفلترة
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_logs(mitigation_action);
CREATE INDEX IF NOT EXISTS idx_usage_period ON radar_usage_stats(tenant_id, billing_period);
