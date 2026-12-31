-- Phone lookup must remain server-only and follow the approved reputation policy.
BEGIN;

SELECT plan(14);

SELECT ok(
  to_regprocedure('public.search_customer_by_phone(text, uuid)') IS NOT NULL,
  'server-only phone search signature exists'
);

SELECT ok(
  to_regprocedure('public.search_customer_by_phone(text)') IS NULL,
  'legacy authenticated phone search signature is removed'
);

SELECT ok(
  (
    SELECT owner_role.rolname = 'postgres'
       AND function_row.prosecdef
       AND function_row.proconfig @> ARRAY['search_path=pg_catalog, public']
    FROM pg_catalog.pg_proc AS function_row
    JOIN pg_catalog.pg_roles AS owner_role
      ON owner_role.oid = function_row.proowner
    WHERE function_row.oid = 'public.search_customer_by_phone(text, uuid)'::regprocedure
  ),
  'the phone-search SECURITY DEFINER function is owned by postgres and pins its search_path'
);

SELECT is(
  has_function_privilege('anon', 'public.search_customer_by_phone(text, uuid)', 'EXECUTE'),
  false,
  'anonymous clients cannot execute phone search'
);

SELECT is(
  has_function_privilege('authenticated', 'public.search_customer_by_phone(text, uuid)', 'EXECUTE'),
  false,
  'authenticated clients cannot bypass the server action for phone search'
);

SELECT is(
  has_function_privilege('service_role', 'public.search_customer_by_phone(text, uuid)', 'EXECUTE'),
  true,
  'the trusted server role retains phone search execution'
);

SELECT ok(
  position($needle$'trust_score'$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) = 0
    AND position($needle$'trust_tier'$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) = 0,
  'phone search never returns internal participation scores or tiers'
);

SELECT ok(
  position($needle$'comment_count'$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) = 0
    AND position($needle$'rating_count', v_rating_count$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) = 0,
  'phone search never returns personal comment or review counts'
);

SELECT ok(
  position($needle$'id', v_target.id$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) = 0
    AND position($needle$'target_role'$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) = 0,
  'phone search never exposes internal profile IDs or account roles'
);

SELECT ok(
  position($needle$v_mode = 'anonymous'$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) > 0
    AND position($needle$v_mode = 'trust_only'$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) > 0
    AND position($needle$display_name_mode$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) > 0
    AND position($needle$hide_avatar$needle$ IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)) > 0,
  'phone search enforces anonymous, activity-only and full identity privacy modes'
);

SELECT ok(
  position(
    'public.business_branches'
    IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)
  ) > 0
  AND position(
    'public.branches'
    IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)
  ) = 0,
  'phone lookup reads from the existing business_branches table'
);

SELECT ok(
  (
    SELECT relation_row.relrowsecurity
       AND NOT relation_row.relforcerowsecurity
    FROM pg_catalog.pg_class AS relation_row
    WHERE relation_row.oid = 'private.phone_search_hmac_keys'::regclass
  )
  AND NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'private'
      AND tablename = 'phone_search_hmac_keys'
  ),
  'the private phone HMAC key has RLS enabled without browser policies or FORCE RLS'
);

SELECT ok(
  NOT has_table_privilege('anon', 'private.phone_search_hmac_keys', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'private.phone_search_hmac_keys', 'SELECT')
  AND NOT has_table_privilege('service_role', 'private.phone_search_hmac_keys', 'SELECT'),
  'the private phone HMAC key is unreadable by API roles'
);

SELECT ok(
  position(
    'extensions.hmac'
    IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)
  ) > 0
  AND position(
    'md5('
    IN lower(pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure))
  ) = 0
  AND position(
    'private.phone_search_hmac_keys'
    IN pg_get_functiondef('public.search_customer_by_phone(text, uuid)'::regprocedure)
  ) > 0,
  'phone audit digest uses the private HMAC key instead of unsalted MD5'
);

SELECT * FROM finish();
ROLLBACK;
