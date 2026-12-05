-- Structural regression tests for atomic subscription approval.
-- Run only after applying the paired migration to an isolated QA database.
BEGIN;
SELECT plan(38);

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
  position('trial_requires_dedicated_rpc' IN pg_get_functiondef('public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)'::regprocedure)) > 0,
  'paid subscription approval cannot bypass the dedicated owner-checked trial RPC'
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

SELECT has_function(
  'public',
  'start_business_trial',
  ARRAY['uuid', 'integer', 'uuid'],
  'trial activation function exists with the expected signature'
);

SELECT ok(
  (SELECT prosecdef
   FROM pg_proc
   WHERE oid = 'public.start_business_trial(uuid, integer, uuid)'::regprocedure),
  'trial activation function is SECURITY DEFINER'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog']
   FROM pg_proc
   WHERE oid = 'public.start_business_trial(uuid, integer, uuid)'::regprocedure),
  'trial activation uses a locked search_path'
);

SELECT is(
  has_function_privilege('anon', 'public.start_business_trial(uuid, integer, uuid)', 'EXECUTE'),
  false,
  'anon cannot execute trial activation'
);

SELECT is(
  has_function_privilege('authenticated', 'public.start_business_trial(uuid, integer, uuid)', 'EXECUTE'),
  false,
  'authenticated cannot execute the service-only trial activation function directly'
);

SELECT is(
  has_function_privilege('service_role', 'public.start_business_trial(uuid, integer, uuid)', 'EXECUTE'),
  true,
  'service_role can call trial activation through the authenticated server action'
);

SELECT ok(
  position('business_owner_required' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0
    AND position('trial_used' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0
    AND position('v_current.plan_code IS DISTINCT FROM ''basic''' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0
    AND position('v_current.price_egp IS DISTINCT FROM 0' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0,
  'trial activation is owner-scoped, one-time, and can replace only the Basic plan'
);

SELECT ok(
  position('p.features @> ''["offers_gallery"]''::jsonb' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0,
  'the dedicated trial plan must be paid, active, and include the actual offers feature'
);

SELECT ok(
  position('v_business.owner_profile_id IS DISTINCT FROM p_actor_user_id' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0
    AND position('v_business.source IS DISTINCT FROM ''merchant''' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) = 0,
  'a linked merchant owner can start a trial regardless of who created the listing'
);

SELECT ok(
  position('v_business.owner_profile_id IS NULL' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0,
  'no trial can be granted while the activity has no linked owner, including admin grants'
);

SELECT ok(
  position('v_business.is_published IS DISTINCT FROM TRUE' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0,
  'trial activation rejects unpublished activities'
);

SELECT ok(
  position('ur.user_id = v_business.owner_profile_id' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0
    AND position('ur.role = ''merchant''' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0,
  'trial activation requires the linked owner to have merchant role even for admin grants'
);

SELECT ok(
  position('p.trial_days' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0
    AND position('p_days <> v_plan_days' IN pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure)) > 0,
  'trial duration must match the persisted trial_days plan setting'
);

SELECT ok(
  position('v_plan_days * interval' IN lower(pg_get_functiondef('public.start_business_trial(uuid, integer, uuid)'::regprocedure))) > 0,
  'trial expiration is calculated from the persisted plan duration'
);



SELECT has_function(
  'public',
  'expire_business_subscriptions',
  ARRAY['timestamp with time zone', 'integer'],
  'scheduled subscription expiry function exists with the expected signature'
);

SELECT ok(
  (SELECT prosecdef
   FROM pg_proc
   WHERE oid = 'public.expire_business_subscriptions(timestamp with time zone, integer)'::regprocedure),
  'scheduled subscription expiry is SECURITY DEFINER'
);

SELECT ok(
  (SELECT proconfig @> ARRAY['search_path=pg_catalog, public']
   FROM pg_proc
   WHERE oid = 'public.expire_business_subscriptions(timestamp with time zone, integer)'::regprocedure),
  'scheduled subscription expiry uses a locked search_path'
);

SELECT is(
  has_function_privilege('anon', 'public.expire_business_subscriptions(timestamp with time zone, integer)', 'EXECUTE'),
  false,
  'anon cannot execute scheduled subscription expiry'
);

SELECT is(
  has_function_privilege('authenticated', 'public.expire_business_subscriptions(timestamp with time zone, integer)', 'EXECUTE'),
  false,
  'authenticated cannot execute scheduled subscription expiry'
);

SELECT is(
  has_function_privilege('service_role', 'public.expire_business_subscriptions(timestamp with time zone, integer)', 'EXECUTE'),
  true,
  'service_role can execute scheduled subscription expiry'
);

SELECT ok(
  position('pg_advisory_xact_lock' IN pg_get_functiondef('public.expire_business_subscriptions(timestamp with time zone, integer)'::regprocedure)) > 0
    AND position('subscription.expires_at <= p_now' IN pg_get_functiondef('public.expire_business_subscriptions(timestamp with time zone, integer)'::regprocedure)) > 0
    AND position('status = ''expired''' IN pg_get_functiondef('public.expire_business_subscriptions(timestamp with time zone, integer)'::regprocedure)) > 0
    AND position('new_basic_subscription_id' IN pg_get_functiondef('public.expire_business_subscriptions(timestamp with time zone, integer)'::regprocedure)) > 0
    AND position($needle$p_now,
      NULL$needle$ IN pg_get_functiondef('public.expire_business_subscriptions(timestamp with time zone, integer)'::regprocedure)) > 0,
  'expiry is serialized, date-bounded and restores the permanent Basic plan with an audit record'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM public.business_subscriptions AS subscription
    JOIN public.subscription_plans AS plan ON plan.id = subscription.plan_id
    WHERE plan.code = 'basic'
      AND subscription.status = 'active'
      AND subscription.is_trial IS FALSE
      AND subscription.expires_at IS NOT NULL
  ),
  'existing active Basic subscriptions linked to the Basic plan are open-ended'
);

SELECT is(
  (SELECT value ->> 'atomic_rpc_version'
   FROM public.app_settings
   WHERE key = 'subscription_trial_runtime'),
  '3',
  'the hardened atomic subscription migration marks runtime version 3 as installed'
);

SELECT is(
  (SELECT value ->> 'enabled'
   FROM public.app_settings
   WHERE key = 'subscription_trial_runtime'),
  'true',
  'the trial controls are enabled only after the paired atomic migration is installed'
);

SELECT ok(
  (SELECT features @> '["basic_stats"]'::jsonb
   FROM public.subscription_plans
   WHERE code = 'basic'),
  'basic visitor and engagement indicators remain available on the free plan'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM public.subscription_plans
    WHERE code <> 'basic'
      AND features ? 'basic_stats'
  ),
  'basic_stats is not presented as a paid-only feature'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM public.subscription_plans
    WHERE features ? 'verified_badge'
  ),
  'verification is not granted by any subscription plan'
);

SELECT * FROM finish();
ROLLBACK;
