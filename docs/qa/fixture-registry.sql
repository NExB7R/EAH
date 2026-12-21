-- DISABLED BY OWNER POLICY (2026-12-19): DO NOT EXECUTE.
-- Historical SQL has been removed from the working tree. The original is retained in Git history.
-- Do not create QA activities, install a fixture registry, seed accounts, or perform fixture writes.
-- QA database backup/restore and a canonical schema baseline are not ready.

DO $eah_owner_policy$
BEGIN
  RAISE EXCEPTION 'EAH QA SQL is disabled by owner policy (2026-12-19).';
END;
$eah_owner_policy$;
