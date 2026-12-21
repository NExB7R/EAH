-- RETIRED / DISABLED BY OWNER POLICY (2026-12-21): DO NOT EXECUTE.
-- This historical check requires synthetic Auth users, demo businesses, orders,
-- and reviews. Those records are prohibited and must not be recreated.
-- The original read-only check is retained in Git history for historical context.
-- It is not a current release gate and its output must not be used to approve launch.

DO $eah_retired_verification$
BEGIN
  RAISE EXCEPTION 'Retired EAH launch verification depends on prohibited synthetic data; do not execute.';
END;
$eah_retired_verification$;
