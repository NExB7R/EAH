# EAH — Database Migration Ledger

## Current read-only reconciliation — 2 January 2027

**Source:** `develop` at `4831fec253ef276b924ae4afc0e290685f65f63a`. **No database action was performed.**

- `web/supabase/migrations/`: **34 timestamped SQL files**.
- Production project `npmpiivmdksdirrumbmt`: **114 recorded migrations**, latest `20261227022707`.
- QA project `qtuiklyvlboazwcgyvoz`: **0 recorded migrations**; application schema exists, but the canonical manifest is still `NOT_READY`.
- Exact comparison by 14-digit source version and recorded migration name: **21/34 match Production (zero name mismatches); 13 source IDs are absent from the Production ledger**. The other 93 ledger rows have no version counterpart in the current timestamped source directory; this is an archive/source-lineage reconciliation task, not an instruction to re-run or delete live history.

### The 13 source files absent from the Production ledger

1. `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
2. `20261211114000_index_reviewed_foreign_key_columns.sql`
3. `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
4. `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
5. `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
6. `20261216120000_make_promo_post_review_transition_idempotent.sql`
7. `20261216121000_bound_merchant_business_report_period.sql`
8. `20261216122000_make_chat_writes_rpc_only.sql`
9. `20261216123000_make_start_chat_idempotent_under_concurrency.sql`
10. `20261222160000_restrict_order_requests_to_validated_server_writes.sql`
11. `20261224120000_lock_business_parent_during_chat_creation.sql`
12. `20261231120000_enable_rls_private_phone_search_hmac_keys.sql`
13. `20261231140000_harden_public_table_and_sequence_privileges.sql`

### Ledger absence versus live functional state

**A missing migration record does not prove that its effect is absent.** Read-only Production checks first collected on 1 January and reconfirmed 2 January found these effects already present despite missing version entries: server-role SELECT on `badge_catalog` and `standing_events`; the three reviewed FK indexes; the anon-only published/non-synthetic parent business policy; partner invitation pending-state row locks; idempotent pending-only promo review; bounded merchant report dates; revoked browser INSERT/UPDATE on `chats` and `messages`; conflict-safe `start_chat` reuse and QA/demo parent filtering; and the order-request INSERT revokes plus an enabled `BEFORE INSERT` eligibility trigger. Production HMAC-key RLS is also enabled. Do not replay these migrations blindly or stamp history rows to make the ledger appear aligned.

**Verified current differences that remain release gates:**

- `business_branches.branches_public_read` (`roles={public}`) allows active branches when their parent is published, without calling `private.is_public_non_qa_business`. `business_locations.bl_read_public` (`anon`) has the same parent-published-only gap. More importantly, `business_locations.bl_read_owner_admin` (`authenticated`) also has a broad `parent.is_published OR owner OR admin` condition, so any signed-in user may read locations for a published QA/demo parent. Production does have `private.is_public_non_qa_business(uuid)` (STABLE, SECURITY DEFINER, empty search_path), and its predicate requires published + excludes `qa-test-%`, `demo-%`, `eah-qa-test-%`; anon/authenticated can execute it. The intended fix is to use this helper for public/published child reads while retaining owner/admin access. Current Production counts remain **0 businesses, 0 branches and 0 locations**, so no existing child rows were found exposed; fix and test before publishing or onboarding activities.
- Production `start_chat(uuid,text)` does not take the business-parent `FOR SHARE` lock used by QA. Production does contain `ON CONFLICT`/chat-row locking logic and checks the business publication/QA prefixes; the missing guarantee is the parent-row lock across eligibility and chat creation. The source migration `20261224120000` is the separate required concurrency change and needs isolated validation.
- Production still grants `MAINTAIN` to `anon` on 75/85 public tables and to `authenticated` on 77/85; both roles retain `TRUNCATE` and `TRIGGER` on 8/85 tables. The source ACL-hardening migration is not recorded and this live privilege inventory remains open. This is a least-privilege/configuration gate, not proof of a PostgREST exploit.
- QA `private.phone_search_hmac_keys` still has RLS disabled (zero rows and no direct table grants to browser/service roles); Production has RLS enabled with one existing row. QA must be validated on a disposable restore before any persistent QA remediation.

