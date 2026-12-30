# EAH QA schema-only ephemeral restore drill

**Observed:** 30 December 2026 (Cairo)  
**Workflow:** `.github/workflows/qa-ephemeral-restore-drill.yml`  
**Branch:** `ops/qa-ephemeral-restore-drill-20261230`  
**Status:** PREPARED FOR REVIEW — NOT MERGED / NOT RUN / RESTORE NOT VERIFIED

## Objective

Prove that the current dedicated QA PostgreSQL 17 application schema can be exported read-only and reconstructed in a disposable Supabase PostgreSQL 17 environment without copying account credentials, user rows or Storage contents.

## Verified source state

A read-only `list_tables` inventory across all schemas returned 127 relations in six schemas: auth 27, vault 1, realtime 3, storage 10, public 85, private 1. The QA project is `qtuiklyvlboazwcgyvoz`, ACTIVE_HEALTHY, PostgreSQL 17.12. Supabase migration inventory returns zero EAH migrations and no EAH `public.schema_migrations` table was found. Installed extensions include pgtap 1.3.3 and fuzzystrmatch 1.2; their presence is not proof that RLS tests were run.

Aggregate-only nonzero counts included one Auth user, one identity, one session, four refresh-token rows, one MFA AMR row, five Storage buckets, and a small number of public app/profile/role/audit/notification rows. No row payloads or credential values were retrieved.

## Exact execution flow

1. Require manual dispatch from `main` with confirmation `RESTORE-EAH-QA-ONLY`.
2. Use the existing `eah-qa-backup` GitHub Environment and QA-only `EAH_QA_DATABASE_URL` secret. Do not configure or print a new credential.
3. Start a pinned `supabase/postgres:17.12.0.013@sha256:1609fec2bcbc10119c7d67684ac7f8e673c32eab4abdf04e3603bb6cfe844138` container bound to `127.0.0.1:5432`, without any volume. The image seeds the minimal Supabase platform database baseline (Auth/Storage support schemas and core API roles), separate from QA.
4. Create a clean `eah_restore` database from the image's Supabase Postgres template, preserving the platform's built-in base schemas/roles/extensions required by the user-managed schema.
5. Validate the source connection against the hard-coded QA project ref and PostgreSQL major version 17. Validate the target URL against the exact loopback address, port, database name, user and disposable password.
6. Export **schema only** through the existing QA exporter with roles and data explicitly disabled. Verify the export contains exactly one non-empty `schema.sql` file and a SHA-256 digest.
7. Verify the disposable target has the required Supabase baseline (`auth.users`, `auth.uid()`, `storage` schema and `anon`/`authenticated`/`service_role`) and that `auth.users` is empty. Capture source and target extension inventories. Supabase CLI excludes the managed `extensions` schema and extension-owned schemas from its schema dump, so create any missing non-platform application extensions on the disposable target using the exact QA version, `extensions` schema and owner (`postgres` or `supabase_admin`) with scoped `SET ROLE`; fail closed on unavailable versions or version/schema/owner drift. Current QA ownership: `pgtap` 1.3.3 and `fuzzystrmatch` 1.2 → `supabase_admin`; `pgcrypto` 1.3, `uuid-ossp` 1.1 and `pg_stat_statements` 1.11 → `postgres`. The current QA target requires `pgtap` 1.3.3 and `fuzzystrmatch` 1.2 if they are not already installed. Skip platform-managed `supabase_vault` and system `plpgsql` from app-extension parity; Vault is explicitly excluded from this drill. Before export, fail closed if any public/private routine, view, RLS policy or trigger references the excluded `vault` schema; current QA read-only checks found zero such dependencies. Revoke inherited API-role default table/function/sequence privileges under the `postgres` owner only in the disposable target. Preserve the pinned image's existing `public` schema and platform-managed `supabase_admin` defaults; drop only `public.schema_migrations` from the template. The CLI emits `CREATE SCHEMA IF NOT EXISTS` so source ownership and schema ACL statements can apply to the existing schema. Supabase CLI deliberately filters out `ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin` from schema dumps; keep those image defaults untouched and exclude them from dump-parity claims. Apply `schema.sql`, then capture the restored catalog.
8. Compare relations, columns/defaults, types/enums, constraints, indexes, views, RLS flags/policies, routines/aggregate definitions, triggers, sequence definitions/ownership edges, owners of schemas/relations/types/routines/extensions/publications/event triggers, application extension names/versions/schemas (excluding platform-managed Vault and system `plpgsql`), relation/sequence ACLs, column-level ACLs, custom type ACLs, function/schema ACLs, `postgres` default ACLs only; platform-managed `supabase_admin` defaults are preserved and excluded from schema-dump parity, publications and event triggers. Before export, fail closed if any non-platform database role exists because roles/passwords are deliberately not exported. Also fail closed if unsupported catalog structures (inheritance, partitions, domains/ranges, standalone custom types, collations/operators/opclasses, extended statistics or foreign tables) exist in `public`/`private`.
9. Fail the workflow on any catalog mismatch. Record disabled-RLS relations separately; do not alter them.
10. Remove the container and all runner-temp export files in an `if: always()` step. The utility validates the cleanup path as the dedicated restore-drill child of the runner temp root before deletion. No artifact is uploaded.

## Explicit exclusions

This is a schema-only drill. It does **not** copy:

- Application row data from public/private tables.
- Any Auth schema or Auth data from the QA source (including users, emails, password hashes, identities, sessions, refresh tokens or MFA records). The target uses only the empty platform baseline seeded by the pinned image.
- Any Storage schema or Storage records from the QA source (including bucket records, object metadata or object bytes). The target uses only the platform schema baseline seeded by the pinned image.
- PostgreSQL roles or role password hashes.
- Vault secrets, Edge Functions, project configuration, API keys or Supabase Auth configuration.

No data, credentials, Auth account or Storage object is written to the ephemeral target. The local template contains only the standard Supabase Postgres base environment; it is not connected to a Supabase API or any production/QA service.

## Security finding retained, not auto-fixed

The current QA inventory reports `private.phone_search_hmac_keys` with RLS disabled and zero rows. Supabase's table advisor marks disabled RLS critical. Whether `private` is exposed by PostgREST is NOT VERIFIED. The restore must preserve this metadata exactly for comparison; it must not enable RLS or alter the schema. Review API schema exposure and intended server-only access separately before deciding on a least-privilege policy. Production is not implicated by this QA-only finding.

## What a successful run means

A successful run proves schema reconstruction against this pinned Supabase PostgreSQL 17 image and exact catalog parity. It does **not** prove row-data recovery, Auth/Storage recovery, migration provenance, functional RLS tests, pgTAP success, end-to-end account journeys, application performance or high-load capacity. QA's migration ledger remains empty and the canonical migration baseline remains NOT_READY. The public launch gate remains NO-GO.

## Current disposition

The workflow is on a review branch only. It has not been merged or manually dispatched. The restore is **NOT RUN / NOT VERIFIED** until a GitHub Actions run on `main` returns SUCCESS and the temporary container cleanup step succeeds.

