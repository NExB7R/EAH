-- LEGACY — DO NOT EXECUTE: this test attempts or creates application-row data, even inside a rollback transaction.
-- LEGACY FIXTURE-WRITING TEST: excluded from the automatic read-only RLS suite.
-- It inserts synthetic businesses to test row visibility inside a rollback transaction.
-- Use security-boundary-catalog.test.sql for policy/grant metadata checks; row visibility remains unverified.
-- Direct parent-table reads must not leak synthetic activities to any public/session role.
-- Run only against a dedicated non-production QA database; never target the primary EAH project.
BEGIN;
SELECT plan(7);

DO $$
DECLARE
  v_suffix text := replace(gen_random_uuid()::text, '-', '');
  v_qa_id uuid := gen_random_uuid();
  v_eah_qa_id uuid := gen_random_uuid();
  v_demo_id uuid := gen_random_uuid();
  v_public_id uuid := gen_random_uuid();
BEGIN
  INSERT INTO public.businesses (id, name, slug, business_type, source, is_published)
  VALUES
    (v_qa_id, 'Direct-read QA sentinel', 'qa-test-direct-read-' || v_suffix, 'misc', 'admin', true),
    (v_eah_qa_id, 'Direct-read QA sentinel', 'eah-qa-test-direct-read-' || v_suffix, 'misc', 'admin', true),
    (v_demo_id, 'Direct-read QA sentinel', 'demo-direct-read-' || v_suffix, 'misc', 'admin', true),
    (v_public_id, 'Direct-read public sentinel', 'public-direct-read-' || v_suffix, 'misc', 'admin', true);
END
$$;

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'businesses'
      AND policyname = 'businesses_public_select'
      AND roles = ARRAY['anon']::name[]
      AND qual ILIKE '%demo-%'
      AND qual ILIKE '%qa-test-%'
      AND qual ILIKE '%eah-qa-test-%'
  ),
  'public parent-table SELECT is anon-only and excludes all synthetic prefixes'
);

SET LOCAL ROLE anon;
SELECT is(
  (SELECT count(*)::integer FROM public.businesses
   WHERE slug LIKE 'qa-test-direct-read-%'
      OR slug LIKE 'eah-qa-test-direct-read-%'
      OR slug LIKE 'demo-direct-read-%'),
  0,
  'anon direct column-scoped reads cannot see any QA/demo sentinel'
);
SELECT is(
  (SELECT count(*)::integer FROM public.businesses WHERE slug LIKE 'public-direct-read-%'),
  1,
  'anon retains direct read access to a real published public parent'
);

RESET ROLE;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000111","role":"authenticated"}';
SELECT is(
  (SELECT count(*)::integer FROM public.businesses
   WHERE slug LIKE 'qa-test-direct-read-%'
      OR slug LIKE 'eah-qa-test-direct-read-%'
      OR slug LIKE 'demo-direct-read-%'),
  0,
  'authenticated non-owners cannot directly read QA/demo parent rows'
);
SELECT is(
  (SELECT count(*)::integer FROM public.businesses WHERE slug LIKE 'public-direct-read-%'),
  0,
  'authenticated non-owners cannot directly read wide public parent rows'
);

RESET ROLE;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"","role":"authenticated"}';
SELECT is(
  has_table_privilege('anon', 'public.businesses', 'SELECT'),
  false,
  'anon still has no table-wide SELECT grant; explicit column grants remain scoped'
);
SELECT is(
  has_table_privilege('authenticated', 'public.businesses', 'SELECT'),
  false,
  'authenticated still has no table-wide SELECT grant'
);

SELECT * FROM finish();
ROLLBACK;
