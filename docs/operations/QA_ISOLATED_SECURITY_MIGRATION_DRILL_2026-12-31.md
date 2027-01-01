# EAH — Isolated QA Security Migration and Schema Restore Drill

**Status:** PREPARED — NOT RUN  
**Prepared:** 31 December 2026 (Africa/Cairo)  
**Source branch:** `develop`  
**QA project ref:** `qtuiklyvlboazwcgyvoz`  
**PostgreSQL major:** 17

## 1. Why this workflow exists

The persistent QA project is not an empty database. Read-only catalog review found 85 application tables in `public`, existing objects in `private`, a non-empty Auth schema and at least one Auth user. Supabase migration history is empty and `supabase_migrations.schema_migrations` is absent. The canonical `qa-baseline/manifest.json` remains `NOT_READY`, and `schema.sql` has not been approved.

The previous `quality.yml` DDL job could apply a schema snapshot, ACL changes and SQL migrations directly to that persistent QA database once its manifest and approval flags were satisfied. That was too broad for a project whose lineage is not known.

**That live-DDL path has been removed.** The old verifier helpers `applyQaDefaultAcl`, `applyQaSchema` and `applyQaMigrations` now throw immediately. The old CLI flags are rejected before any database URL is read.

## 2. What the new drill does

The new manual workflow is `.github/workflows/qa-isolated-security-migration-drill.yml`. It uses the existing `eah-qa-backup` GitHub Environment and the QA-only `EAH_QA_DATABASE_URL` connection value.

1. An operator manually dispatches from `develop` and enters the exact confirmation phrase `RUN-EAH-QA-ISOLATED-SECURITY-DRILL`.
2. The runner checks the QA project ref and PostgreSQL 17 version.
3. The backup helper runs with `includeRoles: false` and `includeData: false`; it exports only the user-managed schema definition to a private temporary runner directory.
4. A digest-pinned Supabase PostgreSQL 17 image starts with a loopback-only published port and no persistent volume. A fresh target database is created from the image's platform template.
5. The restore helper rejects a target that is not the expected local disposable URL, rejects a non-pristine target, confirms the Supabase platform baseline and empty `auth.users`, restores schema-only SQL, and compares the source and restored catalog inventories.
6. Before and after each stage, it checks every `public` and `private` application table remains empty.
7. It applies only the three explicit reviewed migrations listed below to the disposable target.
8. It runs the three approved pgTAP test files through `supabase test db`, so a failed assertion makes the workflow fail rather than relying on `psql`'s SQL exit status.
9. It prints a bounded summary (catalog counts, export hash, migration/test names and RLS exceptions) and removes the temporary schema export and Docker container. No artifact containing schema SQL is uploaded.

## 3. Exact migration and test scope

**Migrations applied to the disposable target only:**

- `20261231120000_enable_rls_private_phone_search_hmac_keys.sql`
- `20261231130000_create_system_health_runs.sql`
- `20261231140000_harden_public_table_and_sequence_privileges.sql`

**Catalog-only pgTAP suites:**

- `phone-search-privacy.test.sql`
- `system-health-runs-privacy.test.sql`
- `public-table-acl-hardening.test.sql`

The restore script hard-codes this ordered allowlist and rejects any extra or reordered migration/test path. Tests use explicit transactions and `ROLLBACK`; the runner additionally checks public/private application tables remain empty after the suite.

## 4. What is deliberately excluded

- No schema, grant, default ACL, extension, migration or row-data writes are sent to the persistent QA project.
- No Production connection or `SUPABASE_DB_URL` is configured in the workflow.
- No Auth users, password hashes, sessions, MFA records, Storage buckets/objects, Storage object bytes, Vault secrets, edge functions or project settings are exported or restored.
- No application data or accounts are inserted into the disposable target.
- No Vercel settings, deployments, DNS, billing, repository privacy or branch-protection settings are changed.
- No output file containing the raw schema SQL is uploaded as a GitHub artifact.

The QA source connection is used only by the schema export/catalog-reading path. Keep it inside the `eah-qa-backup` environment; do not copy it into repository variables, workflow logs or local notes.

## 5. How to run — only after review

1. Review the source PR independently, including the shell workflow, SQL migrations, pgTAP assertions and target guard. Do not merge it automatically.
2. Confirm the `eah-qa-backup` Environment secret `EAH_QA_DATABASE_URL` is QA-only and the environment's reviewer gate is correctly configured. Do not reuse Production credentials.
3. The repository default branch is `main`. A `workflow_dispatch` workflow must exist on that default branch to appear in Actions. Merging this PR into `develop` alone will not make it dispatchable while `main` remains the default. Do not promote the workflow to `main` without explicit owner approval.
4. Only after that separate default-branch promotion is explicitly approved, select the `develop` ref and enter `RUN-EAH-QA-ISOLATED-SECURITY-DRILL`.
5. Inspect the workflow summary and every step result. A schema/catalog mismatch, unsupported object, non-empty target, failed migration or failed pgTAP assertion must stop the run.
6. Retain the run URL, commit SHA, schema digest, catalog counts, migration/test list and cleanup result as the verification evidence. Do not mark the QA restore drill VERIFIED until the complete run succeeds and an independent reviewer accepts the evidence.

**No drill has been dispatched as part of preparing this PR.** Its current state is source-prepared only.

## 6. What a successful drill proves — and does not prove

A successful run would prove that the current QA *schema snapshot* can be restored to a fresh compatible Supabase PostgreSQL 17 container and that the three reviewed security migrations and corresponding catalog tests pass against that snapshot.

It would **not** establish a clean-install baseline or recoverable application backup. The historical migration lineage is still unknown, the manifest remains `NOT_READY`, and the full set of timestamped migrations plus `docs/migrations` still requires source-to-database reconciliation. Auth and Storage recovery are outside this schema-only test. Do not change the manifest to `VERIFIED` based only on this drill.

The next Baseline gate remains: inventory and classify every SQL source file; reconcile historical migrations and live QA drift; produce and independently review a canonical schema artifact; prove a clean install from that artifact; and run a separate restore/recovery exercise for Auth, Storage and project configuration where supported.
