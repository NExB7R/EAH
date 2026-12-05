-- Restrict direct authenticated profile reads to the caller's own row.
-- Cross-profile admin reads remain available only through admin_get_profiles()
-- or server-side Service Role paths guarded by requireAdmin().
BEGIN;

DROP POLICY IF EXISTS profiles_authenticated_read ON public.profiles;
DROP POLICY IF EXISTS profiles_self_read ON public.profiles;

CREATE POLICY profiles_self_read
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = id);

COMMIT;
