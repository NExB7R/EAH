-- Deduplicate requested business IDs while retaining a 1-based 100-item input cap.
CREATE OR REPLACE FUNCTION public.get_follower_counts(p_business_ids uuid[])
RETURNS TABLE(business_id uuid, follower_count integer)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public
AS $function$
  SELECT requested.id, count(follow_row.id)::integer AS follower_count
  FROM (
    SELECT DISTINCT input_business_id AS id
    FROM unnest(coalesce(p_business_ids[1:100], ARRAY[]::uuid[]))
      AS input_rows(input_business_id)
    WHERE input_business_id IS NOT NULL
  ) AS requested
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
