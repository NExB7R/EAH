-- Read-only RLS/SECURITY DEFINER catalog regression suite.
-- It creates no application rows, Auth users, Storage objects, or fixtures.
-- Run only on the dedicated QA database after verified backup/restore and schema baseline.
BEGIN;
SET LOCAL search_path TO extensions, public;
SELECT plan(117);
-- Public parent rows are readable only through the anon-scoped, non-QA policy;
-- authenticated owners/admins retain their separate policy, not blanket public row access.
SELECT ok(
  NOT has_table_privilege('anon', 'public.businesses', 'SELECT')
    AND NOT has_table_privilege('authenticated', 'public.businesses', 'SELECT'),
  'browser roles have no table-wide SELECT grant on the wide businesses table'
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
RESET ROLE;

-- Existing and future public relations must not inherit elevated browser privileges.
-- Check effective grants, including PUBLIC and inherited role memberships.
SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class AS relation
    JOIN pg_catalog.pg_namespace AS relation_schema
      ON relation_schema.oid = relation.relnamespace
    WHERE relation_schema.nspname = 'public'
      AND relation.relkind IN ('r', 'p')
      AND (
        has_table_privilege('anon', relation.oid, 'MAINTAIN')
        OR has_table_privilege('anon', relation.oid, 'TRUNCATE')
        OR has_table_privilege('anon', relation.oid, 'TRIGGER')
        OR has_table_privilege('anon', relation.oid, 'REFERENCES')
      )
  ),
  'anon has no MAINTAIN, TRUNCATE, TRIGGER, or REFERENCES on existing public tables'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class AS relation
    JOIN pg_catalog.pg_namespace AS relation_schema
      ON relation_schema.oid = relation.relnamespace
    WHERE relation_schema.nspname = 'public'
      AND relation.relkind IN ('r', 'p')
      AND (
        has_table_privilege('authenticated', relation.oid, 'MAINTAIN')
        OR has_table_privilege('authenticated', relation.oid, 'TRUNCATE')
        OR has_table_privilege('authenticated', relation.oid, 'TRIGGER')
        OR has_table_privilege('authenticated', relation.oid, 'REFERENCES')
      )
  ),
  'authenticated has no MAINTAIN, TRUNCATE, TRIGGER, or REFERENCES on existing public tables'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class AS relation
    JOIN pg_catalog.pg_namespace AS relation_schema
      ON relation_schema.oid = relation.relnamespace
    WHERE relation_schema.nspname = 'public'
      AND relation.relkind IN ('r', 'p')
      AND (
        has_table_privilege('service_role', relation.oid, 'MAINTAIN')
        OR has_table_privilege('service_role', relation.oid, 'TRUNCATE')
        OR has_table_privilege('service_role', relation.oid, 'TRIGGER')
        OR has_table_privilege('service_role', relation.oid, 'REFERENCES')
      )
  ),
  'service_role has no MAINTAIN, TRUNCATE, TRIGGER, or REFERENCES on existing public tables'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class AS relation
    JOIN pg_catalog.pg_namespace AS relation_schema
      ON relation_schema.oid = relation.relnamespace
    WHERE relation_schema.nspname = 'public'
      AND relation.relkind IN ('r', 'p')
      AND (
        has_any_column_privilege('anon', relation.oid, 'REFERENCES')
        OR has_any_column_privilege('authenticated', relation.oid, 'REFERENCES')
        OR has_any_column_privilege('service_role', relation.oid, 'REFERENCES')
      )
  ),
  'browser and service roles have no column-level REFERENCES on public tables'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_default_acl AS default_acl
    JOIN pg_catalog.pg_roles AS creator
      ON creator.oid = default_acl.defaclrole
    LEFT JOIN pg_catalog.pg_namespace AS default_schema
      ON default_schema.oid = default_acl.defaclnamespace
    CROSS JOIN LATERAL pg_catalog.aclexplode(default_acl.defaclacl)
      AS expanded_acl(grantor, grantee, privilege_type, is_grantable)
    WHERE creator.rolname = 'postgres'
      AND default_acl.defaclobjtype = 'r'
      AND (default_acl.defaclnamespace = 0 OR default_schema.nspname = 'public')
      AND CASE
        WHEN expanded_acl.grantee = 0 THEN true
        ELSE pg_catalog.pg_has_role('anon', expanded_acl.grantee, 'USAGE')
          OR pg_catalog.pg_has_role('authenticated', expanded_acl.grantee, 'USAGE')
      END
      AND expanded_acl.privilege_type = ANY (
        ARRAY[
          'SELECT',
          'INSERT',
          'UPDATE',
          'DELETE',
          'TRUNCATE',
          'REFERENCES',
          'TRIGGER',
          'MAINTAIN'
        ]::text[]
      )
  ),
  'postgres defaults grant no table privileges to browser roles or PUBLIC for public objects'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 0
      AND d.defaclobjtype IN ('r', 'S')
      AND (
        acl.grantee = 0
        OR (
          acl.grantee <> 0
          AND pg_catalog.pg_has_role('service_role', acl.grantee, 'USAGE')
        )
      )
  ),
  'postgres global table and sequence defaults grant no privileges to service_role or inherited roles'
);

