export async function handleFactoryComponents(request: Request, env: any): Promise<Response> {
  const CORS_HEADERS = {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  try {
    const url = new URL(request.url);
    const tenantId = url.searchParams.get('tenantId') || url.searchParams.get('tenant_id') || 'GLOBAL_ANONYMOUS_UNIT';

    let detectedIndustry = 'GENERAL_RETAIL';
    let themeMode = 'industrial-dark-amber';
    let primaryColor = '#00F0FF';
    let preferredLang = 'ar';

    if (env.DB) {
      const uiSettings: any = await env.DB.prepare(
        "SELECT * FROM diva_ui_settings WHERE tenant_id = ?"
      ).bind(tenantId).first();
      
      if (uiSettings) {
        const layoutConfig = JSON.parse(uiSettings.layout_config || "{}");
        detectedIndustry = layoutConfig.targetIndustry || 'GENERAL_RETAIL';
        themeMode = uiSettings.theme_mode || uiSettings.theme || themeMode;
        primaryColor = uiSettings.primary_color || primaryColor;
        preferredLang = uiSettings.preferred_lang || preferredLang;
      }
    }

    let sectorComponents: any[] = [];

    if (detectedIndustry === 'HOSPITAL') {
      sectorComponents = [
        { id: "comp_m1", type: "live_operating_theaters_grid", title: "مراقب غرف العمليات الفوري", refreshRate: "1s" },
        { id: "comp_m2", type: "icu_beds_telemetry", title: "مؤشرات أسرة العناية المركزة الحية" },
        { id: "comp_m3", type: "insurance_clearing_panel", title: "بوابة التدقيق التلقائي للفواتير الطبية" }
      ];
    } else if (detectedIndustry === 'LOGISTICS') {
      sectorComponents = [
        { id: "comp_l1", type: "fleet_gps_telemetry_hub", title: "رادار تتبع الشاحنات والطرود الجغرافي" },
        { id: "comp_l2", type: "fuel_consumption_optimizer", title: "محلل استهلاك الوقود ومنع الهدر" },
        { id: "comp_l3", type: "cargo_dispatch_matrix", title: "جدول توزيع وتفريغ الحاويات الذكي" }
      ];
    } else if (detectedIndustry === 'CONSTRUCTION' || detectedIndustry === 'FACTORY') {
      sectorComponents = [
        { id: "comp_c1", type: "raw_material_ledger_view", title: "مراقب مخزون المواد الخام والحديد" },
        { id: "comp_c2", type: "heavy_machinery_utilization", title: "عداد كفاءة تشغيل الآلات والمعدات الثقيلة" },
        { id: "comp_c3", type: "site_subcontractor_split", title: "مصفوفة فواتير مقاولي الباطن والمستخلصات" }
      ];
    } else {
      sectorComponents = [
        { id: "comp_g1", type: "standard_revenue_chart", title: "مخطط الأرباح والإيرادات العامة" },
        { id: "comp_g2", type: "active_subscriptions_list", title: "قائمة فحص الفواتير والاشتراكات" }
      ];
    }

    return new Response(JSON.stringify({
      status: 'SUCCESS',
      engine: 'DIVATechnology Factory Components Matrix',
      message: `Factory components generated dynamically for Sector Context: [${detectedIndustry}]`,
      tenant_id: tenantId,
      industry: detectedIndustry,
      themeSettings: {
        mode: themeMode,
        primaryColor: primaryColor,
        language: preferredLang,
        direction: preferredLang === 'ar' ? 'rtl' : 'ltr'
      },
      components: sectorComponents,
      timestamp: new Date().toISOString()
    }), {
      status: 200,
      headers: CORS_HEADERS
    });

  } catch (error: any) {
    return new Response(JSON.stringify({
      status: 'ERROR',
      message: 'Failed to process factory components dynamic generation',
      error: error.message || 'Unknown Context Exception'
    }), {
      status: 500,
      headers: CORS_HEADERS
    });
  }
}

