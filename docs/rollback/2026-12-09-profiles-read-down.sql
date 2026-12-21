-- RETIRED / DISABLED BY OWNER POLICY (2026-12-21): DO NOT EXECUTE.
-- The historical downgrade restores authenticated profiles SELECT with USING (true).
-- This exposes other users' profile rows. Original SQL remains in Git history only.
DO $eah_retired_rollback$
BEGIN
  RAISE EXCEPTION 'Retired EAH profile-read security downgrade; do not execute.';
END;
$eah_retired_rollback$;
