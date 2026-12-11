-- Regression coverage for legacy SECURITY DEFINER RPC lockdown.
-- Run only against a dedicated non-production QA database; never target the primary EAH project.
BEGIN;
SELECT plan(30);

-- Legacy admin analytics and metadata RPCs are not browser APIs.
SELECT is(has_function_privilege('authenticated','public.admin_ads_summary(integer)','EXECUTE'), false, 'legacy ad analytics RPC is not callable by authenticated clients');
SELECT is(has_function_privilege('authenticated','public.admin_analytics_summary()','EXECUTE'), false, 'legacy analytics summary RPC is not callable by authenticated clients');
SELECT is(has_function_privilege('authenticated','public.admin_daily_analytics(integer)','EXECUTE'), false, 'legacy daily analytics RPC is not callable by authenticated clients');
SELECT is(has_function_privilege('authenticated','public.admin_top_businesses_analytics(integer)','EXECUTE'), false, 'legacy top-business analytics RPC is not callable by authenticated clients');
SELECT is(has_function_privilege('authenticated','public.admin_top_pages_analytics(integer)','EXECUTE'), false, 'legacy top-pages analytics RPC is not callable by authenticated clients');
SELECT is(has_function_privilege('authenticated','public.admin_search_user(text)','EXECUTE'), false, 'legacy admin search RPC is not callable by authenticated clients');
SELECT is(has_function_privilege('authenticated','public.admin_studio_columns(text)','EXECUTE'), false, 'admin schema metadata RPC is not callable by authenticated clients');
SELECT is(has_function_privilege('authenticated','public.admin_studio_pk_columns(text)','EXECUTE'), false, 'admin primary-key metadata RPC is not callable by authenticated clients');

-- The trusted service role retains the legacy endpoints for controlled server workflows.
SELECT is(has_function_privilege('service_role','public.admin_ads_summary(integer)','EXECUTE'), true, 'service_role retains legacy ad analytics RPC');
SELECT is(has_function_privilege('service_role','public.admin_analytics_summary()','EXECUTE'), true, 'service_role retains legacy analytics summary RPC');
SELECT is(has_function_privilege('service_role','public.admin_daily_analytics(integer)','EXECUTE'), true, 'service_role retains legacy daily analytics RPC');
SELECT is(has_function_privilege('service_role','public.admin_top_businesses_analytics(integer)','EXECUTE'), true, 'service_role retains legacy top-business analytics RPC');
SELECT is(has_function_privilege('service_role','public.admin_top_pages_analytics(integer)','EXECUTE'), true, 'service_role retains legacy top-pages analytics RPC');
SELECT is(has_function_privilege('service_role','public.admin_search_user(text)','EXECUTE'), true, 'service_role retains legacy admin search RPC');
SELECT is(has_function_privilege('service_role','public.admin_studio_columns(text)','EXECUTE'), true, 'service_role retains admin schema metadata RPC');
SELECT is(has_function_privilege('service_role','public.admin_studio_pk_columns(text)','EXECUTE'), true, 'service_role retains primary-key metadata RPC');

-- These operations are now server-only; they are not needed by the current UI.
SELECT is(has_function_privilege('authenticated','public.confirm_order(uuid)','EXECUTE'), false, 'legacy confirm_order cannot bypass the current compare-and-set order action');
SELECT is(has_function_privilege('authenticated','public.expire_old_subscriptions()','EXECUTE'), false, 'subscription expiry is not callable by browser sessions');
SELECT is(has_function_privilege('authenticated','public.toggle_notif_pref(text,boolean)','EXECUTE'), false, 'unused notification toggle RPC is server-only');
SELECT is(has_function_privilege('authenticated','public.update_notif_prefs(jsonb)','EXECUTE'), false, 'unused bulk notification preference RPC is server-only');

SELECT is(has_function_privilege('service_role','public.confirm_order(uuid)','EXECUTE'), true, 'service_role retains legacy order operation for controlled server workflows');
SELECT is(has_function_privilege('service_role','public.expire_old_subscriptions()','EXECUTE'), true, 'service_role retains subscription maintenance');
SELECT is(has_function_privilege('service_role','public.toggle_notif_pref(text,boolean)','EXECUTE'), true, 'service_role retains legacy notification toggle');
SELECT is(has_function_privilege('service_role','public.update_notif_prefs(jsonb)','EXECUTE'), true, 'service_role retains legacy notification preference RPC');

-- The unused delivery-driver lookup endpoint is fully disabled until its feature ships.
SELECT is(has_function_privilege('anon','public.search_customer_for_viewer(text)','EXECUTE'), false, 'anonymous callers cannot search customer profiles by phone');
SELECT is(has_function_privilege('authenticated','public.search_customer_for_viewer(text)','EXECUTE'), false, 'authenticated callers cannot search customer profiles by phone');
SELECT is(has_function_privilege('service_role','public.search_customer_for_viewer(text)','EXECUTE'), false, 'dormant driver lookup is disabled for service API roles until an approved caller exists');
SELECT ok(
  position('V_ACTOR_ROLE IS NULL' IN upper(pg_get_functiondef('public.search_customer_for_viewer(text)'::regprocedure))) > 0,
  'driver lookup rejects a missing actor role instead of falling through to the admin branch'
);

-- The actual notification preferences screen still uses a self-scoped profile UPDATE.
SELECT is(has_column_privilege('authenticated','public.profiles','notif_prefs','UPDATE'), true, 'authenticated users retain the notification preference column update grant');
SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname='public'
      AND tablename='profiles'
      AND cmd='UPDATE'
      AND permissive='PERMISSIVE'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%auth.uid%'
      AND with_check ILIKE '%auth.uid%'
  ),
  'profiles UPDATE remains constrained by the caller identity'
);

SELECT * FROM finish();
ROLLBACK;
