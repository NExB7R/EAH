BEGIN;

-- Direct table reads are deliberately narrower than the server-side data layer.
-- The anon role can read public, non-synthetic columns/rows; authenticated
-- non-owners must use scoped server projections instead of the wide parent row.
-- Owners and admins retain their existing dedicated policies.
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS businesses_public_select ON public.businesses;

CREATE POLICY businesses_public_select
  ON public.businesses
  FOR SELECT
  TO anon
  USING (
    is_published IS TRUE
    AND slug NOT ILIKE 'demo-%'
    AND slug NOT ILIKE 'qa-test-%'
    AND slug NOT ILIKE 'eah-qa-test-%'
  );

DO $$
DECLARE
  v_public_policy record;
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'businesses'
      AND policyname = 'businesses_owner_select'
      AND roles @> ARRAY['authenticated']::name[]
  ) THEN
    RAISE EXCEPTION 'Owner SELECT policy was unexpectedly removed';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'businesses'
      AND policyname = 'businesses_admin_all'
      AND roles @> ARRAY['authenticated']::name[]
  ) THEN
    RAISE EXCEPTION 'Admin policy was unexpectedly removed';
  END IF;

  SELECT *
  INTO v_public_policy
  FROM pg_policies
  WHERE schemaname = 'public'
    AND tablename = 'businesses'
    AND policyname = 'businesses_public_select';

  IF NOT FOUND
     OR v_public_policy.cmd <> 'SELECT'
     OR v_public_policy.permissive <> 'PERMISSIVE'
     OR v_public_policy.roles <> ARRAY['anon']::name[]
     OR v_public_policy.qual NOT ILIKE '%demo-%'
     OR v_public_policy.qual NOT ILIKE '%qa-test-%'
     OR v_public_policy.qual NOT ILIKE '%eah-qa-test-%' THEN
    RAISE EXCEPTION 'Public businesses policy does not match the anon-only non-QA contract';
  END IF;
END
$$;

COMMIT;
