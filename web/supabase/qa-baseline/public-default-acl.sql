-- QA-only bootstrap of least-privilege defaults for objects created by postgres.
-- Run only after the verified QA restore and manifest gate. This changes future defaults;
-- it does not revoke grants on existing objects.
--
-- Function EXECUTE defaults are deliberately left unchanged until the complete
-- private-schema/RLS helper grant inventory has been reconciled. PostgreSQL's global
-- PUBLIC EXECUTE default would otherwise affect every postgres-created function.
-- No existing Storage objects or supabase_admin-owned defaults are modified.
BEGIN;
SET LOCAL lock_timeout = '5s';
SET LOCAL statement_timeout = '30s';

DO $preflight$
BEGIN
  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION 'QA default ACL bootstrap requires the postgres owner role';
  END IF;

  IF current_setting('server_version_num')::integer < 170000
    OR current_setting('server_version_num')::integer >= 180000 THEN
    RAISE EXCEPTION 'QA default ACL bootstrap requires PostgreSQL 17';
  END IF;

  IF to_regnamespace('public') IS NULL THEN
    RAISE EXCEPTION 'The public schema is missing';
  END IF;
END
$preflight$;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO service_role;

DO $verify$
DECLARE
  v_privileges text[];
BEGIN
  SELECT array_agg(acl.privilege_type ORDER BY acl.privilege_type)
  INTO v_privileges
  FROM pg_catalog.pg_default_acl AS d
  CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
  WHERE d.defaclrole = 'postgres'::regrole
    AND d.defaclnamespace = 'public'::regnamespace
    AND d.defaclobjtype = 'r'
    AND acl.grantee = 'service_role'::regrole;

  IF coalesce(v_privileges, ARRAY[]::text[])
    IS DISTINCT FROM ARRAY['DELETE', 'INSERT', 'SELECT', 'UPDATE']::text[] THEN
    RAISE EXCEPTION 'Unexpected service_role default table privileges: %', v_privileges;
  END IF;

  SELECT array_agg(acl.privilege_type ORDER BY acl.privilege_type)
  INTO v_privileges
  FROM pg_catalog.pg_default_acl AS d
  CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
  WHERE d.defaclrole = 'postgres'::regrole
    AND d.defaclnamespace = 'public'::regnamespace
    AND d.defaclobjtype = 'S'
    AND acl.grantee = 'service_role'::regrole;

  IF coalesce(v_privileges, ARRAY[]::text[])
    IS DISTINCT FROM ARRAY['SELECT', 'UPDATE', 'USAGE']::text[] THEN
    RAISE EXCEPTION 'Unexpected service_role default sequence privileges: %', v_privileges;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND (d.defaclnamespace = 0 OR d.defaclnamespace = 'public'::regnamespace)
      AND d.defaclobjtype IN ('r', 'S')
      AND CASE
        WHEN acl.grantee = 0 THEN true
        ELSE pg_catalog.pg_has_role('anon', acl.grantee, 'USAGE')
          OR pg_catalog.pg_has_role('authenticated', acl.grantee, 'USAGE')
      END
  ) THEN
    RAISE EXCEPTION 'Browser/PUBLIC privileges remain in postgres public-schema table or sequence defaults';
  END IF;
END
$verify$;

COMMIT;
