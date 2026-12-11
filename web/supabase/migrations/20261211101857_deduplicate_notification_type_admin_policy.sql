-- The legacy policy duplicates the newer private.is_admin() policy.
-- private.is_admin() delegates to private.has_role(auth.uid(), 'super_admin'),
-- which is the same super-admin predicate used by the legacy policy.
DROP POLICY IF EXISTS "nt admin write" ON public.notification_types;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'notification_types'
      AND policyname = 'notif_types_admin_all'
      AND cmd = 'ALL'
      AND roles = ARRAY['public']::name[]
      AND qual = 'private.is_admin()'
      AND with_check = 'private.is_admin()'
  ) THEN
    RAISE EXCEPTION 'notification_types admin policy missing or changed';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'notification_types'
      AND policyname = 'nt admin write'
  ) THEN
    RAISE EXCEPTION 'duplicate notification_types admin policy remains';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'notification_types'
      AND policyname = 'notif_types_public_read'
      AND cmd = 'SELECT'
      AND roles = ARRAY['public']::name[]
      AND qual = 'true'
  ) THEN
    RAISE EXCEPTION 'notification_types public read policy missing or changed';
  END IF;
END;
$$;
