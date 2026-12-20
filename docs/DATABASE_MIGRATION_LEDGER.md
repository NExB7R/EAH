# EAH — Database Migration Ledger

**Reviewed:** 20 December 2026 (read-only Production ledger diff, QA provisioning and repository SQL inventory).  
**Status:** migration lineage requires reconciliation before a fresh QA bootstrap or disaster-recovery restore.  
**Method:** read-only Git-tree/workflow and database-catalog inspection. No production database was changed.

### Current isolated QA environment — 16 December 2026

A separate Supabase project `eah-qa` (Project Ref `qtuiklyvlboazwcgyvoz`, region `eu-central-1`, PostgreSQL 17.12) was created and verified `ACTIVE_HEALTHY`. The project-creation cost quote was USD 0/month. Read-only catalog checks found zero public application tables, views, functions, policies, or recorded migrations. pgTAP is available but not installed. No backup artifact or restore drill is verified yet; no DDL, DML, migration, registry, fixture, or seed has been applied. See [QA_PROJECT_BOOTSTRAP_2026-12-16.md](operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md).

## 1. Why this ledger exists

EAH's SQL history is split across two repository paths. CI and QA documentation each reference selected files from both. A developer must not assume that either directory alone is a complete, ordered, reproducible baseline.

## 2. Repository inventory

| Path | Files in Git at review | Observed role |
|---|---:|---|
| docs/migrations/ | 111 | Older SQL history; a subset is still explicitly consumed by CI and QA documentation |
| web/supabase/migrations/ | 30 | Timestamped application migrations in the Supabase application tree |
| web/supabase/tests/ | 34 | SQL regression tests; not migration files |
| Total | 141 | Filename inventory only; not proof of applied state |

The current `main` CI workflow `.github/workflows/quality.yml` contains 47 explicitly listed migration files on `main`, drawn from both paths and applied with `psql` to the database supplied through `SUPABASE_DB_URL`. Draft PR #72 adds four staged migrations (business-media, chat/message column grants, review projection, and branch owner policy), for 51 files on that branch. Neither list discovers and applies all SQL files automatically, and neither list is a clean-install baseline.

The QA runbook docs/qa/README.md contains a separate, ordered 11-step security/fixture boundary sequence, also spanning both directories. One item is explicitly described as proposed-only pending owner approval. This sequence is not a complete application-schema bootstrap.

The Supabase CLI config currently contains project_id = "eah" and PostgreSQL major version 17. It does not define a reconciled baseline or custom migration-path mapping for the two directories.

## 3. Known applied-state evidence

The following is the limited state that can be stated from recorded repository evidence:

- web/supabase/migrations/20261211092523_business_owner_link_disable_legacy_auto_trial.sql is documented as having been applied to the primary EAH project during a separately owner-approved window on 11 December 2026. A later read-only check recorded the legacy trigger/function absent and the runtime marker present.
- The remaining migration files must not be described as applied merely because they exist in Git, appear in the CI list, or appear in the QA sequence.
- At the time of the 14 December inventory, no dedicated non-production Supabase QA project was verified. A separate blank QA project was created on 16 December as recorded above.
- The 16 December QA catalog check confirmed an empty application schema and no migration-history table; no application migration was applied and no production database was modified.

For each future migration, record three independent states: in Git, applied to a named target, and verified by tests on that target. Never collapse them into one done label.

## 4. Current test mechanisms

### GitHub Quality Gate

