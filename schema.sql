PRAGMA defer_foreign_keys=TRUE;
CREATE TABLE local_diva_audit (id TEXT PRIMARY KEY, tenant_id TEXT, status TEXT, created_at TEXT);
CREATE TABLE diva_products (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE diva_invoices (
    invoice_id TEXT PRIMARY KEY,
    customer_email TEXT NOT NULL,
    product_id TEXT NOT NULL,
    amount REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    payment_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
, billing_cycle TEXT DEFAULT 'annual');
CREATE TABLE diva_pricing_rates (
        key TEXT PRIMARY KEY,
        value REAL NOT NULL,
        description TEXT
      );
CREATE TABLE diva_promo_codes (
        code TEXT PRIMARY KEY,
        discount_type TEXT NOT NULL,
        discount_value REAL NOT NULL,
        is_active INTEGER DEFAULT 1,
        description TEXT
      );
CREATE TABLE diva_pricing (
                key TEXT PRIMARY KEY,
                value REAL NOT NULL,
                description TEXT
            );
CREATE TABLE diva_promos (
                code TEXT PRIMARY KEY,
                discount_type TEXT NOT NULL,
                discount_value REAL NOT NULL,
                is_active INTEGER DEFAULT 1,
                description TEXT
            );
CREATE TABLE diva_subscriptions (
        subscription_id TEXT PRIMARY KEY,
        customer_email TEXT NOT NULL,
        plan_id TEXT NOT NULL,
        status TEXT NOT NULL,
        billing_period TEXT NOT NULL,
        trial_days INTEGER DEFAULT 0,
        next_billing_date TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
CREATE TABLE diva_affiliates (affiliate_id TEXT PRIMARY KEY, user_email TEXT NOT NULL UNIQUE, referral_code TEXT NOT NULL, affiliate_link TEXT NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_commissions (commission_id TEXT PRIMARY KEY, referral_code TEXT NOT NULL, subscription_id TEXT NOT NULL, sale_amount REAL NOT NULL, commission_rate REAL NOT NULL, commission_amount REAL NOT NULL, status TEXT DEFAULT 'APPROVED', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_payout_requests (payout_id TEXT PRIMARY KEY, referral_code TEXT NOT NULL, amount REAL NOT NULL, payment_method TEXT NOT NULL, payment_details TEXT NOT NULL, status TEXT DEFAULT 'PENDING', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_clicks (click_id TEXT PRIMARY KEY, referral_code TEXT NOT NULL, ip_address TEXT, user_agent TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE system_vault (transaction_id TEXT PRIMARY KEY, invoice_id TEXT, amount REAL, currency TEXT DEFAULT 'USDT', source TEXT, status TEXT DEFAULT 'SECURED', created_at TEXT, key_name TEXT, key_value TEXT);
CREATE TABLE system_vault_v2 (
        transaction_id TEXT PRIMARY KEY,
        invoice_id TEXT,
        global_gateway TEXT NOT NULL,
        customer_country TEXT NOT NULL,
        amount REAL NOT NULL,
        currency TEXT NOT NULL,
        amount_in_usd REAL NOT NULL,
        tax_amount REAL DEFAULT 0.0,
        net_amount REAL NOT NULL,
        source TEXT NOT NULL,
        status TEXT DEFAULT 'SECURED',
        created_at TEXT NOT NULL
      );
CREATE TABLE system (key TEXT PRIMARY KEY, value TEXT, description TEXT);
CREATE TABLE tenants (id INTEGER PRIMARY KEY AUTOINCREMENT, company_name TEXT NOT NULL, domain TEXT UNIQUE, status TEXT DEFAULT 'active', created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE contracts (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, value REAL, start_date TEXT, end_date TEXT, status TEXT DEFAULT 'active');
CREATE TABLE bills (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, amount REAL, due_date TEXT, is_paid INTEGER DEFAULT 0);
CREATE TABLE user_seats (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, max_allowed INTEGER, current_used INTEGER DEFAULT 0);
CREATE TABLE digital_assets (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, type TEXT, file_url TEXT, license_key TEXT);
CREATE TABLE order_items (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER, asset_id INTEGER, quantity INTEGER);
CREATE TABLE order_status (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER, status TEXT DEFAULT 'pending', updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE asset_deliveries (id INTEGER PRIMARY KEY AUTOINCREMENT, order_id INTEGER, asset_id INTEGER, delivered_at TEXT);
CREATE TABLE devices (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, device_name TEXT, status TEXT DEFAULT 'active');
CREATE TABLE operations (id INTEGER PRIMARY KEY AUTOINCREMENT, op_name TEXT, op_type TEXT, status TEXT);
CREATE TABLE tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, operation_id INTEGER, task_status TEXT DEFAULT 'pending', scheduled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE ai_queries_log (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, user_prompt TEXT NOT NULL, ai_response TEXT NOT NULL, tokens_used INTEGER, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE sandbox_env (id INTEGER PRIMARY KEY AUTOINCREMENT, env_name TEXT NOT NULL, api_key TEXT NOT NULL, mock_endpoints TEXT);
CREATE TABLE test_run (id INTEGER PRIMARY KEY AUTOINCREMENT, sandbox_env_id INTEGER, test_result TEXT, test_run_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE api_keys_management (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, api_key_hash TEXT NOT NULL, scopes TEXT, status TEXT DEFAULT 'active', expires_at TEXT);
CREATE TABLE system_migrations_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, current_version TEXT DEFAULT 'v1.0.0', last_upgrade_status TEXT, upgraded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_resource_metering (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, resource_type TEXT NOT NULL, amount_consumed INTEGER DEFAULT 0, recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE system_incident_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, endpoint_path TEXT, error_stack_trace TEXT, severity_level TEXT DEFAULT 'warning', logged_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_backup_ledgers (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, backup_size_bytes INTEGER, backup_status TEXT DEFAULT 'success', snapshot_url TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_waf_blocklist (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, blocked_ip TEXT NOT NULL, reason TEXT, is_active INTEGER DEFAULT 1, blocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_compliance_audit_logs (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, audit_action TEXT NOT NULL, compliance_status TEXT, performed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_webhooks_delivery (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, event_type TEXT, target_url TEXT, delivery_status TEXT DEFAULT 'success', retry_count INTEGER DEFAULT 0, attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE system_health_self_healing (id INTEGER PRIMARY KEY AUTOINCREMENT, component_name TEXT NOT NULL, health_status TEXT, auto_fix_action_taken TEXT, resolved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE dynamic_routing_rules (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, incoming_domain TEXT UNIQUE, target_worker_endpoint TEXT, is_active INTEGER DEFAULT 1, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_data_subject_rights (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, request_type TEXT NOT NULL, target_entity_identifier TEXT, execution_status TEXT DEFAULT 'pending', completed_at TIMESTAMP);
CREATE TABLE tenant_data_residency_policies (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, allowed_regions TEXT DEFAULT 'EU_only', encryption_standard TEXT DEFAULT 'AES_256', compliance_framework TEXT DEFAULT 'GDPR', enforced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_sla_ledgers (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, target_uptime_percentage REAL DEFAULT 99.99, actual_uptime_recorded REAL, sla_breach_detected INTEGER DEFAULT 0, applied_credit_amount REAL DEFAULT 0.0, checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_kms_vault (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, kms_provider_type TEXT, key_arn_reference TEXT, key_rotation_status TEXT DEFAULT 'active', last_successful_handshake TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_role_permissions (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, role_name TEXT NOT NULL, permission_scopes TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE system_immutable_audit_trail (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id INTEGER, user_seat_id INTEGER, action_type TEXT NOT NULL, ip_address TEXT, timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE leads (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, email TEXT UNIQUE, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tickets (id INTEGER PRIMARY KEY AUTOINCREMENT, subject TEXT, description TEXT, status TEXT DEFAULT 'OPEN', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE messages (id INTEGER PRIMARY KEY AUTOINCREMENT, ticket_id INTEGER, sender TEXT DEFAULT 'AI', content TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE security_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ip TEXT,
            path TEXT,
            method TEXT,
            user_agent TEXT,
            is_suspicious INTEGER,
            threat_reason TEXT,
            logged_at DATETIME DEFAULT CURRENT_TIMESTAMP
          , endpoint TEXT, status TEXT);
CREATE TABLE heal_audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            action_type TEXT,
            description TEXT,
            healed_at DATETIME DEFAULT CURRENT_TIMESTAMP
          );
CREATE TABLE iot_telemetry_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            device_id TEXT,
            action_status TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          );
CREATE TABLE manufactured_tenants (
              id TEXT PRIMARY KEY,
              product_name TEXT NOT NULL,
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          );
CREATE TABLE saas_subscriptions (
    id TEXT PRIMARY KEY,
    tenant_id TEXT,
    plan_name TEXT,
    api_requests_limit INTEGER,
    api_requests_used INTEGER DEFAULT 0,
    storage_limit_mb INTEGER,
    status TEXT,
    current_period_end DATETIME,
    FOREIGN KEY(tenant_id) REFERENCES tenants(id)
);
CREATE TABLE api_keys (
    id TEXT PRIMARY KEY,
    tenant_id TEXT,
    key_hash TEXT UNIQUE,
    name TEXT,
    scopes TEXT,
    expires_at DATETIME,
    last_used_at DATETIME,
    FOREIGN KEY(tenant_id) REFERENCES tenants(id)
);
CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    token TEXT UNIQUE,
    expires_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE security_logs_v2 (
    id TEXT PRIMARY KEY,
    event_type TEXT,
    ip_address TEXT,
    severity TEXT,
    description TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE enterprise_contracts (
    contract_id TEXT PRIMARY KEY,
    client_name TEXT NOT NULL,
    total_amount REAL NOT NULL,
    currency TEXT DEFAULT 'USD',
    settlement_status TEXT CHECK(settlement_status IN ('PENDING', 'SETTLED', 'AUDITED')),
    crypto_bridge_hash TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE global_affiliate_vault (
    vault_id TEXT PRIMARY KEY,
    affiliate_id TEXT NOT NULL,
    contract_id TEXT REFERENCES enterprise_contracts(contract_id),
    reserved_commission REAL NOT NULL,
    vault_status TEXT CHECK(vault_status IN ('LOCKED', 'RELEASED')),
    integrity_hash TEXT NOT NULL
);
CREATE TABLE sovereign_ledger_shards (
    shard_id INTEGER PRIMARY KEY AUTOINCREMENT,
    country_code TEXT NOT NULL,
    transaction_count INTEGER DEFAULT 0,
    shard_capacity_limit TEXT DEFAULT 'UNLIMITED_SCALE',
    last_sync_timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE paddle_product_mapping (
    contract_id TEXT PRIMARY KEY,
    paddle_product_id TEXT NOT NULL,
    paddle_checkout_url TEXT NOT NULL,
    FOREIGN KEY(contract_id) REFERENCES enterprise_contracts(contract_id)
);
CREATE TABLE deployed_apps (
    id TEXT PRIMARY KEY,
    tenant_id TEXT,
    app_name TEXT,
    repository_url TEXT,
    build_status TEXT,
    environment TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(tenant_id) REFERENCES tenants(id)
);
CREATE TABLE cyber_threat_blocks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ip_address TEXT UNIQUE,
    block_reason TEXT,
    severity_level TEXT,
    blocked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME
);
CREATE TABLE radars_registry (
    radar_id TEXT PRIMARY KEY,
    radar_name TEXT,
    sector_category TEXT,
    base_price_usd REAL
);
CREATE TABLE tenant_isolation_registry (
    tenant_id TEXT PRIMARY KEY,
    tenant_name TEXT,
    isolation_level TEXT,
    security_score REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE ai_models_registry (
    model_id TEXT PRIMARY KEY,
    model_name TEXT,
    framework TEXT,
    accuracy REAL
);
CREATE TABLE diva_telemetry_logs (
    id TEXT PRIMARY KEY,
    node_name TEXT,
    metric_value REAL,
    status TEXT,
    recorded_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE diva_sovereign_safe_rooms (
    room_id TEXT PRIMARY KEY,
    room_name TEXT,
    security_level TEXT,
    is_locked INTEGER DEFAULT 0,
    last_access DATETIME
);
CREATE TABLE diva_billing_transactions (
    transaction_id TEXT PRIMARY KEY,
    account_id TEXT,
    amount REAL,
    currency TEXT,
    status TEXT,
    gateway_used TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE diva_4d_sandbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    test_type TEXT,
    client_ip TEXT,
    target_country TEXT,
    current_latency INT,
    predicted_minutes INT,
    vault_status TEXT,
    execution_speed_ms INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE diva_revenue_vault (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id TEXT,
    client_email TEXT,
    base_amount REAL,
    multiplier_rate REAL,
    clean_revenue REAL,
    owner_signature TEXT DEFAULT 'Abdallah Abdelwahab',
    status TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE diva_decentralized_grid (
    motor_id TEXT PRIMARY KEY,
    mesh_status TEXT,
    sha256_strict_signature TEXT,
    active_servers_count INT
);
CREATE TABLE diva_i18n_localization (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lang_code TEXT,
    key_name TEXT,
    translated_text TEXT,
    UNIQUE(lang_code, key_name)
);
CREATE TABLE diva_projects (
    id TEXT PRIMARY KEY,
    project_name TEXT NOT NULL,
    tenant_id TEXT,
    status TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE diva_contracts_v3 (
    contract_id TEXT PRIMARY KEY,
    client_name TEXT,
    version TEXT DEFAULT 'v3',
    terms_data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE diva_engine_reports (
    report_id TEXT PRIMARY KEY,
    engine_name TEXT,
    metrics_data TEXT,
    status TEXT,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE engine_reports (
    report_id TEXT PRIMARY KEY,
    engine_name TEXT,
    metrics_data TEXT,
    status TEXT,
    generated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE affiliate_clicks_v1 (
    click_id TEXT PRIMARY KEY,
    affiliate_id TEXT,
    target_url TEXT,
    ip_address TEXT,
    clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE affiliate_vault_registry (
    registry_id TEXT PRIMARY KEY,
    affiliate_id TEXT,
    vault_balance REAL,
    last_audit_date DATETIME
);
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE,
    full_name TEXT,
    role TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE diva_metering (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, resource_type TEXT NOT NULL, usage_count INTEGER DEFAULT 0, reset_date TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_webhooks (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, target_url TEXT NOT NULL, event_type TEXT NOT NULL, is_active INTEGER DEFAULT 1, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE generated_components (id TEXT PRIMARY KEY, tenant_id TEXT, project_name TEXT, component_type TEXT, file_name TEXT, code TEXT, code_content TEXT, security_score INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE radar_tenants (
    tenant_id TEXT PRIMARY KEY,
    company_name TEXT NOT NULL,
    api_key TEXT UNIQUE NOT NULL,
    plan_tier TEXT DEFAULT 'SMB', -- الشرائح: SMB, MID_MARKET, ENTERPRISE
    monthly_request_limit INTEGER DEFAULT 1000000, -- حد الطلبات الشهري حسب الخطة
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE audit_logs (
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
CREATE TABLE radar_usage_stats (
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
CREATE TABLE radar_audit_logs (id TEXT PRIMARY KEY, radar_id TEXT, status TEXT, status_code INTEGER, latency REAL, request_path TEXT, mitigation_action TEXT, bot_behavior_score INTEGER, timestamp TEXT DEFAULT (datetime('now')));
CREATE TABLE media_assets (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id TEXT NOT NULL, media_type TEXT NOT NULL, sample_text TEXT NOT NULL, file_url TEXT NOT NULL, status TEXT DEFAULT 'SUCCESS', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE tenant_subscriptions (tenant_id TEXT PRIMARY KEY, plan_name TEXT DEFAULT 'FREE', audio_quota_left INTEGER DEFAULT 10, video_quota_left INTEGER DEFAULT 0, unit_price_rate REAL DEFAULT 0.00, currency TEXT DEFAULT 'USD', expires_at DATETIME, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP, voice_profile_id TEXT DEFAULT NULL);
CREATE TABLE user_personalization_profiles (id TEXT PRIMARY KEY, user_identifier TEXT NOT NULL, preferences_json TEXT, learned_patterns TEXT, updated_at TEXT NOT NULL);
CREATE TABLE multilingual_queries (id TEXT PRIMARY KEY, source_lang TEXT, target_lang TEXT, original_prompt TEXT, optimized_context TEXT, created_at TEXT);
CREATE TABLE products (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, category TEXT, status TEXT, created_at TEXT);
CREATE TABLE affiliate_campaigns (id TEXT PRIMARY KEY, product_id TEXT NOT NULL, campaign_name TEXT NOT NULL, referral_link TEXT NOT NULL, clicks INTEGER DEFAULT 0, conversions INTEGER DEFAULT 0, total_revenue REAL DEFAULT 0.0, status TEXT DEFAULT 'ACTIVE', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_ui_settings (id TEXT PRIMARY KEY, tenant_id TEXT DEFAULT 'global', user_email TEXT UNIQUE, preferred_lang TEXT DEFAULT 'ar', theme_mode TEXT DEFAULT 'dark', primary_color TEXT DEFAULT '#00F0FF', custom_title TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP, updated_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_compliance_rules (id TEXT PRIMARY KEY, category TEXT NOT NULL, keyword_pattern TEXT NOT NULL, risk_score INTEGER DEFAULT 100, is_blocked INTEGER DEFAULT 1, source TEXT DEFAULT 'GLOBAL_AUP', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_compliance_logs (id TEXT PRIMARY KEY, tenant_id TEXT, user_email TEXT, product_name TEXT, risk_score INTEGER, status TEXT, reason TEXT, ip_address TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_users (id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, role TEXT DEFAULT 'MERCHANT', license_tier TEXT DEFAULT 'STANDARD', status TEXT DEFAULT 'ACTIVE', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_sessions (id TEXT PRIMARY KEY, user_id TEXT NOT NULL, token_hash TEXT NOT NULL, device_info TEXT, ip_address TEXT, expires_at DATETIME NOT NULL, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_contracts (contract_id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, client_email TEXT NOT NULL, tier TEXT DEFAULT 'ENTERPRISE', status TEXT DEFAULT 'PENDING_SIGNATURE', signed_at DATETIME, expires_at DATETIME, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_audit_logs (id TEXT PRIMARY KEY, event_type TEXT, details TEXT, ip_address TEXT, created_at TEXT);
CREATE TABLE tenant_services (id TEXT PRIMARY KEY, tenant_id TEXT, service_name TEXT, status TEXT, created_at TEXT);
CREATE TABLE training_cycles (id INTEGER PRIMARY KEY AUTOINCREMENT, timestamp INTEGER NOT NULL, status TEXT NOT NULL, processed_logs INTEGER NOT NULL, model_weights_snapshot TEXT);
CREATE TABLE diva_model_memory (memory_key TEXT PRIMARY KEY, context_data TEXT, last_updated INTEGER);
CREATE TABLE system_telemetry (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          timestamp INTEGER NOT NULL,
          status INTEGER NOT NULL,
          data TEXT
      );
CREATE TABLE diva_security_audit_logs (id TEXT PRIMARY KEY, tenant_id TEXT, project_id TEXT, user_id TEXT, event_type TEXT, action_status TEXT, ip_address TEXT, user_agent TEXT, path TEXT, method TEXT, risk_score INTEGER, is_suspicious INTEGER, threat_reason TEXT, correlation_id TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE diva_tenants (tenant_id TEXT PRIMARY KEY, tier TEXT, stripe_customer_id TEXT, status TEXT DEFAULT 'ACTIVE', updated_at TEXT);
CREATE TABLE quantum_shield_vault (id INTEGER PRIMARY KEY AUTOINCREMENT, tenant_id TEXT NOT NULL, vault_key TEXT NOT NULL, encrypted_payload TEXT NOT NULL, ai_threat_score REAL DEFAULT 0.0, status TEXT DEFAULT 'SECURE', created_at DATETIME DEFAULT CURRENT_TIMESTAMP);
DELETE FROM sqlite_sequence;
CREATE INDEX idx_audit_logs_tenant ON audit_logs(tenant_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_audit_action ON audit_logs(mitigation_action);
CREATE INDEX idx_usage_period ON radar_usage_stats(tenant_id, billing_period);
CREATE INDEX idx_affiliates_ref_code ON diva_affiliates(referral_code);
CREATE INDEX idx_commissions_ref_code ON diva_commissions(referral_code, status);
CREATE INDEX idx_clicks_affiliate_id ON affiliate_clicks_v1(affiliate_id);

CREATE TABLE IF NOT EXISTS diva_telemetry_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tenant_id TEXT NOT NULL,
  sector TEXT,
  model_id TEXT,
  status_code INTEGER DEFAULT 200,
  latency_ms INTEGER DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_telemetry_tenant_created ON diva_telemetry_logs(tenant_id, created_at);