**Decision:** keep the release NO-GO. Do not apply the 13 files as a batch, do not edit either migration ledger, and do not perform DDL on QA or Production. First reconcile the manual/alternate application history, validate the branch/location policy and concurrency changes on an approved disposable restore, and prove the ACL remediation without changing Production.

> **QA state correction first recorded 24 December 2026 and revalidated 1 January 2027:** the QA database is **not empty**. Read-only catalog inspection found EAH relations in both `public` and `private`; `supabase_migrations.schema_migrations` is absent and Supabase `list_migrations` returns no migration records. The canonical manifest remains `NOT_READY`, `schema.sql` is absent, and the disposable PostgreSQL 17 restore is `NOT_VERIFIED`, so the schema's origin and migration lineage remain unknown. The current extension inventory confirms `pgtap` 1.3.3 and `fuzzystrmatch` 1.2 are installed in `extensions`; RLS/pgTAP suites remain **NOT RUN**. Older statements below describing an empty QA application schema or missing pgTAP are historical snapshots and are superseded. See [the 24 December QA schema recheck](./operations/READ_ONLY_QA_SCHEMA_RECHECK_2026-12-24.md).

**Reviewed:** 23 December 2026 (Production migration history, isolated QA baseline and Default ACL regression coverage recheck).  
**Status:** migration lineage requires reconciliation before a fresh QA bootstrap or disaster-recovery restore.  
**Method:** read-only Git-tree/workflow and database-catalog inspection. No production database was changed.

### Historical source-to-database migration recheck — 24 December 2026 (superseded by 1 January 2027)

**Fresh read-only comparison** against the current `develop` source tree and both Supabase migration histories:

- Source snapshot: `develop` at `6b5e3929ada4b2b110e5098ce9b1c4f17b1da170`.
- `web/supabase/migrations/`: **32 timestamped SQL files**.
- Production project `npmpiivmdksdirrumbmt`: **104 recorded migrations**, latest `20261111110948_harden_badge_and_verification_caller_identity`.
- QA project `qtuiklyvlboazwcgyvoz`: **0 recorded migrations**.
- Exact filename-prefix/version comparison: **21 of the 32 current source migration IDs are recorded in Production; 11 are not recorded**. This comparison is an inventory only, not an execution order or approval to apply them.

The 11 current source files absent from the Production migration history are:

1. `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
2. `20261211114000_index_reviewed_foreign_key_columns.sql`
3. `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
4. `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
5. `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
6. `20261216120000_make_promo_post_review_transition_idempotent.sql`
7. `20261216121000_bound_merchant_business_report_period.sql`
8. `20261216122000_make_chat_writes_rpc_only.sql`
9. `20261216123000_make_start_chat_idempotent_under_concurrency.sql`
10. `20261222160000_restrict_order_requests_to_validated_server_writes.sql`
11. `20261224120000_lock_business_parent_during_chat_creation.sql` — current source Git blob `ec3d6fdd362b6dce8cf2ceac5f41f06bb83e9208`.

The eleventh entry was added after the prior 23 December ledger snapshot. It replaces `public.start_chat(uuid,text)` with a parent-row `FOR SHARE` eligibility lock, rejects unpublished and QA/demo-prefixed businesses, and retains conflict-safe chat reuse through the unique `(business_id, customer_id)` key before inserting the message. Existing repository SQL tests assert that the unique chat key is present and valid. The migration itself explicitly says to apply only after the full baseline is independently verified on QA. It has **not** been applied to QA or Production.

**Correction to older snapshots:** the earlier ten-migration delta remains a valid historical count as of its stated snapshot, but it is superseded by this 24 December comparison. At the 24 December snapshot, eleven source files were absent from Production. This count is historical and is superseded by the 1 January 2027 comparison above, which found 13 source IDs absent from the ledger; QA still has no application migration history. The 21 matching IDs do not prove a complete or reproducible clean-install baseline; the 104 Production records include older/renamed migration history, and the 32 current timestamped source files remain only one part of the repository's split historical/timestamped SQL lineage.

