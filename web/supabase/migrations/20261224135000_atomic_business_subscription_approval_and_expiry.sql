-- Atomic subscription approval, one-time trial and expiry.
-- This source migration is QA-only until a separately reviewed Production plan exists.
-- Refuse to enable subscription flows when the real system plan catalog is absent.

BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $preflight$
DECLARE
  v_active_index regclass := to_regclass('public.business_subscriptions_one_active_idx');
  v_pending_index regclass := to_regclass('public.business_subscriptions_one_pending_idx');
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM public.subscription_plans
    WHERE code = 'basic'
      AND is_active IS TRUE
      AND price_egp = 0
  ) THEN
    RAISE EXCEPTION
      'subscription_plan_basic_missing_or_invalid: restore the reviewed system plan catalog before applying the subscription RPC migration.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM public.subscription_plans
    WHERE code = 'featured_monthly'
      AND is_active IS TRUE
      AND price_egp > 0
      AND trial_days BETWEEN 1 AND 365
      AND features @> '["offers_gallery"]'::jsonb
  ) THEN
    RAISE EXCEPTION
      'subscription_plan_featured_monthly_missing_or_invalid: the paid trial plan must be active, have a positive price, valid trial_days and offers_gallery.';
  END IF;

  IF v_active_index IS NULL OR NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_index AS i
    WHERE i.indexrelid = v_active_index
      AND i.indisunique
      AND i.indisvalid
      AND pg_catalog.pg_get_expr(i.indpred, i.indrelid) ILIKE '%active%'
      AND pg_catalog.pg_get_expr(i.indpred, i.indrelid) ILIKE '%trial%'
      AND pg_catalog.pg_get_indexdef(i.indexrelid) ILIKE '%(business_id)%'
  ) THEN
    RAISE EXCEPTION
      'business_subscriptions_one_active_idx_missing_or_invalid: the active/trial uniqueness invariant must exist before enabling subscription transitions.';
  END IF;

  IF v_pending_index IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_index AS i
    WHERE i.indexrelid = v_pending_index
      AND i.indisunique
      AND i.indisvalid
      AND pg_catalog.pg_get_expr(i.indpred, i.indrelid) ILIKE '%pending%'
      AND pg_catalog.pg_get_indexdef(i.indexrelid) ILIKE '%(business_id)%'
  ) THEN
    RAISE EXCEPTION
      'business_subscriptions_one_pending_idx_exists_but_is_invalid: review the existing pending index before retrying.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.business_subscriptions
    WHERE status = 'pending'
    GROUP BY business_id
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION
      'duplicate_pending_subscription_requests: resolve pending duplicates explicitly before adding the unique index.';
  END IF;
END;
$preflight$;

CREATE UNIQUE INDEX IF NOT EXISTS business_subscriptions_one_pending_idx
  ON public.business_subscriptions (business_id)
  WHERE status = 'pending';


CREATE OR REPLACE FUNCTION public.admin_approve_subscription_atomically(
  p_subscription_id uuid,
  p_is_trial boolean,
  p_days integer,
  p_actor_user_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
DECLARE
  v_business_id uuid;
  v_status text;
  v_now timestamptz := pg_catalog.clock_timestamp();
BEGIN
  IF pg_catalog.current_setting('request.jwt.claim.role', true) IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'service_role_required'
      USING ERRCODE = '42501';
  END IF;

  IF p_actor_user_id IS NULL OR NOT COALESCE(private.is_admin(p_actor_user_id), false) THEN
    RAISE EXCEPTION 'admin_required'
      USING ERRCODE = '42501';
  END IF;

  IF p_subscription_id IS NULL OR p_days IS NULL OR p_days < 1 OR p_days > 730 THEN
    RAISE EXCEPTION 'subscription_approval_input_invalid'
      USING ERRCODE = '22023';
  END IF;

  IF p_is_trial THEN
    RAISE EXCEPTION 'trial_requires_dedicated_rpc'
      USING ERRCODE = '22023';
  END IF;

  SELECT s.business_id
    INTO v_business_id
  FROM public.business_subscriptions AS s
  WHERE s.id = p_subscription_id;

  IF v_business_id IS NULL THEN
    RAISE EXCEPTION 'subscription_not_found'
      USING ERRCODE = 'P0002';
  END IF;

  -- Serialize competing approvals and upgrades for the same business.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_business_id::text, 0)
  );

  SELECT s.status
    INTO v_status
  FROM public.business_subscriptions AS s
  WHERE s.id = p_subscription_id
    AND s.business_id = v_business_id
  FOR UPDATE;

  IF v_status IS DISTINCT FROM 'pending' THEN
    RAISE EXCEPTION 'subscription_not_pending'
      USING ERRCODE = 'P0001';
  END IF;

  -- End the previous active/trial row inside this same transaction so the
  -- business_subscriptions_one_active_idx constraint remains satisfied.
  UPDATE public.business_subscriptions AS s
     SET status = 'expired',
         expires_at = v_now,
         updated_at = v_now
   WHERE s.business_id = v_business_id
     AND s.id <> p_subscription_id
     AND s.status IN ('active', 'trial');

  UPDATE public.business_subscriptions AS s
     SET status = CASE WHEN p_is_trial THEN 'trial' ELSE 'active' END,
         is_trial = p_is_trial,
         starts_at = v_now,
         expires_at = v_now + (p_days * INTERVAL '1 day'),
         approved_by = p_actor_user_id,
         approved_at = v_now,
         activated_by = p_actor_user_id,
         updated_at = v_now
   WHERE s.id = p_subscription_id
     AND s.business_id = v_business_id
     AND s.status = 'pending';

  IF NOT FOUND THEN
    RAISE EXCEPTION 'subscription_approval_race'
      USING ERRCODE = '40001';
  END IF;
