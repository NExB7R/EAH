-- Guard against anonymous/orphaned direct PostgREST order inserts.
-- Run only on an isolated QA database after applying the paired migration.
BEGIN;

SELECT plan(4);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'order_requests'
      AND policyname = 'order_requests_customer_insert'
      AND cmd = 'INSERT'
  ),
  'customer insert policy exists'
);

SELECT ok(
  (
    SELECT with_check LIKE '%customer_profile_id%'
       AND with_check LIKE '%auth.uid%'
       AND with_check LIKE '%IS NOT NULL%'
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'order_requests'
      AND policyname = 'order_requests_customer_insert'
      AND cmd = 'INSERT'
  ),
  'customer insert policy requires a non-null authenticated profile id'
);

SELECT ok(
  (
    SELECT position('OR customer_profile_id IS NULL' IN upper(with_check)) = 0
       AND position('OR (customer_profile_id IS NULL' IN upper(with_check)) = 0
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'order_requests'
      AND policyname = 'order_requests_customer_insert'
      AND cmd = 'INSERT'
  ),
  'customer insert policy does not retain the previous NULL allowance'
);

SELECT ok(
  (
    SELECT with_check LIKE '%customer_profile_id =%'
       AND with_check LIKE '%auth.uid%'
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'order_requests'
      AND policyname = 'order_requests_customer_insert'
      AND cmd = 'INSERT'
  ),
  'customer identity is bound to the current authenticated user'
);

SELECT * FROM finish();

ROLLBACK;
