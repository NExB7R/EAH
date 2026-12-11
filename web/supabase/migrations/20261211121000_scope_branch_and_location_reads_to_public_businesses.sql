BEGIN;

-- Branch and location child rows must inherit the same published/non-QA
-- parent visibility boundary as offers, media, comments and reviews.
-- Owners and admins keep access to their own private/draft parent records.
DROP POLICY IF EXISTS branches_owner_write ON public.business_branches;
CREATE POLICY branches_owner_write
  ON public.business_branches
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.businesses AS business_row
      WHERE business_row.id = business_branches.business_id
        AND (
          business_row.owner_profile_id = (SELECT auth.uid())
          OR (SELECT private.is_admin())
        )
    )
  );

DROP POLICY IF EXISTS branches_public_read ON public.business_branches;
CREATE POLICY branches_public_read
  ON public.business_branches
  FOR SELECT
  TO anon, authenticated
  USING (
    is_active IS TRUE
    AND private.is_public_non_qa_business(business_id)
  );

DROP POLICY IF EXISTS bl_read_public ON public.business_locations;
CREATE POLICY bl_read_public
  ON public.business_locations
  FOR SELECT
  TO anon, authenticated
  USING (private.is_public_non_qa_business(business_id));

DROP POLICY IF EXISTS bl_read_owner_admin ON public.business_locations;
CREATE POLICY bl_read_owner_admin
  ON public.business_locations
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.businesses AS business_row
      WHERE business_row.id = business_locations.business_id
        AND (
          business_row.owner_profile_id = (SELECT auth.uid())
          OR (SELECT private.is_admin())
        )
    )
  );

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_branches'
      AND policyname = 'branches_public_read'
      AND cmd = 'SELECT'
      AND roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%private.is_public_non_qa_business%'
      AND qual ILIKE '%is_active%'
  ) THEN
    RAISE EXCEPTION 'Branch public read policy does not enforce the non-QA parent boundary';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_branches'
      AND policyname = 'branches_owner_write'
      AND cmd = 'ALL'
      AND roles @> ARRAY['authenticated']::name[]
      AND NOT roles @> ARRAY['anon']::name[]
  ) THEN
    RAISE EXCEPTION 'Branch owner/admin policy was unexpectedly removed';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_locations'
      AND policyname = 'bl_read_public'
      AND cmd = 'SELECT'
      AND roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%private.is_public_non_qa_business%'
  ) THEN
    RAISE EXCEPTION 'Location public read policy does not enforce the non-QA parent boundary';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_locations'
      AND policyname = 'bl_read_owner_admin'
      AND cmd = 'SELECT'
      AND qual ILIKE '%owner_profile_id%'
      AND qual ILIKE '%private.is_admin%'
  ) THEN
    RAISE EXCEPTION 'Location owner/admin read policy was unexpectedly removed';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_locations'
      AND policyname = 'bl_write'
      AND cmd = 'ALL'
  ) THEN
    RAISE EXCEPTION 'Location owner/admin write policy was unexpectedly removed';
  END IF;
END
$$;

COMMIT;
