-- Least-privilege verification for the three source-only QA hardening migrations.
-- Every assertion is catalog-only. The enclosing transaction is rolled back.
BEGIN;
SET LOCAL search_path TO extensions, public;
SELECT plan(15);

SELECT ok(to_regclass('private.phone_search_hmac_keys') IS NOT NULL,
  'the private phone HMAC key table exists');

SELECT ok(
  (SELECT relrowsecurity AND NOT relforcerowsecurity FROM pg_catalog.pg_class
   WHERE oid = 'private.phone_search_hmac_keys'::regclass),
  'the private phone HMAC key table has RLS enabled without FORCE RLS'
);

SELECT is(
  (SELECT count(*)::integer FROM pg_catalog.pg_policies
   WHERE schemaname = 'private' AND tablename = 'phone_search_hmac_keys'),
  0, 'the private phone HMAC key table has no browser policies'
);

SELECT ok(
  NOT has_table_privilege('anon', 'private.phone_search_hmac_keys', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'private.phone_search_hmac_keys', 'SELECT')
  AND NOT has_table_privilege('service_role', 'private.phone_search_hmac_keys', 'SELECT'),
  'the HMAC key table is not directly readable by API roles'
);

SELECT ok(to_regclass('public.system_health_runs') IS NOT NULL,
  'the data-minimized health run history table exists');

SELECT ok(
  (SELECT relrowsecurity AND NOT relforcerowsecurity FROM pg_catalog.pg_class
   WHERE oid = 'public.system_health_runs'::regclass),
  'health run history has RLS enabled without FORCE RLS'
);

SELECT ok(
  NOT has_table_privilege('anon', 'public.system_health_runs', 'SELECT')
  AND NOT has_table_privilege('anon', 'public.system_health_runs', 'INSERT')
  AND NOT has_table_privilege('authenticated', 'public.system_health_runs', 'SELECT')
  AND NOT has_table_privilege('authenticated', 'public.system_health_runs', 'INSERT')
  AND has_table_privilege('service_role', 'public.system_health_runs', 'SELECT')
  AND has_table_privilege('service_role', 'public.system_health_runs', 'INSERT')
  AND NOT has_table_privilege('service_role', 'public.system_health_runs', 'UPDATE')
  AND NOT has_table_privilege('service_role', 'public.system_health_runs', 'DELETE'),
  'health run history allows only server SELECT and INSERT'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class AS relation
    JOIN pg_catalog.pg_namespace AS relation_schema ON relation_schema.oid = relation.relnamespace
    WHERE relation_schema.nspname = 'public' AND relation.relkind IN ('r', 'p')
      AND (
        has_table_privilege('anon', relation.oid, 'MAINTAIN')
        OR has_table_privilege('anon', relation.oid, 'TRUNCATE')
        OR has_table_privilege('anon', relation.oid, 'TRIGGER')
        OR has_table_privilege('anon', relation.oid, 'REFERENCES')
        OR has_table_privilege('authenticated', relation.oid, 'MAINTAIN')
        OR has_table_privilege('authenticated', relation.oid, 'TRUNCATE')
        OR has_table_privilege('authenticated', relation.oid, 'TRIGGER')
        OR has_table_privilege('authenticated', relation.oid, 'REFERENCES')
        OR has_table_privilege('service_role', relation.oid, 'MAINTAIN')
        OR has_table_privilege('service_role', relation.oid, 'TRUNCATE')
        OR has_table_privilege('service_role', relation.oid, 'TRIGGER')
        OR has_table_privilege('service_role', relation.oid, 'REFERENCES')
      )
  ), 'browser and service API roles have no elevated table-maintenance privileges'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_class AS relation
    JOIN pg_catalog.pg_namespace AS relation_schema ON relation_schema.oid = relation.relnamespace
    WHERE relation_schema.nspname = 'public' AND relation.relkind IN ('r', 'p')
      AND (
        has_any_column_privilege('anon', relation.oid, 'REFERENCES')
        OR has_any_column_privilege('authenticated', relation.oid, 'REFERENCES')
        OR has_any_column_privilege('service_role', relation.oid, 'REFERENCES')
      )
  ), 'browser and service API roles have no column-level REFERENCES privileges'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclobjtype IN ('r', 'S')
      AND (d.defaclnamespace = 0 OR d.defaclnamespace = 'public'::regnamespace)
      AND CASE WHEN acl.grantee = 0 THEN true
        ELSE pg_catalog.pg_has_role('anon', acl.grantee, 'USAGE')
          OR pg_catalog.pg_has_role('authenticated', acl.grantee, 'USAGE') END
  ), 'future tables and sequences are not granted to PUBLIC or browser roles'
);

SELECT is(
  coalesce((
    SELECT array_agg(DISTINCT acl.privilege_type ORDER BY acl.privilege_type)
    FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 'public'::regnamespace
      AND d.defaclobjtype = 'r'
      AND acl.grantee = 'service_role'::regrole
  ), ARRAY[]::text[]),
  ARRAY['DELETE', 'INSERT', 'SELECT', 'UPDATE']::text[],
  'postgres-created public tables grant only normal DML to service_role'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 0 AND d.defaclobjtype IN ('r', 'S')
      AND CASE WHEN acl.grantee = 0 THEN true
        ELSE pg_catalog.pg_has_role('service_role', acl.grantee, 'USAGE') END
  ), 'global postgres table and sequence defaults do not grant API privileges'
);

SELECT is(
  coalesce((
    SELECT array_agg(DISTINCT acl.privilege_type ORDER BY acl.privilege_type)
    FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 'public'::regnamespace
      AND d.defaclobjtype = 'S'
      AND acl.grantee = 'service_role'::regrole
  ), ARRAY[]::text[]),
  ARRAY['SELECT', 'UPDATE', 'USAGE']::text[],
  'postgres-created public sequences grant only USAGE/SELECT/UPDATE to service_role'
);

SELECT ok(
  NOT EXISTS (
    SELECT 1 FROM pg_catalog.pg_default_acl AS d
    CROSS JOIN LATERAL pg_catalog.aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclnamespace = 'public'::regnamespace
      AND d.defaclobjtype = 'S'
      AND CASE WHEN acl.grantee = 0 THEN true
        ELSE pg_catalog.pg_has_role('anon', acl.grantee, 'USAGE')
          OR pg_catalog.pg_has_role('authenticated', acl.grantee, 'USAGE') END
  ), 'future public sequences are not granted to PUBLIC or browser roles'
);

SELECT is(
  (SELECT count(*)::integer FROM pg_catalog.pg_policies
   WHERE schemaname = 'public' AND tablename = 'system_health_runs'),
  0, 'health run history has no browser-accessible RLS policies'
);

SELECT * FROM finish();
ROLLBACK;
