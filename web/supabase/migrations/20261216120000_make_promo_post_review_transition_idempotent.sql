-- Prevent replaying promo-post approval/rejection and extending subscriptions more than once.
-- Apply only after the complete migration baseline is reconciled on the dedicated QA project.
CREATE OR REPLACE FUNCTION public.review_promo_post(
  p_id uuid,
  p_approve boolean,
  p_note text DEFAULT NULL::text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public'
AS $function$
DECLARE
  v_admin uuid := auth.uid();
  v_role text;
  v_business uuid;
BEGIN
  SELECT ur.role
  INTO v_role
  FROM public.user_roles AS ur
  WHERE ur.user_id = v_admin
    AND ur.role = 'super_admin';

  IF v_admin IS NULL OR v_role IS DISTINCT FROM 'super_admin' THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'forbidden');
  END IF;

  IF p_note IS NOT NULL AND length(p_note) > 500 THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'invalid_note');
  END IF;

  -- The conditional UPDATE is the lock/state transition. A concurrent or replayed
  -- decision rechecks status after waiting and cannot transition the row twice.
  UPDATE public.promo_posts AS pp
  SET status = CASE WHEN p_approve THEN 'approved' ELSE 'rejected' END,
      reviewed_by = v_admin,
      reviewed_at = now(),
      review_note = p_note
  WHERE pp.id = p_id
    AND pp.status = 'pending'
  RETURNING pp.business_id INTO v_business;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'reason', 'not_found_or_not_pending');
  END IF;

  -- Subscription benefit is granted only after the one allowed pending -> approved
  -- transition has succeeded.
  IF p_approve AND v_business IS NOT NULL THEN
    UPDATE public.business_subscriptions
    SET expires_at = GREATEST(expires_at, now()) + interval '15 days'
    WHERE business_id = v_business
      AND status = 'active';
  END IF;

  RETURN jsonb_build_object('ok', true);
END;
$function$;
