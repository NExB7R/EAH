# EAH QA — Default table and sequence ACL remediation runbook

**Status:** Prepared for owner review only. **Not executed.**  
**Target:** Isolated Supabase QA project `eah-qa`, ref `qtuiklyvlboazwcgyvoz`.  
**Never apply this procedure to Production** (`npmpiivmdksdirrumbmt`).

## 1. Why this is required

The read-only QA catalog audit on 24 December 2026 found unsafe `postgres`-owned default table and sequence privileges in the `public` scope. Browser roles `anon` and `authenticated` receive privileges automatically on future tables and sequences. The trusted server role `service_role` also has direct default privileges.

The current QA application schemas are empty: no EAH application base tables and no recorded application migrations. The encrypted backup passed integrity verification, but the remote PostgreSQL 17 restore drill is **NOT VERIFIED**. Therefore this is a pre-bootstrap prerequisite, not permission to create the application schema.

PR #114 merged a fail-closed, read-only preflight in `web/scripts/verify-qa-schema-baseline.mjs`. Before schema DDL, it checks postgres-owned global or `public` defaults for tables, sequences and functions; it blocks browser-role/PUBLIC grants and fails closed if the catalog query cannot be read. The function check also recognizes PostgreSQL's implicit global `PUBLIC EXECUTE` default when no explicit global ACL row exists. PR #114 does not change any database privileges.

**Separate function-default blocker — table/sequence correction is not sufficient.** PR #114's verifier checks function defaults (`defaclobjtype = 'f'`) and treats PostgreSQL's implicit global `PUBLIC EXECUTE` default as unsafe even when no explicit global row exists in `pg_default_acl`. The table/sequence SQL below does not remove `PUBLIC EXECUTE` on functions. Completing Sections 3–4 therefore still leaves the normal read-only verifier blocked before schema DDL. The complete private/RLS helper and RPC signature inventory, intended caller grants, and a separately reviewed function-default remediation must be completed first. Do not mark the schema baseline `VERIFIED` or dispatch QA DDL based only on the table/sequence correction.

## 2. Preconditions — all must be true

- The Supabase dashboard and database URL have been independently confirmed to target QA ref `qtuiklyvlboazwcgyvoz`, never Production.
- The encrypted QA backup is available, its checksum is verified, and the remote PostgreSQL 17 restore drill is completed and recorded.
- The operator is connected as the intended owner role `postgres`; the connection must fail closed if it is not.
- The owner explicitly approves this exact QA-only default-ACL correction.
- No schema bootstrap, migration, pgTAP extension, seed, Auth, Storage or application data operation is bundled with this change.

Do not proceed while any precondition is missing. Do not put a database URL, password or credential in a PR, issue or log.

## 3. Intended correction — review before execution

Run this only in a QA SQL session after the preconditions and explicit approval above. It removes default table and sequence privileges granted to browser roles and `PUBLIC` by the `postgres` role, both globally and for `public`.

```sql
BEGIN;

DO $guard$
BEGIN
  IF current_user <> 'postgres' THEN
    RAISE EXCEPTION 'Refusing QA default-ACL correction: expected current_user=postgres, got %', current_user;
  END IF;
END;
$guard$;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres
  REVOKE ALL ON TABLES FROM anon, authenticated, PUBLIC;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON TABLES FROM anon, authenticated, PUBLIC;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres
  REVOKE ALL ON SEQUENCES FROM anon, authenticated, PUBLIC;

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public
  REVOKE ALL ON SEQUENCES FROM anon, authenticated, PUBLIC;

-- Stop and roll back if a browser role still inherits any global/public
-- table or sequence default privilege through a custom role.
DO $verify$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_default_acl AS d
    CROSS JOIN LATERAL aclexplode(d.defaclacl) AS acl
    WHERE d.defaclrole = 'postgres'::regrole
      AND d.defaclobjtype IN ('r', 'S')
      AND (d.defaclnamespace = 0 OR d.defaclnamespace = 'public'::regnamespace)
      AND CASE
        WHEN acl.grantee = 0 THEN true
        ELSE pg_has_role('anon', acl.grantee, 'USAGE')
          OR pg_has_role('authenticated', acl.grantee, 'USAGE')
      END
  ) THEN
    RAISE EXCEPTION 'Browser/PUBLIC table or sequence default privileges remain; rolling back';
  END IF;
END
$verify$;

COMMIT;
```

This is a targeted default-privilege correction only. It does not revoke privileges from existing tables, change RLS policies, create schemas, apply migrations, create users, write application rows or touch Storage.

The direct `service_role` default grant is intentionally not modified by this runbook. It is a trusted server-side role and is not a browser role. Its minimum required privilege set should be reviewed separately; do not infer that the service key is safe to expose to a browser.

Do not change `supabase_admin` defaults. Supabase manages that role's internal defaults; they are not ordinary `postgres`-owned defaults.

## 4. Independent read-only verification

After the approved correction, run the same catalog inspection independently. The query must return **zero rows** for postgres-owned global or `public` default table ACL entries granted directly to `PUBLIC`, `anon` or `authenticated`, or inherited through a role that either browser role can assume.

