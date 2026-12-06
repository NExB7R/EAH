-- 2026-12-06 — reject anonymous/orphaned direct order inserts.
-- EAH does not implement guest checkout: application writes the authenticated
-- customer's own profile id. Keep the database boundary aligned with that contract.
-- Apply only on an isolated QA database first; production needs explicit approval.

BEGIN;

DROP POLICY IF EXISTS order_requests_customer_insert ON public.order_requests;

CREATE POLICY order_requests_customer_insert
ON public.order_requests
FOR INSERT
TO authenticated
WITH CHECK (
  customer_profile_id IS NOT NULL
  AND customer_profile_id = (SELECT auth.uid())
);

COMMENT ON POLICY order_requests_customer_insert ON public.order_requests IS
  'No guest checkout: registered users may insert only orders attributed to their own authenticated profile.';

COMMIT;
