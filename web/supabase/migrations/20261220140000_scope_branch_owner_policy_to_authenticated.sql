-- The legacy FOR ALL owner policy must not also run for anon during SELECT.
-- Public branch visibility is handled only by branches_public_read, which checks
-- the published/non-QA parent helper. Keep owner/admin reads and writes for
-- authenticated sessions.
-- Apply only to isolated QA after backup/restore and canonical baseline review.
BEGIN;

DROP POLICY IF EXISTS branches_owner_write ON public.business_branches;

CREATE POLICY branches_owner_write
  ON public.business_branches
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1
      FROM public.businesses AS business_row
      WHERE business_row.id = business_branches.business_id
        AND business_row.owner_profile_id = (SELECT auth.uid())
    )
    OR (SELECT private.is_admin())
  )
  WITH CHECK (
    EXISTS (
      SELECT 1
      FROM public.businesses AS business_row
      WHERE business_row.id = business_branches.business_id
        AND business_row.owner_profile_id = (SELECT auth.uid())
    )
    OR (SELECT private.is_admin())
  );

COMMIT;
