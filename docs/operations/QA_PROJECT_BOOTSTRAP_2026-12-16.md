# EAH — Isolated QA Project Bootstrap Status

> **HISTORICAL SNAPSHOT — SUPERSEDED BY THE 24 DECEMBER 2026 READ-ONLY RECHECK.** QA now contains an EAH application schema in `public` and `private`; it is not an empty application database. Its migration ledger is absent, `list_migrations` is empty, `schema.sql` is absent, the manifest is `NOT_READY`, and a disposable PostgreSQL 17 restore is still `NOT_VERIFIED`. The current extension inventory also confirms `pgtap` 1.3.3 and `fuzzystrmatch` 1.2 are installed in `extensions` (the older extension inventory below is historical). RLS/pgTAP has **not** been run. Use [READ_ONLY_QA_SCHEMA_RECHECK_2026-12-24.md](./READ_ONLY_QA_SCHEMA_RECHECK_2026-12-24.md) for current evidence; this file is retained for earlier bootstrap history.

## Historical snapshot — 23 December 2026 (superseded by 24 December recheck)

The isolated project `eah-qa` (`qtuiklyvlboazwcgyvoz`) remains `ACTIVE_HEALTHY` on PostgreSQL 17.12. Read-only catalog inspection confirms that EAH application relations and routines are absent from `public` and `private`, and the Supabase migration registry contains no EAH migration records. Supabase-managed system schemas remain present; this is not an empty PostgreSQL installation. Earlier read-only inspection on 21 December recorded zero Auth users/identities and zero Storage buckets/objects.

The owner's local TCP connections to the shared pooler remain NOT REACHABLE on ports 5432 and 6543. The connected Supabase integration successfully runs administrative read-only queries; do not change Network Restrictions or reset the database password to address this local TCP timeout.

### Default ACL parity

The QA `postgres` default ACL for new `public` tables grants all eight table privileges to `anon` and `authenticated`: SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER and MAINTAIN. The Production `postgres` default ACL grants those browser roles only MAINTAIN, TRUNCATE and TRIGGER. QA is more permissive for future tables and must be corrected before the EAH schema is created.

The `supabase_admin` default ACL is the Supabase-managed internal default in both projects. Supabase documents that `postgres` cannot modify that role's default privileges; they apply only to objects actually created/owned by `supabase_admin`. A read-only ownership audit found no public relations or public functions owned by that role in either project. Keep extensions and managed objects outside `public`; do not attempt to revoke the internal defaults.

### Extension inventory differences

QA currently lacks `pgtap` and `fuzzystrmatch`, which are installed in Production. `supabase_vault` is 0.3.2 in QA and 0.3.1 in Production. No extension install, drop, upgrade or downgrade was performed. Do not align extension versions until the clean-install baseline, dependencies and exact QA DDL plan are reviewed.

### Recovery and schema baseline status

No backup/restore or clean-install schema baseline is verified. Supabase Free does not include automatic daily backups. The existing `qa:backup:prelaunch` script is explicitly scoped to the primary EAH Production project and is **not** a QA backup utility. Do not run it against QA. The current 47-file CI patch list and 11-step manual QA chain apply security changes to an already bootstrapped schema; neither is a clean-install baseline.

RLS/pgTAP remains **SKIPPED / NOT RUN**. No DDL, DML, migration, registry, fixture, seed, extension change, grant/default mutation, backup, restore, secret edit or deployment was performed. See [the 21 December connectivity recheck](./QA_CONNECTIVITY_RECHECK_2026-12-21.md) and its 23 December follow-up for evidence and the safe continuation path.
## Latest production RPC and chat-write findings — 19 December 2026

Fresh read-only Production inspection confirms the 9 source migrations after `20261211110948` remain unrecorded. Five of them address additional high-priority live gaps:

