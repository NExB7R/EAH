-- EAH public QA fixture boundary and definer-function hardening.
-- First apply and verify this migration on the dedicated non-production QA database.
-- Do not apply it to the current EAH production project until a separate release approval.
BEGIN;

-- Published QA-only activities must never be visible through public table access.
DROP POLICY IF EXISTS businesses_public_select ON public.businesses;
CREATE POLICY businesses_public_select
ON public.businesses
FOR SELECT
TO anon, authenticated
USING (
  is_published = true
  AND slug NOT ILIKE 'qa-test-%'
  AND slug NOT ILIKE 'eah-qa-test-%'
);

-- Offers are public only while their parent activity is also public and non-QA.
DROP POLICY IF EXISTS offers_public_select ON public.offers;
CREATE POLICY offers_public_select
ON public.offers
FOR SELECT
TO anon, authenticated
USING (
  is_published = true
  AND (starts_at IS NULL OR starts_at <= now())
  AND (ends_at IS NULL OR ends_at >= now())
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = offers.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

-- Preserve owner/admin access, but do not let the public branch bypass the parent boundary.
DROP POLICY IF EXISTS offers_owner_select ON public.offers;
CREATE POLICY offers_owner_select
ON public.offers
FOR SELECT
TO authenticated
USING (
  (
    is_published = true
    AND (starts_at IS NULL OR starts_at <= now())
    AND (ends_at IS NULL OR ends_at >= now())
    AND EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = offers.business_id
        AND b.is_published = true
        AND b.slug NOT ILIKE 'qa-test-%'
        AND b.slug NOT ILIKE 'eah-qa-test-%'
    )
  )
  OR EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = offers.business_id
      AND (
        b.owner_profile_id = (SELECT auth.uid())
        OR (SELECT private.is_admin())
      )
  )
);

-- Media is public only when both the media row and its parent activity are public.
DROP POLICY IF EXISTS business_media_public_select ON public.business_media;
CREATE POLICY business_media_public_select
ON public.business_media
FOR SELECT
TO anon, authenticated
USING (
  is_published = true
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_media.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

-- Authenticated owners/admins retain private media access; the public branch stays scoped.
DROP POLICY IF EXISTS business_media_owner_select ON public.business_media;
CREATE POLICY business_media_owner_select
ON public.business_media
FOR SELECT
TO authenticated
USING (
  (
    is_published = true
    AND EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = business_media.business_id
        AND b.is_published = true
        AND b.slug NOT ILIKE 'qa-test-%'
        AND b.slug NOT ILIKE 'eah-qa-test-%'
    )
  )
  OR EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_media.business_id
      AND (
        b.owner_profile_id = (SELECT auth.uid())
        OR (SELECT private.is_admin())
      )
  )
);

-- Only the specifically public social/web methods of a non-QA published activity remain readable.
DROP POLICY IF EXISTS business_contact_methods_public_read ON public.business_contact_methods;
CREATE POLICY business_contact_methods_public_read
ON public.business_contact_methods
FOR SELECT
TO anon, authenticated
USING (
  is_public = true
  AND method_type = ANY (ARRAY['facebook'::text, 'instagram'::text, 'website'::text])
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_contact_methods.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

-- Apply the same parent-business visibility boundary to public child resources.
DROP POLICY IF EXISTS activities_select_public ON public.business_activities;
CREATE POLICY activities_select_public
ON public.business_activities
FOR SELECT
TO public
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_activities.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS bfc_read ON public.business_food_categories;
CREATE POLICY bfc_read
ON public.business_food_categories
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_food_categories.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS comments_public_read ON public.business_comments;
CREATE POLICY comments_public_read
ON public.business_comments
FOR SELECT
TO public
USING (
  status = 'approved'
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_comments.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS reviews_select_approved_or_self ON public.business_reviews;
CREATE POLICY reviews_select_approved_or_self
ON public.business_reviews
FOR SELECT
TO authenticated
USING (
  (
    status = 'approved'
    AND EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = business_reviews.business_id
        AND b.is_published = true
        AND b.slug NOT ILIKE 'qa-test-%'
        AND b.slug NOT ILIKE 'eah-qa-test-%'
    )
  )
  OR user_id = (SELECT auth.uid())
);

DROP POLICY IF EXISTS coupons_public_read ON public.coupons;
CREATE POLICY coupons_public_read
ON public.coupons
FOR SELECT
TO public
USING (
  status = 'approved'
  AND is_active = true
  AND starts_at <= now()
  AND (ends_at IS NULL OR ends_at > now())
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = coupons.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS reward_catalog_public_read ON public.reward_catalog;
CREATE POLICY reward_catalog_public_read
ON public.reward_catalog
FOR SELECT
TO public
USING (
  is_active = true
  AND (
    business_id IS NULL
    OR EXISTS (
      SELECT 1
      FROM public.businesses AS b
      WHERE b.id = reward_catalog.business_id
        AND b.is_published = true
        AND b.slug NOT ILIKE 'qa-test-%'
        AND b.slug NOT ILIKE 'eah-qa-test-%'
    )
  )
);

DROP POLICY IF EXISTS branches_public_read ON public.business_branches;
CREATE POLICY branches_public_read
ON public.business_branches
FOR SELECT
TO public
USING (
  is_active = true
  AND EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_branches.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS bl_read_public ON public.business_locations;
CREATE POLICY bl_read_public
ON public.business_locations
FOR SELECT
TO anon
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_locations.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

DROP POLICY IF EXISTS bl_read_owner_admin ON public.business_locations;
CREATE POLICY bl_read_owner_admin
ON public.business_locations
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_locations.business_id
      AND (
        (
          b.is_published = true
          AND b.slug NOT ILIKE 'qa-test-%'
          AND b.slug NOT ILIKE 'eah-qa-test-%'
        )
        OR b.owner_profile_id = (SELECT auth.uid())
        OR (SELECT private.is_admin())
      )
  )
);

DROP POLICY IF EXISTS menu_read_all ON public.business_menu_items;
CREATE POLICY menu_read_all
ON public.business_menu_items
FOR SELECT
TO anon, authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.businesses AS b
    WHERE b.id = business_menu_items.business_id
      AND b.is_published = true
      AND b.slug NOT ILIKE 'qa-test-%'
      AND b.slug NOT ILIKE 'eah-qa-test-%'
  )
);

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
REVOKE EXECUTE ON FUNCTION public.check_trigger_status(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_trigger_status(text, text) TO service_role;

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
