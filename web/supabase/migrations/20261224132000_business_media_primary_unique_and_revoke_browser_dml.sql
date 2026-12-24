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

DO $revoke_column_dml$
DECLARE
  v_column record;
BEGIN
  FOR v_column IN
    SELECT column_name
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'business_media'
    ORDER BY ordinal_position
  LOOP
    EXECUTE pg_catalog.format(
      'REVOKE INSERT (%I), UPDATE (%I) ON TABLE public.business_media FROM PUBLIC, anon, authenticated',
      v_column.column_name,
      v_column.column_name
    );
  END LOOP;
END;
$revoke_column_dml$;

COMMENT ON INDEX public.business_media_one_published_primary_per_business IS
  'Allows at most one published logo and one published cover per business; protects concurrent first uploads.';

COMMIT;
