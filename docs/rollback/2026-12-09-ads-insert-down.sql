-- RETIRED / DISABLED BY OWNER POLICY (2026-12-21): DO NOT EXECUTE.
-- The historical downgrade restores the older ads INSERT policy.
-- Its behavior is not an approved recovery path. Original SQL remains in Git history.
DO $eah_retired_rollback$
BEGIN
  RAISE EXCEPTION 'Retired EAH ads-policy downgrade; do not execute.';
END;
$eah_retired_rollback$;
