-- RETIRED / DISABLED BY OWNER POLICY (2026-12-21): DO NOT EXECUTE.
-- The historical downgrade allows customer_profile_id IS NULL again.
-- This weakens order identity enforcement. Original SQL remains in Git history.
DO $eah_retired_rollback$
BEGIN
  RAISE EXCEPTION 'Retired EAH order-identity security downgrade; do not execute.';
END;
$eah_retired_rollback$;
