-- LEGACY — DO NOT EXECUTE: this test attempts or creates application-row data, even inside a rollback transaction.
-- LEGACY FIXTURE-WRITING TEST: excluded from the automatic read-only RLS suite.
-- It inserts synthetic businesses, offers, media and contact methods inside a rollback transaction.
-- Do not execute under the current no-fixture launch policy; use security-boundary-catalog.test.sql for catalog checks.
-- Public data visibility and sensitive SECURITY DEFINER RPC regression tests.
-- Run only after the reviewed boundary migrations on a dedicated non-production QA database with a verified backup.
-- The primary EAH database is forbidden. This test rolls back every sentinel.
BEGIN;

SELECT plan(95);

-- The QA and public sentinels are created transactionally and rolled back at the end.
DO $$
DECLARE
  v_suffix text := replace(gen_random_uuid()::text, '-', '');
  v_qa_id uuid := gen_random_uuid();
  v_eah_qa_id uuid := gen_random_uuid();
  v_demo_id uuid := gen_random_uuid();
  v_public_id uuid := gen_random_uuid();
BEGIN
  INSERT INTO public.businesses (id, name, slug, business_type, source, is_published)
  VALUES
    (v_qa_id, 'EAH RLS boundary sentinel QA ' || v_suffix, 'qa-test-rls-boundary-' || v_suffix, 'misc', 'admin', true),
    (v_eah_qa_id, 'EAH RLS boundary sentinel QA ' || v_suffix, 'eah-qa-test-rls-boundary-' || v_suffix, 'misc', 'admin', true),
    (v_demo_id, 'EAH RLS boundary sentinel QA ' || v_suffix, 'demo-rls-boundary-' || v_suffix, 'misc', 'admin', true),
    (v_public_id, 'EAH RLS boundary sentinel public ' || v_suffix, 'public-rls-boundary-' || v_suffix, 'misc', 'admin', true);

  INSERT INTO public.offers (business_id, title, is_published)
  VALUES
    (v_qa_id, 'QA RLS boundary sentinel ' || v_suffix, true),
    (v_eah_qa_id, 'QA RLS boundary sentinel ' || v_suffix, true),
    (v_demo_id, 'QA RLS boundary sentinel ' || v_suffix, true),
    (v_public_id, 'Public RLS boundary sentinel ' || v_suffix, true);

  INSERT INTO public.business_media (business_id, media_type, storage_path, sort_order, is_published)
  VALUES
    (v_qa_id, 'gallery', 'qa-rls-boundary-sentinel/' || v_suffix || '.webp', 1, true),
    (v_eah_qa_id, 'gallery', 'qa-rls-boundary-sentinel/eah-' || v_suffix || '.webp', 2, true),
    (v_demo_id, 'gallery', 'qa-rls-boundary-sentinel/demo-' || v_suffix || '.webp', 3, true),
    (v_public_id, 'gallery', 'public-rls-boundary-sentinel/' || v_suffix || '.webp', 1, true);

  INSERT INTO public.business_contact_methods (business_id, method_type, value, is_public)
  VALUES
    (v_qa_id, 'website', 'https://qa-rls-boundary.invalid/' || v_suffix, true),
    (v_eah_qa_id, 'website', 'https://qa-rls-boundary.invalid/eah-' || v_suffix, true),
    (v_demo_id, 'website', 'https://qa-rls-boundary.invalid/demo-' || v_suffix, true),
    (v_public_id, 'website', 'https://public-rls-boundary.invalid/' || v_suffix, true);
END;
$$;

-- Anonymous discovery must use the scoped RPC, not direct SELECT on the wide parent table.
SELECT ok(
  NOT has_table_privilege('anon', 'public.businesses', 'SELECT'),
  'anon cannot directly read the wide businesses table'
);
SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'businesses'
      AND policyname = 'businesses_public_select'
      AND permissive = 'PERMISSIVE'
      AND roles @> ARRAY['anon']::name[]
      AND NOT roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%demo-%'
      AND qual ILIKE '%qa-test-%'
      AND qual ILIKE '%eah-qa-test-%'
  ),
  'future anonymous parent-table access remains scoped to published non-QA rows'
);

