-- 2026-12-06 — require the platform merchant role for seller-created ads.
-- The application Server Action checks role + ownership, but direct PostgREST
-- writes must enforce the same rule at the database boundary.
-- Apply only after isolated QA validation; do not apply directly to production.

DROP POLICY IF EXISTS ads_insert ON public.ads;
CREATE POLICY ads_insert
ON public.ads
FOR INSERT
TO authenticated
WITH CHECK (
  (SELECT public.auth_is_admin())
  OR (
    owner_profile_id = (SELECT auth.uid())
    AND status = 'pending'
    AND rejected_reason IS NULL
    AND business_id IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.businesses AS owned_business
      WHERE owned_business.id = public.ads.business_id
        AND owned_business.owner_profile_id = (SELECT auth.uid())
    )
    AND EXISTS (
      SELECT 1
      FROM public.user_roles AS owner_role
      WHERE owner_role.user_id = (SELECT auth.uid())
        AND owner_role.role = 'merchant'
    )
  )
);

COMMENT ON POLICY ads_insert ON public.ads IS
  'Platform admins may create ads. Sellers may insert only pending ads for their own activity and only while their stored platform role is merchant.';