- Direct INSERT/UPDATE remains granted to `authenticated` on `chats` and `messages`; permissive participant RLS policies allow direct row writes, including a chat against any supplied business ID. 50 published businesses currently have demo/QA-prefixed slugs. `20261216122000_make_chat_writes_rpc_only.sql` revokes these direct browser-role writes.
- `start_chat` still checks publication only, has no demo/QA prefix filters, and uses SELECT-then-INSERT although the unique chat key exists. `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` adds QA exclusions and invitation locks; `20261216123000_make_start_chat_idempotent_under_concurrency.sql` adds ON CONFLICT/row-lock reuse.
- `review_promo_post` does not require status=pending before granting the subscription extension; repeated approval can re-extend an active subscription. `20261216120000_make_promo_post_review_transition_idempotent.sql` makes the state transition single-use.
- Invitation accept/reject lack row locks in the live definitions; the 11 November migration locks and conditionally updates pending invitations.
- `merchant_business_report` lacks a maximum period in production; `20261216121000_bound_merchant_business_report_period.sql` limits it to 365 days.

The selected read-only SECURITY DEFINER regression suite already contains catalog assertions for these contracts and passed the source-only Quality Gate on `43b5485`; the database job remains SKIPPED / NOT RUN. No chats, messages, referral, promo, subscription, or invitation rows were created or changed. Do not apply the existing source migrations until the dedicated QA backup/restore and canonical schema baseline are verified and the manual DDL gate is explicitly approved.


**Date:** 16 December 2026  
**Scope:** project provisioning and read-only verification only.  
**Production safety:** no DDL, DML, migrations, seeds, cleanup, registry writes, or deployment were performed against the primary EAH project.

## 1. Dedicated QA project created

| Field | Verified value |
|---|---|
| Project | `eah-qa` |
| Project Ref | `qtuiklyvlboazwcgyvoz` |
| Organization | EAH |
| Region | `eu-central-1` |
| Database | PostgreSQL 17.12 |
| Status | `ACTIVE_HEALTHY` |
| Project creation cost quote | USD 0/month |

This project is separate from the primary EAH project (`npmpiivmdksdirrumbmt`). No production records or credentials were copied.

## 2. QA database state after provisioning

Read-only catalog checks returned:

- Public application tables: 0
- Public views: 0
- Public functions: 0
- Public RLS policies: 0
- Application migrations recorded: 0
- pgTAP extension installed: no (available to install)
- Supabase security, performance, and health checks: completed with no findings on this empty schema

This is an empty application database, not yet a runnable EAH QA environment. No registry, user, activity, order, fixture, or storage object has been created.

## 3. Bootstrap is blocked by two prerequisites

### A. A verified private QA backup

The QA runbook requires a private backup of this QA project before the first DDL/DML, with a manifest, SHA-256 checksums, and a documented restore boundary. No backup artifact or restore drill is currently verified.

Supabase's backup guidance recommends that Free-tier projects export their data regularly using the Supabase CLI `db dump`; database dumps do not include Storage object bytes. See [Supabase Database Backups](https://supabase.com/docs/guides/platform/backups).

The available project connector does not expose a database connection password or a backup/export operation. Do not place credentials in Git or chat. Obtain the QA-only connection details securely in a trusted local environment, create the private backup there, and verify its integrity before schema writes.

### B. A reproducible application-schema baseline

A complete recursive Git tree inventory on 21 December 2026 at commit `0dce3e02fb4ba24c5ea1a29318347dafe7b8c53d` found **196 tracked SQL files** (tree result not truncated): 112 under `docs/migrations/`, 30 timestamped files under `web/supabase/migrations/`, 35 SQL test files under `web/supabase/tests/`, and 19 ancillary files (5 `docs/qa/`, 5 `docs/rollback/`, 9 `docs/seeds/`). All 19 ancillary files were individually checked and verified fail-closed; they are not migrations. One additional one-off historical file within `docs/migrations/` (`2026-09-25-normalize-profiles.sql`) was subsequently retired too, bringing the total to 20 retired SQL stubs without changing the 196-file snapshot total. Migration paths total 142, but the historical `docs/migrations/` path is not a canonical CLI chain. The CI workflow applies an explicit curated 46-file security/patch sequence to a database that already has the application schema; it is not a clean-install baseline. The QA runbook's 11-step security/fixture sequence is also not a full initial schema bootstrap. The sequence includes `20261216123000_make_start_chat_idempotent_under_concurrency.sql` after the RPC-only chat-write migration. See [the full SQL inventory and Git blob manifest](./SQL_BASELINE_INVENTORY_2026-12-21.md).