END;
$function$;

REVOKE ALL ON FUNCTION public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)
  TO service_role;

COMMENT ON FUNCTION public.admin_approve_subscription_atomically(uuid, boolean, integer, uuid)
  IS 'Atomically approves a pending paid subscription and expires the previous active/trial plan for the same business. Server-only; requires an authenticated super-admin actor id.';


CREATE OR REPLACE FUNCTION public.start_business_trial(
  p_business_id uuid,
  p_days integer DEFAULT 30,
  p_actor_user_id uuid DEFAULT NULL::uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $function$
DECLARE
  v_business record;
  v_plan_id uuid;
  v_plan_days integer;
  v_plan_price numeric;
  v_current record;
  v_is_admin boolean;
  v_now timestamptz := pg_catalog.clock_timestamp();
  v_expires timestamptz;
  v_sub_id uuid;
BEGIN
  IF pg_catalog.current_setting('request.jwt.claim.role', true) IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'service_role_required'
      USING ERRCODE = '42501';
  END IF;

  IF p_business_id IS NULL OR p_actor_user_id IS NULL
     OR p_days IS NULL OR p_days < 1 OR p_days > 365 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'بيانات بدء التجربة غير صحيحة');
  END IF;

  v_is_admin := COALESCE(private.is_admin(p_actor_user_id), false);

  SELECT b.id, b.name, b.owner_profile_id, b.trial_used, b.is_published
    INTO v_business
  FROM public.businesses AS b
  WHERE b.id = p_business_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'النشاط مش موجود');
  END IF;

  IF v_business.is_published IS DISTINCT FROM TRUE THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'انشر النشاط بعد اعتماده قبل بدء التجربة المجانية.'
    );
  END IF;

  IF v_business.owner_profile_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'اربط النشاط ببايع قبل بدء التجربة');
  END IF;

  -- Admin-created activities are eligible after a real merchant owner is linked.
  -- The activity creation source never bypasses publication/ownership requirements.
  IF NOT EXISTS (
    SELECT 1
    FROM public.user_roles AS ur
    WHERE ur.user_id = v_business.owner_profile_id
      AND ur.role = 'merchant'
  ) THEN
    RAISE EXCEPTION 'business_merchant_owner_required'
      USING ERRCODE = '42501';
  END IF;

  IF NOT v_is_admin
     AND v_business.owner_profile_id IS DISTINCT FROM p_actor_user_id THEN
    RAISE EXCEPTION 'business_owner_required'
      USING ERRCODE = '42501';
  END IF;

  IF v_business.trial_used THEN
    RETURN jsonb_build_object('ok', false, 'error', 'التجربة مستخدمة بالفعل');
  END IF;

  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(p_business_id::text, 0)
  );

  IF EXISTS (
    SELECT 1
    FROM public.business_subscriptions AS pending
    WHERE pending.business_id = p_business_id
      AND pending.status = 'pending'
  ) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'عندك طلب اشتراك قيد المراجعة بالفعل');
  END IF;

  SELECT s.id, s.status, s.is_trial, p.code AS plan_code, p.price_egp
    INTO v_current
  FROM public.business_subscriptions AS s
  LEFT JOIN public.subscription_plans AS p ON p.id = s.plan_id
  WHERE s.business_id = p_business_id
    AND s.status IN ('active', 'trial')
  ORDER BY s.created_at DESC
  LIMIT 1
  FOR UPDATE OF s;

  IF FOUND THEN
    IF v_current.status = 'trial' OR v_current.is_trial THEN
      RETURN jsonb_build_object('ok', false, 'error', 'فيه تجربة مجانية نشطة بالفعل');
    END IF;

    IF v_current.plan_code IS DISTINCT FROM 'basic'
       OR v_current.price_egp IS DISTINCT FROM 0 THEN
      RETURN jsonb_build_object(
        'ok', false,
        'error', 'يمكن بدء التجربة من الباقة الأساسية فقط؛ لا يمكن استبدال خطة أخرى.'
      );
    END IF;
  END IF;

  SELECT p.id, p.trial_days, p.price_egp
    INTO v_plan_id, v_plan_days, v_plan_price
  FROM public.subscription_plans AS p
  WHERE p.code = 'featured_monthly'
    AND p.is_active = true
    AND p.price_egp > 0
    AND p.features @> '["offers_gallery"]'::jsonb
  LIMIT 1;

  IF v_plan_id IS NULL
     OR v_plan_days IS NULL
     OR v_plan_days < 1
     OR v_plan_days > 365
     OR v_plan_price IS NULL
     OR v_plan_price <= 0
     OR p_days <> v_plan_days THEN
    RETURN jsonb_build_object(
      'ok', false,
      'error', 'مدة أو إعدادات باقة التجربة غير صالحة أو غير متزامنة'
    );
  END IF;

  v_expires := v_now + (v_plan_days * INTERVAL '1 day');

  -- End the free active row before inserting the trial row, atomically.
  UPDATE public.business_subscriptions AS s
     SET status = 'expired',
         expires_at = v_now,
         updated_at = v_now
   WHERE s.business_id = p_business_id
     AND s.status = 'active'
     AND s.is_trial = false;

  INSERT INTO public.business_subscriptions (
    business_id, plan_id, status, is_trial,
    starts_at, expires_at, activated_by, approved_at
  )
  VALUES (
    p_business_id, v_plan_id, 'trial', true,
    v_now, v_expires, p_actor_user_id, v_now
  )
  RETURNING id INTO v_sub_id;

  UPDATE public.businesses
     SET trial_used = true,
         updated_at = v_now
   WHERE id = p_business_id;

  INSERT INTO public.audit_logs (
    actor_user_id, action, entity_type, entity_id, metadata
  )
  VALUES (
    p_actor_user_id,
    'trial.start',
    'business_subscription',
    v_sub_id,
    jsonb_build_object(
      'business_id', p_business_id,
      'business_name', v_business.name,
      'days', v_plan_days,
      'expires_at', v_expires
    )
  );

  RETURN jsonb_build_object(
    'ok', true,
    'subscription_id', v_sub_id,
    'expires_at', v_expires,
    'days', v_plan_days
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.start_business_trial(uuid, integer, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.start_business_trial(uuid, integer, uuid)
  TO service_role;

COMMENT ON FUNCTION public.start_business_trial(uuid, integer, uuid)
  IS 'Starts a one-time trial using subscription_plans.trial_days, only for a published activity with a linked merchant owner. An admin may start it on behalf of that owner; activity creation source is irrelevant.';


CREATE OR REPLACE FUNCTION public.expire_business_subscriptions(
  p_now timestamptz DEFAULT pg_catalog.clock_timestamp(),
  p_limit integer DEFAULT 500
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_basic_plan_id uuid;
  v_business_id uuid;
  v_old record;
  v_new_subscription_id uuid;
  v_expired jsonb := '[]'::jsonb;
  v_count integer := 0;
BEGIN
  IF pg_catalog.current_setting('request.jwt.claim.role', true) IS DISTINCT FROM 'service_role' THEN
    RAISE EXCEPTION 'service_role_required'
      USING ERRCODE = '42501';
  END IF;

  IF p_now IS NULL OR p_limit IS NULL OR p_limit < 1 OR p_limit > 1000 THEN
    RAISE EXCEPTION 'subscription_expiry_input_invalid'
      USING ERRCODE = '22023';
  END IF;

  SELECT plan.id
    INTO v_basic_plan_id
  FROM public.subscription_plans AS plan
  WHERE plan.code = 'basic'
    AND plan.is_active IS TRUE
    AND plan.price_egp = 0
  LIMIT 1;

  IF v_basic_plan_id IS NULL THEN
    RAISE EXCEPTION 'active_basic_plan_missing'
      USING ERRCODE = 'P0001';
  END IF;

  -- Candidate discovery is non-locking. The per-business advisory lock below
  -- serializes this worker with approval and trial activation transactions.
  FOR v_business_id IN
    SELECT DISTINCT subscription.business_id
    FROM public.business_subscriptions AS subscription
    WHERE subscription.status IN ('active', 'trial')
      AND subscription.expires_at IS NOT NULL
      AND subscription.expires_at <= p_now
      AND (subscription.starts_at IS NULL OR subscription.starts_at <= p_now)
    ORDER BY subscription.business_id
    LIMIT p_limit
  LOOP
    PERFORM pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(v_business_id::text, 0)
    );

    SELECT
      subscription.id,
      subscription.business_id,
      subscription.status,
      subscription.is_trial,
      subscription.expires_at,
      plan.code AS plan_code,
      business.name AS business_name,
      business.owner_profile_id
    INTO v_old
    FROM public.business_subscriptions AS subscription
    JOIN public.businesses AS business
      ON business.id = subscription.business_id
    LEFT JOIN public.subscription_plans AS plan
      ON plan.id = subscription.plan_id
    WHERE subscription.business_id = v_business_id
      AND subscription.status IN ('active', 'trial')
      AND subscription.expires_at IS NOT NULL
      AND subscription.expires_at <= p_now
      AND (subscription.starts_at IS NULL OR subscription.starts_at <= p_now)
    ORDER BY subscription.created_at DESC
    LIMIT 1
    FOR UPDATE OF subscription;

    IF NOT FOUND THEN
      CONTINUE;
    END IF;

    UPDATE public.business_subscriptions AS subscription
       SET status = 'expired',
           updated_at = p_now
     WHERE subscription.id = v_old.id
       AND subscription.status IN ('active', 'trial')
       AND subscription.expires_at <= p_now;

    IF NOT FOUND THEN
      CONTINUE;
    END IF;

    INSERT INTO public.business_subscriptions (
      business_id,
      plan_id,
      status,
      is_trial,
      starts_at,
      expires_at
    )
    VALUES (
      v_business_id,
      v_basic_plan_id,
      'active',
      false,
      p_now,
      NULL
    )
    RETURNING id INTO v_new_subscription_id;

    INSERT INTO public.audit_logs (
      actor_user_id,
      action,
      entity_type,
      entity_id,
      metadata
    )
    VALUES (
      NULL,
      'subscription.expire.downgrade',
      'business_subscription',
      v_old.id,
      pg_catalog.jsonb_build_object(
        'business_id', v_business_id,
        'business_name', v_old.business_name,
        'old_plan_code', v_old.plan_code,
        'was_trial', v_old.is_trial,
        'expired_at', v_old.expires_at,
        'new_basic_subscription_id', v_new_subscription_id
      )
    );

    v_expired := v_expired || pg_catalog.jsonb_build_array(
      pg_catalog.jsonb_build_object(
        'subscription_id', v_old.id,
        'business_id', v_business_id,
        'business_name', v_old.business_name,
        'owner_profile_id', v_old.owner_profile_id,
        'old_plan_code', v_old.plan_code,
        'was_trial', v_old.is_trial,
        'expires_at', v_old.expires_at,
        'basic_subscription_id', v_new_subscription_id
      )
    );
    v_count := v_count + 1;
  END LOOP;

  RETURN pg_catalog.jsonb_build_object(
    'ok', true,
    'count', v_count,
    'subscriptions', v_expired
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.expire_business_subscriptions(timestamptz, integer)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.expire_business_subscriptions(timestamptz, integer)
  TO service_role;

COMMENT ON FUNCTION public.expire_business_subscriptions(timestamptz, integer)
  IS 'Expires due active/trial subscriptions and restores an active free basic plan atomically per business. Server-only scheduled maintenance.';

UPDATE public.subscription_plans
SET features = features || '["basic_stats"]'::jsonb,
    updated_at = pg_catalog.clock_timestamp()
WHERE code = 'basic'
  AND NOT (features @> '["basic_stats"]'::jsonb);

UPDATE public.subscription_plans
SET features = features - 'basic_stats',
    updated_at = pg_catalog.clock_timestamp()
WHERE code <> 'basic'
  AND features ? 'basic_stats';

UPDATE public.business_subscriptions AS subscription
SET expires_at = NULL,
    updated_at = pg_catalog.clock_timestamp()
FROM public.subscription_plans AS plan
WHERE subscription.plan_id = plan.id
  AND plan.code = 'basic'
  AND subscription.status = 'active'
  AND subscription.is_trial IS FALSE
  AND subscription.expires_at IS NOT NULL;

UPDATE public.subscription_plans
SET features = features - 'verified_badge',
    updated_at = pg_catalog.clock_timestamp()
WHERE features ? 'verified_badge';

INSERT INTO public.app_settings (key, value, updated_at)
VALUES (
  'subscription_trial_runtime',
  pg_catalog.jsonb_build_object('enabled', true, 'atomic_rpc_version', 3),
  pg_catalog.clock_timestamp()
)
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value,
    updated_at = EXCLUDED.updated_at;


COMMIT;