-- Public child rows and the SECURITY DEFINER discovery RPC remain the supported anonymous surface.
SET LOCAL ROLE anon;
SELECT results_eq(
  $$SELECT count(title)::int FROM public.offers WHERE title LIKE 'QA RLS boundary sentinel %'$$,
  ARRAY[0]::int[],
  'anon: offers linked to QA fixtures stay hidden'
);
SELECT results_eq(
  $$SELECT count(title)::int FROM public.offers WHERE title LIKE 'Public RLS boundary sentinel %'$$,
  ARRAY[1]::int[],
  'anon: offers linked to public businesses remain visible'
);
SELECT results_eq(
  $$SELECT count(storage_path)::int FROM public.business_media WHERE storage_path LIKE 'qa-rls-boundary-sentinel/%'$$,
  ARRAY[0]::int[],
  'anon: media linked to QA fixtures stay hidden'
);
SELECT results_eq(
  $$SELECT count(storage_path)::int FROM public.business_media WHERE storage_path LIKE 'public-rls-boundary-sentinel/%'$$,
  ARRAY[1]::int[],
  'anon: media linked to public businesses remain visible'
);
SELECT results_eq(
  $$SELECT count(value)::int FROM public.business_contact_methods WHERE value LIKE 'https://qa-rls-boundary.invalid/%'$$,
  ARRAY[0]::int[],
  'anon: public contact methods linked to QA fixtures stay hidden'
);
SELECT results_eq(
  $$SELECT count(value)::int FROM public.business_contact_methods WHERE value LIKE 'https://public-rls-boundary.invalid/%'$$,
  ARRAY[1]::int[],
  'anon: public contact methods linked to public businesses remain visible'
);
SELECT results_eq(
  $$SELECT count(*)::int FROM public.search_businesses('EAH RLS boundary sentinel', NULL, NULL, 'relevance', 100, 0) WHERE (slug LIKE 'demo-rls-boundary-%' OR slug LIKE 'qa-test-rls-boundary-%' OR slug LIKE 'eah-qa-test-rls-boundary-%')$$,
  ARRAY[0]::int[],
  'anon: SECURITY DEFINER discovery RPC excludes QA fixtures'
);
SELECT results_eq(
  $SELECT count(*)::int FROM public.search_businesses('EAH RLS boundary sentinel', NULL, NULL, 'relevance', 100, 0) WHERE slug LIKE 'public-rls-boundary-%'$,
  ARRAY[1]::int[],
  'anon: SECURITY DEFINER discovery RPC keeps real public records'
);

-- Column-level SELECT grants can permit direct REST reads even when the role
-- lacks table-level SELECT. Assert the actual row visibility, not only the grant catalog.
SELECT results_eq(
  $SELECT count(slug)::int FROM public.businesses WHERE (slug LIKE 'demo-rls-boundary-%' OR slug LIKE 'qa-test-rls-boundary-%' OR slug LIKE 'eah-qa-test-rls-boundary-%')$,
  ARRAY[0]::int[],
  'anon: direct column-scoped parent reads cannot expose any synthetic prefix'
);
SELECT results_eq(
  $SELECT count(slug)::int FROM public.businesses WHERE slug LIKE 'public-rls-boundary-%'$,
  ARRAY[1]::int[],
  'anon: direct column-scoped parent reads retain real public businesses'
);

RESET ROLE;
SELECT set_config('request.jwt.claim.sub', '', true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);
SET LOCAL ROLE authenticated;

