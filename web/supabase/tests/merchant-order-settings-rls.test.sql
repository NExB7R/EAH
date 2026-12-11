-- Regression coverage for merchant_order_settings row/column access.
-- Run after scope_merchant_order_settings_rls_and_grants in dev/test.
BEGIN;
SET LOCAL search_path TO extensions, public;

SELECT plan(9);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public'
      AND tablename='merchant_order_settings'
      AND policyname='mos_select_authenticated'
      AND cmd='SELECT'
  ),
  'authenticated-wide SELECT policy is removed'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public'
      AND tablename='merchant_order_settings'
      AND policyname='mos_select_own'
      AND cmd='SELECT'
      AND permissive='PERMISSIVE'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%owner_profile_id%'
      AND qual ILIKE '%auth.uid%'
      AND (qual ILIKE '%auth_is_admin%' OR qual ILIKE '%is_admin%')
  ),
  'authenticated SELECT remains scoped to owner or admin'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public'
      AND tablename='merchant_order_settings'
      AND policyname='mos_update_own'
      AND cmd='UPDATE'
      AND permissive='PERMISSIVE'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%owner_profile_id%'
      AND qual ILIKE '%auth.uid%'
      AND with_check ILIKE '%owner_profile_id%'
      AND (with_check ILIKE '%auth_is_admin%' OR with_check ILIKE '%is_admin%')
  ),
  'authenticated UPDATE remains scoped to owner or admin'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public'
      AND tablename='merchant_order_settings'
      AND policyname='mos_insert_admin'
      AND cmd='INSERT'
      AND roles @> ARRAY['authenticated']::name[]
      AND with_check ILIKE '%auth_is_admin%'
  ),
  'admin-only INSERT policy remains scoped to authenticated admins'
);

SELECT ok(
  NOT has_table_privilege('anon','public.merchant_order_settings','SELECT')
  AND NOT has_table_privilege('anon','public.merchant_order_settings','INSERT')
  AND NOT has_table_privilege('anon','public.merchant_order_settings','UPDATE')
  AND NOT has_table_privilege('anon','public.merchant_order_settings','DELETE')
  AND NOT has_table_privilege('anon','public.merchant_order_settings','TRUNCATE')
  AND NOT has_any_column_privilege('anon','public.merchant_order_settings','SELECT'),
  'anon receives no table or column privileges'
);

SELECT ok(
  has_table_privilege('authenticated','public.merchant_order_settings','SELECT')
  AND NOT has_table_privilege('authenticated','public.merchant_order_settings','INSERT')
  AND NOT has_table_privilege('authenticated','public.merchant_order_settings','DELETE')
  AND NOT has_table_privilege('authenticated','public.merchant_order_settings','TRUNCATE'),
  'authenticated users can read scoped rows but cannot insert/delete/truncate'
);

SELECT ok(
  has_column_privilege('authenticated','public.merchant_order_settings','offline_mode','UPDATE')
  AND has_column_privilege('authenticated','public.merchant_order_settings','offline_until','UPDATE')
  AND has_column_privilege('authenticated','public.merchant_order_settings','delivery_eta_minutes','UPDATE')
  AND has_column_privilege('authenticated','public.merchant_order_settings','updated_at','UPDATE')
  AND NOT has_column_privilege('authenticated','public.merchant_order_settings','orders_enabled','UPDATE')
  AND NOT has_column_privilege('authenticated','public.merchant_order_settings','auto_accept','UPDATE')
  AND NOT has_column_privilege('authenticated','public.merchant_order_settings','missed_count_today','UPDATE'),
  'authenticated can update only offline and delivery ETA fields'
);

SELECT ok(
  has_table_privilege('service_role','public.merchant_order_settings','SELECT')
  AND has_table_privilege('service_role','public.merchant_order_settings','INSERT')
  AND has_table_privilege('service_role','public.merchant_order_settings','UPDATE')
  AND has_table_privilege('service_role','public.merchant_order_settings','DELETE')
  AND NOT has_table_privilege('service_role','public.merchant_order_settings','TRUNCATE'),
  'service_role retains required server CRUD without TRUNCATE'
);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid='public.merchant_order_settings'::regclass),
  'RLS remains enabled on merchant_order_settings'
);

SELECT * FROM finish();
ROLLBACK;
