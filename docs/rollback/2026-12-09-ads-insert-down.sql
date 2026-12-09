-- EAH-003 rollback — يعيد ads_insert إلى النسخة القديمة (2026-10-29)
-- الاستخدام: Supabase SQL Editor → Run

DROP POLICY IF EXISTS ads_insert ON public.ads;
CREATE POLICY ads_insert
ON public.ads
FOR INSERT
TO authenticated
WITH CHECK (
  owner_profile_id = (SELECT auth.uid())
  AND status = 'pending'
  AND rejected_reason IS NULL
  AND business_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.businesses AS owned_business
    WHERE owned_business.id = public.ads.business_id
      AND owned_business.owner_profile_id = (SELECT auth.uid())
  )
);

COMMENT ON POLICY ads_insert ON public.ads IS
  'Rollback to 2026-10-29 — owners may insert pending ads for their own activity.';
