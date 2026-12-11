-- Remove only the two byte-for-byte duplicate permissive read policies.
-- Keep the established policy names and their identical public predicates.
DROP POLICY IF EXISTS public_read_slots ON public.ad_slots;
DROP POLICY IF EXISTS public_read_plans ON public.subscription_plans;

-- Fail the migration if public active-read access or admin write policies drift.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'ad_slots'
      AND policyname = 'ads_slots_read'
      AND cmd = 'SELECT'
      AND roles = ARRAY['anon', 'authenticated']::name[]
      AND qual = '(is_active = true)'
  ) THEN
    RAISE EXCEPTION 'ad_slots public active-read policy missing or changed';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'subscription_plans'
      AND policyname = 'plans_public_read'
      AND cmd = 'SELECT'
      AND roles = ARRAY['anon', 'authenticated']::name[]
      AND qual = '(is_active = true)'
  ) THEN
    RAISE EXCEPTION 'subscription_plans public active-read policy missing or changed';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'ad_slots'
      AND policyname = 'ads_slots_admin'
      AND cmd = 'ALL'
      AND roles = ARRAY['authenticated']::name[]
  ) THEN
    RAISE EXCEPTION 'ad_slots admin policy missing';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'subscription_plans'
      AND policyname = 'plans_admin_all'
      AND cmd = 'ALL'
      AND roles = ARRAY['authenticated']::name[]
  ) THEN
    RAISE EXCEPTION 'subscription_plans admin policy missing';
  END IF;
END;
$$;
