-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- Historical SQL has been removed from the working tree. The original is retained in Git history.
-- Synthetic users, activities, offers, ads and test records must not be created or cleaned in any database.

DO $eah_owner_policy$
BEGIN
  RAISE EXCEPTION 'EAH historical seed or cleanup SQL is disabled by owner policy (2026-12-19).';
END;
$eah_owner_policy$;