There is no single verified canonical bootstrap that can safely recreate the whole EAH application schema from an empty project. Applying all files alphabetically, or applying the CI security sequence first, would be unsafe and may fail on missing dependencies.

Before the first migration, reconcile every SQL file by checksum, dependency, migration class, order, intended target, applied-state evidence, and test coverage. Compare that inventory against the CI sequence and QA runbook. Do not infer production's complete migration history from the filenames in Git.

## 4. Production privacy blocker confirmed read-only

A fresh catalog check of the primary project confirmed:

- `businesses_public_select` still applies to both `anon` and `authenticated`, with `USING (is_published = true)`.
- `authenticated` has column-level SELECT privilege on `businesses.owner_profile_id`, even though table-wide SELECT is false.
- `anon` does not have SELECT privilege on that owner column.

This leaves direct signed-in access to published parent rows broader than the intended public/owner/admin boundary. The authenticated column grants also include internal fields such as `owner_profile_id`; RLS must prevent non-owner/non-admin rows from being returned. The anonymous role has a narrower public-column grant set.

The live migration history currently ends at `20261211110948`. It does not record these later application migrations that are present in Git:

- `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
- `20261211114000_index_reviewed_foreign_key_columns.sql`
- `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
- `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
- `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
- `20261216120000_make_promo_post_review_transition_idempotent.sql`
- `20261216121000_bound_merchant_business_report_period.sql`
- `20261216122000_make_chat_writes_rpc_only.sql`
- `20261216123000_make_start_chat_idempotent_under_concurrency.sql`

The live `start_chat(uuid,text)` definition still checks publication without excluding the three synthetic QA slug prefixes. The live partner invitation accept/reject functions also lack the row-lock/state-transition protections present in the later Git migration. Read-only ACL checks further found direct authenticated INSERT/UPDATE grants on chats and messages; the staged RPC-only migration revokes them while preserving read and trusted server access. The promo approval replay guard and merchant report range cap are staged as well. These are additional unverified production gaps, not proof that the source migrations will pass on a clean database.

Treat these findings as release blockers. Do not resolve them by directly changing production before the QA bootstrap, regression tests, backup, and separate production-change approval are complete.

## 5. Release and hosting boundary

The linked Vercel team was rechecked on 16 December 2026 and remains on the Hobby plan. EAH is intended to operate commercially. Under Vercel's current terms, Hobby is restricted to personal, non-commercial use. No plan upgrade, preview deployment, or production deployment was initiated.

