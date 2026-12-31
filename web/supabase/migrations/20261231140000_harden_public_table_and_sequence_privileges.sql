-- Remove elevated browser/server table-maintenance privileges from public objects.
-- Preserve service_role application DML and restore only its documented least-
-- privilege defaults for future tables/sequences. Supabase-managed
-- supabase_admin defaults are intentionally out of scope and are never altered.

BEGIN;

DO $preflight$
BEGIN
  IF NOT EXISTS (
       SELECT 1 FROM pg_catalog.pg_roles
       WHERE rolname = current_user AND rolsuper
     )
     AND NOT pg_catalog.pg_has_role(current_user, 'postgres', 'MEMBER') THEN
    RAISE EXCEPTION
      'public_acl_hardening_requires_postgres_privileges: run as a superuser or member of postgres.';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_namespace
    WHERE nspname = 'public'
  ) THEN
    RAISE EXCEPTION 'public_schema_missing: refusing to change default privileges.';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'anon')
     OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'authenticated')
     OR NOT EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname = 'service_role') THEN
    RAISE EXCEPTION
      'supabase_api_roles_missing: expected anon, authenticated and service_role roles.';
  END IF;

  -- A schema-specific revoke cannot cancel a grant inherited from the global
  -- default ACL. Stop rather than pretend the public-only fix is comprehensive.
  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_default_acl AS default_acl
    CROSS JOIN LATERAL pg_catalog.aclexplode(default_acl.defaclacl)
      AS expanded_acl(grantor, grantee, privilege_type, is_grantable)
    WHERE default_acl.defaclrole = 'postgres'::regrole
      AND default_acl.defaclnamespace = 0
      AND default_acl.defaclobjtype IN ('r', 'S')
      AND (
        expanded_acl.grantee = 0
        OR (
          expanded_acl.grantee <> 0
          AND (
            pg_catalog.pg_has_role('anon', expanded_acl.grantee, 'USAGE')
            OR pg_catalog.pg_has_role('authenticated', expanded_acl.grantee, 'USAGE')
            OR pg_catalog.pg_has_role('service_role', expanded_acl.grantee, 'USAGE')
          )
        )
      )
  ) THEN
    RAISE EXCEPTION
      'global_default_acl_requires_review: found postgres-wide table/sequence defaults; public-only remediation would be incomplete.';
  END IF;
END;
$preflight$;

-- Remove only privileges that browser sessions and the application API do not
-- need. Ordinary SELECT/INSERT/UPDATE/DELETE grants are deliberately untouched.
REVOKE MAINTAIN, TRIGGER, TRUNCATE, REFERENCES
  ON ALL TABLES IN SCHEMA public
  FROM PUBLIC, anon, authenticated, service_role;

-- Column-level REFERENCES ACLs are separate from relation ACLs. Revoke only
-- those effective for browser/API roles or PUBLIC, including inherited roles.
DO $revoke_column_references$
DECLARE
  item record;
BEGIN
  FOR item IN
    SELECT DISTINCT
      namespace.nspname AS schema_name,
      relation.relname AS table_name,
      attribute.attname AS column_name,
      CASE
        WHEN acl.grantee = 0 THEN 'PUBLIC'
        ELSE pg_catalog.quote_ident(grantee.rolname)
      END AS grantee_sql
    FROM pg_catalog.pg_attribute AS attribute
    JOIN pg_catalog.pg_class AS relation
      ON relation.oid = attribute.attrelid
    JOIN pg_catalog.pg_namespace AS namespace
      ON namespace.oid = relation.relnamespace
    CROSS JOIN LATERAL pg_catalog.aclexplode(attribute.attacl) AS acl
    LEFT JOIN pg_catalog.pg_roles AS grantee
      ON grantee.oid = acl.grantee
    WHERE namespace.nspname = 'public'
      AND relation.relkind IN ('r', 'p')
      AND attribute.attnum > 0
      AND NOT attribute.attisdropped
      AND acl.privilege_type = 'REFERENCES'
      AND (
        acl.grantee = 0
        OR pg_catalog.pg_has_role('anon', acl.grantee, 'USAGE')
        OR pg_catalog.pg_has_role('authenticated', acl.grantee, 'USAGE')
        OR pg_catalog.pg_has_role('service_role', acl.grantee, 'USAGE')
      )
  LOOP
    EXECUTE format(
      'REVOKE REFERENCES (%I) ON TABLE %I.%I FROM %s',
      item.column_name,
      item.schema_name,
      item.table_name,
      item.grantee_sql
    );
  END LOOP;
END;
$revoke_column_references$;

-- Correct future public tables created by postgres. Supabase-managed
-- supabase_admin default ACLs are not changed by this migration.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO service_role;

-- Future sequences are server-side implementation details. Only the service
-- role receives the standard sequence access needed for server-side inserts.
ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM PUBLIC, anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO service_role;

