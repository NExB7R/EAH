BEGIN;

-- Keep the ownership helper usable by RLS and the trusted server, but never
-- treat a missing authenticated UID as permission to probe arbitrary owners.
CREATE OR REPLACE FUNCTION public.is_business_owner(
  p_business_id uuid,
  p_user_id uuid DEFAULT auth.uid()
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, private
AS $function$
DECLARE
  v_caller uuid := auth.uid();
  v_is_service_role boolean :=
    coalesce(auth.jwt() ->> 'role', current_setting('request.jwt.claim.role', true), '') = 'service_role';
BEGIN
  IF v_caller IS NULL AND NOT v_is_service_role THEN
    RETURN false;
  END IF;

  IF NOT v_is_service_role
     AND p_user_id IS DISTINCT FROM v_caller
     AND NOT private.is_admin(v_caller) THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.businesses
    WHERE id = p_business_id
      AND owner_profile_id = p_user_id
  );
END;
$function$;

COMMENT ON FUNCTION public.is_business_owner(uuid, uuid) IS
  'RLS ownership helper: authenticated callers can check only themselves; cross-account probes require service_role or super_admin.';

-- Referral data is self-service. A null UID is not a browser bypass;
-- only the explicitly trusted server role may read another account.
CREATE OR REPLACE FUNCTION public.get_referral_list(
  p_user_id uuid,
  p_limit integer DEFAULT 50
)
RETURNS TABLE(
  id uuid,
  display_name text,
  avatar_url text,
  signup_at timestamptz,
  first_order_at timestamptz,
  points_awarded integer
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT
    r.id,
    p.display_name,
    p.avatar_url,
    r.signup_at,
    r.first_order_at,
    (r.points_awarded_signup + r.points_awarded_first_order)
  FROM public.referrals AS r
  JOIN public.profiles AS p ON p.id = r.referred_id
  WHERE r.referrer_id = p_user_id
    AND (
      current_setting('request.jwt.claim.role', true) = 'service_role'
      OR p_user_id = auth.uid()
      OR private.is_admin(auth.uid())
    )
  ORDER BY r.signup_at DESC
  LIMIT greatest(1, least(coalesce(p_limit, 50), 100));
$function$;

CREATE OR REPLACE FUNCTION public.get_referral_stats(p_user_id uuid)
RETURNS TABLE(
  total_invited bigint,
  signed_up bigint,
  first_order bigint,
  total_points bigint
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT
    COUNT(*)::bigint,
    COUNT(*) FILTER (WHERE signup_at IS NOT NULL)::bigint,
    COUNT(*) FILTER (WHERE first_order_at IS NOT NULL)::bigint,
    COALESCE(SUM(points_awarded_signup + points_awarded_first_order), 0)::bigint
  FROM public.referrals AS r
  WHERE r.referrer_id = p_user_id
    AND (
      current_setting('request.jwt.claim.role', true) = 'service_role'
      OR p_user_id = auth.uid()
      OR private.is_admin(auth.uid())
    );
$function$;

-- These legacy/health functions have no browser callsites in the repository.
-- Keep trusted server access; remove direct authenticated RPC execution.
REVOKE ALL PRIVILEGES
  ON FUNCTION public.get_business_features(uuid),
               public.get_business_funnel(uuid, integer),
               public.get_trial_status(uuid),
               public.get_business_subscription(uuid),
               public.get_user_points(uuid)
  FROM PUBLIC, anon, authenticated;

GRANT EXECUTE
  ON FUNCTION public.get_business_features(uuid),
               public.get_business_funnel(uuid, integer),
               public.get_trial_status(uuid),
               public.get_business_subscription(uuid),
               public.get_user_points(uuid)
  TO service_role;

COMMIT;
