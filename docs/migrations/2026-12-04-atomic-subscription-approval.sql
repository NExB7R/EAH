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
