# EAH — Database Migration Ledger

**Status:** migration lineage requires reconciliation before clean QA bootstrap or additional QA migrations. Production remains untouched.

### Latest QA state — manual schema-only import (24 December 2026)

- The owner imported only the extracted schema.sql from the encrypted prelaunch export into isolated QA, then ran an owner-held upgrade/test script. Reported result: 365 passed / 54 failed. The script and assertion-level output are not tracked, so this is not reproducible acceptance evidence.
- This is **not** a backup restore drill. No complete database restore to a disposable PostgreSQL 17 target has been verified.
- Read-only inventory finds 85 public tables and one private table. All public tables have RLS enabled; eight have no policies. pgTAP 1.3.3 is installed, but the application migration ledger is absent.
- The queried QA system/application tables are empty: businesses, business_media, site_designs, subscription_plans, business_subscriptions, ad_slots and ad_slot_pricing. No fake/test users or activity fixtures were created. Do not invent prices or trial-plan rows.
- The postgres public default ACL still grants MAINTAIN, TRUNCATE and TRIGGER to anon/authenticated. The reviewed Default ACL bootstrap and evidence remain incomplete.
- The QA manifest remains NOT_READY. Remote PG17 restore proof, canonical schema and complete SQL source inventory, Default ACL review and external Manifest hash pin are missing. Schema-only import does not satisfy these gates.
- No assistant-run QA/Production DDL/DML, migration, ACL change, Auth/Storage write or deployment occurred during this review. The owner's manual import/test actions were on QA only.

### Source remediation staged for review — 24 December 2026

Branch: fix/qa-database-security-and-test-drift-2026-12-24. The following seven SQL migrations and test corrections are staged in source only; none has been executed:

1. Revoke excess browser-role MAINTAIN/TRUNCATE/TRIGGER/REFERENCES privileges from existing public tables.
2. Harden review-reply and promo-post RPCs; correct referral-summary volatility/search path.
3. Add fail-closed primary logo/cover uniqueness and remove browser DML/column grants on business_media.
4. Reconcile the owner-link runtime marker only if the old auto-trial function and trigger are absent; abort on unexpected state.
5. Restore comment-parent integrity and guarded edits/soft deletion, including the owner's limited soft-delete after the parent is hidden; revoke direct trigger-function execution.
6. Restore only the 14 reviewed subscription-plan rows and 4 existing ad-slot catalog rows from non-personal Production configuration. It validates exact rows if a full data restore already supplied them, aborts on partial/divergent rows, does not create `home_footer`, and does not invent ad-duration pricing.
7. Add atomic subscription approval/trial/expiry functions, with fail-closed checks for the Basic/Featured Monthly configuration and active/trial unique index.

The branch also corrects stale catalog assertions for current policy delegation, self-removal when a parent is hidden, disabled legacy RPCs and trigger catalog checks. The latest read-only run reports 11/114 catalog failures (#3/#4/#5/#6/#8 ACL, #44/#51 comment soft-delete policy/trigger, #64/#65 promo/review RPC, #91/#92 business-media), and 28/30 public-child privacy checks (the two comment findings). Home-footer ad pricing is excluded: its historical migration activates the slot and modifies pricing metadata; it needs a separate reviewed business/pricing decision.

**Do not execute the staged migrations** until the QA restore, canonical schema/source baseline, Default ACL proof and manifest gate are verified and the named pgTAP tests can run reproducibly. This branch does not authorize Production changes.

---
## 1. Why this ledger exists

EAH's SQL history is split across two repository paths. CI and QA documentation each reference selected files from both. A developer must not assume that either directory alone is a complete, ordered, reproducible baseline.

## 2. Repository inventory

| Path | Files in Git at 21 Dec 2026 | Observed role |
|---|---:|---|
| docs/migrations/ | 112 | Historical SQL path; not a single automatically ordered CLI migration chain |
| web/supabase/migrations/ | 30 | Timestamped application migration path |
| web/supabase/tests/ | 35 | SQL regression tests; not migrations |
| docs/qa/ | 5 | Retired fail-closed QA scripts |
| docs/rollback/ | 5 | Retired fail-closed rollback scripts |
| docs/seeds/ | 9 | Retired fail-closed seed/cleanup scripts |
| **Total** | **196** | Complete tracked `.sql` inventory; not proof of applied state |

The CI workflow `.github/workflows/quality.yml` contains a curated list of 46 explicitly selected migration/patch files, drawn from both migration paths and applied with `psql` to the database supplied through `SUPABASE_DB_URL`. It does not discover and apply all SQL files automatically, and it assumes the application schema already exists.

The QA runbook docs/qa/README.md contains a separate, ordered 11-step security/fixture boundary sequence, also spanning both directories. One item is explicitly described as proposed-only pending owner approval. This sequence is not a complete application-schema bootstrap.

The Supabase CLI config currently contains `project_id = "eah"` and PostgreSQL major version 17. It does not define a reconciled baseline or custom migration-path mapping for the two historical directories.

## 2A. Complete SQL inventory snapshot — 21 December 2026

A complete recursive Git tree scan at commit `0dce3e02fb4ba24c5ea1a29318347dafe7b8c53d` returned `truncated=false` and **196 tracked SQL files**: 142 migration-path entries (112 historical `docs/migrations/` + 30 timestamped `web/supabase/migrations/`), 35 SQL test files, and 19 ancillary files (5 QA + 5 rollback + 9 seed/cleanup). All 19 ancillary files were inspected and verified fail-closed with no executable DDL/DML/GRANT/REVOKE tokens after stripping comments and quoted literals. After that snapshot, one additional one-off data migration (`docs/migrations/2026-09-25-normalize-profiles.sql`, already included in the 112-file historical path count) was retired too. The current branch therefore has 20 syntactically complete exception-only SQL stubs; eight paths are explicitly covered by the regression guard.

The 142 migration-path files are not necessarily 142 independently applicable migrations. The historical `docs/migrations/` path is not a canonical CLI chain. Full path, byte size and Git blob ID are recorded in [SQL Baseline Inventory](operations/SQL_BASELINE_INVENTORY_2026-12-21.md).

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
5. If present and valid, the job uses an explicit ordered list of 46 files, runs them with psql, then executes the configured SQL regression suite and RLS audit.

Do not add an arbitrary migration to a CI list without verifying dependencies, ordering, idempotency, and whether it belongs in every clean QA bootstrap.

### QA security/fixture sequence

docs/qa/README.md lists the currently required sequence for public visibility, child-resource privacy, phone search, role boundaries, server-only grants, and fixture access. It is a scenario-specific safety sequence, not an assertion that those 11 migrations alone build the whole application schema.

## 5. Main risk: fresh-project reproducibility

The split means a new developer cannot safely infer:
- which of the 142 migration-path files form the original schema baseline;
- which older files were applied outside CI or before the current workflow;
- which files are already represented in the target's supabase_migrations.schema_migrations;
- whether the 46-file CI patch sequence is sufficient for an empty project (it is not a proven clean-install baseline);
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


## Archived one-off cleanup draft — 21 December 2026

- `docs/migrations/2026-11-14-cleanup-demo-data.sql` was a historical manual cleanup draft containing direct DELETE statements. It is **not** a timestamped Supabase application migration, and no evidence establishes that it was applied to any database.
- The file has now been converted to an exception-only stub. Executing it stops with an explicit error; it performs no DDL or DML.
- It is not referenced by the current Quality Gate or curated QA migration sequence. Do not restore its historical DELETE statements or derive a new cleanup list from Git history.
- Any future QA/Production cleanup must use the current dated inventory, verified backup/restore, exact live target checks and explicit approval.
