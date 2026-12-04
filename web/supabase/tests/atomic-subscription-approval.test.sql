-- Structural regression tests for atomic subscription approval.
-- Run only after applying the paired migration to an isolated QA database.
BEGIN;
SELECT plan(10);

SELECT has_function(
  'public',
  'admin_approve_subscription_atomically',
  ARRAY['uuid', 'boolean', 'integer', 'uuid'],
  'atomic subscription approval function exists with the expected signature'
);

SELECT ok(
  (SELECT prosecdef
   FROM pg_proc
   WHERE oid = 'public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)'::regprocedure),
  'approval function is SECURITY DEFINER'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog']
   FROM pg_proc
   WHERE oid = 'public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)'::regprocedure),
  'approval function uses a locked search_path'
);

SELECT is(
  has_function_privilege('anon', 'public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)', 'EXECUTE'),
  false,
  'anon cannot execute atomic subscription approval'
);

SELECT is(
  has_function_privilege('authenticated', 'public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)', 'EXECUTE'),
  false,
  'authenticated cannot call the service-only approval function directly'
);

SELECT is(
  has_function_privilege('service_role', 'public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)', 'EXECUTE'),
  true,
  'service_role can execute after the server action authenticates the admin'
);

SELECT has_index(
  'public',
  'business_subscriptions',
  'business_subscriptions_one_pending_idx',
  'a business cannot accumulate multiple pending subscription requests'
);

SELECT ok(
  position('pg_advisory_xact_lock' IN pg_get_functiondef('public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)'::regprocedure)) > 0,
  'approvals serialize per business to prevent concurrent plan switches'
);

SELECT ok(
  position('status IN (''active'', ''trial'')' IN pg_get_functiondef('public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)'::regprocedure)) > 0
    AND position('status = ''expired''' IN pg_get_functiondef('public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)'::regprocedure)) > 0,
  'the previous active or trial subscription is ended in the same transaction'
);

SELECT ok(
  position('status = ''pending''' IN pg_get_functiondef('public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)'::regprocedure)) > 0
    AND position('approved_by = p_actor_user_id' IN pg_get_functiondef('public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)'::regprocedure)) > 0,
  'only pending requests are approved and the admin actor is recorded'
);

SELECT * FROM finish();
ROLLBACK;