**Safety decision:** no SQL, DDL, migration, extension, grant, ACL, data, Auth, Storage or deployment action was performed. Do not apply any of these eleven files to Production. Do not bootstrap QA from this 32-file directory or the curated CI patch list. First establish the canonical schema lineage and verified restore path, correct QA default ACLs under a reviewed plan, then test approved migrations individually on isolated QA. Production changes require a separate exact migration/recovery plan and separate owner approval.


### Historical isolated QA environment snapshot — 23 December 2026 (superseded by the 24 December recheck)

A separate Supabase project `eah-qa` (Project Ref `qtuiklyvlboazwcgyvoz`, region `eu-central-1`, PostgreSQL 17.12) is `ACTIVE_HEALTHY`. Read-only catalog inspection confirms no EAH application relations or routines in `public` or `private`, and no application migration records. Supabase-managed system schemas remain present; this is not an empty PostgreSQL installation. Earlier read-only inspection on 21 December recorded zero Auth users/identities and zero Storage buckets/objects. Local `psql` TCP to pooler ports 5432/6543 remains unreachable before authentication.

The QA `postgres` default ACL for future `public` tables grants all eight table privileges to `anon` and `authenticated`; Production grants those browser roles only `MAINTAIN`, `TRUNCATE` and `TRIGGER`. QA's future-table default is therefore broader than Production and must be corrected before creating the EAH schema. The internal `supabase_admin` default ACL is present in both projects and cannot be changed by `postgres`; a read-only ownership check found no public relations or functions owned by that role in either project.

At this 23 December snapshot, the extension inventory was recorded as missing `pgtap` and `fuzzystrmatch`; a later 24 December `list_extensions` check supersedes that result and confirms both are installed. `supabase_vault` was 0.3.2 in QA vs 0.3.1 in Production in the earlier inventory. No extension, grant, default ACL, schema, migration, data or storage object was changed during the rechecks. No backup/restore or reproducible clean-install baseline is verified. See [QA bootstrap report](operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md).

### QA database-job preflight finding — 23 December 2026

The manual `rls-tests` job requires four Boolean confirmations, `EAH_RLS_TESTS_ENABLED=true` and an allow-listed QA URL. The target guard verifies the Project Ref but not the database's schema baseline. The baseline confirmation is currently only a manual checkbox: no checked-in baseline manifest or SHA-256 verifier runs before the job's first DDL. The job installs pgTAP before running the curated 47-file patch chain.

Because this 23 December snapshot found no EAH application relations or applied migrations, the database job was kept disabled; the 24 December catalog recheck supersedes the relation-count statement but not the missing-lineage / NOT_READY gates. Do not dispatch it with all confirmations enabled. Before any QA DDL, obtain a provenance-backed schema baseline and QA-only encrypted backup, verify restoration, correct QA `postgres` default privileges, and add a fail-closed artifact/provenance verifier before the pgTAP installation step. No SQL or extension change was made during this review.

### Primary Production migration delta — read-only recheck 22 December 2026

The live Production Supabase migration history was re-read through the Supabase integration. It still ends at `20261211110948_harden_badge_and_verification_caller_identity`. The table below records the **original nine later timestamped files** that were absent at the 22 December read-only recheck. A tenth order-write hardening migration was added to source afterward and is recorded separately below; all ten remain absent from Production.