SELECT results_eq(
  $$SELECT count(slug)::int FROM public.businesses WHERE (slug LIKE 'demo-rls-boundary-%' OR slug LIKE 'qa-test-rls-boundary-%' OR slug LIKE 'eah-qa-test-rls-boundary-%')$$,
  ARRAY[0]::int[],
  'authenticated without ownership: QA fixture businesses stay hidden'
);
SELECT results_eq(
  $$SELECT count(slug)::int FROM public.businesses WHERE slug LIKE 'public-rls-boundary-%'$$,
  ARRAY[0]::int[],
  'authenticated: direct table reads stay restricted to prevent owner_profile_id exposure'
);
SELECT results_eq(
  $$SELECT count(title)::int FROM public.offers WHERE title LIKE 'QA RLS boundary sentinel %'$$,
  ARRAY[0]::int[],
  'authenticated without ownership: QA offers stay hidden'
);
SELECT results_eq(
  $$SELECT count(title)::int FROM public.offers WHERE title LIKE 'Public RLS boundary sentinel %'$$,
  ARRAY[1]::int[],
  'authenticated: public offers remain visible'
);
SELECT results_eq(
  $$SELECT count(storage_path)::int FROM public.business_media WHERE storage_path LIKE 'qa-rls-boundary-sentinel/%'$$,
  ARRAY[0]::int[],
  'authenticated without ownership: QA media stay hidden'
);
SELECT results_eq(
  $$SELECT count(storage_path)::int FROM public.business_media WHERE storage_path LIKE 'public-rls-boundary-sentinel/%'$$,
  ARRAY[1]::int[],
  'authenticated: public media remain visible'
);
SELECT results_eq(
  $$SELECT count(value)::int FROM public.business_contact_methods WHERE value LIKE 'https://qa-rls-boundary.invalid/%'$$,
  ARRAY[0]::int[],
  'authenticated without ownership: QA contact methods stay hidden'
);
SELECT results_eq(
  $$SELECT count(value)::int FROM public.business_contact_methods WHERE value LIKE 'https://public-rls-boundary.invalid/%'$$,
  ARRAY[1]::int[],
  'authenticated: public contact methods remain visible'
);
SELECT results_eq(
  $$SELECT count(*)::int FROM public.search_businesses('EAH RLS boundary sentinel', NULL, NULL, 'relevance', 100, 0) WHERE (slug LIKE 'qa-test-rls-boundary-%' OR slug LIKE 'eah-qa-test-rls-boundary-%')$$,
  ARRAY[0]::int[],
  'authenticated: SECURITY DEFINER discovery RPC excludes QA fixtures'
);
SELECT results_eq(
  $$SELECT count(*)::int FROM public.search_businesses('EAH RLS boundary sentinel', NULL, NULL, 'relevance', 100, 0) WHERE slug LIKE 'public-rls-boundary-%'$$,
  ARRAY[1]::int[],
  'authenticated: SECURITY DEFINER discovery RPC keeps real public records'
);

RESET ROLE;

SELECT is(has_function_privilege('anon', 'public.expire_standings()', 'EXECUTE'), false, 'anon cannot execute the standings mutation RPC');
SELECT is(has_function_privilege('authenticated', 'public.expire_standings()', 'EXECUTE'), false, 'authenticated cannot execute the standings mutation RPC');
SELECT is(has_function_privilege('service_role', 'public.expire_standings()', 'EXECUTE'), true, 'service_role retains standings maintenance execution');

SELECT is(has_function_privilege('anon', 'public.check_trigger_status(text, text)', 'EXECUTE'), false, 'anon cannot inspect arbitrary trigger metadata');
SELECT is(has_function_privilege('authenticated', 'public.check_trigger_status(text, text)', 'EXECUTE'), false, 'browser sessions cannot inspect arbitrary trigger metadata');
SELECT is(has_function_privilege('service_role', 'public.check_trigger_status(text, text)', 'EXECUTE'), true, 'server health checks retain trigger metadata access');

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc
   WHERE oid = 'public.check_trigger_status(text, text)'::regprocedure),
  'trigger status RPC uses a fixed search_path'
);

