-- Targeted regression tests for the SECURITY DEFINER function audit.
-- Run only against a dedicated non-production QA database; never target the primary EAH project.
BEGIN;
SELECT plan(56);

-- Legacy RPCs with no browser callsites must remain server-only.
SELECT is(has_function_privilege('authenticated', 'public.get_business_features(uuid)', 'EXECUTE'), false, 'get_business_features is not callable from authenticated clients');
SELECT is(has_function_privilege('authenticated', 'public.get_business_funnel(uuid, integer)', 'EXECUTE'), false, 'get_business_funnel is not callable from authenticated clients');
SELECT is(has_function_privilege('authenticated', 'public.get_trial_status(uuid)', 'EXECUTE'), false, 'get_trial_status is not callable from authenticated clients');
SELECT is(has_function_privilege('authenticated', 'public.get_business_subscription(uuid)', 'EXECUTE'), false, 'get_business_subscription is not callable from authenticated clients');
SELECT is(has_function_privilege('authenticated', 'public.get_user_points(uuid)', 'EXECUTE'), false, 'get_user_points helper is not callable directly from authenticated clients');

-- Trusted server workflows retain the functions.
SELECT is(has_function_privilege('service_role', 'public.get_business_features(uuid)', 'EXECUTE'), true, 'service_role retains get_business_features');
SELECT is(has_function_privilege('service_role', 'public.get_business_funnel(uuid, integer)', 'EXECUTE'), true, 'service_role retains get_business_funnel');
SELECT is(has_function_privilege('service_role', 'public.get_trial_status(uuid)', 'EXECUTE'), true, 'service_role retains get_trial_status');
SELECT is(has_function_privilege('service_role', 'public.get_business_subscription(uuid)', 'EXECUTE'), true, 'service_role retains get_business_subscription');
SELECT is(has_function_privilege('service_role', 'public.get_user_points(uuid)', 'EXECUTE'), true, 'service_role retains get_user_points for health checks and server helpers');

-- Referral UI needs authenticated EXECUTE, but only for the caller's own account.
SELECT is(has_function_privilege('authenticated', 'public.get_referral_list(uuid, integer)', 'EXECUTE'), true, 'referral list remains available to signed-in users');
SELECT is(has_function_privilege('authenticated', 'public.get_referral_stats(uuid)', 'EXECUTE'), true, 'referral stats remain available to signed-in users');
SELECT ok(
  position('current_setting(''request.jwt.claim.role'', true) = ''service_role''' IN pg_get_functiondef('public.get_referral_list(uuid, integer)'::regprocedure)) > 0
  AND position('auth.uid() IS NULL' IN upper(pg_get_functiondef('public.get_referral_list(uuid, integer)'::regprocedure))) = 0,
  'referral list authorizes cross-account reads only for service_role or admin'
);
SELECT ok(
  position('current_setting(''request.jwt.claim.role'', true) = ''service_role''' IN pg_get_functiondef('public.get_referral_stats(uuid)'::regprocedure)) > 0
  AND position('auth.uid() IS NULL' IN upper(pg_get_functiondef('public.get_referral_stats(uuid)'::regprocedure))) = 0,
  'referral stats authorizes cross-account reads only for service_role or admin'
);
SELECT ok(
  position('least(coalesce(p_limit, 50), 100)' IN pg_get_functiondef('public.get_referral_list(uuid, integer)'::regprocedure)) > 0,
  'referral list caps the returned rows at 100'
);

-- Ownership helper remains callable for RLS, but not by anonymous clients.
SELECT is(has_function_privilege('anon', 'public.is_business_owner(uuid, uuid)', 'EXECUTE'), false, 'anonymous clients cannot probe business ownership');
SELECT is(has_function_privilege('authenticated', 'public.is_business_owner(uuid, uuid)', 'EXECUTE'), true, 'authenticated RLS retains ownership helper execution');
SELECT ok(
  (SELECT count(*) = 2
   FROM pg_policies
   WHERE schemaname = 'public'
     AND tablename = 'business_partners'
     AND (qual ILIKE '%is_business_owner%' OR with_check ILIKE '%is_business_owner%')),
  'both business partner RLS policies still use the ownership helper'
);
SELECT ok(
  position('v_caller IS NULL AND NOT v_is_service_role' IN pg_get_functiondef('public.is_business_owner(uuid, uuid)'::regprocedure)) > 0,
  'a missing UID is denied unless the request is the trusted service role'
);

-- A role-only authenticated context without a subject cannot probe another owner.
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"role":"authenticated"}';
SELECT is(auth.uid(), NULL::uuid, 'the no-subject test context is actually unauthenticated');
SELECT is(
  public.is_business_owner('00000000-0000-0000-0000-000000000001'::uuid, '00000000-0000-0000-0000-000000000002'::uuid),
  false,
  'authenticated role without a UID cannot probe arbitrary business owners'
);
RESET ROLE;