| Source migration | Intended scope | Live evidence on 22 December |
|---|---|---|
| `20261211113000_grant_server_reads_for_badges_and_standing_events.sql` | Grant SELECT only to service_role for badge definitions and admin standing history; no browser SELECT or server mutation grants. | Neither table currently grants SELECT to anon, authenticated **or service_role**. RLS is enabled and there are zero policies. The guarded application server readers therefore cannot read these tables. |
| `20261211114000_index_reviewed_foreign_key_columns.sql` | Additive indexes for `business_subscriptions.approved_by`, `standing_events.admin_id` and `standing_events.user_id`. | None of the three named indexes exists in the live catalog. |
| `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` | Require published/non-QA parent for start_chat; serialize partner invitation accept/reject state changes. | Live function bodies lack the new parent exclusion and row-lock/pending-state transition. |
| `20261211120000_restrict_direct_business_reads_to_public_anon.sql` | Restrict direct public business SELECT to anon and exclude the three QA/demo slug prefixes while retaining owner/admin policies. | Live `businesses_public_select` still targets anon + authenticated with only `is_published = true`; selected-column grants plus the policy expose 50 published QA/demo-prefixed parent rows to direct column reads. |
| `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` | Apply the shared non-QA parent visibility helper to branch/location reads and scope branch owner-write to authenticated. | Live policies lack the helper. Both child tables currently contain zero rows; no branch/location row disclosure was confirmed. |
| `20261216120000_make_promo_post_review_transition_idempotent.sql` | Enforce one pending-to-approved/rejected promo decision and grant subscription benefit only after the successful transition. | Live approval function is replayable by row ID and can extend an active subscription repeatedly. |
| `20261216121000_bound_merchant_business_report_period.sql` | Bound merchant report windows to 1–365 days. | Live report RPC has no maximum period clamp. |
| `20261216122000_make_chat_writes_rpc_only.sql` | Revoke browser-role INSERT/UPDATE on chats/messages so writes go through the guarded RPC. | authenticated still has direct INSERT/UPDATE grants and permissive participant policies; current chats/messages row counts were zero. |
| `20261216123000_make_start_chat_idempotent_under_concurrency.sql` | Reuse the unique business/customer chat row under concurrent first-contact requests while retaining the non-QA parent guard. | Live function still uses SELECT-then-INSERT; the unique constraint prevents duplicates but a concurrent losing request can fail instead of reusing the row. |

A separate hardening patch, `docs/migrations/2026-12-02-public-search-definer-hardening.sql`, is not one of the ten timestamped source migrations and must not be silently folded into that count. It contains additional replacements for `request_promo_post` and `reply_to_review`, plus public search/legacy RPC restrictions. It belongs to the separate curated patch chain and needs its own dependency/order review.

A second historical one-off patch, `docs/migrations/2026-12-19-referral-summary-volatility.sql`, is also outside the ten timestamped delta and the eleven-item security segment. It changes `public.get_my_referral_summary()` from `STABLE` to `VOLATILE` because the body lazily writes a referral code, and hardens its `search_path` to `pg_catalog, public, extensions`. Production catalog inspection still reports the live function as `STABLE`, and the live migration list does not include this patch; it is therefore **not applied**. Its companion catalog assertion is present in `web/supabase/tests/security-definer-rpc-boundaries.test.sql` but has not run against a complete isolated QA schema. Include this patch as a separate dependency-ordered item after the EAH schema/function exists; do not treat it as a timestamped `web/supabase/migrations/` entry or apply it directly to Production.

**Interpretation:** this table is a source-vs-live inventory, **not an approved execution order**. The ten un-applied source migrations do not form a self-sufficient clean-install baseline, and the historical `docs/migrations/` path remains separate. Do not apply them directly to Production or run them alphabetically. Reconcile exact dependencies and the complete curated patch sequence on a backed-up, fully bootstrapped isolated QA project first, execute the permitted read-only/catalog tests plus authorized behavioural tests there, then prepare a separate Production diff/recovery plan for explicit approval.

### Source-order and test-boundary reconciliation — 22 December 2026

The original version-by-version comparison of 30 timestamped files found 21 source IDs present in the live Production ledger and the nine older missing entries listed above. On 22 December a tenth, separate order-write hardening migration was added to the source tree; the current source inventory is therefore **31 timestamped files, 21 known IDs present in the previously verified live ledger, and 10 source migrations not applied**. The live Production ledger still ends at `20261211110948`; no new migration was applied. This is a version comparison, not a claim that every historic Production migration is represented in the current source folder: the 104-record live ledger also contains historical/renamed versions whose IDs do not map one-to-one to the 30 current filenames.

The earlier helper migration `20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` is **confirmed present in Production's applied-migration list**. It creates `private.is_public_non_qa_business(uuid)`, used by the later branch/location policy migration. It is therefore a verified prerequisite already applied to Production, not an additional missing migration.

