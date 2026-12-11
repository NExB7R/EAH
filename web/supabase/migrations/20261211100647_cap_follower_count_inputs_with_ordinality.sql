-- Cap follower-count input positions and deduplicate IDs without assuming array lower bounds.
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
    FROM unnest(coalesce(p_business_ids, ARRAY[]::uuid[]))
      WITH ORDINALITY AS input_rows(input_business_id, ordinal)
    WHERE input_business_id IS NOT NULL
      AND ordinal <= 100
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
