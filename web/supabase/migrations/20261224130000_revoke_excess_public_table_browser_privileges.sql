-- Remove browser-role privileges that bypass row-level policies or exceed client needs.
-- Preserve the existing SELECT/INSERT/UPDATE/DELETE grants used by application flows.
-- Default privileges for future objects are handled by qa-baseline/public-default-acl.sql.

BEGIN;

REVOKE MAINTAIN, TRUNCATE, TRIGGER, REFERENCES
  ON ALL TABLES IN SCHEMA public
  FROM PUBLIC, anon, authenticated;

COMMIT;