The current `.github/workflows/quality.yml` database job lists this dependency-aware migration segment in the following order (the first item is already recorded in Production; the next nine form the older delta; the final order-write migration is newly staged and not applied):

1. `20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` — prerequisite helper and earlier child-resource hardening.
2. `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`.
3. `20261211114000_index_reviewed_foreign_key_columns.sql`.
4. `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`.
5. `20261211120000_restrict_direct_business_reads_to_public_anon.sql`.
6. `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` — consumes the helper from step 1.
7. `20261216120000_make_promo_post_review_transition_idempotent.sql`.
8. `20261216121000_bound_merchant_business_report_period.sql`.
9. `20261216122000_make_chat_writes_rpc_only.sql`.
10. `20261216123000_make_start_chat_idempotent_under_concurrency.sql` — final `start_chat` definition, following the QA guard in step 4.
11. `20261222160000_restrict_order_requests_to_validated_server_writes.sql` — revoke direct browser INSERT on `order_requests` and add a locked, fail-closed database eligibility trigger. This is a staged source patch only; it must not run until the full QA baseline, backup/restore and explicit DDL approvals exist.

This confirms the intended order of this **curated security patch segment only**. The workflow now selects a total of 47 curated migration/patch files and assumes a complete pre-existing EAH schema. It is not a clean-install manifest and must not be used to initialize the empty QA project by itself. The separate `docs/migrations/2026-12-02-public-search-definer-hardening.sql` patch also remains a distinct dependency/order item; it is not part of the ten timestamped delta or the eleven-item segment above.




### Current SQL inventory after the order boundary patch — 22 December 2026

The latest source tree adds one timestamped migration compared with the earlier 196-file inventory snapshot: **197 tracked SQL files** are now present (112 historical `docs/migrations/` entries + 31 timestamped `web/supabase/migrations/` files + 35 SQL tests + 19 ancillary files). At the 22 December order-boundary checkpoint, `security-boundary-catalog.test.sql` had 107 assertions; on 23 December four Default ACL assertions increased the current plan to 111. No new SQL test file or timestamped migration was added. Of the 31 timestamped source IDs, 21 were present in the previously read 104-record Production ledger; ten are currently un-applied. The new `20261222160000_restrict_order_requests_to_validated_server_writes.sql` is the tenth un-applied source migration. The old 196-file statement above remains a historical count at its named Git commit, not the current tree count.

### Additional order-request write-boundary migration — 22 December 2026

`web/supabase/migrations/20261222160000_restrict_order_requests_to_validated_server_writes.sql` is the tenth unrecorded source migration beyond the original nine-file Production delta. It removes table-level and column-level `INSERT` from `PUBLIC`, `anon` and `authenticated` on `public.order_requests`, preserves the existing server-role INSERT grants, and adds a non-RPC SECURITY DEFINER trigger that rechecks the registered customer identity, published/non-QA business, linked merchant role, online-order flag, active settings, positive deadline/ETA, offline state and suspension window under row locks. It resets server-managed initial state and derives deadlines from the locked settings. The only current application INSERT callsite was moved to the server-only service client in `submitOrder`, after its existing session, fail-closed rate-limit, business/settings and attachment-proof checks.

The curated manual QA chain includes this migration as item 11 after the earlier chat idempotency patch. At the 22 December order-boundary checkpoint, the paired catalog suite planned 107 assertions (87 prior assertions plus 20 order-boundary assertions). Four further Default ACL assertions added on 23 December bring the current plan to 111; the read-only coverage guard requires all four messages, the 111 plan and the order migration's presence in the manual QA sequence. This provides source/CI coverage only. The order migration and any ACL remediation have not been applied to Production or QA, and the QA/pgTAP job remains SKIPPED / NOT RUN. The Production source-migration delta remains ten; do not change the live migration ledger or execute any patch without the recovery, clean-install baseline and exact approval prerequisites.

#### Source caller review

A focused read-only review of public discovery/detail, seller authorization/data access, admin activity operations, reviews, activity actions, contact/action tracking, sitemap and AI discovery callers found:

