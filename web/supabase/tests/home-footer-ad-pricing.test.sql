-- Regression tests for homepage footer ad placement and duration pricing access.
-- Run only after 2026-12-03-home-footer-and-ad-slot-pricing.sql on isolated QA.
BEGIN;

SELECT plan(14);

SELECT ok(
  to_regclass('public.ad_slots') IS NOT NULL,
  'ad_slots table exists'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM public.ad_slots
    WHERE code = 'home_footer'
      AND slot_type = 'home_footer'
      AND is_active = true
      AND base_price_egp = 0
  ),
  'homepage footer slot exists and starts without an invented price'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.ad_slots'::regclass
      AND conname = 'ad_slots_slot_type_check'
      AND position('home_footer' IN pg_get_constraintdef(oid)) > 0
  ),
  'ad_slots type constraint accepts home_footer'
);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.ad_slot_pricing'::regclass),
  'duration pricing has row-level security enabled'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conrelid = 'public.ad_slot_pricing'::regclass
      AND conname = 'ad_slot_pricing_slot_duration_key'
      AND contype = 'u'
  ),
  'one rate exists per slot and duration for safe upsert'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_class AS relation
    CROSS JOIN LATERAL aclexplode(
      COALESCE(relation.relacl, acldefault('r', relation.relowner))
    ) AS privilege
    WHERE relation.oid = 'public.ad_slot_pricing'::regclass
      AND privilege.grantee = 0
      AND privilege.privilege_type IN ('INSERT', 'UPDATE', 'DELETE')
  ),
  'PUBLIC has no duration pricing write privileges'
);

SELECT ok(
  has_table_privilege('anon', 'public.ad_slot_pricing', 'SELECT'),
  'anonymous visitors can read duration pricing'
);

SELECT ok(
  has_table_privilege('authenticated', 'public.ad_slot_pricing', 'SELECT'),
  'registered visitors can read duration pricing'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.ad_slot_pricing', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.ad_slot_pricing', 'UPDATE')
  AND NOT has_table_privilege('anon', 'public.ad_slot_pricing', 'DELETE'),
  'anonymous visitors cannot mutate duration pricing'
);

SELECT ok(
  NOT has_table_privilege('authenticated', 'public.ad_slot_pricing', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.ad_slot_pricing', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.ad_slot_pricing', 'DELETE'),
  'authenticated browser clients cannot mutate duration pricing'
);

SELECT ok(
  has_table_privilege('service_role', 'public.ad_slot_pricing', 'SELECT')
  AND has_table_privilege('service_role', 'public.ad_slot_pricing', 'INSERT')
  AND has_table_privilege('service_role', 'public.ad_slot_pricing', 'UPDATE')
  AND has_table_privilege('service_role', 'public.ad_slot_pricing', 'DELETE'),
  'trusted server-side service role can manage duration pricing'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'ad_slot_pricing'
      AND policyname = 'ad_slot_pricing_public_read'
      AND cmd = 'SELECT'
      AND roles @> ARRAY['anon']::name[]
  ),
  'public pricing policy is limited to SELECT'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM public.ad_slot_pricing
    WHERE duration_days < 1 OR duration_days > 365 OR price_egp <= 0
  ),
  'existing duration price rows satisfy non-negative bounded constraints'
);

SELECT ok(
  (SELECT is_nullable = 'NO'
   FROM information_schema.columns
   WHERE table_schema = 'public'
     AND table_name = 'ad_slot_pricing'
     AND column_name = 'slot_id'),
  'duration prices must belong to an ad slot'
);

SELECT * FROM finish();
ROLLBACK;