SELECT is(has_function_privilege('anon', 'public.handle_trust_event_autopilot()', 'EXECUTE'), false, 'anon cannot directly execute the trust autopilot trigger');
SELECT is(has_function_privilege('authenticated', 'public.handle_trust_event_autopilot()', 'EXECUTE'), false, 'browser sessions cannot directly execute the trust autopilot trigger');
SELECT is(has_function_privilege('anon', 'public.notify_merchant_on_review()', 'EXECUTE'), false, 'anon cannot directly execute the review notification trigger');
SELECT is(has_function_privilege('authenticated', 'public.notify_merchant_on_review()', 'EXECUTE'), false, 'browser sessions cannot directly execute the review notification trigger');
SELECT is(has_function_privilege('anon', 'public.force_phone_whatsapp_private()', 'EXECUTE'), false, 'anon cannot directly execute the contact privacy trigger');
SELECT is(has_function_privilege('authenticated', 'public.force_phone_whatsapp_private()', 'EXECUTE'), false, 'browser sessions cannot directly execute the contact privacy trigger');
SELECT is(has_function_privilege('anon', 'public.touch_2fa_updated_at()', 'EXECUTE'), false, 'anon cannot directly execute the 2FA timestamp trigger');
SELECT is(has_function_privilege('authenticated', 'public.touch_2fa_updated_at()', 'EXECUTE'), false, 'browser sessions cannot directly execute the 2FA timestamp trigger');

SELECT is(
  (
    SELECT count(*)::int
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = ANY (ARRAY[
        'notify_merchant_on_review',
        'handle_trust_event_autopilot',
        'expire_standings',
        'force_phone_whatsapp_private',
        'touch_2fa_updated_at',
        'search_businesses'
      ])
      AND p.proconfig @> ARRAY['search_path=pg_catalog, public']
  ),
  6,
  'all six reviewed functions use a fixed search_path'
);

SELECT ok(
  position($guard$p_user_id = v_admin_id$guard$ IN
    pg_get_functiondef('public.admin_manage_standing(uuid, text, text, timestamp with time zone, text)'::regprocedure)) > 0
  AND position($guard$role = 'super_admin'$guard$ IN
    pg_get_functiondef('public.admin_manage_standing(uuid, text, text, timestamp with time zone, text)'::regprocedure)) > 0
  AND position($guard$v_expected_standing$guard$ IN
    pg_get_functiondef('public.admin_manage_standing(uuid, text, text, timestamp with time zone, text)'::regprocedure)) > 0,
  'standing RPC independently blocks self/admin targets and validates action state'
);

SELECT is(
  has_function_privilege('anon', 'public.admin_manage_standing(uuid, text, text, timestamp with time zone, text)', 'EXECUTE'),
  false,
  'anonymous callers cannot invoke the admin standing mutation RPC'
);
SELECT is(
  has_function_privilege('authenticated', 'public.admin_manage_standing(uuid, text, text, timestamp with time zone, text)', 'EXECUTE'),
  true,
  'authenticated sessions retain the admin-checked standing RPC'
);

SELECT is(has_function_privilege('anon', 'public.search_businesses(text, text, text, text, integer, integer)', 'EXECUTE'), true, 'public discovery RPC remains executable by anon');
SELECT is(has_function_privilege('authenticated', 'public.search_businesses(text, text, text, text, integer, integer)', 'EXECUTE'), true, 'public discovery RPC remains executable by authenticated users');