- General public lists use the server-only data layer and apply published/non-QA filtering.
- Public detail lookup uses a server service client, rejects QA slugs unless an explicitly allowed local preview mode is active, and removes `owner_profile_id` before returning the public payload.
- Signed-in owner checks in seller/role paths filter by the current `owner_profile_id` and rely on the dedicated owner policy; admin reads/writes use server-side privileged clients after their admin authorization path.
- Review, activity, tracking and contact actions check published state and reject QA/demo slugs before proceeding.

This is a **focused source/caller review**, not an exhaustive repository-wide proof and not a live authorization test. It did not identify a clear normal public-page dependency on the broad authenticated public-parent SELECT policy, but the reviewed production policy remains a confirmed P1 boundary defect until the migration is tested and approved. Source inspection does not establish runtime RLS behavior.

#### Test coverage and prohibited fixture tests

The curated database workflow includes the following relevant read-only/catalog coverage:

- `security-definer-rpc-boundaries.test.sql`: 55 declared assertions, covering QA parent validation, invitation row locks, promo single-use behavior, report bounds, RPC-only chat/message writes and concurrent chat reuse.
- `server-only-table-read-grants.test.sql`: 14 catalog assertions for service-role-only SELECT and absence of service-role mutation grants.
- `foreign-key-indexes.test.sql`: 3 catalog assertions for the additive FK indexes.
- `security-boundary-catalog.test.sql`: 87 catalog assertions; includes parent-table grants/policy scope and branch/location policy metadata.
- The workflow also runs `public-child-privacy-boundaries.test.sql` and the comprehensive RLS audit as part of its selected suite.

Two direct behavioural row-visibility tests are explicitly excluded from automatic execution because they insert synthetic fixture rows, even though their transaction ends with `ROLLBACK`:

- `business-direct-read-role-boundary.test.sql` — 7 assertions, synthetic parent-business rows.
- `branch-location-qa-visibility.test.sql` — 12 assertions, synthetic businesses, branches and locations.

They remain **DO NOT EXECUTE** under the owner's no-synthetic-data rule. Their row-level behavior is therefore **unverified**; the 87-assertion catalog test checks policy definitions only and is not a substitute for row-level RLS behavior. No fixture data or database test was run during this reconciliation.

**Disposition:** the source delta and curated patch order are now documented. The QA database is still empty, has no verified private backup/restore or canonical schema baseline, and RLS/pgTAP has not run. Do not add the QA Service Role key to Vercel or apply any of these migrations until those prerequisites, the required owner approvals and the separate commercial hosting gate are resolved.

No Production or QA DDL/DML, grant/revoke, index creation, migration application, cleanup, Auth/Storage write, backup/restore or deployment was performed during this recheck.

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


## QA security migrations and restore drill — 31 December 2026

The following changes exist in the source migration tree and are permitted for testing only on a disposable PostgreSQL target:

- `20261231120000_enable_rls_private_phone_search_hmac_keys.sql`: enables RLS on the private phone HMAC key table without FORCE RLS or browser policies.
- `20261231140000_harden_public_table_and_sequence_privileges.sql`: removes elevated table privileges and hardens future public table/sequence defaults. The current source version contains the approved role/default-ACL preflight.

The phone-key and public ACL migrations are the only migrations in the isolated launch-security drill. The proposed durable health-history feature remains separate in Draft PR #196 and is not part of this launch gate. Git presence is not evidence that either migration has been applied to a database.

**Execution status:** none of these migrations was applied to the persistent QA or Production projects as part of this work. The normal Quality Gate has no live database DDL job and records database security tests as NOT RUN. The separate manual restore drill exports schema only and applies the allow-listed migrations solely to a disposable PostgreSQL 17 target.

The canonical QA manifest remains `NOT_READY`. This drill is not a clean-install migration baseline and does not verify historical migration lineage, Auth recovery, Storage metadata/object bytes, Edge Functions, Vault secrets or project settings. Do not mark the manifest VERIFIED from source tests or a schema-only drill alone.

See `docs/operations/QA_ISOLATED_SECURITY_MIGRATION_DRILL_2026-12-31.md` for the exact execution boundary and evidence requirements.
