-- ARCHIVED ONE-OFF CLEANUP DRAFT — DO NOT EXECUTE
--
-- This file once contained direct DELETE statements for historical demo rows.
-- It is not a Supabase migration and has no verified applied-state evidence.
-- It has been made fail-closed to prevent accidental execution from a public
-- repository checkout or a copied SQL snippet.
--
-- Production and QA cleanup must use the current dated inventory, a verified
-- backup/restore path, exact target verification and explicit owner approval.
-- Do not reconstruct the old record list from Git history.

DO $eah_archived_cleanup$
BEGIN
  RAISE EXCEPTION
    'This historical cleanup draft is archived and intentionally disabled. Use the current approved operations runbook.';
END
$eah_archived_cleanup$;