.github/workflows/quality.yml:
1. Runs on application-code changes to main/PR or manually.
2. The database job requires a dedicated SUPABASE_DB_URL.
3. It fails closed if the URL points to the primary EAH Project Ref.
4. If the dedicated URL is absent, it reports the RLS/pgTAP work as skipped; that is not a pass.
5. If present and valid, the job uses an explicit ordered list of 47 files on `main` (51 on Draft PR #72), runs them with `psql`, then executes the configured SQL regression suite and RLS audit.

Do not add an arbitrary migration to a CI list without verifying dependencies, ordering, idempotency, and whether it belongs in every clean QA bootstrap.

### QA security/fixture sequence

docs/qa/README.md lists the currently required sequence for public visibility, child-resource privacy, phone search, role boundaries, server-only grants, and fixture access. It is a scenario-specific safety sequence, not an assertion that those 11 migrations alone build the whole application schema.

## 5. Main risk: fresh-project reproducibility

The split means a new developer cannot safely infer:
- which of the 141 files form the original schema baseline;
- which older files were applied outside CI or before the current workflow;
- which files are already represented in the target's supabase_migrations.schema_migrations;
- whether the 47-file CI sequence (51 on Draft PR #72) is sufficient for an empty project or assumes a pre-existing baseline;
- which one-off SQL changes exist only in historical records.

This is an open lineage/reproducibility risk, not proof that the current primary database is broken. Do not fix it by moving files, renaming migrations, applying all SQL alphabetically, or running supabase db push against the primary database.

## 6. Safe reconciliation procedure — isolated QA only

Before any clean-room bootstrap is attempted:

1. Use the dedicated non-production `eah-qa` project (Project Ref recorded above) and its separate URL/keys; never use the primary EAH project as the test target.
2. Take and verify a private backup of `eah-qa` before DDL/DML. No verified backup currently exists.
3. Read the migration-history table on QA and export a read-only schema/catalog snapshot. Preserve the output and target Project Ref in the test record.
4. Build a reconciliation table for every SQL file: path, checksum, dependency, intended order, whether historical/bootstrap/patch, whether already applied, and corresponding pgTAP test.
5. Compare the reconciliation against the exact migration list in quality.yml and sequence in docs/qa/README.md. Resolve gaps and contradictory order explicitly.
6. Test the agreed sequence against a disposable clean QA database, then run all RLS/pgTAP suites under anon, authenticated and service roles.
7. Test a second application of only migrations declared idempotent. Verify rollback/restore procedure and any data-preserving assumptions.
8. Update this ledger, DATABASE_RULES.md, docs/qa/README.md and CI together. Do not rewrite production history or edit an already-applied migration.
9. Keep the primary project untouched until a separate owner-authorized production migration plan exists.

Until the above is complete, classify fresh-QA bootstrap and full schema restore as BLOCKED — INFRA/LINEAGE, not pass.

## 7. Rules for the next migration

- Never modify, rename or move an existing migration.
- Use a unique timestamped filename for a new migration; follow the agreed canonical directory only after the lineage reconciliation is complete.
- Include purpose, dependencies, security impact, data impact, rollback/forward-repair plan and an explicit test.
- Review RLS, table grants, function EXECUTE grants and SECURITY DEFINER search_path as one boundary.
- Add the migration to the CI sequence and QA runbook only after verifying why it belongs in each.
- Test on isolated QA first. No direct SQL, migration or test write to the primary EAH project.
- Never paste connection strings or keys in Git, issues, logs or chat.

## 8. Recovery boundary

The currently documented remote encrypted backup workflow exports application roles/schema/data but explicitly excludes Supabase-managed Auth and Storage objects/configuration. It is not a full platform restore and is not point-in-time recovery.

A complete recovery design must separately cover:
- database roles/schema/data and migration-history reconciliation;
- Auth users, MFA factors and identity-provider configuration where applicable;
- Storage buckets, object bytes, metadata and access policies;
- edge/runtime secrets and provider configuration;
- DNS/domain and account control;
- post-restore RLS, login, file access, order-number continuity and background jobs.

See PROJECT_CONTINUITY.md before claiming that EAH is fully recoverable.

## 9. Owner test-data restriction — 19 December 2026

The owner's explicit prohibition on fake/disposable accounts and generated test activities supersedes any older test instructions in this ledger or the QA runbook. Do not create synthetic Supabase Auth users, fixture batches, seeded businesses, offers, orders, or any test records. Do not run `qa:seed:accounts` or account/fixture-creating E2E flows. Do not use or mutate a real account as a substitute. After the QA backup/restore and baseline prerequisites are met, permitted checks are read-only inspection and transaction-local SQL/JWT-claim tests that roll back their changes. The database itself remains off-limits until those gates are complete.


## 10. Read-only Production ledger comparison — 20 December 2026

The connected Production migration ledger returns **104 applied versions** and ends at **`20261211110948`**. A direct set comparison against the timestamped files in `web/supabase/migrations/` on `main` identifies nine source migrations not recorded in Production:

- `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
- `20261211114000_index_reviewed_foreign_key_columns.sql`
- `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
- `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
- `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
- `20261216120000_make_promo_post_review_transition_idempotent.sql`
- `20261216121000_bound_merchant_business_report_period.sql`
- `20261216122000_make_chat_writes_rpc_only.sql`
- `20261216123000_make_start_chat_idempotent_under_concurrency.sql`

All nine appear in the manual QA workflow sequence. The staged media migration `20261219202715_business_media_primary_unique_and_revoke_browser_dml.sql` appears only in Draft PR #72, not in `main` or Production. The separate `docs/migrations/2026-12-19-referral-summary-volatility.sql` is also included in the QA workflow and is not part of the timestamped `web/supabase/migrations/` directory diff.

This ledger comparison proves only file-version presence versus the Production applied-version set. It does not authorize executing the missing files. QA connection, private QA backup/restore, a canonical schema baseline, dependency review, and explicit QA DDL approval remain required. Production stays read-only until a separately approved forward-migration plan exists.

## 11. Current QA/launch consequence — 20 December 2026

The isolated QA project reports `ACTIVE_HEALTHY`, but SQL authentication currently fails. No verified QA backup/restore or canonical clean-install baseline exists, and RLS/pgTAP remains SKIPPED / NOT RUN.

Production contains 50 published synthetic `qa-test-` activities and zero real/non-QA activities. The exact child-row and subscription effects, plus preservation of 10 historical audit rows, are recorded in `docs/operations/PRODUCTION_QA_DATA_CLEANUP_INVENTORY_2026-12-20.md`. No cleanup was executed. The first real activity remains NO-GO until QA verification and the exact owner-approved, backed-up cleanup sequence have succeeded.


## 10. Production applied-version comparison — 20 December 2026

The connected Production migration ledger contains **104 applied versions** and ends at `20261211110948`. A direct set comparison against the timestamped files in `web/supabase/migrations/` on `main` identifies nine source migrations not recorded in Production:

- `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
- `20261211114000_index_reviewed_foreign_key_columns.sql`
- `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
- `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
- `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
- `20261216120000_make_promo_post_review_transition_idempotent.sql`
- `20261216121000_bound_merchant_business_report_period.sql`
- `20261216122000_make_chat_writes_rpc_only.sql`
- `20261216123000_make_start_chat_idempotent_under_concurrency.sql`

All nine appear in the manual QA workflow sequence. The staged migrations `20261219202715_business_media_primary_unique_and_revoke_browser_dml.sql` and `20261220110000_revoke_chat_message_column_writes.sql` exist only in Draft PR #72, not in `main` or Production. The separate `docs/migrations/2026-12-19-referral-summary-volatility.sql` is also included in the QA workflow and is not part of the timestamped `web/supabase/migrations/` set comparison.

This is a direct version-set comparison, not an assumption based on dates. It does not authorize applying any file. QA connectivity, private QA backup/restore, canonical baseline, dependency review and exact QA DDL approval remain prerequisites.

## 11. Current QA and launch consequence — 20 December 2026

The isolated QA project reports `ACTIVE_HEALTHY`, but SQL authentication still fails. No verified QA backup/restore or canonical clean-install baseline exists, and RLS/pgTAP is SKIPPED / NOT RUN.

Production contains 50 published synthetic `qa-test-` activities and zero real/non-QA activities. Their 10 offers, 50 contact methods and 3 active subscriptions are recorded in `docs/operations/PRODUCTION_QA_DATA_CLEANUP_INVENTORY_2026-12-20.md`; ten associated audit-log records must be preserved. No cleanup was executed. The first real activity remains NO-GO until QA verification and the exact owner-approved, backed-up cleanup sequence have succeeded.
