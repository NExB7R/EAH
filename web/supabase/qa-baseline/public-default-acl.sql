-- QA-only bootstrap of least-privilege defaults for objects created by postgres.
-- Run only after the verified QA restore and manifest gate. This changes future defaults;
-- it does not revoke grants on existing objects.
--
-- IMPORTANT: the PUBLIC EXECUTE revoke is global for functions created by postgres,
-- across all schemas. Future private-schema/RLS helper functions must receive explicit
-- EXECUTE grants for every calling role in their reviewed schema/migration SQL.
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

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON FUNCTIONS FROM PUBLIC, anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO service_role;

-- A schema-specific REVOKE cannot remove PostgreSQL's global PUBLIC EXECUTE default.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres
  REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

DO $verify$
DECLARE
  v_privileges text[];
  v_global_function_acl aclitem[];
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

  SELECT array_agg(acl.privilege_type ORDER BY acl.privilege_type)
  INTO v_privileges
  FROM pg_catalog.pg_default_acl AS d
  CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
  WHERE d.defaclrole = 'postgres'::regrole
    AND d.defaclnamespace = 'public'::regnamespace
    AND d.defaclobjtype = 'f'
    AND acl.grantee = 'service_role'::regrole;

  IF coalesce(v_privileges, ARRAY[]::text[])
    IS DISTINCT FROM ARRAY['EXECUTE']::text[] THEN
    RAISE EXCEPTION 'Unexpected service_role default function privileges: %', v_privileges;
  END IF;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 'public'::regnamespace
      AND d.defaclobjtype IN ('r', 'S', 'f')
      AND (
        acl.grantee = 0
        OR acl.grantee IN ('anon'::regrole, 'authenticated'::regrole)
      )
  ) THEN
    RAISE EXCEPTION 'Browser/PUBLIC privileges remain in postgres public-schema default ACLs';
  END IF;

  SELECT coalesce(
    (
      SELECT d.defaclacl
      FROM pg_catalog.pg_default_acl AS d
      WHERE d.defaclrole = 'postgres'::regrole
        AND d.defaclnamespace = 0
        AND d.defaclobjtype = 'f'
    ),
    pg_catalog.acldefault('f', 'postgres'::regrole)
  )
  INTO v_global_function_acl;

  IF EXISTS (
    SELECT 1
    FROM pg_catalog.aclexplode(v_global_function_acl) AS acl
    WHERE acl.grantee = 0
      AND acl.privilege_type = 'EXECUTE'
  ) THEN
    RAISE EXCEPTION 'Global postgres function defaults still grant EXECUTE to PUBLIC';
  END IF;
END
$verify$;

COMMIT;
