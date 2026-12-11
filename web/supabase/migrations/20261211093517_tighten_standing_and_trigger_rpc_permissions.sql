-- EAH — Restrict maintenance and trigger-only SECURITY DEFINER functions.
BEGIN;

-- Maintenance RPC: no browser caller is present in the application.
ALTER FUNCTION public.expire_standings()
  SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.expire_standings()
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_standings()
  TO service_role;

-- Admin health checks use createServiceClient() after requireAdmin().
ALTER FUNCTION public.check_trigger_status(text, text)
  SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.check_trigger_status(text, text)
  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_trigger_status(text, text)
  TO service_role;

-- Preserve the guarded admin RPC while validating every security-sensitive input.
CREATE OR REPLACE FUNCTION public.admin_manage_standing(
  p_user_id uuid,
  p_action text,
  p_new_standing text,
  p_expires_at timestamptz,
  p_reason text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_admin_id uuid := auth.uid();
  v_prev_standing text;
  v_expected_standing text;
BEGIN
  IF v_admin_id IS NULL OR NOT public.is_admin() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'غير مصرح لك');
  END IF;

  IF p_user_id IS NULL OR p_user_id = v_admin_id
     OR EXISTS (
       SELECT 1
       FROM public.user_roles
       WHERE user_id = p_user_id
         AND role = 'super_admin'
     ) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'الحساب المستهدف محمي');
  END IF;

  v_expected_standing := CASE p_action
    WHEN 'pardon' THEN 'good'
    WHEN 'warn' THEN 'warning'
    WHEN 'restrict' THEN 'restricted'
    WHEN 'suspend' THEN 'suspended'
    ELSE NULL
  END;

  IF v_expected_standing IS NULL
     OR p_new_standing IS DISTINCT FROM v_expected_standing
     OR (p_action = 'pardon' AND p_expires_at IS NOT NULL)
     OR length(coalesce(p_reason, '')) > 300 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'بيانات إجراء غير صحيحة');
  END IF;

  SELECT standing
  INTO v_prev_standing
  FROM public.profiles
  WHERE id = p_user_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'المستخدم غير موجود');
  END IF;

  UPDATE public.profiles
  SET standing = p_new_standing,
      standing_expires_at = p_expires_at,
      standing_reason = p_reason
  WHERE id = p_user_id;

  INSERT INTO public.standing_events (
    user_id, admin_id, action, previous_standing, new_standing, reason, expires_at
  )
  VALUES (
    p_user_id, v_admin_id, p_action, v_prev_standing, p_new_standing, p_reason, p_expires_at
  );

  RETURN jsonb_build_object('ok', true);
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.admin_manage_standing(
  uuid, text, text, timestamptz, text
) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_manage_standing(
  uuid, text, text, timestamptz, text
) TO authenticated;

-- Trigger functions are executed by PostgreSQL when the trigger fires.
-- They must not be exposed as directly callable PostgREST RPCs.
ALTER FUNCTION public.notify_merchant_on_review()
  SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.notify_merchant_on_review()
  FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.handle_trust_event_autopilot()
  SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.handle_trust_event_autopilot()
  FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.force_phone_whatsapp_private()
  SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.force_phone_whatsapp_private()
  FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.touch_2fa_updated_at()
  SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.touch_2fa_updated_at()
  FROM PUBLIC, anon, authenticated;

COMMIT;
