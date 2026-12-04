-- Atomic approval / upgrade for a business subscription.
-- Apply only after reviewing on an isolated non-production Supabase database.
-- The current production schema has a partial unique index allowing one active
-- or trial subscription per business. Add the matching pending-request guard;
-- a read-only production check on 2026-12-04 found no duplicate pending rows.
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


-- Trial activation must replace the free base row in the same transaction.
-- A paid active plan is never silently cancelled to start a free trial.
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
     OR p_days IS NULL OR p_days < 1 OR p_days > 730 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'بيانات بدء التجربة غير صحيحة');
  END IF;

  v_is_admin := COALESCE(private.is_admin(p_actor_user_id), false);

  SELECT b.id, b.name, b.owner_profile_id, b.trial_used, b.source
    INTO v_business
  FROM public.businesses AS b
  WHERE b.id = p_business_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'النشاط مش موجود');
  END IF;

  IF NOT v_is_admin AND (
    v_business.owner_profile_id IS DISTINCT FROM p_actor_user_id
    OR v_business.source IS DISTINCT FROM 'merchant'
    OR NOT EXISTS (
      SELECT 1
      FROM public.user_roles AS ur
      WHERE ur.user_id = p_actor_user_id
        AND ur.role = 'merchant'
    )
  ) THEN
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

  SELECT s.id, s.status, s.is_trial, p.price_egp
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

    IF v_current.price_egp IS NULL OR v_current.price_egp > 0 THEN
      RETURN jsonb_build_object('ok', false, 'error', 'لديك اشتراك مدفوع نشط؛ لا يمكن استبداله بتجربة مجانية');
    END IF;
  END IF;

  SELECT p.id
    INTO v_plan_id
  FROM public.subscription_plans AS p
  WHERE p.code = 'featured_monthly'
    AND p.is_active = true
  LIMIT 1;

  IF v_plan_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'باقة التجربة غير متاحة حاليًا');
  END IF;

  v_expires := v_now + (p_days * INTERVAL '1 day');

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
      'days', p_days,
      'expires_at', v_expires
    )
  );

  RETURN jsonb_build_object(
    'ok', true,
    'subscription_id', v_sub_id,
    'expires_at', v_expires,
    'days', p_days
  );
END;
$function$;

REVOKE ALL ON FUNCTION public.start_business_trial(uuid, integer, uuid)
  FROM PUBLIC, anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.start_business_trial(uuid, integer, uuid)
  TO service_role;

COMMENT ON FUNCTION public.start_business_trial(uuid, integer, uuid)
  IS 'Starts a one-time 30-day trial only for the verified owner or admin; atomically expires the free base plan and never replaces a paid active plan.';
