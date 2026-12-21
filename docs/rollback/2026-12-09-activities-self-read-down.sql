-- RETIRED / DISABLED BY OWNER POLICY (2026-12-21): DO NOT EXECUTE.
-- The historical downgrade recreates public activity reads with USING (true).
-- That weakens account isolation. Its original SQL remains in Git history only.
DO $eah_retired_rollback$
BEGIN
  RAISE EXCEPTION 'Retired EAH activity-read security downgrade; do not execute.';
END;
$eah_retired_rollback$;