```sql
SELECT
  COALESCE(n.nspname, '<global>') AS schema_name,
  owner_role.rolname AS owner_role,
  CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee_role.rolname END AS grantee,
  string_agg(acl.privilege_type, ',' ORDER BY acl.privilege_type) AS privileges
FROM pg_default_acl AS d
JOIN pg_roles AS owner_role ON owner_role.oid = d.defaclrole
LEFT JOIN pg_namespace AS n ON n.oid = d.defaclnamespace
CROSS JOIN LATERAL aclexplode(d.defaclacl) AS acl
LEFT JOIN pg_roles AS grantee_role ON grantee_role.oid = acl.grantee
WHERE owner_role.rolname = 'postgres'
  AND d.defaclobjtype = 'r'
  AND (d.defaclnamespace = 0 OR n.nspname = 'public')
  AND CASE
    WHEN acl.grantee = 0 THEN true
    ELSE grantee_role.rolname IN ('anon', 'authenticated')
      OR pg_has_role('anon', acl.grantee, 'USAGE')
      OR pg_has_role('authenticated', acl.grantee, 'USAGE')
  END
GROUP BY 1, 2, 3
ORDER BY 1, 3;
```



The same zero-row check is required for sequences; PR #114 checks both table and sequence defaults before DDL.

```sql
SELECT
  COALESCE(n.nspname, '<global>') AS schema_name,
  owner_role.rolname AS owner_role,
  CASE WHEN acl.grantee = 0 THEN 'PUBLIC' ELSE grantee_role.rolname END AS grantee,
  string_agg(acl.privilege_type, ',' ORDER BY acl.privilege_type) AS privileges
FROM pg_default_acl AS d
JOIN pg_roles AS owner_role ON owner_role.oid = d.defaclrole
LEFT JOIN pg_namespace AS n ON n.oid = d.defaclnamespace
CROSS JOIN LATERAL aclexplode(d.defaclacl) AS acl
LEFT JOIN pg_roles AS grantee_role ON grantee_role.oid = acl.grantee
WHERE owner_role.rolname = 'postgres'
  AND d.defaclobjtype = 'S'
  AND (d.defaclnamespace = 0 OR n.nspname = 'public')
  AND CASE
    WHEN acl.grantee = 0 THEN true
    ELSE pg_has_role('anon', acl.grantee, 'USAGE')
      OR pg_has_role('authenticated', acl.grantee, 'USAGE')
  END
GROUP BY 1, 2, 3
ORDER BY 1, 3;
```

This must also return **zero rows**. The query includes inherited role grants, matching the effective-role boundary checked by PR #114.

Then independently verify that the pre-existing server-only `service_role` default remains present. This is a read-only check; it must not be interpreted as permission to expose the service-role key to clients.

```sql
SELECT
  COALESCE(n.nspname, '<global>') AS schema_name,
  owner_role.rolname AS owner_role,
  string_agg(acl.privilege_type, ',' ORDER BY acl.privilege_type) AS privileges
FROM pg_default_acl AS d
JOIN pg_roles AS owner_role ON owner_role.oid = d.defaclrole
LEFT JOIN pg_namespace AS n ON n.oid = d.defaclnamespace
CROSS JOIN LATERAL aclexplode(d.defaclacl) AS acl
LEFT JOIN pg_roles AS grantee_role ON grantee_role.oid = acl.grantee
WHERE owner_role.rolname = 'postgres'
  AND d.defaclobjtype = 'r'
  AND (d.defaclnamespace = 0 OR n.nspname = 'public')
  AND grantee_role.rolname = 'service_role'
GROUP BY 1, 2
ORDER BY 1;
```

Also verify the preserved server-only sequence default separately:

```sql
SELECT
  COALESCE(n.nspname, '<global>') AS schema_name,
  owner_role.rolname AS owner_role,
  string_agg(acl.privilege_type, ',' ORDER BY acl.privilege_type) AS privileges
FROM pg_default_acl AS d
JOIN pg_roles AS owner_role ON owner_role.oid = d.defaclrole
LEFT JOIN pg_namespace AS n ON n.oid = d.defaclnamespace
CROSS JOIN LATERAL aclexplode(d.defaclacl) AS acl
LEFT JOIN pg_roles AS grantee_role ON grantee_role.oid = acl.grantee
WHERE owner_role.rolname = 'postgres'
  AND d.defaclobjtype = 'S'
  AND (d.defaclnamespace = 0 OR n.nspname = 'public')
  AND grantee_role.rolname = 'service_role'
GROUP BY 1, 2
ORDER BY 1;
```

Compare both the table and sequence privilege sets with the exact pre-change read-only evidence. Do not grant additional privileges as part of this procedure. Also confirm that no unexpected schema/role changes occurred. Save sanitized evidence (query text, timestamp, target ref, result row count and reviewer) without credentials. Do not grant additional privileges as part of this procedure. Also confirm that no unexpected schema/role changes occurred. Save sanitized evidence (query text, timestamp, target ref, result row count and reviewer) without credentials.

## 5. What remains blocked afterwards

A zero-row table and sequence ACL result is necessary but not sufficient for QA bootstrap. Function defaults are an independent blocker and remain unsafe until the helper/RPC inventory and separately approved function-default remediation are complete. Keep the schema manifest `NOT_READY` until all of the following are separately verified:

1. Remote PostgreSQL 17 restore drill and recovery evidence.
2. Canonical clean-install `schema.sql`, complete ordered migration inventory, manifest SHA-256 and external hash pin.
3. Required extensions (including pgTAP) and their approved schemas.
4. Default-ACL evidence and independent review.
5. Explicit owner approval for the exact QA DDL workflow run.

Only then may the manual QA workflow be reviewed for dispatch. RLS/pgTAP **SKIPPED / NOT RUN** is not a pass.

## 6. Execution record

- Prepared: 24 December 2026.
- Live ACL correction: **NOT EXECUTED**.
- QA schema/migrations: **NOT EXECUTED**.
- Production changes: **NONE**.
