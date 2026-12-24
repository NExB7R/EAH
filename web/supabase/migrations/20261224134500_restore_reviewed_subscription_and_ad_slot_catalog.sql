-- Restore only the non-personal system catalogs used by subscription and ad-slot flows.
-- Values were read from the live Production catalog on 2026-12-24 (no customer/business rows).
-- If a full data restore already brought these exact rows, this migration is a no-op.
-- Partial or divergent catalogs abort; no guessed prices or home_footer slot are created.

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $catalog$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.subscription_plans) THEN
    INSERT INTO public.subscription_plans (
      id, code, name_ar, description, duration_days, price_egp,
      trial_days, features, display_order, is_active, created_at, updated_at
    ) VALUES
      ('3750faef-2e85-4141-8f18-e22b52d3cc29', 'basic', 'مجاني',
       'مجاناً للأبد — صفحتك + استقبال طلبات', 3650, 0, 0,
       '["basic_listing","online_orders","verified_badge","public_stats"]'::jsonb,
       0, true, '2026-09-27T19:29:49.084917+00:00'::timestamptz, '2026-11-15T21:17:55.046476+00:00'::timestamptz),
      ('b6556b02-e710-4dac-a474-83e0f1390dfe', 'featured_monthly', 'مميز - شهري',
       'ظهور في المميزون + شارة موثّق + إحصائيات أساسية', 30, 150, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews"]'::jsonb,
       1, true, '2026-09-13T21:19:17.292338+00:00'::timestamptz, '2026-11-15T21:17:55.046476+00:00'::timestamptz),
      ('db2cce7b-8c26-4aa0-9320-9dc3292aa636', 'pro_1m', 'احترافي - شهري',
       'كل مزايا المميزة + ترند + تقارير PDF + CRM بسيط', 30, 300, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home"]'::jsonb,
       2, true, '2026-09-13T21:19:17.292338+00:00'::timestamptz, '2026-11-15T21:17:55.046476+00:00'::timestamptz),
      ('90b502b5-f526-4f58-a7b8-e5bce141f26d', 'business_1m', 'أعمال - شهري',
       'كل مزايا النمو + دعم مخصص 24/7', 30, 500, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home","dedicated_support"]'::jsonb,
       3, true, '2026-09-13T21:19:17.292338+00:00'::timestamptz, '2026-11-15T21:17:55.046476+00:00'::timestamptz),
      ('85e8b6aa-712f-42d9-8491-2eed9848d910', 'featured_3m', 'مميز - 3 شهور',
       NULL, 90, 425, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews"]'::jsonb,
       20, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('b9036228-0e64-4120-9a31-8d877c85d813', 'featured_6m', 'مميز - 6 شهور',
       NULL, 180, 800, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews"]'::jsonb,
       21, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('4ffa89f0-46b1-40d1-a3bf-7dce5947270e', 'featured_12m', 'مميز - سنة',
       NULL, 365, 1440, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews"]'::jsonb,
       22, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('1ba87069-f36a-4458-b2b2-671debcc48ca', 'pro_3m', 'احترافي - 3 شهور',
       NULL, 90, 850, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home"]'::jsonb,
       30, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('e645fd63-4261-4e31-b4d7-3678be41925a', 'pro_6m', 'احترافي - 6 شهور',
       NULL, 180, 1600, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home"]'::jsonb,
       31, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('e111a06d-56ec-4fb9-9d74-b31d94df4fcc', 'pro_12m', 'احترافي - سنة',
       NULL, 365, 2880, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home"]'::jsonb,
       32, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('626240d1-c1ba-4727-9a45-ff3a59824bdb', 'business_3m', 'أعمال - 3 شهور',
       NULL, 90, 1425, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home","dedicated_support"]'::jsonb,
       40, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('17caddb6-eb9f-4362-96f2-859077199b9d', 'business_6m', 'أعمال - 6 شهور',
       NULL, 180, 2700, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home","dedicated_support"]'::jsonb,
       41, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('449fa820-33cb-4ca9-b5d3-0dbbf7d5581e', 'business_12m', 'أعمال - سنة',
       NULL, 365, 4800, 30,
       '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home","dedicated_support"]'::jsonb,
       42, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
      ('102e3851-899a-42a6-9711-44ffe619d777', 'customer_premium', 'بريميوم - عميل',
       NULL, 30, 30, 0,
       '["premium_badge","double_points","no_ads","priority_reviews"]'::jsonb,
       50, false, '2026-11-15T20:47:11.634189+00:00'::timestamptz, '2026-11-15T21:19:47.500950+00:00'::timestamptz);
  ELSE
    IF (SELECT count(*) FROM public.subscription_plans) <> 14
      OR EXISTS (
        SELECT 1
        FROM (VALUES
          ('3750faef-2e85-4141-8f18-e22b52d3cc29'::uuid, 'basic'::text, 'مجاني'::text, 'مجاناً للأبد — صفحتك + استقبال طلبات'::text, 3650, 0::numeric, 0, '["basic_listing","online_orders","verified_badge","public_stats"]'::jsonb, 0, true, '2026-09-27T19:29:49.084917+00:00'::timestamptz, '2026-11-15T21:17:55.046476+00:00'::timestamptz),
          ('b6556b02-e710-4dac-a474-83e0f1390dfe'::uuid, 'featured_monthly'::text, 'مميز - شهري'::text, 'ظهور في المميزون + شارة موثّق + إحصائيات أساسية'::text, 30, 150::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews"]'::jsonb, 1, true, '2026-09-13T21:19:17.292338+00:00'::timestamptz, '2026-11-15T21:17:55.046476+00:00'::timestamptz),
          ('db2cce7b-8c26-4aa0-9320-9dc3292aa636'::uuid, 'pro_1m'::text, 'احترافي - شهري'::text, 'كل مزايا المميزة + ترند + تقارير PDF + CRM بسيط'::text, 30, 300::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home"]'::jsonb, 2, true, '2026-09-13T21:19:17.292338+00:00'::timestamptz, '2026-11-15T21:17:55.046476+00:00'::timestamptz),
          ('90b502b5-f526-4f58-a7b8-e5bce141f26d'::uuid, 'business_1m'::text, 'أعمال - شهري'::text, 'كل مزايا النمو + دعم مخصص 24/7'::text, 30, 500::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home","dedicated_support"]'::jsonb, 3, true, '2026-09-13T21:19:17.292338+00:00'::timestamptz, '2026-11-15T21:17:55.046476+00:00'::timestamptz),
          ('85e8b6aa-712f-42d9-8491-2eed9848d910'::uuid, 'featured_3m'::text, 'مميز - 3 شهور'::text, NULL::text, 90, 425::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews"]'::jsonb, 20, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('b9036228-0e64-4120-9a31-8d877c85d813'::uuid, 'featured_6m'::text, 'مميز - 6 شهور'::text, NULL::text, 180, 800::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews"]'::jsonb, 21, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('4ffa89f0-46b1-40d1-a3bf-7dce5947270e'::uuid, 'featured_12m'::text, 'مميز - سنة'::text, NULL::text, 365, 1440::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews"]'::jsonb, 22, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('1ba87069-f36a-4458-b2b2-671debcc48ca'::uuid, 'pro_3m'::text, 'احترافي - 3 شهور'::text, NULL::text, 90, 850::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home"]'::jsonb, 30, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('e645fd63-4261-4e31-b4d7-3678be41925a'::uuid, 'pro_6m'::text, 'احترافي - 6 شهور'::text, NULL::text, 180, 1600::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home"]'::jsonb, 31, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('e111a06d-56ec-4fb9-9d74-b31d94df4fcc'::uuid, 'pro_12m'::text, 'احترافي - سنة'::text, NULL::text, 365, 2880::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home"]'::jsonb, 32, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('626240d1-c1ba-4727-9a45-ff3a59824bdb'::uuid, 'business_3m'::text, 'أعمال - 3 شهور'::text, NULL::text, 90, 1425::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home","dedicated_support"]'::jsonb, 40, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('17caddb6-eb9f-4362-96f2-859077199b9d'::uuid, 'business_6m'::text, 'أعمال - 6 شهور'::text, NULL::text, 180, 2700::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home","dedicated_support"]'::jsonb, 41, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('449fa820-33cb-4ca9-b5d3-0dbbf7d5581e'::uuid, 'business_12m'::text, 'أعمال - سنة'::text, NULL::text, 365, 4800::numeric, 30, '["basic_listing","online_orders","verified_badge","public_stats","basic_stats","featured_badge","offers_gallery","trend_eligibility","reply_to_reviews","full_stats","featured_home","dedicated_support"]'::jsonb, 42, true, '2026-11-15T21:16:49.920337+00:00'::timestamptz, '2026-11-15T21:16:49.920337+00:00'::timestamptz),
          ('102e3851-899a-42a6-9711-44ffe619d777'::uuid, 'customer_premium'::text, 'بريميوم - عميل'::text, NULL::text, 30, 30::numeric, 0, '["premium_badge","double_points","no_ads","priority_reviews"]'::jsonb, 50, false, '2026-11-15T20:47:11.634189+00:00'::timestamptz, '2026-11-15T21:19:47.500950+00:00'::timestamptz)
        ) AS expected(id,code,name_ar,description,duration_days,price_egp,trial_days,features,display_order,is_active,created_at,updated_at)
        LEFT JOIN public.subscription_plans AS actual ON actual.id = expected.id
        WHERE actual.id IS NULL
          OR actual.code IS DISTINCT FROM expected.code
          OR actual.name_ar IS DISTINCT FROM expected.name_ar
          OR actual.description IS DISTINCT FROM expected.description
          OR actual.duration_days IS DISTINCT FROM expected.duration_days
          OR actual.price_egp IS DISTINCT FROM expected.price_egp
          OR actual.trial_days IS DISTINCT FROM expected.trial_days
          OR actual.features IS DISTINCT FROM expected.features
          OR actual.display_order IS DISTINCT FROM expected.display_order
          OR actual.is_active IS DISTINCT FROM expected.is_active
          OR actual.created_at IS DISTINCT FROM expected.created_at
          OR actual.updated_at IS DISTINCT FROM expected.updated_at
      )
    THEN
      RAISE EXCEPTION
        'subscription_catalog_not_equal_to_reviewed_source: refusing to overwrite partial or divergent plans.';
    END IF;
  END IF;

  IF NOT EXISTS (SELECT 1 FROM public.ad_slots) THEN
    INSERT INTO public.ad_slots (
      id, code, name_ar, description, slot_type, is_active,
      base_price_egp, max_concurrent, display_order, created_at, updated_at
    ) VALUES
      ('0aff8108-0f15-452c-9d08-44d05da93f2b', 'home_banner', 'بانر الرئيسية', 'بانر عريض بين المميزون والترند في الرئيسية', 'home_banner', true, 400, 3, 1, '2026-09-16T23:38:42.331694+00:00'::timestamptz, '2026-09-27T18:50:30.835868+00:00'::timestamptz),
      ('84be03d4-c79b-474d-a9a0-497d18ff1b82', 'home_feed', 'إعلان بين الأقسام', 'إعلان يظهر بين أقسام الرئيسية', 'home_feed', true, 200, 3, 2, '2026-09-16T23:38:42.331694+00:00'::timestamptz, '2026-09-27T18:50:30.835868+00:00'::timestamptz),
      ('dbb00b4a-a205-4bec-887c-b5f66b3872a5', 'category_banner', 'بانر تصنيف', 'بانر يظهر في أول نتائج الاستكشاف حسب التصنيف', 'category_banner', true, 300, 2, 3, '2026-09-16T23:38:42.331694+00:00'::timestamptz, '2026-09-27T18:50:30.835868+00:00'::timestamptz),
      ('068fe520-3492-4367-9269-71354b50ddfe', 'trend_pin', 'إعلان ترند', 'مكان ثابت في أول صفحة الترند', 'trend_pin', true, 400, 1, 4, '2026-09-27T18:50:30.835868+00:00'::timestamptz, '2026-09-27T18:50:30.835868+00:00'::timestamptz);
  ELSE
    IF (SELECT count(*) FROM public.ad_slots) <> 4
      OR EXISTS (
        SELECT 1
        FROM (VALUES
          ('0aff8108-0f15-452c-9d08-44d05da93f2b'::uuid, 'home_banner'::text, 'بانر الرئيسية'::text, 'بانر عريض بين المميزون والترند في الرئيسية'::text, 'home_banner'::text, true, 400::numeric, 3, 1, '2026-09-16T23:38:42.331694+00:00'::timestamptz, '2026-09-27T18:50:30.835868+00:00'::timestamptz),
          ('84be03d4-c79b-474d-a9a0-497d18ff1b82'::uuid, 'home_feed'::text, 'إعلان بين الأقسام'::text, 'إعلان يظهر بين أقسام الرئيسية'::text, 'home_feed'::text, true, 200::numeric, 3, 2, '2026-09-16T23:38:42.331694+00:00'::timestamptz, '2026-09-27T18:50:30.835868+00:00'::timestamptz),
          ('dbb00b4a-a205-4bec-887c-b5f66b3872a5'::uuid, 'category_banner'::text, 'بانر تصنيف'::text, 'بانر يظهر في أول نتائج الاستكشاف حسب التصنيف'::text, 'category_banner'::text, true, 300::numeric, 2, 3, '2026-09-16T23:38:42.331694+00:00'::timestamptz, '2026-09-27T18:50:30.835868+00:00'::timestamptz),
          ('068fe520-3492-4367-9269-71354b50ddfe'::uuid, 'trend_pin'::text, 'إعلان ترند'::text, 'مكان ثابت في أول صفحة الترند'::text, 'trend_pin'::text, true, 400::numeric, 1, 4, '2026-09-27T18:50:30.835868+00:00'::timestamptz, '2026-09-27T18:50:30.835868+00:00'::timestamptz)
        ) AS expected(id,code,name_ar,description,slot_type,is_active,base_price_egp,max_concurrent,display_order,created_at,updated_at)
        LEFT JOIN public.ad_slots AS actual ON actual.id = expected.id
        WHERE actual.id IS NULL
          OR actual.code IS DISTINCT FROM expected.code
          OR actual.name_ar IS DISTINCT FROM expected.name_ar
          OR actual.description IS DISTINCT FROM expected.description
          OR actual.slot_type IS DISTINCT FROM expected.slot_type
          OR actual.is_active IS DISTINCT FROM expected.is_active
          OR actual.base_price_egp IS DISTINCT FROM expected.base_price_egp
          OR actual.max_concurrent IS DISTINCT FROM expected.max_concurrent
          OR actual.display_order IS DISTINCT FROM expected.display_order
          OR actual.created_at IS DISTINCT FROM expected.created_at
          OR actual.updated_at IS DISTINCT FROM expected.updated_at
      )
    THEN
      RAISE EXCEPTION
        'ad_slot_catalog_not_equal_to_reviewed_source: refusing to overwrite partial or divergent slots.';
    END IF;
  END IF;

  IF EXISTS (SELECT 1 FROM public.ad_slot_pricing) THEN
    RAISE EXCEPTION
      'ad_slot_pricing_contains_unreviewed_rows: the reviewed Production catalog currently has no duration price overrides.';
  END IF;

  IF EXISTS (SELECT 1 FROM public.ad_slots WHERE code = 'home_footer') THEN
    RAISE EXCEPTION
      'home_footer_slot_requires_separate_pricing_approval: refusing to activate an unapproved new slot.';
  END IF;
END;
$catalog$;

COMMIT;