SELECT is(
  coalesce((
    SELECT array_agg(DISTINCT acl.privilege_type ORDER BY acl.privilege_type)
    FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 'public'::regnamespace
      AND d.defaclobjtype = 'r'
      AND acl.grantee <> 0
      AND (
        acl.grantee = 'service_role'::regrole
        OR pg_catalog.pg_has_role('service_role', acl.grantee, 'USAGE')
      )
  ), ARRAY[]::text[]),
  ARRAY['DELETE', 'INSERT', 'SELECT', 'UPDATE']::text[],
  'service_role receives DML only on future public tables'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND (d.defaclnamespace = 0 OR d.defaclnamespace = 'public'::regnamespace)
      AND d.defaclobjtype = 'S'
      AND CASE
        WHEN acl.grantee = 0 THEN true
        ELSE pg_catalog.pg_has_role('anon', acl.grantee, 'USAGE')
          OR pg_catalog.pg_has_role('authenticated', acl.grantee, 'USAGE')
      END
  ),
  'postgres public sequence defaults grant no privileges to browser roles or PUBLIC'
);

SELECT is(
  coalesce((
    SELECT array_agg(DISTINCT acl.privilege_type ORDER BY acl.privilege_type)
    FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 'public'::regnamespace
      AND d.defaclobjtype = 'S'
      AND acl.grantee <> 0
      AND (
        acl.grantee = 'service_role'::regrole
        OR pg_catalog.pg_has_role('service_role', acl.grantee, 'USAGE')
      )
  ), ARRAY[]::text[]),
  ARRAY['SELECT', 'UPDATE', 'USAGE']::text[],
  'service_role receives only USAGE, SELECT and UPDATE on future public sequences'
);


SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class AS relation
    WHERE relation.relnamespace = 'public'::regnamespace
      AND relation.relowner = 'supabase_admin'::regrole
      AND relation.relkind IN ('r', 'p', 'v', 'm', 'f', 'S')
  )
  AND NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_proc AS routine
    WHERE routine.pronamespace = 'public'::regnamespace
      AND routine.proowner = 'supabase_admin'::regrole
  ),
  'supabase_admin owns no public relations or functions'
);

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
  (SELECT qual ILIKE '%private.is_public_non_qa_business%'
      AND qual ILIKE '%business_food_categories.business_id%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_food_categories'
     AND policyname='bfc_read'),
  'public food categories are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT qual ILIKE '%approved%'
      AND qual ILIKE '%private.is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_comments'
     AND policyname='comments_public_read'),
  'approved comments are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%approved%'
      AND qual ILIKE '%private.is_public_non_qa_business%'
      AND qual ILIKE '%auth.uid%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_reviews'
     AND policyname='reviews_select_approved_or_self'),
  'approved reviews are scoped to non-QA published businesses while own review access is preserved'
);
SELECT ok(
  (SELECT qual ILIKE '%status = ''approved''%'
      AND qual ILIKE '%is_active%'
      AND qual ILIKE '%starts_at%'
      AND qual ILIKE '%ends_at%'
      AND qual ILIKE '%private.is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='coupons'
     AND policyname='coupons_public_read'),
  'public coupons are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT qual ILIKE '%is_active%'
      AND qual ILIKE '%business_id IS NULL%'
      AND qual ILIKE '%private.is_public_non_qa_business%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='reward_catalog'
     AND policyname='reward_catalog_public_read'),
  'business-specific rewards are scoped to non-QA published businesses'
);