DO $verify$
DECLARE
  v_browser_default_privileges boolean;
  v_service_table_privileges text[];
  v_service_sequence_privileges text[];
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_catalog.pg_class AS relation
    JOIN pg_catalog.pg_namespace AS relation_schema
      ON relation_schema.oid = relation.relnamespace
    WHERE relation_schema.nspname = 'public'
      AND relation.relkind IN ('r', 'p')
      AND (
        has_table_privilege('anon', relation.oid, 'MAINTAIN')
        OR has_table_privilege('anon', relation.oid, 'TRIGGER')
        OR has_table_privilege('anon', relation.oid, 'TRUNCATE')
        OR has_table_privilege('anon', relation.oid, 'REFERENCES')
        OR has_table_privilege('authenticated', relation.oid, 'MAINTAIN')
        OR has_table_privilege('authenticated', relation.oid, 'TRIGGER')
        OR has_table_privilege('authenticated', relation.oid, 'TRUNCATE')
        OR has_table_privilege('authenticated', relation.oid, 'REFERENCES')
        OR has_table_privilege('service_role', relation.oid, 'MAINTAIN')
        OR has_table_privilege('service_role', relation.oid, 'TRIGGER')
        OR has_table_privilege('service_role', relation.oid, 'TRUNCATE')
        OR has_table_privilege('service_role', relation.oid, 'REFERENCES')
        -- REFERENCES can be granted at column scope; table ACL checks alone
        -- do not prove those independent grants were removed.
        OR has_any_column_privilege('anon', relation.oid, 'REFERENCES')
        OR has_any_column_privilege('authenticated', relation.oid, 'REFERENCES')
        OR has_any_column_privilege('service_role', relation.oid, 'REFERENCES')
      )
  ) THEN
    RAISE EXCEPTION
      'public_table_acl_verification_failed: an elevated table privilege remains effective.';
  END IF;

  SELECT EXISTS (
    SELECT 1
    FROM pg_catalog.pg_default_acl AS default_acl
    JOIN pg_catalog.pg_roles AS creator
      ON creator.oid = default_acl.defaclrole
    LEFT JOIN pg_catalog.pg_namespace AS default_schema
      ON default_schema.oid = default_acl.defaclnamespace
    CROSS JOIN LATERAL pg_catalog.aclexplode(default_acl.defaclacl)
      AS expanded_acl(grantor, grantee, privilege_type, is_grantable)
    WHERE creator.rolname = 'postgres'
      AND default_acl.defaclobjtype IN ('r', 'S')
      AND (
        default_acl.defaclnamespace = 0
        OR default_schema.nspname = 'public'
      )
      AND CASE
        WHEN expanded_acl.grantee = 0 THEN true
        ELSE pg_catalog.pg_has_role('anon', expanded_acl.grantee, 'USAGE')
          OR pg_catalog.pg_has_role('authenticated', expanded_acl.grantee, 'USAGE')
      END
  )
  INTO v_browser_default_privileges;

  IF v_browser_default_privileges THEN
    RAISE EXCEPTION
      'public_default_acl_verification_failed: postgres still grants future public table/sequence privileges to browser roles or PUBLIC.';
  END IF;

  SELECT coalesce(array_agg(DISTINCT expanded_acl.privilege_type ORDER BY expanded_acl.privilege_type), ARRAY[]::text[])
    INTO v_service_table_privileges
  FROM pg_catalog.pg_default_acl AS default_acl
  CROSS JOIN LATERAL pg_catalog.aclexplode(default_acl.defaclacl)
    AS expanded_acl(grantor, grantee, privilege_type, is_grantable)
  WHERE default_acl.defaclrole = 'postgres'::regrole
    AND default_acl.defaclnamespace = 'public'::regnamespace
    AND default_acl.defaclobjtype = 'r'
    AND expanded_acl.grantee <> 0
    AND (
      expanded_acl.grantee = 'service_role'::regrole
      OR pg_catalog.pg_has_role('service_role', expanded_acl.grantee, 'USAGE')
    );

  IF v_service_table_privileges IS DISTINCT FROM ARRAY['DELETE', 'INSERT', 'SELECT', 'UPDATE']::text[] THEN
    RAISE EXCEPTION
      'service_role_table_default_verification_failed: expected DML-only defaults, got %.',
      v_service_table_privileges;
  END IF;

  SELECT coalesce(array_agg(DISTINCT expanded_acl.privilege_type ORDER BY expanded_acl.privilege_type), ARRAY[]::text[])
    INTO v_service_sequence_privileges
  FROM pg_catalog.pg_default_acl AS default_acl
  CROSS JOIN LATERAL pg_catalog.aclexplode(default_acl.defaclacl)
    AS expanded_acl(grantor, grantee, privilege_type, is_grantable)
  WHERE default_acl.defaclrole = 'postgres'::regrole
    AND default_acl.defaclnamespace = 'public'::regnamespace
    AND default_acl.defaclobjtype = 'S'
    AND expanded_acl.grantee <> 0
    AND (
      expanded_acl.grantee = 'service_role'::regrole
      OR pg_catalog.pg_has_role('service_role', expanded_acl.grantee, 'USAGE')
    );

  IF v_service_sequence_privileges IS DISTINCT FROM ARRAY['SELECT', 'UPDATE', 'USAGE']::text[] THEN
    RAISE EXCEPTION
      'service_role_sequence_default_verification_failed: expected USAGE/SELECT/UPDATE defaults, got %.',
      v_service_sequence_privileges;
  END IF;
END;
$verify$;

COMMIT;