See [Vercel Terms of Service](https://vercel.com/legal/terms) and [Vercel Pricing](https://vercel.com/pricing).

## 6. Exact next sequence

1. Create and verify the private backup of `eah-qa` using QA-only credentials in a trusted local environment.
2. Complete the 141-file migration reconciliation and identify a canonical, reproducible empty-database bootstrap.
3. Apply the approved baseline on QA only; verify schema/catalog state after each migration group.
4. After verified QA backup/restore, canonical schema baseline, and explicit approval, apply the reviewed migrations in dependency order (DDL on QA only). Then run only the approved read-only catalog/RLS SQL suite; do not create application rows or test identities.
5. **Do not run any Seeder, fixture/registry creation, synthetic Auth/Profile flow, application-row inserts, Cleanup, or account-creating E2E.** The prohibition includes rolled-back business/activity/profile/media rows. Use catalog-only SQL and read-only checks; row-level behavior requiring a fixture remains NOT VERIFIED.
6. Prepare a separate, reviewed production forward migration for the owner-read boundary; do not run it until explicitly approved.
7. Resolve Vercel commercial plan eligibility and deployment settings before any Vercel deployment.

**Current disposition (19 December):** Supabase project metadata reports `ACTIVE_HEALTHY` (PostgreSQL 17.12.0.002, `eu-central-1`), but the read-only SQL connector cannot authenticate as `supabase_read_only_user`, so the current QA schema/pgTAP state remains unverified. Backup/restore, complete schema baseline, catalog-only security regression, production remediation, and launch remain **NOT PASSED / BLOCKED**. Synthetic fixtures are prohibited, not a pending milestone.


## CI database-test gate rechecked — 19 December 2026

The repository's Quality Gate now distinguishes application-code checks from database security checks:

- The RLS/pgTAP job runs only when the repository Actions variable `EAH_RLS_TESTS_ENABLED` is explicitly set to `true`.
- When that variable is absent or disabled, a separately named GitHub job records **NOT RUN / NOT VERIFIED**. It is not represented as an RLS pass.
- Enabling the job requires both `EAH_QA_ALLOWED_PROJECT_REF` (repository variable) and `SUPABASE_DB_URL` (repository secret) to identify the same dedicated non-production QA project.
- The guard validates the direct Supabase database hostname or the project ref embedded in a Supabase pooler username; it rejects the primary EAH project and mismatched/unknown targets without printing the connection string.
- The reviewed CI patch sequence includes the concurrent `start_chat` migration after the RPC-only chat/message write migration.
- Historical 16 December snapshot: the automatic pgTAP list then contained 19 read-only SQL files and the catalog suite had 83 assertions. This state was superseded on 19 December by 26 selected read-only pgTAP files and an 87-assertion `security-boundary-catalog.test.sql`; see the latest verified section at the top. The static guard still checks every selected test and the standalone read-only audit.
- Seven historical fixture-writing tests are excluded and marked DO NOT EXECUTE under the owner's current policy.
- The private helper `private.is_public_non_qa_business(uuid)` is the sole canonical helper. CI now installs it before the legacy parent/child boundary patches, which use only the private helper; the public duplicate is not recreated.

Do not enable the workflow variable merely to make the job green. The read-only test guard does not make the migration step read-only: the workflow still applies the curated DDL patch sequence to QA. Enable it only after the isolated QA schema is bootstrapped, the migration order is reviewed, the QA backup/restore is verified, and the owner approves the schema operation. The workflow's curated patch list still does not create the full application schema from an empty project.

No database migration, seed, Auth user, activity, or deployment is performed by these CI source changes.


## Read-only pgTAP and fixture prohibition recheck — 19 December 2026

The current 19 December selection contains 26 read-only pgTAP files plus `rls-audit.sql` (27 files scanned). The catalog suite now plans 87 assertions and performs no application-row writes. All 27 SQL files are scanned by `web/scripts/verify-rls-tests-read-only.mjs`; Quality Gate `50528658700` passed the mutation scan and full inventory/matrix guard. The database RLS/pgTAP job remains SKIPPED / NOT RUN. The full 35-file inventory and reasons for deferral/exclusion are in `docs/operations/RLS_TEST_COVERAGE_MATRIX_2026-12-19.md`.

The following former behavioral tests are excluded because their contents insert synthetic parent/child/profile rows, or attempt DML, inside rollback transactions: `rls.test.sql`, `business-media-sync.test.sql`, `public-qa-fixture-boundary.test.sql`, `profiles-self-only-read.test.sql`, `start-chat-qa-boundary.test.sql`, `business-direct-read-role-boundary.test.sql`, and `branch-location-qa-visibility.test.sql`. Each file is marked as legacy and do-not-execute. This leaves row-level behavior dependent on fixtures **NOT VERIFIED**; do not overstate catalog assertions as full RLS behavior proof.

The parent visibility migration chain was also aligned: `20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` now runs before the legacy parent/child boundary patches, and both patches refer only to `private.is_public_non_qa_business(uuid)`. The duplicate public helper is no longer created in the CI patch chain.

No QA/production database writes, migration application, Auth/profile/activity fixtures, or deployment took place during this source-only correction.

## QA DB target validation — 19 December 2026

The RLS CI workflow now invokes `web/scripts/verify-qa-db-target.mjs` before installing pgTAP or applying any migration. Its 8 no-network tests cover the direct Supabase endpoint, Session Pooler username ref, mismatch, production ref, unknown host, invalid protocol, and missing/invalid allow-list. The validator prints the verified project ref only; it never prints credentials. The Quality Gate runs the tests even while the database-test job remains disabled.

## Source SQL inventory review — 19 December 2026

A recursive GitHub tree scan completed without truncation (1,546 tree entries). Current counts:

- `docs/migrations/`: 111 SQL files.
- `web/supabase/migrations/`: 30 SQL files.
- `web/supabase/tests/`: 34 SQL test files.
- CI curated security/patch sequence: 46 files, not a bootstrap.

This is a file inventory, **not** an approved execution order. The legacy `docs/migrations/` directory is heterogeneous historical material rather than a clean-install migration chain. A sample source review confirmed that it includes manual SQL Editor notes, data mutations, fixed user UUID inserts, and guarded destructive DDL. For example, `2026-09-25-normalize-profiles.sql` contains profile updates and a fixed `user_roles` insert; `2026-10-23-drop-empty-tables.sql` conditionally drops tables based on live row counts. Such files must not be replayed wholesale against an empty database or an existing project.

The timestamped `web/supabase/migrations/` sequence is also not a clean bootstrap: its first owner-link migration expects the pre-existing `public.businesses` and `public.app_settings` tables plus a specific legacy trigger/function and validates their live definitions before changing them. The sequence therefore assumes an already-running EAH schema.

**Decision:** no automatic migration execution, no alphabetical replay, and no inferred baseline. Build a reviewed dependency map and reconstruct the canonical schema baseline from reliable provenance (schema dump/history), with every historical data-operation separated from structural migrations. Keep QA DDL/DML disabled until the private backup/restore and full baseline are independently verified.


### Manual database-workflow baseline gate — 23 December 2026

A recheck of `.github/workflows/quality.yml` found that the RLS/pgTAP job is gated by four required manual Boolean inputs and `EAH_RLS_TESTS_ENABLED=true`. `verify-qa-db-target.mjs` checks the exact non-Production QA Project Ref, but it does not inspect the target schema or prove the baseline.

The `confirm_qa_schema_baseline` input is not currently tied to a file, checksum manifest, source-provenance attestation or live catalog comparison. After target validation, the job creates the `pgtap` extension and then applies the curated 47-file patch sequence. Since `eah-qa` has no application relations or migrations, dispatching this job now could mutate the extension state and then fail on a patch that expects existing application objects. **Do not dispatch it.**

The current repository contains 197 SQL files (112 historical `docs/migrations/`, 31 timestamped `web/supabase/migrations/`, 35 tests and 19 ancillary files); this is not a complete clean-install chain. Production's generated TypeScript types are only a type inventory and omit critical schema restore material such as triggers, policies, grants and indexes. No baseline or backup/restore evidence was created by this review.

A future preflight must require a provenance-backed baseline artifact, matching SHA-256, exact QA Project Ref, PostgreSQL major version, verified fresh-install/catalog comparison and verified QA restore evidence, and it must run **before** pgTAP is installed or any migration is applied. QA's broader `postgres` default ACL must also be corrected before application tables are created.

`netlify.toml` configures `main` under the branch-deploy context with `npm run build`. The live dashboard privacy and environment scopes are not yet verified; no source/workflow push or deployment was initiated during this review.


### QA-only encrypted backup workflow — 23 December 2026

A dedicated manual workflow `.github/workflows/qa-encrypted-backup.yml` and exporter `web/scripts/backup-qa.mjs` are now present in source. This is separate from `qa:backup:prelaunch`, which remains Production-only.

The exporter hard-codes Project Ref `qtuiklyvlboazwcgyvoz`, accepts only the QA direct endpoint or EU-Central Session Pooler on port 5432 with TLS, checks that the connected server is PostgreSQL 17, and produces roles/schema/data SQL plus a private SHA-256 manifest. The workflow encrypts the archive using age before artifact upload, uploads only the encrypted archive/checksum, and removes plaintext from the ephemeral runner. Artifact retention is seven days.

Before dispatch, configure and review a dedicated GitHub Environment named `eah-qa-backup` with required reviewers and the two Environment secrets `EAH_QA_DATABASE_URL` (QA-only PostgreSQL connection string) and `EAH_QA_BACKUP_AGE_RECIPIENT` (owner-controlled public encryption recipient). Never use Production credentials or reuse `SUPABASE_DB_URL`. The owner supplies the typed `BACKUP-EAH-QA-ONLY` confirmation at manual dispatch.

The exporter intentionally excludes Supabase-managed Auth/Storage schemas and extension-owned schemas; it does not copy Storage object bytes, Edge Functions, project settings or Vault secrets. The earlier read-only inspection found no QA Auth users or Storage buckets/objects, but this does not make the export a full project backup. The manifest keeps `restore_drill` at `NOT_VERIFIED`.

**Current status:** source/tooling only. The owner has not configured the environment or secrets, the workflow has not been dispatched, no encrypted backup artifact exists, and no restore drill has been performed. This does not authorize the QA DDL/RLS workflow.


### CI verification and workflow context correction — 23 December 2026

The QA exporter and tests added in `29626448` passed Quality Gate [51394428558](https://github.com/NExB7R/EAH/actions/runs/51394428558); Public UI Smoke [51394428608](https://github.com/NExB7R/EAH/actions/runs/51394428608) also completed successfully. The first workflow-file validation check `51394425747` failed before creating any jobs because `runner.temp` was used at job-level `env`. The GitHub context rules disallow the runner context there and permit it in step-level env; the correction is commit `79d5dee6`.

On `79d5dee6`, Quality Gate [51394623456](https://github.com/NExB7R/EAH/actions/runs/51394623456), CodeQL [51394623484](https://github.com/NExB7R/EAH/actions/runs/51394623484), Invariants [51394623379](https://github.com/NExB7R/EAH/actions/runs/51394623379), and Full Git History Secret Scan [51394623258](https://github.com/NExB7R/EAH/actions/runs/51394623258) all succeeded. The workflow remains manual-only and has not been dispatched. No database connection, backup, restore, environment secret, reviewer, database permission or hosting setting was changed.

The data-only dump explicitly excludes Supabase-managed Storage vector/analytics bucket tables `storage.buckets_vectors`, `storage.vector_indexes` and `storage.buckets_analytics`, in addition to the CLI's managed-schema/extension filtering. This is consistent with Supabase's platform restore guidance. It still does not export Storage object bytes or managed Auth/Storage schemas.

### QA backup exclusion update and CI — 23 December 2026

The data-only export now also explicitly excludes `storage.buckets_analytics` alongside `storage.buckets_vectors` and `storage.vector_indexes`. Commit `a4f4849e` passed Quality Gate [51396091019](https://github.com/NExB7R/EAH/actions/runs/51396091019), CodeQL [51396090925](https://github.com/NExB7R/EAH/actions/runs/51396090925), Invariants [51396090867](https://github.com/NExB7R/EAH/actions/runs/51396090867), Context Map [51396090918](https://github.com/NExB7R/EAH/actions/runs/51396090918), and Full Git History Secret Scan [51396090939](https://github.com/NExB7R/EAH/actions/runs/51396090939). The RLS/pgTAP job remains **SKIPPED** and the database companion records **NOT RUN**. The backup workflow remains undispatched; no QA backup or restore drill exists.


### Owner setup instructions — 23 December 2026

The precise manual sequence for age-key creation, the dedicated eah-qa-backup Environment, hidden-input secret transfer using gh secret set --env, manual workflow dispatch and local artifact integrity/decryption is maintained in [QA_BACKUP_AND_RESTORE.md](QA_BACKUP_AND_RESTORE.md). No credential or secret value is stored in Git. This runbook is an instruction only: the owner has not configured the Environment or dispatched the backup workflow.
