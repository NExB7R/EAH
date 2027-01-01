# EAH — Isolated QA Security Migration and Schema Restore Drill

**Status:** PREPARED — NOT RUN  
**Prepared:** 31 December 2026 (Africa/Cairo)  
**Source:** operator-supplied immutable commit SHA from this repository (reviewed against the intended PR/source branch)  
**QA project ref:** `qtuiklyvlboazwcgyvoz`  
**PostgreSQL major:** 17

## 1. Why this workflow exists

The persistent QA project is not an empty database. Read-only catalog review found 85 application tables in `public`, existing objects in `private`, a non-empty Auth schema and at least one Auth user. Supabase migration history is empty and `supabase_migrations.schema_migrations` is absent. The canonical `qa-baseline/manifest.json` remains `NOT_READY`, and `schema.sql` has not been approved.

The previous `quality.yml` DDL job could apply a schema snapshot, ACL changes and SQL migrations directly to that persistent QA database once its manifest and approval flags were satisfied. That was too broad for a project whose lineage is not known.

**That live-DDL path has been removed.** The old verifier helpers `applyQaDefaultAcl`, `applyQaSchema` and `applyQaMigrations` now throw immediately. The old CLI flags are rejected before any database URL is read.

## 2. What the new drill does

The new manual workflow is `.github/workflows/qa-isolated-security-migration-drill.yml`. It uses the existing `eah-qa-backup` GitHub Environment and the QA `EAH_QA_DATABASE_URL` database credential. The current URL validator accepts only the `postgres` database login (direct or session-pooler form); this is not a technically read-only database role, even though the intended export commands are read-only. Treat the credential as privileged and do not dispatch until a least-privilege connection is implemented and verified, or the owner explicitly accepts the risk after independent review.

1. An operator must dispatch from the repository default branch `main`, after the workflow file has been promoted there through a separately approved change, and must supply the exact reviewed 40-character source SHA plus the explicit confirmation phrase.
2. The runner checks the QA project ref and PostgreSQL 17 version.
3. The backup helper runs with `includeRoles: false` and `includeData: false`; it exports only the user-managed schema definition to the ignored `web/.eah-qa-restore-drill/` workspace. The directory is confined to the checked-out repository workspace, rejected if it resolves outside that workspace or through a symlink, and enforced as mode `0700`; export files are mode `0600`. The default QA backup workspace is likewise `web/.eah-qa-backups/` and is Git-ignored. The workflow sets `umask 077` before export.
4. A digest-pinned Supabase PostgreSQL 17 image starts with a loopback-only published port and no persistent volume. A fresh target database is created from the image's platform template.
5. The restore helper rejects a target that is not the expected local disposable URL, rejects a non-pristine target, confirms the Supabase platform baseline and empty `auth.users`, restores schema-only SQL, and compares the source and restored catalog inventories.
6. Before and after each stage, it checks every `public` and `private` application table remains empty.
7. It applies only the three explicit reviewed migrations listed below to the disposable target. The child-resource migration includes five catalog assertions in a `DO` block for branch public read, branch owner write, location public read, location owner/admin read and location write policies; it creates no fixture rows.
8. It runs the two approved pgTAP test files through `supabase test db`, so a failed assertion makes the workflow fail rather than relying on `psql`'s SQL exit status.
9. It prints a bounded summary (catalog counts, export hash, migration/test names and RLS exceptions) and removes the ignored workspace contents and Docker container, including on failure. The workflow never uploads an artifact containing schema SQL. The workspace's `.gitignore` entry is defense against accidental commits, not a substitute for permission checks or cleanup.

## 3. Exact migration and test scope

**Migrations applied to the disposable target only (in timestamp order):**

- `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
- `20261231120000_enable_rls_private_phone_search_hmac_keys.sql`
- `20261231140000_harden_public_table_and_sequence_privileges.sql`

**Catalog-only pgTAP suites:**

- `phone-search-privacy.test.sql`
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
2. Confirm the `eah-qa-backup` Environment reviewer gate and `EAH_QA_DATABASE_URL` credential scope. Do not reuse Production credentials. The current credential parser accepts the QA `postgres` login and therefore does not establish least privilege.
3. The repository default branch is `main`, and GitHub exposes a `workflow_dispatch` workflow from the default branch. This PR targets `develop`, so its workflow is still not available for dispatch until it is separately promoted to `main`; no such promotion is authorized or performed here.
4. The workflow definition has been revised so its job condition requires `github.ref == refs/heads/main`, matching the existing `eah-qa-backup` Environment branch restriction. It requires `source_sha`, validates its lowercase 40-character format, checks out that exact commit SHA, verifies `git rev-parse HEAD` matches it, and verifies the requested SHA is an ancestor of the fetched `origin/develop` history. This removes the previous `develop`/Environment mismatch, mutable-branch checkout, and arbitrary non-develop SHA selection in the source design. It does not make the PR dispatchable until the workflow is separately promoted to the default branch; do not change Environment restrictions as a workaround. Retain required reviewer approval for the exact run.
5. Do not substitute the built-in `supabase_read_only_user`: a 1 January read-only role/grant check found it has `BYPASSRLS`, membership in `pg_read_all_data`, and SELECT on application `profiles`, `audit_logs` and `private.phone_search_hmac_keys`. `authenticator` is `NOINHERIT` but is a member of `service_role`, and `pgbouncer` lacks the required schema/table grants. Replace the privileged `postgres` connection with a purpose-built reader restricted to the exact catalog/schema metadata operations needed by this drill, verify its effective grants and inability to read application rows, and retain independent owner approval. If that cannot be achieved, explicitly accept the broader read-risk after independent review; no current run is authorized by this document.
6. After those gates are independently reviewed and approved, inspect the workflow summary and every step result. A schema/catalog mismatch, unsupported object, non-empty target, failed migration or failed pgTAP assertion must stop the run.
7. Retain the run URL, immutable source SHA, schema digest, catalog counts, migration/test list and cleanup result as verification evidence. Confirm the workflow checkout SHA equals the supplied source SHA. Do not mark the QA restore drill VERIFIED until the complete run succeeds and an independent reviewer accepts the evidence.

**No drill has been dispatched as part of preparing this PR.** Its current state is source-prepared only.

## 6. What a successful drill proves — and does not prove

A successful run would prove that the current QA *schema snapshot* can be restored to a fresh compatible Supabase PostgreSQL 17 container and that the three reviewed migrations (child-resource visibility, HMAC-key RLS, and public ACL hardening), their embedded catalog assertions, and the two approved catalog pgTAP suites pass against that snapshot.

It would **not** establish a clean-install baseline or recoverable application backup. The historical migration lineage is still unknown, the manifest remains `NOT_READY`, and the full set of timestamped migrations plus `docs/migrations` still requires source-to-database reconciliation. Auth and Storage recovery are outside this schema-only test. Do not change the manifest to `VERIFIED` based only on this drill.

The next Baseline gate remains: inventory and classify every SQL source file; reconcile historical migrations and live QA drift; produce and independently review a canonical schema artifact; prove a clean install from that artifact; and run a separate restore/recovery exercise for Auth, Storage and project configuration where supported.
