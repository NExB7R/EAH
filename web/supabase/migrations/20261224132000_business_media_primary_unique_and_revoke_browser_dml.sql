-- Serialize first published logo/cover inserts and keep all business-media writes server-side.
-- The preflight deliberately aborts if existing published primary media is duplicated.

BEGIN;

DO $guard$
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
$guard$;

CREATE UNIQUE INDEX business_media_one_published_primary_per_business
  ON public.business_media (business_id, media_type)
  WHERE is_published IS TRUE
    AND media_type IN ('logo', 'cover');

REVOKE INSERT, UPDATE, DELETE, TRUNCATE, MAINTAIN, TRIGGER, REFERENCES
  ON TABLE public.business_media
  FROM PUBLIC, anon, authenticated;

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
  FROM PUBLIC, anon, authenticated;

COMMENT ON INDEX public.business_media_one_published_primary_per_business IS
  'Allows at most one published logo and one published cover per business; protects concurrent first uploads.';

COMMIT;
