-- Regression test for the custom business type status constraint.
-- Run only on a dedicated non-production database after the paired migration.
BEGIN;

SELECT plan(4);

SELECT ok(
  EXISTS (
    SELECT 1
    FROM pg_constraint c
    WHERE c.conrelid = 'public.businesses'::regclass
      AND c.conname = 'businesses_business_type_status_check'
      AND c.contype = 'c'
  ),
  'business type moderation check constraint exists'
);

SELECT ok(
  (
    SELECT pg_get_constraintdef(c.oid) LIKE '%approved%'
       AND pg_get_constraintdef(c.oid) LIKE '%pending%'
       AND pg_get_constraintdef(c.oid) LIKE '%rejected%'
    FROM pg_constraint c
    WHERE c.conrelid = 'public.businesses'::regclass
      AND c.conname = 'businesses_business_type_status_check'
      AND c.contype = 'c'
  ),
  'business type moderation constraint accepts all three application states'
);

SELECT is(
  (
    SELECT c.convalidated
    FROM pg_constraint c
    WHERE c.conrelid = 'public.businesses'::regclass
      AND c.conname = 'businesses_business_type_status_check'
      AND c.contype = 'c'
  ),
  true,
  'business type moderation constraint is validated'
);

SELECT is(
  (
    SELECT count(*)::integer
    FROM public.businesses
    WHERE business_type_status IS NOT NULL
      AND business_type_status NOT IN ('approved', 'pending', 'rejected')
  ),
  0,
  'no business has an unsupported custom type status'
);

SELECT * FROM finish();

ROLLBACK;