SELECT ok(
  (SELECT qual ILIKE '%is_active%'
      AND qual ILIKE '%private.is_public_non_qa_business%'
      AND qual ILIKE '%business_id%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_branches'
     AND policyname='branches_public_read'),
  'public branches are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%private.is_public_non_qa_business%'
      AND qual ILIKE '%business_id%'
   FROM pg_policies
   WHERE schemaname='public' AND tablename='business_locations'
     AND policyname='bl_read_public'),
  'public business locations are scoped to non-QA published businesses'
);
SELECT ok(
  (SELECT roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%private.is_public_non_qa_business%'
      AND qual ILIKE '%business_id%'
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
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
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
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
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
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%is_anonymous%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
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
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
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
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%is_anonymous%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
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
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%approved%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_likes'
      AND policyname='registered_account_only_comment_likes_insert'
  ),
  'comment likes require an approved comment on a published non-QA parent'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
      AND with_check ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%root_comment_id%'
      AND with_check ILIKE '%approved%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_thread_follows'
      AND policyname='registered_account_only_comment_thread_follows_insert'
  ),
  'thread follows require an approved root on a published non-QA parent'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%is_anonymous%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%is_anonymous%'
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
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%is_anonymous%'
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
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%is_anonymous%'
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
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%is_anonymous%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%approved%'
    FROM pg_policies
    WHERE schemaname='public' AND tablename='comment_likes'
      AND policyname='registered_account_only_comment_likes_delete'
  ),
  'comment like deletes are blocked for hidden comments and QA parents'
);

SELECT ok(
  (
    SELECT permissive = 'RESTRICTIVE'
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%is_anonymous%'
      AND qual ILIKE '%is_public_non_qa_business%'
      AND qual ILIKE '%root_comment_id%'
      AND qual ILIKE '%approved%'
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
      AND proconfig @> ARRAY['search_path=""']
    FROM pg_proc
    WHERE oid='private.is_public_non_qa_business(uuid)'::regprocedure
  ),
  'private parent visibility helper is SECURITY DEFINER with an empty search_path'
);

SELECT ok(
  has_function_privilege('anon', 'private.is_public_non_qa_business(uuid)', 'EXECUTE')
    AND has_function_privilege('authenticated', 'private.is_public_non_qa_business(uuid)', 'EXECUTE'),
  'private parent visibility helper is executable by RLS roles'
);

SELECT ok(
  position($guard$NOT ILIKE 'qa-test-%'$guard$ IN
    pg_get_functiondef('private.is_public_non_qa_business(uuid)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN
    pg_get_functiondef('private.is_public_non_qa_business(uuid)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN
    pg_get_functiondef('private.is_public_non_qa_business(uuid)'::regprocedure)) > 0
  AND position('is_published' IN
    pg_get_functiondef('private.is_public_non_qa_business(uuid)'::regprocedure)) > 0,
  'private parent visibility helper checks publication and all three fixture prefixes'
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

SELECT ok(
  to_regprocedure('public.is_public_non_qa_business(uuid)') IS NULL
    AND to_regprocedure('private.is_public_non_qa_business(uuid)') IS NOT NULL,
  'the parent visibility helper exists only in the private schema, not as a public RPC'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'business_branches'
      AND policyname = 'branches_public_read' AND cmd = 'SELECT'
      AND roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%private.is_public_non_qa_business%'
      AND qual ILIKE '%is_active%'
  ),
  'branch public reads require active rows under published non-QA parents'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'business_branches'
      AND policyname = 'branches_owner_write' AND cmd = 'ALL'
      AND roles @> ARRAY['authenticated']::name[]
      AND NOT roles @> ARRAY['anon']::name[]
      AND qual ILIKE '%owner_profile_id%'
      AND qual ILIKE '%private.is_admin%'
  ),
  'branch writes remain restricted to the owner or admin'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'business_locations'
      AND policyname = 'bl_read_public' AND cmd = 'SELECT'
      AND roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%private.is_public_non_qa_business%'
  ),
  'public locations inherit the published non-QA parent boundary'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'business_locations'
      AND policyname = 'bl_read_owner_admin' AND cmd = 'SELECT'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%owner_profile_id%'
      AND qual ILIKE '%private.is_admin%'
  )
  AND EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'business_locations'
      AND policyname = 'bl_write' AND cmd = 'ALL'
      AND roles @> ARRAY['authenticated']::name[]
  ),
  'location owner/admin reads and writes remain available'
);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.profiles'::regclass)
  AND NOT has_table_privilege('authenticated', 'public.profiles', 'SELECT')
  AND NOT has_column_privilege('authenticated', 'public.profiles', 'phone', 'SELECT')
  AND EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
      AND policyname = 'profiles_self_read' AND cmd = 'SELECT'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%auth.uid%' AND qual ILIKE '%id%'
  )
  AND EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'profiles'
      AND policyname = 'profiles_self_update' AND cmd = 'UPDATE'
      AND qual ILIKE '%auth.uid%' AND with_check ILIKE '%auth.uid%'
  ),
  'profile reads and updates remain self-scoped without exposing phone columns'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.start_chat(uuid, text)', 'EXECUTE')
  AND has_function_privilege('authenticated', 'public.start_chat(uuid, text)', 'EXECUTE')
  AND position($guard$NOT ILIKE 'qa-test-%'$guard$ IN pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'demo-%'$guard$ IN pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure)) > 0
  AND position($guard$NOT ILIKE 'eah-qa-test-%'$guard$ IN pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure)) > 0
  AND position('is_published' IN pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure)) > 0,
  'start_chat is authenticated-only and validates publication plus all QA prefixes'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.chats', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.chats', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.chats', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.chats', 'UPDATE')
  AND NOT has_table_privilege('anon', 'public.messages', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.messages', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.messages', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.messages', 'UPDATE'),
  'direct chat/message INSERT and UPDATE grants are revoked from browser roles; supported creation is routed through the validated RPC'
);


