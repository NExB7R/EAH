# EAH — Isolated QA Project Bootstrap Status

## Latest verified state — 20 December 2026

The current QA project metadata is ACTIVE_HEALTHY (PostgreSQL 17.12, eu-central-1), but the connected SQL/catalog operation still fails password authentication. No QA backup/restore, clean-install schema baseline, or database execution is verified. The current `main` head `a38d9a729ce87110459d5837b90af3f8a46ed893` passed Quality Gate, CodeQL, Invariants, Context Map, and the full Git-history secret scan. RLS/pgTAP remains SKIPPED / NOT RUN.

The catalog suite now plans 88 read-only assertions, including the review server-only projection and authenticated-only branch-owner policy boundaries. A fresh SELECT-only Production audit of `business_media` found 0 rows, 0 duplicate published logo/cover groups, the existing image-sync trigger and public SELECT policy, but no `business_media_one_published_primary_per_business` partial unique index. It found table-level INSERT/UPDATE/DELETE/MAINTAIN grants and independent column-level INSERT/UPDATE grants on all eight columns for `authenticated`; `anon` has MAINTAIN but no DML grants. Draft PR #72 now contains four QA-only migrations: media index/browser-ACL hardening, chat/message column-grant revocation, server-only review projection and authenticated-only branch owner policy. The branch workflow contains 51 ordered files (47 on main + 4 staged PR migrations). None is merged or applied; catalog assertions remain unexecuted.

**P1 direct business-parent read exposure found 20 December:** Production grants column-level SELECT on 41 `businesses` columns to `anon` and 57 to `authenticated` (including `owner_profile_id` and internal trust fields). The live `businesses_public_select` policy applies to both roles and checks only `is_published = true`. A read-only transaction using `SET LOCAL ROLE anon` and another using `authenticated` without a subject each returned all 50 published synthetic activities. Source migration `20261211120000_restrict_direct_business_reads_to_public_anon.sql` changes the public policy to `anon` only and excludes all three synthetic slug prefixes while preserving owner/admin policies; it is one of the nine missing Production migrations. The read-only catalog assertion now verifies exact `anon`-only scope, publication and all three prefixes plus owner/admin policy presence. The separate `business-direct-read-role-boundary.test.sql` creates synthetic rows and remains excluded under the owner's no-fixture policy.

A follow-on child-resource check found column-level SELECT grants for `anon` and `authenticated` on `business_branches` and `business_locations`. Their live policies require only an active/published parent and do not exclude QA prefixes. The current synthetic businesses have 0 related branch rows and 0 related location rows, so this is a latent child-boundary exposure rather than evidence of existing child data leakage. Source migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` switches public policies to `private.is_public_non_qa_business`; a staged follow-up `20261220140000_scope_branch_owner_policy_to_authenticated.sql` scopes the separate owner/admin FOR ALL policy to authenticated only. Both are absent from Production. The 88-assertion catalog suite checks the helper-based policies and the authenticated-only owner policy. No database write was used for this recheck.\n\nThe current Supabase issue feed reports zero Critical findings in security, performance, and health. Warning-level findings include five anon-executable SECURITY DEFINER functions (individually reviewed as bounded public discovery/count functions and auth.uid()-based admin booleans), 43 authenticated SECURITY DEFINER functions requiring per-function review, 114 multiple-permissive-policy findings, and leaked-password protection disabled. The eight RLS-enabled tables with no policies were checked for effective browser grants; none grants direct table SELECT/INSERT/UPDATE/DELETE to anon or authenticated.

## Latest production RPC and chat-write findings — 19 December 2026

Fresh read-only Production inspection confirms the 9 source migrations after `20261211110948` remain unrecorded. Five of them address additional high-priority live gaps:

- Direct table-level INSERT/UPDATE and independent column-level INSERT/UPDATE remain granted to `authenticated` on `chats` and `messages`; the read-only check found grants on all 9 chat columns and all 6 message columns. `20261216122000_make_chat_writes_rpc_only.sql` revokes the table grants. Draft PR #72 adds `20261220110000_revoke_chat_message_column_writes.sql` to revoke the independent column grants, with a new `has_column_privilege` catalog assertion. Neither migration has been applied to Production.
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


## Production synthetic-data inventory — 20 December 2026

A read-only aggregate audit confirms Production currently has **50 total businesses, all 50 published and all 50 using the reserved `qa-test-` prefix**. There are 0 published non-QA businesses, 0 unpublished businesses, and 0 businesses with an owner profile. The production catalogue therefore contains no real activity yet.

The related inventory is 10 offers, 50 contact methods, and 3 active subscriptions (2 non-trial, 1 trial). The subscriptions have no plan ID, approver, activator, custom price, or custom duration. All 50 cover URLs point to `images.unsplash.com`; no logo URLs, `business_media` rows, or Cloudinary assets are associated with the synthetic businesses. Across 39 discovered FK relationships, all other child counts are zero. There are 10 polymorphic audit log rows linked to these businesses; preserve them during cleanup. No owner accounts are attached to the synthetic rows.

The exact cleanup inventory and gated sequence are documented in `docs/operations/PRODUCTION_QA_DATA_CLEANUP_INVENTORY_2026-12-20.md`. No delete/update was performed. Deletion remains blocked on QA validation, fresh Production backup/restore, unchanged pre-delete counts, and exact owner approval.

## Current production migration ledger comparison — 20 December 2026

The Production migration ledger contains 104 applied versions and ends at `20261211110948`. Comparing the timestamped files in `web/supabase/migrations` on `main` against that ledger found nine unrecorded source migrations: `20261211113000`, `20261211114000`, `20261211115000`, `20261211120000`, `20261211121000`, and `20261216120000` through `20261216123000`. All nine are present in the manual QA sequence; none has been applied by this workflow. The separately stored `docs/migrations/2026-12-19-referral-summary-volatility.sql` is also in the QA sequence but not in the timestamped directory.

The complete source-to-production diff and current chat/RPC findings are in `docs/operations/READ_ONLY_LAUNCH_SECURITY_RECHECK_2026-12-19.md`. The repository remains Public, Vercel remains Hobby, and no protected Vercel Preview deployment exists. Do not report launch readiness until each blocker is closed.

### Business reviews — safe server projection (20 December 2026)

Production has 0 review rows. Existing triggers already validate submission state, delivered-order verification, self-review prevention, moderation-field changes and one-time merchant replies. However, the direct browser grants remain broader than necessary: anon has SELECT column grants without a SELECT policy (therefore 0 visible rows), while authenticated has table SELECT/INSERT/UPDATE and independent column grants across all 19 fields. Public review cards attempted an anon direct query without a public read policy.

Draft PR #72 stages 20261220130000_business_reviews_safe_server_projection.sql and changes callers:
- public review cards are fetched via a server-only service projection after checking published/non-QA parent;
- submission and reply use service writes only after server-side auth, delivered-order and owner checks;
- admin moderation uses service writes after requireAdmin(), with conditional pending/flagged transitions;
- browser table grants are revoked, all column write/read grants are removed, then authenticated is granted only the nine safe insights columns.

The catalog test plan is now 88 and the coverage guard requires these caller-side checks. This migration is source-only and not applied. Do not treat the public review path or authenticated field projection as live-verified until QA RLS/pgTAP runs successfully.
