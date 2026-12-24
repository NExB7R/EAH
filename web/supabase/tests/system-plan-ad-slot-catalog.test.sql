BEGIN;

SELECT plan(10);

SELECT is(
  (SELECT count(*) FROM public.subscription_plans),
  14::bigint,
  'the reviewed subscription catalog contains exactly fourteen plans'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM public.subscription_plans
    WHERE code='basic' AND is_active IS TRUE
      AND price_egp=0 AND duration_days=3650 AND trial_days=0
      AND features ? 'basic_listing'
      AND features ? 'basic_stats'
  ),
  'the Basic plan remains free, open-ended and retains basic listing/statistics'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM public.subscription_plans
    WHERE code='featured_monthly' AND is_active IS TRUE
      AND price_egp=150 AND duration_days=30 AND trial_days=30
      AND features ? 'offers_gallery'
  ),
  'the Featured Monthly plan retains its reviewed price, duration and trial'
);

SELECT ok(
  (SELECT features ? 'basic_stats' FROM public.subscription_plans WHERE code='basic')
  AND NOT EXISTS (
    SELECT 1 FROM public.subscription_plans
    WHERE code <> 'basic' AND features ? 'basic_stats'
  ),
  'basic statistics are included only in the Basic plan'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM public.subscription_plans
    WHERE features ? 'verified_badge'
  ),
  'verified status is not sold as a subscription-plan feature'
);

SELECT is(
  (SELECT count(*) FROM public.ad_slots),
  4::bigint,
  'the reviewed ad-slot catalog contains exactly four existing slots'
);

SELECT is(
  (SELECT array_agg(code ORDER BY code) FROM public.ad_slots),
  ARRAY['category_banner','home_banner','home_feed','trend_pin']::text[],
  'only the four reviewed production ad-slot codes are present'
);

SELECT ok(
  NOT EXISTS (SELECT 1 FROM public.ad_slots WHERE code='home_footer'),
  'the unapproved home-footer slot is not created or activated'
);

SELECT is(
  (SELECT count(*) FROM public.ad_slot_pricing),
  0::bigint,
  'no duration-based ad-slot pricing rows are invented'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM public.subscription_plans
    WHERE code='customer_premium'
      AND is_active IS FALSE
      AND price_egp=30
      AND features @> '["premium_badge","double_points","no_ads","priority_reviews"]'::jsonb
  ),
  'the inactive customer-premium catalog entry is preserved exactly'
);

SELECT * FROM finish();

ROLLBACK;
