-- Regression coverage for initplan-based caller identity in audit/search RLS policies.
BEGIN;
SET LOCAL search_path TO extensions, public;

SELECT plan(4);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='audit_events'
      AND policyname='audit: admins read all'
      AND cmd='SELECT'
      AND qual ILIKE '%user_roles.user_id = ( SELECT auth.uid() AS uid)%'
      AND qual NOT ILIKE '%user_roles.user_id = auth.uid()%'
  ),
  'audit admin policy evaluates auth.uid through an initplan'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='audit_events'
      AND policyname='audit: user reads own'
      AND cmd='SELECT'
      AND qual ILIKE '%user_id = ( SELECT auth.uid() AS uid)%'
  ),
  'audit self-read policy evaluates auth.uid through an initplan'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='phone_search_log'
      AND policyname='phone_search_log: admins read all'
      AND cmd='SELECT'
      AND qual ILIKE '%user_roles.user_id = ( SELECT auth.uid() AS uid)%'
      AND qual NOT ILIKE '%user_roles.user_id = auth.uid()%'
  ),
  'phone-search admin policy evaluates auth.uid through an initplan'
);

SELECT ok(
  EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname='public' AND tablename='phone_search_log'
      AND policyname='phone_search_log: user reads own'
      AND cmd='SELECT'
      AND qual ILIKE '%searcher_id = ( SELECT auth.uid() AS uid)%'
  ),
  'phone-search self-read policy evaluates auth.uid through an initplan'
);

SELECT * FROM finish();
ROLLBACK;