-- An authenticated user cannot inspect another user's referral history or stats.
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000111","role":"authenticated"}';
SELECT is(
  (SELECT count(*) FROM public.get_referral_list('00000000-0000-0000-0000-000000000222'::uuid, 1000)),
  0::bigint,
  'a signed-in user receives no referral rows for another account'
);
SELECT is(
  (SELECT total_invited FROM public.get_referral_stats('00000000-0000-0000-0000-000000000222'::uuid)),
  0::bigint,
  'a signed-in user receives no referral totals for another account'
);
SELECT is(
  (SELECT total_invited FROM public.get_referral_stats('00000000-0000-0000-0000-000000000111'::uuid)),
  0::bigint,
  'a signed-in user can still read their own referral stats'
);
SELECT is(
  public.is_business_owner('00000000-0000-0000-0000-000000000001'::uuid, '00000000-0000-0000-0000-000000000222'::uuid),
  false,
  'a signed-in non-admin cannot probe another user as business owner'
);
RESET ROLE;

-- Service-role workflows remain callable with a trusted role claim.
SET LOCAL ROLE service_role;
SET LOCAL request.jwt.claims = '{"role":"service_role"}';
SELECT lives_ok(
  $$SELECT * FROM public.get_referral_list('00000000-0000-0000-0000-000000000222'::uuid, 1000)$$,
  'service_role can access referral list for server-authorized targets'
);
SELECT lives_ok(
  $$SELECT * FROM public.get_referral_stats('00000000-0000-0000-0000-000000000222'::uuid)$$,
  'service_role can access referral stats for server-authorized targets'
);
SELECT lives_ok(
  $$SELECT public.get_user_points('00000000-0000-0000-0000-000000000222'::uuid)$$,
  'service_role retains the health-check points helper'
);
SELECT lives_ok(
  $$SELECT public.is_business_owner('00000000-0000-0000-0000-000000000001'::uuid, '00000000-0000-0000-0000-000000000222'::uuid)$$,
  'service_role can use the ownership helper in trusted server workflows'
);
RESET ROLE;

SET LOCAL ROLE authenticated;
SELECT set_config(
  'request.jwt.claims',
  jsonb_build_object(
    'sub', (SELECT user_id::text FROM public.user_roles WHERE role::text = 'super_admin' LIMIT 1),
    'role', 'authenticated'
  )::text,
  true
);
SELECT lives_ok(
  $$SELECT public.get_my_loyalty()$$,
  'the authenticated loyalty wrapper remains compatible with the server-only points helper'
);
RESET ROLE;

-- Direct-call safety and concurrency guards for authenticated RPC entry points.
SELECT ok(
  position('is_published is true' IN lower(pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure))) > 0
  AND position('slug not ilike ''demo-%''' IN lower(pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure))) > 0
  AND position('slug not ilike ''qa-test-%''' IN lower(pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure))) > 0
  AND position('slug not ilike ''eah-qa-test-%''' IN lower(pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure))) > 0,
  'start_chat requires published status and excludes all demo/QA slug prefixes'
);
SELECT ok(
  position('FOR UPDATE' IN upper(pg_get_functiondef('public.accept_partner_invitation(uuid)'::regprocedure))) > 0,
  'accept_partner_invitation locks the pending invitation before state transition'
);
SELECT ok(
  position('FOR UPDATE' IN upper(pg_get_functiondef('public.reject_partner_invitation(uuid)'::regprocedure))) > 0,
  'reject_partner_invitation locks the pending invitation before state transition'
);

-- Promo-post decisions must be single-use: a replay must not extend the subscription again.
SELECT is(
  has_function_privilege('anon', 'public.review_promo_post(uuid, boolean, text)', 'EXECUTE'),
  false,
  'anonymous clients cannot review promo posts'
);
SELECT is(
  has_function_privilege('authenticated', 'public.review_promo_post(uuid, boolean, text)', 'EXECUTE'),
  true,
  'authenticated RPC remains available for the in-function super-admin check'
);
SELECT ok(
  position('pp.status = ''pending''' IN pg_get_functiondef('public.review_promo_post(uuid, boolean, text)'::regprocedure)) > 0,
  'promo-post review only transitions pending requests'
);
SELECT ok(
  position('IF NOT FOUND THEN' IN upper(pg_get_functiondef('public.review_promo_post(uuid, boolean, text)'::regprocedure))) > 0,
  'promo-post review stops when no pending row was transitioned'
);
SELECT ok(
  position('UPDATE public.business_subscriptions' IN pg_get_functiondef('public.review_promo_post(uuid, boolean, text)'::regprocedure))
    > position('IF NOT FOUND THEN' IN upper(pg_get_functiondef('public.review_promo_post(uuid, boolean, text)'::regprocedure))),
  'subscription extension happens only after a successful pending-state transition'
);

-- Merchant report periods are bounded to prevent unbounded historical scans.
SELECT ok(
  position('least(coalesce(p_days, 7), 365)' IN lower(pg_get_functiondef('public.merchant_business_report(uuid, integer)'::regprocedure))) > 0
  AND position('make_interval(days => v_days)' IN pg_get_functiondef('public.merchant_business_report(uuid, integer)'::regprocedure)) > 0,
  'merchant report clamps requested history to 1-365 days'
);

