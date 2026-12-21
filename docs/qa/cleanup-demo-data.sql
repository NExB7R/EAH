-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- This historical cleanup targeted test/demo activities. The owner prohibits
-- creating or deleting synthetic QA data until a reviewed, owner-approved
-- inventory and preservation/retention plan exists. No database should run this.
-- Original implementation retained in Git history.

DO $eah_owner_policy$
BEGIN
  RAISE EXCEPTION 'EAH demo/QA cleanup SQL is disabled by owner policy (2026-12-19).';
END;
$eah_owner_policy$;
