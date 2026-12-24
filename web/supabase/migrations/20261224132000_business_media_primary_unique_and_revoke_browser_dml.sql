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

DO $index_guard$
DECLARE
  v_existing_index regclass := to_regclass('public.business_media_one_published_primary_per_business');
BEGIN
  IF v_existing_index IS NOT NULL AND NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_index AS index_row
    WHERE index_row.indexrelid = v_existing_index
      AND index_row.indisunique
      AND index_row.indisvalid
      AND pg_catalog.pg_get_indexdef(index_row.indexrelid) ILIKE '%(business_id, media_type)%'
      AND pg_catalog.pg_get_expr(index_row.indpred, index_row.indrelid) ILIKE '%is_published%'
      AND pg_catalog.pg_get_expr(index_row.indpred, index_row.indrelid) ILIKE '%logo%'
      AND pg_catalog.pg_get_expr(index_row.indpred, index_row.indrelid) ILIKE '%cover%'
  ) THEN
    RAISE EXCEPTION
      'business_media_primary_index_exists_but_is_invalid: review the existing index before retrying.';
  END IF;
END;
$index_guard$;

CREATE UNIQUE INDEX IF NOT EXISTS business_media_one_published_primary_per_business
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
