-- EAH-005 rollback — يعيد السياسة القديمة (تسمح بـ customer_profile_id IS NULL)
-- ⚠️ تحذير: هذا يعيد ثغرة الطلبات المجهولة. استخدمه فقط للتشخيص الطارئ.

BEGIN;

DROP POLICY IF EXISTS order_requests_customer_insert ON public.order_requests;

CREATE POLICY order_requests_customer_insert
ON public.order_requests
FOR INSERT
TO authenticated
WITH CHECK (
  (customer_profile_id = (SELECT auth.uid()))
  OR (customer_profile_id IS NULL)
);

COMMIT;
