# EAH — Isolated QA Project Bootstrap Status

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

A fresh recursive Git tree inventory on 19 December 2026 found **141 SQL migration-path files**: 111 under `docs/migrations/` and 30 timestamped files under `web/supabase/migrations/`. There are a further 34 SQL test files under `web/supabase/tests/`. The earlier 137-file figure is stale. The CI workflow applies an explicit curated 46-file security/patch sequence to a database that already has the application schema; it is not a clean-install baseline. The QA runbook's 11-step security/fixture sequence is also not a full initial schema bootstrap. The sequence now includes `20261216123000_make_start_chat_idempotent_under_concurrency.sql` after the RPC-only chat-write migration.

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
4. Apply the required security migrations in dependency order and run the complete SQL/pgTAP suite under `anon`, non-owner `authenticated`, owner, admin, and `service_role` contexts.
5. **Do not run any Seeder, fixture/registry creation, synthetic Auth-account flow, or E2E command that creates accounts or activities.** The owner explicitly forbids fake/disposable accounts and seeded QA entities. Restrict the next test phase to read-only verification and transaction-local SQL/JWT-claim tests with `ROLLBACK`; a no-new-data UI test path has not yet been established.
6. Prepare a separate, reviewed production forward migration for the owner-read boundary; do not run it until explicitly approved.
7. Resolve Vercel commercial plan eligibility and deployment settings before any Vercel deployment.

**Current disposition:** QA project provisioned; application schema bootstrap, security regression, fixtures, production remediation, and launch remain **NOT PASSED / BLOCKED** pending the prerequisites above.


## CI database-test gate rechecked — 19 December 2026

The repository's Quality Gate now distinguishes application-code checks from database security checks:

- The RLS/pgTAP job runs only when the repository Actions variable `EAH_RLS_TESTS_ENABLED` is explicitly set to `true`.
- When that variable is absent or disabled, a separately named GitHub job records **NOT RUN / NOT VERIFIED**. It is not represented as an RLS pass.
- Enabling the job requires both `EAH_QA_ALLOWED_PROJECT_REF` (repository variable) and `SUPABASE_DB_URL` (repository secret) to identify the same dedicated non-production QA project.
- The guard validates the direct Supabase database hostname or the project ref embedded in a Supabase pooler username; it rejects the primary EAH project and mismatched/unknown targets without printing the connection string.
- The reviewed CI patch sequence now includes the concurrent `start_chat` migration after the RPC-only chat/message write migration.
- The pgTAP RPC-boundary suite now asserts that a valid unique `(business_id, customer_id)` index exists before relying on `ON CONFLICT` to serialize first-contact requests (53 assertions in that targeted suite).

Do not enable the workflow variable merely to make the job green. Enable it only after the isolated QA application schema is bootstrapped, the migration order is reviewed, and the QA backup/restore prerequisites are complete. The workflow's curated patch list still does not create the full application schema from an empty project.

No database migration, seed, Auth user, activity, or deployment is performed by these CI source changes.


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
