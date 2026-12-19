-- LEGACY — DO NOT EXECUTE: this test attempts or creates application-row data, even inside a rollback transaction.
-- LEGACY FIXTURE-WRITING TEST: excluded from the automatic read-only RLS suite.
-- It inserts synthetic businesses, branches and locations inside a rollback transaction.
-- Use security-boundary-catalog.test.sql for policy metadata checks; row visibility remains unverified.
-- Branch and location rows must inherit the published, non-QA parent boundary.
-- Run only against a dedicated non-production QA database; never target the primary EAH project.
BEGIN;
SELECT plan(12);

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
    (v_qa_id, 'Branch location QA sentinel', 'qa-test-branch-location-' || v_suffix, 'misc', 'admin', true),
    (v_eah_qa_id, 'Branch location QA sentinel', 'eah-qa-test-branch-location-' || v_suffix, 'misc', 'admin', true),
    (v_demo_id, 'Branch location QA sentinel', 'demo-branch-location-' || v_suffix, 'misc', 'admin', true),
    (v_public_id, 'Branch location public sentinel', 'public-branch-location-' || v_suffix, 'misc', 'admin', true);

  INSERT INTO public.business_branches (business_id, name, is_active)
  VALUES
    (v_qa_id, 'QA branch sentinel', true),
    (v_eah_qa_id, 'EAH QA branch sentinel', true),
    (v_demo_id, 'Demo branch sentinel', true),
    (v_public_id, 'Public branch sentinel', true);

  INSERT INTO public.business_locations (business_id, address_text, is_primary)
  VALUES
    (v_qa_id, 'QA location sentinel', true),
    (v_eah_qa_id, 'EAH QA location sentinel', true),
    (v_demo_id, 'Demo location sentinel', true),
    (v_public_id, 'Public location sentinel', true);

  PERFORM set_config(
    'test.eah_branch_location_qa_ids',
    ARRAY[v_qa_id, v_eah_qa_id, v_demo_id]::text,
    true
  );
  PERFORM set_config('test.eah_branch_location_public_id', v_public_id::text, true);
END
$$;

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_branches'
      AND policyname = 'branches_public_read'
      AND roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%private.is_public_non_qa_business%'
      AND qual ILIKE '%is_active%'
  ),
  'branch public reads require an active row and a published non-QA parent'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_locations'
      AND policyname = 'bl_read_public'
      AND roles @> ARRAY['anon']::name[]
      AND roles @> ARRAY['authenticated']::name[]
      AND qual ILIKE '%private.is_public_non_qa_business%'
  ),
  'location public reads require a published non-QA parent'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_locations'
      AND policyname = 'bl_read_owner_admin'
      AND qual ILIKE '%owner_profile_id%'
      AND qual ILIKE '%private.is_admin%'
  ),
  'owners and admins retain the dedicated private location read policy'
);
SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_branches'
      AND policyname = 'branches_owner_write'
      AND cmd = 'ALL'
      AND roles @> ARRAY['authenticated']::name[]
      AND NOT roles @> ARRAY['anon']::name[]
  ) AND EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'business_locations'
      AND policyname = 'bl_write'
      AND cmd = 'ALL'
  ),
  'owner/admin branch and location management policies remain present'
);

SET LOCAL ROLE anon;
SELECT is(
  (SELECT count(id)::integer
   FROM public.business_branches
   WHERE business_id = ANY(current_setting('test.eah_branch_location_qa_ids')::uuid[])),
  0,
  'anon cannot read branches under any QA/demo parent'
);
SELECT is(
  (SELECT count(id)::integer
   FROM public.business_branches
   WHERE business_id = current_setting('test.eah_branch_location_public_id')::uuid),
  1,
  'anon can read a branch under a genuine public parent'
);
SELECT is(
  (SELECT count(id)::integer
   FROM public.business_locations
   WHERE business_id = ANY(current_setting('test.eah_branch_location_qa_ids')::uuid[])),
  0,
  'anon cannot read locations under any QA/demo parent'
);
SELECT is(
  (SELECT count(id)::integer
   FROM public.business_locations
   WHERE business_id = current_setting('test.eah_branch_location_public_id')::uuid),
  1,
  'anon can read a location under a genuine public parent'
);

RESET ROLE;
SET LOCAL ROLE authenticated;
SET LOCAL request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000111","role":"authenticated"}';
SELECT is(
  (SELECT count(id)::integer
   FROM public.business_branches
   WHERE business_id = ANY(current_setting('test.eah_branch_location_qa_ids')::uuid[])),
  0,
  'authenticated non-owners cannot read branches under QA/demo parents'
);
SELECT is(
  (SELECT count(id)::integer
   FROM public.business_locations
   WHERE business_id = ANY(current_setting('test.eah_branch_location_qa_ids')::uuid[])),
  0,
  'authenticated non-owners cannot read locations under QA/demo parents'
);
SELECT is(
  (SELECT count(id)::integer
   FROM public.business_branches
   WHERE business_id = current_setting('test.eah_branch_location_public_id')::uuid),
  1,
  'authenticated buyers retain branch reads for genuine public parents'
);
SELECT is(
  (SELECT count(id)::integer
   FROM public.business_locations
   WHERE business_id = current_setting('test.eah_branch_location_public_id')::uuid),
  1,
  'authenticated buyers retain location reads for genuine public parents'
);

SELECT * FROM finish();
ROLLBACK;
