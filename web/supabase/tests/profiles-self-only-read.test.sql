-- LEGACY — DO NOT EXECUTE: this test attempts or creates application-row data, even inside a rollback transaction.
-- LEGACY FIXTURE-WRITING TEST: excluded from the automatic read-only RLS suite.
-- It inserts synthetic profile rows to prove row visibility; no synthetic Auth/profile records are authorized.
-- Use security-boundary-catalog.test.sql for policy/grant metadata checks; row-isolation behavior remains unverified.
-- Verify that profile table reads are self-only while trusted profile RPCs remain usable.
-- Run only on the dedicated non-production QA database. All sentinel rows roll back.
BEGIN;

SELECT plan(21);

SELECT ok(
  (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.profiles'::regclass),
  'row-level security remains enabled on profiles'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.profiles', 'SELECT'),
  'anonymous callers cannot directly select profile rows'
);

SELECT ok(
  has_column_privilege('authenticated', 'public.profiles', 'id', 'SELECT'),
  'authenticated users retain the minimum column grant needed for their own profile'
);
SELECT ok(
  NOT has_table_privilege('authenticated', 'public.profiles', 'SELECT'),
  'authenticated users do not receive table-wide profile SELECT'
);

SELECT ok(
  NOT has_column_privilege('authenticated', 'public.profiles', 'phone', 'SELECT'),
  'personal phone is never directly selectable through the profile table'
);

SELECT ok(
  NOT has_column_privilege('authenticated', 'public.profiles', 'phone_e164', 'SELECT'),
  'normalized phone is never directly selectable through the profile table'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND cmd = 'SELECT'
      AND permissive = 'PERMISSIVE'
      AND roles @> ARRAY['authenticated']::name[]
      AND policyname <> 'profiles_self_read'
  ),
  'no broad permissive authenticated profile SELECT policy remains'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'profiles_authenticated_read'
  ),
  'legacy profiles_authenticated_read policy is removed'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'profiles_self_read'
      AND permissive = 'PERMISSIVE'
      AND cmd = 'SELECT'
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%id%'
  ),
  'profiles_self_read grants SELECT only when auth.uid matches the profile id'
);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'profiles'
      AND policyname = 'profiles_self_update'
      AND cmd = 'UPDATE'
      AND qual ILIKE '%auth.uid%'
      AND qual ILIKE '%id%'
      AND with_check ILIKE '%auth.uid%'
      AND with_check ILIKE '%id%'
  ),
  'the existing self-update policy remains intact'
);

SELECT ok(
  (
    SELECT prosecdef
      AND proconfig @> ARRAY['search_path=public']
    FROM pg_proc
    WHERE oid = 'public.get_my_profile()'::regprocedure
  ),
  'get_my_profile remains SECURITY DEFINER with a fixed search_path'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.get_my_profile()', 'EXECUTE'),
  'authenticated callers can execute the self-profile RPC'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.get_my_profile()', 'EXECUTE'),
  'anonymous callers cannot execute the self-profile RPC'
);

SELECT ok(
  (
    SELECT prosecdef
      AND proconfig @> ARRAY['search_path=public']
      AND position('private.is_admin()' IN pg_get_functiondef(oid)) > 0
    FROM pg_proc
    WHERE oid = 'public.admin_get_profiles()'::regprocedure
  ),
  'admin_get_profiles remains SECURITY DEFINER and checks the admin role'
);

SELECT ok(
  has_function_privilege('authenticated', 'public.admin_get_profiles()', 'EXECUTE'),
  'authenticated role can reach the RPC protected by its internal admin check'
);

SELECT ok(
  NOT has_function_privilege('anon', 'public.admin_get_profiles()', 'EXECUTE'),
  'anonymous callers cannot execute the admin profile RPC'
);

SELECT set_config('eah.test.profile_self', gen_random_uuid()::text, true);
SELECT set_config('eah.test.profile_other', gen_random_uuid()::text, true);

INSERT INTO public.profiles (id, display_name)
VALUES
  (current_setting('eah.test.profile_self')::uuid, 'EAH profile RLS self sentinel'),
  (current_setting('eah.test.profile_other')::uuid, 'EAH profile RLS other sentinel');

SELECT set_config('request.jwt.claim.sub', current_setting('eah.test.profile_self'), true);
SELECT set_config('request.jwt.claim.role', 'authenticated', true);
SELECT set_config(
  'request.jwt.claims',
  jsonb_build_object('sub', current_setting('eah.test.profile_self'), 'role', 'authenticated')::text,
  true
);

SET LOCAL ROLE authenticated;

SELECT is(
  (SELECT count(id)::int FROM public.profiles),
  1,
  'authenticated caller sees exactly one profile row'
);

SELECT is(
  (SELECT count(id)::int FROM public.profiles WHERE id = current_setting('eah.test.profile_self')::uuid),
  1,
  'authenticated caller can see their own profile row'
);

SELECT is(
  (SELECT count(id)::int FROM public.profiles WHERE id = current_setting('eah.test.profile_other')::uuid),
  0,
  'authenticated caller cannot see another profile row'
);

SELECT is(
  (SELECT id FROM public.get_my_profile() LIMIT 1),
  current_setting('eah.test.profile_self')::uuid,
  'get_my_profile returns the authenticated caller profile'
);

SELECT is(
  (SELECT count(*)::int FROM public.admin_get_profiles()),
  0,
  'non-admin authenticated caller receives no rows from admin_get_profiles'
);

RESET ROLE;

SELECT * FROM finish();
ROLLBACK;