-- Business media is written through the server service-role routes only. A
-- partial unique index makes the first published logo/cover insert atomic
-- under concurrent requests without relying on an application preflight.
SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_index AS index_meta
    JOIN pg_class AS index_class ON index_class.oid = index_meta.indexrelid
    JOIN pg_namespace AS index_schema ON index_schema.oid = index_class.relnamespace
    WHERE index_schema.nspname = 'public'
      AND index_class.relname = 'business_media_one_published_primary_per_business'
      AND index_meta.indrelid = 'public.business_media'::regclass
      AND index_meta.indisunique
      AND index_meta.indisvalid
      AND index_meta.indisready
      AND index_meta.indnatts = 2
      AND index_meta.indnkeyatts = 2
      AND pg_get_indexdef(index_meta.indexrelid, 1, true) = 'business_id'
      AND pg_get_indexdef(index_meta.indexrelid, 2, true) = 'media_type'
      AND pg_get_expr(index_meta.indpred, index_meta.indrelid) ILIKE '%is_published%'
      AND pg_get_expr(index_meta.indpred, index_meta.indrelid) ILIKE '%logo%'
      AND pg_get_expr(index_meta.indpred, index_meta.indrelid) ILIKE '%cover%'
  ),
  'one valid partial unique index prevents multiple published logo/cover rows per business and media type'
);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.business_media'::regclass)
  AND NOT has_table_privilege('anon', 'public.business_media', 'INSERT')
  AND NOT has_table_privilege('anon', 'public.business_media', 'UPDATE')
  AND NOT has_table_privilege('anon', 'public.business_media', 'DELETE')
  AND NOT has_table_privilege('anon', 'public.business_media', 'TRUNCATE')
  AND NOT has_table_privilege('authenticated', 'public.business_media', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.business_media', 'UPDATE')
  AND NOT has_table_privilege('authenticated', 'public.business_media', 'DELETE')
  AND NOT has_table_privilege('authenticated', 'public.business_media', 'TRUNCATE')
  AND has_table_privilege('service_role', 'public.business_media', 'SELECT')
  AND has_table_privilege('service_role', 'public.business_media', 'INSERT')
  AND has_table_privilege('service_role', 'public.business_media', 'UPDATE')
  AND has_table_privilege('service_role', 'public.business_media', 'DELETE'),
  'browser roles cannot mutate business media; server service role retains required CRUD under RLS'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_media'
      AND policyname = 'business_media_public_select'
      AND cmd = 'SELECT'
      AND roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%is_published%'
      AND qual ILIKE '%private.is_public_non_qa_business%'
  ),
  'public business media reads require publication and a public non-QA parent'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_trigger AS media_trigger
    JOIN pg_proc AS trigger_function ON trigger_function.oid = media_trigger.tgfoid
    WHERE media_trigger.tgrelid = 'public.business_media'::regclass
      AND media_trigger.tgname = 'business_media_sync_business_images'
      AND NOT media_trigger.tgisinternal
      AND trigger_function.prosecdef
      AND trigger_function.proconfig @> ARRAY['search_path=""']
      AND position(
        'private.refresh_business_media_image_column'
        IN pg_get_functiondef(trigger_function.oid)
      ) > 0
  ),
  'business media image sync trigger calls the private SECURITY DEFINER helper with an empty search_path'
);