SELECT ok(
  (SELECT qual ILIKE '%is_public_non_qa_business%' AND qual ILIKE '%is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_food_categories'
     AND policyname='bfc_read'),
  'public food categories are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT qual ILIKE '%is_public_non_qa_business%' AND qual ILIKE '%is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_comments'
     AND policyname='comments_public_read'),
  'approved comments are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT qual ILIKE '%is_public_non_qa_business%' AND qual ILIKE '%is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_reviews'
     AND policyname='reviews_select_approved_or_self'),
  'approved reviews are scoped to non-QA published businesses while own review access is preserved'
);
SELECT ok(
  (SELECT qual ILIKE '%is_public_non_qa_business%' AND qual ILIKE '%is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='coupons'
     AND policyname='coupons_public_read'),
  'public coupons are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT qual ILIKE '%is_public_non_qa_business%' AND qual ILIKE '%is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='reward_catalog'
     AND policyname='reward_catalog_public_read'),
  'business-specific rewards are scoped to non-QA published businesses'
);

SELECT ok(
  (SELECT qual ILIKE '%is_public_non_qa_business%' AND qual ILIKE '%is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_branches'
     AND policyname='branches_public_read'),
  'public branches are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT qual ILIKE '%is_public_non_qa_business%' AND qual ILIKE '%is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_locations'
     AND policyname='bl_read_public'),
  'public business locations are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT qual ILIKE '%is_public_non_qa_business%' AND qual ILIKE '%is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_menu_items'
     AND policyname='menu_read_all'),
  'public menu items are scoped to non-QA published businesses'
);

SELECT ok(
  (
    SELECT roles @> ARRAY['authenticated']::name[]
      AND NOT roles @> ARRAY['anon']::name[]
      AND qual ILIKE '%user_id%'
      AND qual ILIKE '%auth.uid%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='business_activities'
      AND policyname='activities_select_self'
  ),
  'activity rows are readable only by their own authenticated user'
);

SELECT ok(
  (
    SELECT roles @> ARRAY['authenticated']::name[]
      AND NOT roles @> ARRAY['anon']::name[]
      AND qual ILIKE '%user_id%'
      AND qual ILIKE '%auth.uid%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_likes'
      AND policyname='likes_select_self'
  ),
  'comment like rows are readable only by their own authenticated user'
);

SELECT ok(
  (
    SELECT roles @> ARRAY['authenticated']::name[]
      AND NOT roles @> ARRAY['anon']::name[]
      AND qual ILIKE '%user_id%'
      AND qual ILIKE '%auth.uid%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_thread_follows'
      AND policyname='ctf_read_self'
  ),
  'thread follower identities are readable only by their own authenticated user'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='business_activities'
      AND policyname='registered_account_only_business_activities_insert'
  ),
  'activity inserts require a registered user and a published non-QA parent'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='business_comments'
      AND policyname='registered_account_only_business_comments_insert'
  ),
  'comment inserts require a registered user and a published non-QA parent'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='business_comments'
      AND policyname='registered_account_only_business_comments_update'
  ),
  'comment updates remain scoped to published non-QA parents'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='business_reviews'
      AND policyname='registered_account_only_business_reviews_insert'
  ),
  'review inserts require a registered user and a published non-QA parent'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='business_reviews'
      AND policyname='registered_account_only_business_reviews_update'
  ),
  'review updates remain scoped to published non-QA parents'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_likes'
      AND policyname='registered_account_only_comment_likes_insert'
  ),
  'comment likes require an approved comment on a published non-QA parent'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%root_comment_id%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_thread_follows'
      AND policyname='registered_account_only_comment_thread_follows_insert'
  ),
  'thread follows require an approved root on a published non-QA parent'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_thread_follows'
      AND policyname='registered_account_only_comment_thread_follows_update'
  ),
  'thread follow updates remain scoped to published non-QA parents'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='business_activities'
      AND policyname='registered_account_only_business_activities_delete'
  ),
  'activity deletes are blocked for unpublished and QA parent businesses'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='business_comments'
      AND policyname='registered_account_only_business_comments_delete'
  ),
  'comment deletes are blocked for unpublished and QA parent businesses'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_likes'
      AND policyname='registered_account_only_comment_likes_delete'
  ),
  'comment like deletes are blocked for hidden comments and QA parents'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%root_comment_id%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_thread_follows'
      AND policyname='registered_account_only_comment_thread_follows_delete'
  ),
  'thread follow deletes are blocked for hidden comments and QA parents'
);

