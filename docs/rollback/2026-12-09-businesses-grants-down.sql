-- RETIRED / DISABLED BY OWNER POLICY (2026-12-21): DO NOT EXECUTE.
-- The historical downgrade grants broad businesses SELECT to anon/authenticated,
-- reopening the direct-read exposure. Original SQL remains in Git history only.
DO $eah_retired_rollback$
BEGIN
  RAISE EXCEPTION 'Retired EAH business-read grant downgrade; do not execute.';
END;
$eah_retired_rollback$;
