-- Prevent concurrent first uploads from publishing multiple logos or covers per business.
-- Keep browser-side access read-only: authorized uploads are handled by server routes
-- using the service_role client after admin/ownership checks.
-- Apply only to the dedicated QA database after backup/restore and schema baseline review.

BEGIN;

DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM public.business_media
    WHERE is_published IS TRUE
      AND media_type IN ('logo', 'cover')
    GROUP BY business_id, media_type
    HAVING count(*) > 1
  ) THEN
    RAISE EXCEPTION
      'Cannot enforce one published logo/cover per business: duplicate media groups exist. Resolve them explicitly before retrying.';
  END IF;
END;
$$;

CREATE UNIQUE INDEX IF NOT EXISTS business_media_one_published_primary_per_business
  ON public.business_media (business_id, media_type)
  WHERE is_published IS TRUE
    AND media_type IN ('logo', 'cover');

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, MAINTAIN
  ON TABLE public.business_media
  FROM anon, authenticated;

-- Column-level grants are independent of table-level grants. Revoke them
-- explicitly so browser roles cannot retain INSERT/UPDATE on individual fields.
REVOKE INSERT (
    id,
    business_id,
    media_type,
    storage_path,
    alt_text,
    sort_order,
    is_published,
    created_at
  ),
  UPDATE (
    id,
    business_id,
    media_type,
    storage_path,
    alt_text,
    sort_order,
    is_published,
    created_at
  )
  ON TABLE public.business_media
  FROM anon, authenticated;

COMMIT;
