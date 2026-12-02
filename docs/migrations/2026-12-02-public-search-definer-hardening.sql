-- Public discovery RPC and SECURITY DEFINER execution hardening.
-- Apply after both 2026-12-02 public QA boundary migrations on isolated QA only.
BEGIN;
-- The public SECURITY DEFINER search RPC must enforce the same boundary itself.
CREATE OR REPLACE FUNCTION public.search_businesses(
  p_query text,
  p_type text DEFAULT NULL::text,
  p_area text DEFAULT NULL::text,
  p_sort text DEFAULT 'relevance'::text,
  p_limit integer DEFAULT 30,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(
  id uuid,
  slug text,
  name text,
  business_type text,
  area text,
  hook text,
  cover_image_url text,
  is_featured boolean,
  is_open boolean,
  created_at timestamptz,
  rank real
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_q text := left(coalesce(trim(p_query), ''), 120);
  v_limit integer := least(greatest(coalesce(p_limit, 30), 1), 100);
  v_offset integer := least(greatest(coalesce(p_offset, 0), 0), 5000);
BEGIN
  RETURN QUERY
  SELECT
    b.id, b.slug, b.name, b.business_type, b.area,
    b.hook, b.cover_image_url, b.is_featured, b.is_open,
    b.created_at,
    CASE
      WHEN v_q = '' THEN 0::real
      WHEN lower(b.name) LIKE lower(v_q) || '%' THEN 1.0::real
      WHEN lower(b.name) LIKE '%' || lower(v_q) || '%' THEN 0.8::real
      WHEN lower(coalesce(b.description,'')) LIKE '%' || lower(v_q) || '%' THEN 0.6::real
      WHEN lower(coalesce(b.area,'')) LIKE '%' || lower(v_q) || '%' THEN 0.5::real
      ELSE 0.3::real
    END AS rank
  FROM public.businesses b
  WHERE b.is_published = true
    AND b.slug NOT ILIKE 'qa-test-%'
    AND b.slug NOT ILIKE 'eah-qa-test-%'
    AND (p_type IS NULL OR b.business_type = p_type)
    AND (p_area IS NULL OR b.area = p_area)
    AND (
      v_q = ''
      OR lower(b.name) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.description,'')) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.hook,'')) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.area,'')) LIKE '%' || lower(v_q) || '%'
    )
  ORDER BY
    CASE p_sort WHEN 'name' THEN b.name ELSE NULL END ASC NULLS LAST,
    CASE p_sort WHEN 'newest' THEN b.created_at ELSE NULL END DESC NULLS LAST,
    b.is_featured DESC,
    rank DESC,
    b.created_at DESC
  LIMIT v_limit
  OFFSET v_offset;
END;
$function$;
ALTER FUNCTION public.search_businesses(text, text, text, text, integer, integer)
  SET search_path = pg_catalog, public;

-- Maintenance RPC: this mutates standing state and has no active authenticated caller.
-- Keep it service-role only. The unused session-bound wrapper is removed in the app patch.
ALTER FUNCTION public.expire_standings() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.expire_standings() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.expire_standings() TO service_role;

-- Health checks already use createServiceClient() after requireAdmin().
ALTER FUNCTION public.check_trigger_status(text, text)
  SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.check_trigger_status(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_trigger_status(text, text) TO service_role;

-- Keep both the server action guard and database-side protection.
-- Direct RPC callers must not be able to modify their own standing or another admin.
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

-- Trigger functions are invoked by PostgreSQL triggers, not through PostgREST RPC.
-- Revoke direct execution without affecting trigger invocation.
ALTER FUNCTION public.notify_merchant_on_review() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.notify_merchant_on_review() FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.handle_trust_event_autopilot() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.handle_trust_event_autopilot() FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.force_phone_whatsapp_private() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.force_phone_whatsapp_private() FROM PUBLIC, anon, authenticated;

ALTER FUNCTION public.touch_2fa_updated_at() SET search_path = pg_catalog, public;
REVOKE EXECUTE ON FUNCTION public.touch_2fa_updated_at() FROM PUBLIC, anon, authenticated;

COMMIT;
