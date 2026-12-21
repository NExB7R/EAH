-- RETIRED / ONE-OFF HISTORICAL DATA OPERATION (2026-12-21): DO NOT EXECUTE.
-- The original script normalized existing profile phone values and inserted a
-- fixed customer role for a test account. Neither operation is a clean-install
-- bootstrap; the data update is not safe to replay and the test identity is
-- prohibited by the current no-synthetic-data policy.
-- Original SQL is retained in Git history only. Applied state is not inferred.

DO $eah_retired_oneoff$
BEGIN
  RAISE EXCEPTION 'Retired one-off profile normalization and fixed test-role insert; do not replay.';
END;
$eah_retired_oneoff$;