-- Nullable owner IDs must fail closed: NULL is not equal to any caller.
SELECT ok(
  position('v_owner IS DISTINCT FROM v_user_id' IN
    pg_get_functiondef('public.reply_to_review(uuid, text)'::regprocedure)) > 0,
  'review replies require a non-null owner matching the authenticated caller'
);

-- This RPC lazily persists a generated referral code if a legacy profile has none.
-- Its volatility must therefore permit writes rather than claim STABLE semantics.
SELECT ok(
  (SELECT provolatile = 'v'
   FROM pg_proc
   WHERE oid = 'public.get_my_referral_summary()'::regprocedure)
  AND (SELECT proconfig @> ARRAY['search_path=pg_catalog, public, extensions']
       FROM pg_proc
       WHERE oid = 'public.get_my_referral_summary()'::regprocedure)
  AND position(
    'update public.profiles'
    IN lower(pg_get_functiondef('public.get_my_referral_summary()'::regprocedure))
  ) > 0,
  'referral summary is VOLATILE because it persists a generated referral code'
);

-- Chat and message writes remain behind the validated start_chat RPC.
SELECT is(
  has_table_privilege('authenticated', 'public.chats', 'SELECT'),
  true,
  'authenticated participants retain chat read access'
);
SELECT is(
  has_table_privilege('authenticated', 'public.messages', 'SELECT'),
  true,
  'authenticated participants retain message read access'
);
SELECT is(
  has_table_privilege('authenticated', 'public.chats', 'INSERT'),
  false,
  'authenticated clients cannot insert chats directly'
);
SELECT is(
  has_table_privilege('authenticated', 'public.chats', 'UPDATE'),
  false,
  'authenticated clients cannot mutate chat routing/state directly'
);
SELECT is(
  has_table_privilege('authenticated', 'public.messages', 'INSERT'),
  false,
  'authenticated clients cannot insert messages outside the guarded RPC'
);
SELECT is(
  has_table_privilege('authenticated', 'public.messages', 'UPDATE'),
  false,
  'authenticated clients cannot mutate messages directly'
);
SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_attribute AS chat_column
    WHERE chat_column.attrelid IN (
      'public.chats'::regclass,
      'public.messages'::regclass
    )
      AND chat_column.attnum > 0
      AND NOT chat_column.attisdropped
      AND (
        has_column_privilege('anon', chat_column.attrelid, chat_column.attname, 'INSERT')
        OR has_column_privilege('anon', chat_column.attrelid, chat_column.attname, 'UPDATE')
        OR has_column_privilege('authenticated', chat_column.attrelid, chat_column.attname, 'INSERT')
        OR has_column_privilege('authenticated', chat_column.attrelid, chat_column.attname, 'UPDATE')
      )
  ),
  'anon and authenticated have no independent column-level chat/message writes'
);
SELECT is(
  has_table_privilege('anon', 'public.chats', 'INSERT'),
  false,
  'anonymous clients cannot insert chats'
);
SELECT is(
  has_table_privilege('anon', 'public.messages', 'INSERT'),
  false,
  'anonymous clients cannot insert messages'
);
SELECT is(
  has_table_privilege('service_role', 'public.chats', 'INSERT'),
  true,
  'trusted server role retains chat inserts'
);
SELECT is(
  has_table_privilege('service_role', 'public.chats', 'UPDATE'),
  true,
  'trusted server role retains chat updates'
);
SELECT is(
  has_table_privilege('service_role', 'public.messages', 'INSERT'),
  true,
  'trusted server role retains message inserts'
);
SELECT is(
  has_table_privilege('service_role', 'public.messages', 'UPDATE'),
  true,
  'trusted server role retains message updates'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_index AS index_row
    WHERE index_row.indrelid = 'public.chats'::regclass
      AND index_row.indisunique IS TRUE
      AND index_row.indisvalid IS TRUE
      AND index_row.indpred IS NULL
      AND index_row.indexprs IS NULL
      AND index_row.indnkeyatts = 2
      AND (
        SELECT array_agg(attribute_row.attname::text ORDER BY key_column.ordinality)
        FROM unnest(index_row.indkey) WITH ORDINALITY AS key_column(attnum, ordinality)
        JOIN pg_attribute AS attribute_row
          ON attribute_row.attrelid = index_row.indrelid
         AND attribute_row.attnum = key_column.attnum
        WHERE key_column.ordinality <= index_row.indnkeyatts
      ) = ARRAY['business_id', 'customer_id']::text[]
  ),
  'chat creation has a valid unique business/customer key for ON CONFLICT serialization'
);

SELECT ok(
  position('on conflict (business_id, customer_id)' IN lower(pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure))) > 0
  AND position('FOR UPDATE' IN upper(pg_get_functiondef('public.start_chat(uuid, text)'::regprocedure))) > 0,
  'concurrent first-contact requests reuse and lock the unique chat row'
);

SELECT * FROM finish();
ROLLBACK;
