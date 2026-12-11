-- Harden public business discovery and keep private incentive/feature configuration server-only.
BEGIN;
CREATE OR REPLACE FUNCTION public.search_businesses(
  p_query text,
  p_type text DEFAULT NULL,
  p_area text DEFAULT NULL,
  p_sort text DEFAULT 'relevance',
  p_limit integer DEFAULT 30,
  p_offset integer DEFAULT 0
)
RETURNS TABLE(id uuid, slug text, name text, business_type text, area text, hook text,
  cover_image_url text, is_featured boolean, is_open boolean, created_at timestamptz, rank real)
LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
DECLARE
  v_q text := left(coalesce(trim(p_query), ''), 120);
  v_limit integer := least(greatest(coalesce(p_limit, 30), 1), 100);
  v_offset integer := least(greatest(coalesce(p_offset, 0), 0), 5000);
BEGIN
  RETURN QUERY
  SELECT b.id,b.slug,b.name,b.business_type,b.area,b.hook,b.cover_image_url,
    b.is_featured,b.is_open,b.created_at,
    CASE
      WHEN v_q = '' THEN 0::real
      WHEN lower(b.name) LIKE lower(v_q) || '%' THEN 1.0::real
      WHEN lower(b.name) LIKE '%' || lower(v_q) || '%' THEN 0.8::real
      WHEN lower(coalesce(b.description, '')) LIKE '%' || lower(v_q) || '%' THEN 0.6::real
      WHEN lower(coalesce(b.area, '')) LIKE '%' || lower(v_q) || '%' THEN 0.5::real
      ELSE 0.3::real
    END AS rank
  FROM public.businesses AS b
  WHERE b.is_published IS TRUE
    AND b.slug NOT ILIKE 'qa-test-%'
    AND b.slug NOT ILIKE 'demo-%'
    AND b.slug NOT ILIKE 'eah-qa-test-%'
    AND (p_type IS NULL OR b.business_type = p_type)
    AND (p_area IS NULL OR b.area = p_area)
    AND (
      v_q = ''
      OR lower(b.name) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.description, '')) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.hook, '')) LIKE '%' || lower(v_q) || '%'
      OR lower(coalesce(b.area, '')) LIKE '%' || lower(v_q) || '%'
    )
  ORDER BY
    CASE p_sort WHEN 'name' THEN b.name ELSE NULL END ASC NULLS LAST,
    CASE p_sort WHEN 'newest' THEN b.created_at ELSE NULL END DESC NULLS LAST,
    b.is_featured DESC, rank DESC, b.created_at DESC
  LIMIT v_limit OFFSET v_offset;
END;
$function$;

ALTER FUNCTION public.get_business_follower_count(uuid) SET search_path = pg_catalog, public;
CREATE OR REPLACE FUNCTION public.get_business_follower_count(p_business uuid)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT CASE
    WHEN private.is_public_non_qa_business(p_business)
    THEN (SELECT count(*)::integer FROM public.business_follows WHERE business_id = p_business)
    ELSE 0
  END;
$function$;

CREATE OR REPLACE FUNCTION public.get_follower_counts(p_business_ids uuid[])
RETURNS TABLE(business_id uuid, follower_count integer)
LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT requested.id, count(follow_row.id)::integer AS follower_count
  FROM unnest(coalesce(p_business_ids[1:100], ARRAY[]::uuid[])) AS requested(id)
  JOIN public.businesses AS business_row
    ON business_row.id = requested.id
   AND business_row.is_published IS TRUE
   AND business_row.slug NOT ILIKE 'qa-test-%'
   AND business_row.slug NOT ILIKE 'demo-%'
   AND business_row.slug NOT ILIKE 'eah-qa-test-%'
  LEFT JOIN public.business_follows AS follow_row
    ON follow_row.business_id = business_row.id
  GROUP BY requested.id;
$function$;

ALTER FUNCTION public.has_feature(uuid, text) SET search_path = pg_catalog, public;
REVOKE ALL PRIVILEGES ON FUNCTION public.has_feature(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.has_feature(uuid, text) TO service_role;

ALTER FUNCTION public.get_referral_settings() SET search_path = pg_catalog, public;
REVOKE ALL PRIVILEGES ON FUNCTION public.get_referral_settings() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_referral_settings() TO service_role;

ALTER FUNCTION public.get_active_ad(text, text, uuid, uuid) SET search_path = pg_catalog, public;
COMMIT;
