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

-- The admin standing Server Action now requires requireAdmin() before RPC.
-- Retain the function's own is_admin() check as defense in depth.
ALTER FUNCTION public.admin_manage_standing(
  uuid, text, text, timestamptz, text
) SET search_path = pg_catalog, public;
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