SELECT ok(
  position($guard$NOT ILIKE 'qa-test-%'$guard$ IN
    pg_get_functiondef('public.get_business_follower_count(uuid)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN
    pg_get_functiondef('public.get_business_follower_count(uuid)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN
    pg_get_functiondef('public.get_business_follower_count(uuid)'::regprocedure)) > 0
  AND position('is_published' IN
    pg_get_functiondef('public.get_business_follower_count(uuid)'::regprocedure)) > 0,
  'single-business follower count is scoped to published non-QA parents'
);

SELECT ok(
  position($guard$NOT ILIKE 'qa-test-%'$guard$ IN
    pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN
    pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN
    pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure)) > 0
  AND position('is_published' IN
    pg_get_functiondef('public.get_follower_counts(uuid[])'::regprocedure)) > 0,
  'batch follower counts are scoped to published non-QA parents'
);

SELECT ok(
  position($guard$NOT ILIKE 'qa-test-%'$guard$ IN
    pg_get_functiondef('public.has_feature(uuid, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN
    pg_get_functiondef('public.has_feature(uuid, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN
    pg_get_functiondef('public.has_feature(uuid, text)'::regprocedure)) > 0
  AND position('is_published' IN
    pg_get_functiondef('public.has_feature(uuid, text)'::regprocedure)) > 0,
  'public feature checks hide unpublished and QA activities'
);

SELECT is(
  has_function_privilege('anon', 'public.start_chat(uuid, text)', 'EXECUTE'),
  false,
  'anonymous callers cannot execute the chat creation RPC'
);
SELECT is(
  has_function_privilege('authenticated', 'public.start_chat(uuid, text)', 'EXECUTE'),
  true,
  'registered sessions can execute the chat creation RPC'
);
SELECT is(
  has_function_privilege('anon', 'public.request_promo_post(uuid, text, text)', 'EXECUTE'),
  false,
  'anonymous callers cannot execute the promo request RPC'
);
SELECT is(
  has_function_privilege('authenticated', 'public.request_promo_post(uuid, text, text)', 'EXECUTE'),
  true,
  'registered sessions can execute the promo request RPC'
);
SELECT is(
  has_function_privilege('anon', 'public.reply_to_review(uuid, text)', 'EXECUTE'),
  false,
  'anonymous callers cannot execute the review reply RPC'
);
SELECT is(
  has_function_privilege('authenticated', 'public.reply_to_review(uuid, text)', 'EXECUTE'),
  true,
  'registered sessions can execute the review reply RPC'
);

SELECT ok(
  position($guard$NOT ILIKE 'qa-test-%'$guard$ IN
    pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN
    pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN
    pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure)) > 0
  AND position('is_published' IN
    pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure)) > 0,
  'start_chat accepts only published non-QA activities'
);

SELECT ok(
  position($guard$NOT ILIKE 'qa-test-%'$guard$ IN
    pg_get_functiondef('public.request_promo_post(uuid, text, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN
    pg_get_functiondef('public.request_promo_post(uuid, text, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN
    pg_get_functiondef('public.request_promo_post(uuid, text, text)'::regprocedure)) > 0
  AND position('v_owner IS DISTINCT FROM v_user' IN
    pg_get_functiondef('public.request_promo_post(uuid, text, text)'::regprocedure)) > 0,
  'promo post RPC requires ownership of a published non-QA activity'
);

SELECT ok(
  position($guard$NOT ILIKE 'qa-test-%'$guard$ IN
    pg_get_functiondef('public.reply_to_review(uuid, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN
    pg_get_functiondef('public.reply_to_review(uuid, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN
    pg_get_functiondef('public.reply_to_review(uuid, text)'::regprocedure)) > 0
  AND position($guard$merchant_reply IS NULL$guard$ IN
    pg_get_functiondef('public.reply_to_review(uuid, text)'::regprocedure)) > 0
  AND position($guard$r.status = 'approved'$guard$ IN
    pg_get_functiondef('public.reply_to_review(uuid, text)'::regprocedure)) > 0
  AND position($guard$notification_type$guard$ IN
    pg_get_functiondef('public.reply_to_review(uuid, text)'::regprocedure)) > 0
  AND position($guard$deep_link$guard$ IN
    pg_get_functiondef('public.reply_to_review(uuid, text)'::regprocedure)) > 0,
  'review reply RPC requires an approved review on a published non-QA activity'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.get_business_follower_count(uuid)'::regprocedure),
  'single follower count RPC has a fixed search_path'
);
SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.get_follower_counts(uuid[])'::regprocedure),
  'batch follower count RPC has a fixed search_path'
);
SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc WHERE oid='public.has_feature(uuid, text)'::regprocedure),
  'public feature RPC has a fixed search_path'
);

SELECT ok(
  COALESCE(
    (
      SELECT
        NOT has_function_privilege('anon', p.oid, 'EXECUTE')
        AND NOT has_function_privilege('authenticated', p.oid, 'EXECUTE')
        AND has_function_privilege('service_role', p.oid, 'EXECUTE')
      FROM pg_proc AS p
      WHERE p.oid = to_regprocedure('public.search_customer_for_viewer(text)')
    ),
    true
  ),
  'legacy viewer lookup is absent or restricted to service_role'
);

SELECT ok(
  (
    SELECT roles @> ARRAY['anon']::name[]
      AND NOT roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%qa-test-%'
      AND qual ILIKE '%eah-qa-test-%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='businesses'
      AND policyname='businesses_public_select'
  ),
  'public business rows are not readable through authenticated table access'
);

SELECT ok(
  (
    SELECT prosecdef
      AND proconfig @> ARRAY['search_path=pg_catalog, public']
    FROM pg_proc
    WHERE oid='public.is_public_non_qa_business(uuid)'::regprocedure
  ),
  'public parent visibility helper is SECURITY DEFINER with a fixed search_path'
);

SELECT ok(
  has_function_privilege('anon', 'public.is_public_non_qa_business(uuid)', 'EXECUTE')
    AND has_function_privilege('authenticated', 'public.is_public_non_qa_business(uuid)', 'EXECUTE'),
  'public parent visibility helper is executable by RLS roles'
);

SELECT ok(
  position($guard$NOT ILIKE 'qa-test-%'$guard$ IN
    pg_get_functiondef('public.is_public_non_qa_business(uuid)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN
    pg_get_functiondef('public.is_public_non_qa_business(uuid)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN
    pg_get_functiondef('public.is_public_non_qa_business(uuid)'::regprocedure)) > 0
  AND position('is_published' IN
    pg_get_functiondef('public.is_public_non_qa_business(uuid)'::regprocedure)) > 0,
  'public parent visibility helper checks publication and all three fixture prefixes'
);

SELECT ok(
  (
    SELECT prosecdef
      AND proconfig @> ARRAY['search_path=pg_catalog, public']
      AND NOT has_function_privilege('anon', p.oid, 'EXECUTE')
      AND NOT has_function_privilege('authenticated', p.oid, 'EXECUTE')
      AND NOT has_function_privilege('service_role', p.oid, 'EXECUTE')
    FROM pg_proc AS p
    WHERE p.oid = 'public.get_user_badges(uuid)'::regprocedure
  ),
  'legacy user badge RPC is not executable through API roles'
);


SELECT ok(
  COALESCE(
    (
      SELECT
        p.prosecdef
        AND p.proconfig @> ARRAY['search_path=pg_catalog, public, private, pg_temp']
        AND NOT has_function_privilege('anon', p.oid, 'EXECUTE')
        AND NOT has_function_privilege('authenticated', p.oid, 'EXECUTE')
        AND NOT has_function_privilege('service_role', p.oid, 'EXECUTE')
      FROM pg_proc AS p
      WHERE p.oid = to_regprocedure('public.get_active_ad(text, text, uuid, uuid)')
    ),
    true
  ),
  'legacy campaign ad RPC is absent or disabled for all API roles with a fixed search_path'
);


SELECT is(
  (
    SELECT count(*)::int
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'merchant_order_settings'
      AND policyname = 'mos_select_authenticated'
      AND cmd = 'SELECT'
  ),
  0,
  'the authenticated-wide merchant settings read policy is removed'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'merchant_order_settings'
      AND policyname = 'mos_select_own'
      AND cmd = 'SELECT'
      AND permissive = 'PERMISSIVE'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%owner_profile_id%'
      AND qual ILIKE '%auth.uid%'
      AND (qual ILIKE '%auth_is_admin%' OR qual ILIKE '%is_admin%')
  ),
  'authenticated reads stay scoped to the business owner or admin'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'merchant_order_settings'
      AND policyname = 'mos_update_own'
      AND cmd = 'UPDATE'
      AND permissive = 'PERMISSIVE'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%owner_profile_id%'
      AND qual ILIKE '%auth.uid%'
      AND with_check ILIKE '%owner_profile_id%'
      AND (with_check ILIKE '%auth_is_admin%' OR with_check ILIKE '%is_admin%')
  ),
  'authenticated settings updates stay scoped to the business owner or admin'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.merchant_order_settings', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.merchant_order_settings', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.merchant_order_settings', 'UPDATE')
  AND NOT has_table_privilege('anon', 'public.merchant_order_settings', 'DELETE')
  AND NOT has_table_privilege('anon', 'public.merchant_order_settings', 'TRUNCATE')
  AND NOT has_any_column_privilege('anon', 'public.merchant_order_settings', 'SELECT'),
  'anonymous API role receives no order settings table or column privileges'
);

SELECT ok(
  has_table_privilege('authenticated', 'public.merchant_order_settings', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'public.merchant_order_settings', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.merchant_order_settings', 'DELETE')
  AND NOT has_table_privilege('authenticated', 'public.merchant_order_settings', 'TRUNCATE'),
  'authenticated users can read through scoped RLS but cannot insert, delete or truncate settings'
);

SELECT ok(
  has_column_privilege('authenticated', 'public.merchant_order_settings', 'offline_mode', 'UPDATE')
  AND has_column_privilege('authenticated', 'public.merchant_order_settings', 'offline_until', 'UPDATE')
  AND has_column_privilege('authenticated', 'public.merchant_order_settings', 'delivery_eta_minutes', 'UPDATE')
  AND has_column_privilege('authenticated', 'public.merchant_order_settings', 'updated_at', 'UPDATE')
  AND NOT has_column_privilege('authenticated', 'public.merchant_order_settings', 'orders_enabled', 'UPDATE')
  AND NOT has_column_privilege('authenticated', 'public.merchant_order_settings', 'auto_accept', 'UPDATE')
  AND NOT has_column_privilege('authenticated', 'public.merchant_order_settings', 'missed_count_today', 'UPDATE'),
  'authenticated sellers can update only offline and delivery ETA fields'
);

SELECT ok(
  has_table_privilege('service_role', 'public.merchant_order_settings', 'SELECT')
  AND has_table_privilege('service_role', 'public.merchant_order_settings', 'INSERT')
  AND has_table_privilege('service_role', 'public.merchant_order_settings', 'UPDATE')
  AND has_table_privilege('service_role', 'public.merchant_order_settings', 'DELETE')
  AND NOT has_table_privilege('service_role', 'public.merchant_order_settings', 'TRUNCATE'),
  'server-only service role receives CRUD required by order gates and admin workflows without truncate'
);

SELECT * FROM finish();
ROLLBACK;