-- Order creation is a server-only write. Column grants must not let browser
-- roles bypass the validated Server Action through direct PostgREST inserts.
SELECT ok(
  NOT has_table_privilege('authenticated', 'public.order_requests', 'INSERT')
    AND NOT has_any_column_privilege('authenticated', 'public.order_requests', 'INSERT'),
  'authenticated clients cannot insert order_requests at table or column level'
);
SELECT ok(
  NOT has_table_privilege('anon', 'public.order_requests', 'INSERT')
    AND NOT has_any_column_privilege('anon', 'public.order_requests', 'INSERT'),
  'anonymous clients cannot insert order_requests at table or column level'
);
SELECT ok(
  has_any_column_privilege('service_role', 'public.order_requests', 'INSERT'),
  'the server-only service role retains the column INSERT grants required by the order Server Action'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_trigger AS order_trigger
    WHERE order_trigger.tgrelid = 'public.order_requests'::regclass
      AND order_trigger.tgname = 'a_enforce_order_request_business_eligibility'
      AND NOT order_trigger.tgisinternal
      AND order_trigger.tgenabled = 'O'
      AND pg_get_triggerdef(order_trigger.oid, true) ILIKE '%BEFORE INSERT ON public.order_requests%'
  ),
  'every order insert runs the business-eligibility trigger before the row is written'
);
SELECT ok(
  (
    SELECT trigger_function.prosecdef
      AND trigger_function.proconfig @> ARRAY['search_path=pg_catalog, public, auth']
    FROM pg_trigger AS order_trigger
    JOIN pg_proc AS trigger_function ON trigger_function.oid = order_trigger.tgfoid
    WHERE order_trigger.tgrelid = 'public.order_requests'::regclass
      AND order_trigger.tgname = 'a_enforce_order_request_business_eligibility'
      AND NOT order_trigger.tgisinternal
  ),
  'the order eligibility trigger uses SECURITY DEFINER and a fixed search_path'
);
SELECT is(
  has_function_privilege('authenticated', 'public.enforce_order_request_business_eligibility()', 'EXECUTE'),
  false,
  'authenticated users cannot invoke the trigger function as an RPC'
);
SELECT is(
  has_function_privilege('anon', 'public.enforce_order_request_business_eligibility()', 'EXECUTE'),
  false,
  'anonymous users cannot invoke the trigger function as an RPC'
);
SELECT is(
  has_function_privilege('service_role', 'public.enforce_order_request_business_eligibility()', 'EXECUTE'),
  false,
  'service_role cannot invoke the trigger function as an RPC'
);

SELECT ok(
  position('NEW.customer_profile_id IS NULL' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'the database trigger always rejects an order without a customer profile'
);
SELECT ok(
  position('v_request_role = ''authenticated''' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('NEW.customer_profile_id IS DISTINCT FROM v_user_id' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('v_request_role = ''anon''' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'authenticated order writes are bound to auth.uid() and anonymous requests are rejected'
);
SELECT ok(
  position('v_business.is_published IS NOT TRUE' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'order insertion requires a currently published business'
);
SELECT ok(
  position('v_business.slug ILIKE ''demo-%''' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('v_business.slug ILIKE ''qa-test-%''' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('v_business.slug ILIKE ''eah-qa-test-%''' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'order insertion excludes all demo and QA business prefixes'
);
SELECT ok(
  position('v_owner_role IS DISTINCT FROM ''merchant''' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('v_business.owner_profile_id IS NULL' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'order insertion requires a linked owner with the merchant role'
);
SELECT ok(
  position('v_business.accepts_online_orders IS NOT TRUE' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'order insertion requires the business online-order flag'
);
SELECT ok(
  position('v_settings.orders_enabled IS NOT TRUE' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'order insertion requires merchant_order_settings.orders_enabled'
);
SELECT ok(
  position('v_settings.deadline_minutes <= 0' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('v_settings.delivery_eta_minutes <= 0' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'order insertion rejects incomplete or non-positive deadline and delivery ETA settings'
);
SELECT ok(
  position('v_settings.offline_until > v_now' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('v_settings.suspended_until > v_now' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'order insertion respects active offline and suspension windows'
);
SELECT ok(
  (length(upper(pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)))
    - length(replace(upper(pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)), 'FOR SHARE', ''))) >= 24,
  'business, owner-role and order-settings rows are locked during eligibility validation'
);
SELECT ok(
  position('NEW.status := ''sent''' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('NEW.accepted_at := NULL' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('NEW.delivered_at := NULL' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('NEW.feedback_rating := NULL' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'new order state and privileged lifecycle fields are reset by the database'
);
SELECT ok(
  position('NEW.deadline_at := v_now + make_interval(mins => v_settings.deadline_minutes)' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0
    AND position('NEW.expected_delivery_at := v_now + make_interval(mins => v_settings.delivery_eta_minutes)' IN pg_get_functiondef('public.enforce_order_request_business_eligibility()'::regprocedure)) > 0,
  'order deadlines and delivery ETA are derived from the locked server settings'
);

SELECT * FROM finish();
ROLLBACK;
