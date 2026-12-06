-- 2026-12-06 — allow explicit rejection state for custom business types.
-- Apply only to an isolated QA database first. Do not apply to production
-- until the existing constraint/catalogue and all dependent records are reviewed.
BEGIN;

ALTER TABLE public.businesses
  DROP CONSTRAINT IF EXISTS businesses_business_type_status_check;

ALTER TABLE public.businesses
  ADD CONSTRAINT businesses_business_type_status_check
  CHECK (
    business_type_status IS NULL
    OR business_type_status IN ('approved', 'pending', 'rejected')
  ) NOT VALID;

ALTER TABLE public.businesses
  VALIDATE CONSTRAINT businesses_business_type_status_check;

COMMENT ON CONSTRAINT businesses_business_type_status_check ON public.businesses
  IS 'Custom business type moderation states supported by the application: approved, pending, rejected.';

COMMIT;
