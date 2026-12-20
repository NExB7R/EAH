# EAH — Read-only launch and database security recheck

## Current verified checkpoint — 20 December 2026

**Release decision: NO-GO.** No first real activity, Production migration, public launch, or Vercel Preview is approved.

### Source and CI
- Current `main` is `a38d9a729ce87110459d5837b90af3f8a46ed893`. Quality Gate, CodeQL, Invariants, Context Map, and Full Git History Secret Scan completed SUCCESS on this commit.
- PR #72 remains Draft/unmerged. Its previous application-code head `04d67a0202a43ec0ad071038d174183e5e491671` passed Quality Gate, CodeQL, and Invariants. A further read-only ACL check found independent column-level writes on chats/messages; the PR now stages a follow-up revoke migration, expands the RPC boundary suite to 56 assertions, and adds a coverage-guard check. Quality Gate, CodeQL, and Invariants are currently rerunning for that code update.
- PR #72 stages a partial unique published logo/cover index and removal of browser table/column write and MAINTAIN grants. No database has received this migration.
- RLS/pgTAP remains SKIPPED / NOT RUN. The 88 catalog assertions are source expectations only, not a database pass.

### Production database
- Supabase reports 104 applied migration versions; latest is `20261211110948`. Nine timestamped migrations in `web/supabase/migrations` are not recorded in Production. The manual QA sequence contains 47 files on `main`; Draft PR #72 adds two staged privilege-hardening migrations (49 on that branch). Neither is a clean-install schema baseline.
- `business_media` has RLS and the published/non-QA read policy, but no partial unique index. Browser grants include `authenticated` table-level INSERT/UPDATE/DELETE/MAINTAIN and independent INSERT/UPDATE on all eight columns; `anon` has MAINTAIN but no DML. PR #72 contains the proposed QA-only correction; it is not merged/applied.
- **P1 direct business-parent read exposure:** `anon` has SELECT grants on 41 `businesses` columns and `authenticated` on 57 columns (including `owner_profile_id` and internal trust/engagement fields). The live `businesses_public_select` policy currently applies to both roles and checks only `is_published IS TRUE`; a `SET LOCAL ROLE` read-only check confirmed both `anon` and `authenticated` can read all 50 published QA activities. The source migration `20261211120000_restrict_direct_business_reads_to_public_anon.sql` narrows this to `anon` only and excludes `demo-`, `qa-test-`, and `eah-qa-test-`, preserving owner/admin policies. It is absent from Production's ledger. The catalog suite assertion and its coverage guard have now been strengthened to verify that exact contract.
- **Related child-read boundary drift:** `business_branches` exposes column-level SELECT to `anon` and `authenticated`; its live `branches_public_read` policy checks active branch + published parent but omits the non-QA helper. `business_locations` also exposes column-level SELECT to both roles; live `bl_read_public` and `bl_read_owner_admin` permit any published parent without excluding QA. Current Production inventory found 0 branches and 0 locations attached to the 50 synthetic parents, so no current child rows were exposed by these policies. Source migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` already fixes both policies using `private.is_public_non_qa_business` and preserves owner/admin access; it is also absent from Production's migration ledger. The catalog suite already asserts the helper-based parent boundary, but no live RLS test has run.
- Production still has direct browser table-level INSERT/UPDATE and independent column-level INSERT/UPDATE on all 9 `chats` columns and all 6 `messages` columns; participant UPDATE policies permit updating other participants' message rows. The existing RPC-only migration revokes table grants, and Draft PR #72 now adds `20261220110000_revoke_chat_message_column_writes.sql` to revoke the independent column grants. The new 56-assertion RPC boundary test checks effective column privileges; its CI rerun is in progress and RLS/pgTAP remains NOT RUN. Live `start_chat`, promo review, partner invitation transitions, merchant report and referral summary also differ from reviewed source fixes. The details and exact missing migration versions appear below.
- The 8 RLS-enabled tables with no policies have no direct table SELECT/INSERT/UPDATE/DELETE grants for anon/authenticated; do not add public policies to silence Advisor warnings.
- No Critical Supabase security/performance/health issues were reported at the queried severity. Warning findings remain, including 5 anon-executable and 43 authenticated-executable SECURITY DEFINER functions, 114 multiple-permissive-policy overlaps, and leaked-password protection disabled. The five public functions were individually reviewed; do not blanket-revoke. The 43 authenticated functions still require complete per-function review.

### Synthetic Production data
- Production contains 50 businesses, all published and all reserved `qa-test-` rows; 0 real/non-QA businesses, 0 unpublished businesses, 0 owners.
- Associated children: 10 offers, 50 contact methods, 3 active subscriptions. Ten polymorphic audit-log rows are linked and must be preserved.
- The 50 cover URLs point to Unsplash; no canonical media or Cloudinary objects are associated.
- Exact selectors, all discovered child-row counts, cascade consequences and cleanup checks are in `PRODUCTION_QA_DATA_CLEANUP_INVENTORY_2026-12-20.md`. No deletion was executed.

### QA and hosting
- QA project metadata is ACTIVE_HEALTHY (PostgreSQL 17.12, eu-central-1), but SQL authentication fails. No verified QA backup/restore or canonical schema baseline exists.
- Vercel remains Hobby, which is not eligible for EAH's planned commercial operation. Preview has QA URL/publishable key/allow-list but no QA-only Service Role key. No deployment was created.
- GitHub repository remains Public; review repository visibility/collaborators before launch.
- No Production/QA DDL or DML, migration, backup/restore, fake account, fixture, deletion, secret change, provider setting change, or deployment was performed.

**Next gates:** restore authenticated access to the isolated QA database; establish a verified QA backup/restore and canonical schema baseline; run the manually approved QA-only migration/RLS sequence; then execute the precise backed-up synthetic-data cleanup with owner approval. Only after those checks may the first real activity be added.

---
### Authenticated RPC and chat/write boundary — fresh read-only production review, 19 December 2026

The 43 authenticated-executable SECURITY DEFINER functions were inventoried by name, signature, fixed search_path and return type; this is not yet a complete manual review of every body. A deeper review of the high-impact mutation paths found the following **live production** gaps. The relevant migration files and matching read-only catalog assertions already exist on `main`, but are not recorded in the production migration ledger.

1. **P1 — direct chat/message writes remain available.** `authenticated` has direct table-level INSERT/UPDATE and independent column-level INSERT/UPDATE grants on all 9 columns of `public.chats` and all 6 columns of `public.messages`. RLS is enabled and registered-account restrictive policies are present, but the permissive policies `chats_customer_insert`, `messages_chat_insert`, `chats_participants_update`, and `messages_chat_update` still allow a registered participant to create their own chat row for a supplied business ID, post messages in that chat, and update chat/message rows in conversations they participate in. A fresh read-only count found **50 published businesses** with `demo-`, `qa-test-`, or `eah-qa-test-` slug prefixes. The chat insert policy does not test publication or those prefixes. The direct write path therefore bypasses the stricter RPC boundary and can create chat/message rows for QA/demo activities. `anon` has no DML grants. Source migration `20261216122000_make_chat_writes_rpc_only.sql` revokes table-level browser INSERT/UPDATE while preserving reads and service-role writes. Draft PR #72 adds `20261220110000_revoke_chat_message_column_writes.sql` for the independent column grants; neither migration has been applied to Production.

2. **P1 — promo approval can be replayed.** The live `review_promo_post` SECDEF body updates a row by id without `status = 'pending'`; repeated approvals can each extend an active subscription by another 15 days. Source migration `20261216120000_make_promo_post_review_transition_idempotent.sql` enforces a single pending-to-approved/rejected transition and only applies the benefit after a successful transition. The function already has an in-body super-admin check; anon cannot execute it.

3. **High — chat creation RPC omits QA exclusion and has a first-contact race.** Live `start_chat` checks `is_published` only, not demo/QA slug prefixes, and uses SELECT-then-INSERT. The valid unique index `chats_business_id_customer_id_key` prevents duplicate rows, but a concurrent losing request can fail on the unique key instead of reusing the existing chat. Source migrations `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` and `20261216123000_make_start_chat_idempotent_under_concurrency.sql` add non-QA validation and conflict-safe row reuse/locking.

4. **High — partner invitation accept/reject can race.** Live `accept_partner_invitation` and `reject_partner_invitation` read a pending row without `FOR UPDATE` and update by id without rechecking pending status. Concurrent decisions can both observe pending and race to conflicting outcomes. The source migration `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` locks the row and performs a conditional pending-state transition.

5. **High — merchant report has no maximum date range.** Live `merchant_business_report` clamps `p_days` to at least one but has no upper limit, allowing unbounded historical scans. Source migration `20261216121000_bound_merchant_business_report_period.sql` clamps requests to 1–365 days.

The selected `security-definer-rpc-boundaries.test.sql` contains catalog assertions for chat/business QA filters, partner invitation locks, promo single-use transition and benefit ordering, report-period cap, direct chat/message table and column write revocations, and unique-key plus ON CONFLICT/row-lock idempotency. It was extended from 55 to 56 planned assertions for the new all-column privilege check. The earlier 55-assertion version passed source CI; the latest 56-assertion code rerun is in progress and has **not** run against a database because RLS/pgTAP remains SKIPPED / NOT RUN.

**No live changes were made.** No chats, messages, promo decisions, subscriptions, invitations, or other application rows were created or changed. All corresponding source migrations remain unapplied in Production pending QA backup/restore, a clean schema baseline and explicit QA DDL approval.


---


## No-data RLS/pgTAP refactor — 19 December 2026 (source-only)

- The staged migration chain now has one canonical parent-visibility helper: `private.is_public_non_qa_business(uuid)`. The private-helper migration is ordered before the two legacy parent/child boundary patches; both patches now call the private helper and no longer create a duplicate public RPC.
- The initial catalog-only replacement contained 83 assertions. Four business-media checks were added on 19 December, so the current `security-boundary-catalog.test.sql` plans **87** catalog assertions for RLS, roles, grants, image uniqueness, media read policy, and sync trigger boundaries. It creates no application rows or Auth users.
- The automated pgTAP command selects 26 SQL test files; the source guard also scans `rls-audit.sql`. An over-escaped regex in the first guard version was detected and corrected in commit `d69adb79723ed150d903246727713182d4468d1f`. The corrected pattern was tested directly against INSERT/UPDATE/DELETE/GRANT/CREATE/EXECUTE and then exercised by CI. Quality Gate `50476445016` logged both the 27-file read-only SQL scan and the complete 34-test inventory partition.
- Seven former fixture-writing/attempting tests are excluded from the automatic RLS job and marked **LEGACY — DO NOT EXECUTE**: `rls.test.sql`, `business-media-sync.test.sql`, `public-qa-fixture-boundary.test.sql`, `profiles-self-only-read.test.sql`, `start-chat-qa-boundary.test.sql`, `business-direct-read-role-boundary.test.sql`, and `branch-location-qa-visibility.test.sql`. Their data-dependent behavior remains NOT VERIFIED.
- This is a source/CI/test-policy correction only. The workflow still applies a curated DDL migration sequence when explicitly enabled; it must remain disabled until QA backup/restore, schema baseline and owner approval are complete. RLS/pgTAP has not been run against any database.

**Date:** 19 December 2026  
**Repository:** `NExB7R/EAH`  
**Branch:** `main`  
**Latest source/CI checkpoint:** `f4245e45b7f69f5de7db933fcbee6c5782ac4853`  
**Application/runtime code checkpoint:** `1d4dde4b4fb88c185e0b36d81e1c6b25c49e4213`  
**Scope:** Read-only Supabase inspection plus GitHub SQL/workflow/test/documentation changes. No Supabase DDL/DML, no data changes, no hosting settings or deployment.

## Decision

**NO-GO remains in force for the first real activity, public release, or a Vercel Preview deployment.**

The runtime application checkpoint remains `1d4dde4...`; this pass changed database migration source, pgTAP test selection, the read-only SQL guard, the coverage-matrix guard and QA/launch documentation, but did not change application TypeScript behavior. The expanded source/CI checkpoint `f4245e45...` passed the Quality Gate, CodeQL, Invariants, Context Map and full-history secret scan. The existing public no-database smoke result on the earlier application checkpoint remains a separate historical result.

## Verified source and CI state

All source/CI checks below ran on corrected checkpoint `d69adb79723ed150d903246727713182d4468d1f`:

- Quality Gate: [50476445016](https://github.com/NExB7R/EAH/actions/runs/50476445016) — **SUCCESS**.
- CodeQL: [50476445012](https://github.com/NExB7R/EAH/actions/runs/50476445012) — **SUCCESS**.
- Invariants: [50476444985](https://github.com/NExB7R/EAH/actions/runs/50476444985) — **SUCCESS**.
- Context Map: [50476445010](https://github.com/NExB7R/EAH/actions/runs/50476445010) — **SUCCESS**.
- Full Git-history secret scan: [50476445020](https://github.com/NExB7R/EAH/actions/runs/50476445020) — **SUCCESS**.
- Vitest: **859/859 tests across 147/147 files**.
- Build (Webpack), TypeScript, changed-file Prettier, Stylelint, QA fixture-safety checks, QA target guard, corrected read-only SQL guard, production npm audit, Knip and jscpd all passed. Production npm audit reported **0 vulnerabilities**. ESLint had **0 errors / 33 warnings**.
- The corrected read-only guard scanned the selected 26 pgTAP files plus `rls-audit.sql` (27 total) and printed: `Verified 27 RLS/pgTAP files contain no application-row writes, fixture creation, or schema/permission mutations.`
- The database gate explicitly recorded **Database security tests NOT RUN** and the actual RLS/pgTAP job was **SKIPPED**. This is not an RLS pass and no SQL tests were executed against QA or production.

The earlier successful Quality Gate on `e97bd6e...` is not used as evidence for the scanner because its first regex version was over-escaped. The corrected and expanded checkpoint above is the validated run.

## Fresh read-only production findings

The live production migration history currently ends at `20261211110948` (104 recorded versions). Exactly nine later application migrations in Git are not recorded as applied:

- The live migration ledger contains 104 recorded versions and currently ends at `20261211110948`. Exactly nine later timestamped application migrations are present in Git but absent from the live history:
  - `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
  - `20261211114000_index_reviewed_foreign_key_columns.sql`
  - `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
  - `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
  - `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
  - `20261216120000_make_promo_post_review_transition_idempotent.sql`
  - `20261216121000_bound_merchant_business_report_period.sql`
  - `20261216122000_make_chat_writes_rpc_only.sql`
  - `20261216123000_make_start_chat_idempotent_under_concurrency.sql`

Filenames in Git are not proof of application.

A read-only catalog query reconfirmed that the previously documented parent/child visibility and chat-write boundaries remain broader in production than the current source migration proposals intend. The corresponding source migrations and regression tests exist, but have not been proven on a bootstrapped QA database or applied to production. The live chat RPC definition also remains behind the newer source proposal.

Supabase Advisor, rechecked on 19 December, reports:
- 5 `SECURITY DEFINER` functions executable by `anon`;
- 43 such functions executable by `authenticated`;
- leaked-password protection disabled;
- 8 tables with RLS enabled but no policy;
- 114 multiple-permissive-policy warnings, 3 unindexed foreign keys, and 69 unused-index notices.

These are different classes of findings. The SECURITY DEFINER results require per-signature body, caller, grants, ownership, and test review; they are **not proof that every listed function is exploitable**. RLS-enabled tables with no policy are deny-by-default for ordinary API roles and are not automatically exposures. Do not revoke grants or add policies in bulk. Preserve the least-privilege contract and verify server-side callers first.

All 85 public application tables returned by the metadata tool had RLS enabled. This fact does not establish that every policy or grant is correct.

## QA environment and backup

The separate `eah-qa` project metadata currently reports **ACTIVE_HEALTHY**, PostgreSQL `17.12.0.002`, region `eu-central-1` (confirmed 19 December 2026). However, SQL/catalog inspection from the connected read-only tool failed authentication for its `supabase_read_only_user`; the project service status is healthy, but the current schema/table/migration/extension state could not be re-verified in this session. The last schema inventory on 16 December reported an empty application schema and no verified pgTAP extension. Do not interpret the read-only connector credential failure as a paused project.

The QA project remains blocked by the previously documented prerequisites:
1. A QA-specific private backup with checksums and a documented restore drill.
2. A canonical, reproducible schema baseline built from reconciled migration provenance.
3. An approved, ordered security migration sequence on QA.
4. After the QA backup/restore and schema baseline are verified, run the read-only catalog pgTAP suite under the approved roles/JWT claim contexts. Do not insert application rows, even in a rollback transaction.

The existing `qa:backup:prelaunch` script and encrypted workflow are explicitly scoped to the primary EAH project. They must not be repurposed for QA or used to make EAH a test target. The 46-file CI patch list and the scenario-specific QA runbook are not a clean-install schema baseline. Do not replay all 141 SQL files alphabetically.

The owner's 19 December prohibition remains absolute: no synthetic Auth users, fake activities/offers/orders, fixtures, Seeder, Cleanup, or account-creating E2E. A database transaction rollback does not undo Auth, Storage, or external side effects.

## Hosting and repository controls

- GitHub still reports the repository as **Public**. The full-history secret scan passed, but that does not remove the need for the owner to change repository visibility and review access from GitHub Settings.
- The GitHub integration could not read the branch-protection endpoint (403: integration access not granted); current protection/ruleset state is therefore **not re-verified** in this check.
- No Vercel or Netlify deployment, Preview, promotion, setting, DNS, billing, or secret change was made. Existing Vercel commercial-plan and preview gates remain in their operations runbooks; re-check the provider dashboard before any authorized deployment.

## Vercel read-only recheck — 19 December 2026

The connected Vercel context still reports team `eah-74a0` on the **Hobby** plan. The linked project `eah` remains associated with `NExB7R/EAH`.

- Project metadata reports `live=false`; this is recorded as provider metadata only and is not interpreted as a definitive outage or suspension cause.
- The latest deployment returned by the project/deployment APIs is `READY`, Production target, created **14 November 2026 22:02:13 UTC**, built from old commit `62e152d3a1d834416a4a307a279a9403298fb18f`. It is not the current application source.
- Project password protection is disabled. SSO protection is configured for all deployments except custom domains; verify access protection for every exact domain before using any URL as a private preview.
- No current preview deployment was created or tested. No build, deployment, promotion, rollback, project setting, secret, DNS, or billing action was performed.
- Vercel Terms of Service §4 restrict the Hobby plan to personal or non-commercial use. Vercel's Fair Use guidance says commercial use requires Pro or Enterprise. EAH's planned paid packages and advertising are commercial intent; do not use the linked Hobby team for EAH commercial Preview/Production. Re-check the account and obtain an eligible plan or written Vercel confirmation before deployment.

Official references: [Vercel Terms of Service](https://vercel.com/legal/terms), [Fair Use Guidelines](https://vercel.com/docs/limits/fair-use-guidelines), [Plans and pricing](https://vercel.com/pricing).

### Vercel Preview credential-scope check

A metadata-only environment-variable inventory (decryption disabled) returned 38 records:
- Preview contains the QA Supabase URL, QA publishable key, and `EAH_QA_ALLOWED_PROJECT_REF`.
- `SUPABASE_SERVICE_ROLE_KEY` is present only in Production; no QA-only service-role key is configured in Preview.
- The source guard in `web/lib/supabase/preview-safety.ts` and `web/next.config.ts` requires a Preview-only QA server key and fails the build if it is absent. Do not weaken or bypass this check.
- Other provider secret names appear across environment scopes; their values were not decrypted or compared, so this inventory does not establish whether Cloudinary, Upstash, Turnstile, or AI credentials are isolated between environments.

This is a deliberate fail-closed block on Preview until an owner adds the key from the dedicated QA project directly to Vercel Preview scope after QA bootstrap. Never copy the primary Production Service Role key into Preview.

## Static compatibility review of staged RLS changes

The code callsites most relevant to the proposed `businesses_public_select TO anon` boundary were inspected:
- `getPublishedBusinesses` and the public discovery/category/trending loaders use the server-only `createServiceClient()`, filter for published rows and exclude all three known synthetic slug prefixes.
- `getTopRated`, signed-in recommendations, and AI search/details/trending/category tools also use the server-only service client for public business projections. The suggestions path resolves favorite/follow IDs under the session, then resolves the related public types server-side.
- Merchant reads against `businesses` are scoped to the authenticated owner ID. Merchant pages establish the session and resolve the caller's own business before loading branch/insight workflows. Admin pending-type and reporting reads run on admin-gated routes; admin policies remain in the migration.
- `getCategoryComparison` explicitly checks the requested business with the session/RLS first, then reads only aggregate-safe peer fields through the server-only client.
- Branch and location public reads retain `anon, authenticated` roles but inherit the shared public/non-QA parent helper. Server-only availability lookups use the service client.

This source review found no intended ordinary buyer-discovery flow that requires a wide authenticated direct SELECT on the parent `businesses` row. It is a static assessment, not an end-to-end pass; signed-in discovery and merchant/admin journeys still require QA integration tests and browser verification after bootstrap.

## Test-data prohibition and read-only pgTAP status

The seven legacy fixture-writing/attempting tests are excluded from automated RLS CI and marked DO NOT EXECUTE. Seven further read-only/catalog tests were added after dependency review; one behavioral SECURITY DEFINER RPC test remains deferred. Their catalog-only replacements are in `security-boundary-catalog.test.sql` (88 assertions), while all data-dependent row visibility and trigger-behavior claims remain **NOT VERIFIED**.

The first implementation of `verify-rls-tests-read-only.mjs` had an over-escaped mutation regex. This was found during review, was not counted as valid protection, and was corrected in `d69adb7`. Direct pattern checks now prove the guard rejects INSERT, UPDATE, DELETE, GRANT, CREATE and EXECUTE but permits SELECT/ROLLBACK. The corrected Quality Gate log confirms all 27 selected SQL files (26 pgTAP plus `rls-audit.sql`) passed the mutation scan, and the separate coverage guard verified the 34-test partition.

The QA workflow remains disabled because the gated database job applies a curated DDL migration sequence when enabled. No RLS/pgTAP database execution has occurred; no app data or fake accounts were created.

## Safe next sequence

1. Change the repository to private in GitHub Settings and review collaborators, Actions, environments, and artifacts.
2. Restore reliable owner-controlled access to the dedicated QA database without exposing passwords or service keys in chat/Git.
3. Produce and verify a QA-only backup; perform a restore drill before any QA schema write.
4. Reconcile the SQL history into a canonical baseline and a separate ordered patch list. Keep historical data mutations and destructive one-offs out of the bootstrap.
5. Only after those gates, obtain explicit approval for the exact QA DDL/bootstrap operation; keep the selected 26-file pgTAP suite read-only and do not create Auth, profile, business, offer, order, media, Storage or other fixtures.
6. Review production forward migrations and rollback/repair plan separately; obtain exact approval before any production database mutation.
7. Re-check commercial hosting eligibility and dashboard settings before a separately authorized private Preview. Production stays locked.

## Actions taken in this recheck

- Read-only GitHub repository, commit, workflow-run, and source-file inspection.
- Read-only Supabase project, migration-history, table metadata, Advisor, and catalog inspection.
- Reconciled the parent-visibility migration chain to one private helper; replaced fixture-writing pgTAP in the automatic test command with an 88-assertion catalog-only suite; added a correctly enforced no-DML/DDL scanner.
- Corrected the scanner regex after review and verified the fix with direct negative/positive pattern tests; expanded the automatic suite to 26 read-only tests and added the full inventory guard, all passing in Quality Gate `50476445016`.
- Updated active QA, handoff, progress and launch-blocker documentation; preserved the retired fixture plan in a clearly marked archive.
- No database DDL/DML, no migrations, no account or fixture creation, no secret values read or changed, no hosting setting changed, and no deployment.

**Final disposition:** source quality gates are green; database security verification, production boundary remediation, QA backup/restore, canonical schema baseline, repository privacy, and commercial hosting authorization are still open. Do not add the first real activity yet.


## Follow-up — SQL safety scanner and QA DDL workflow hardening (19 December 2026)

A second source-only review found that the previous read-only SQL scanner matched mutation keywords only at the beginning of a line. That was insufficient for data-modifying CTEs and multiple statements on one line. The scanner has been rewritten as a conservative lexical guard:

- Masks line comments, nested block comments, quoted strings/identifiers, and dollar-quoted bodies while preserving line numbers; malformed lexical constructs fail closed.
- Detects mutation/DDL/permission/transaction/locking tokens anywhere in SQL, including data-modifying CTEs and same-line statements; also checks `SELECT INTO`, row-share locks, psql meta-commands, and a curated set of known side-effect functions.
- Exposes a pure scanner function so Node tests can exercise the guard without touching a database. Eleven regression cases cover CTEs, same-line SQL, DDL/grants, procedural/dynamic execution, locks, sequence/notification functions, comments/literals, psql commands and malformed input.
- Manual lexical review of the 26 selected pgTAP files plus `rls-audit.sql` found no blocked SQL commands outside comments/literals. This is a source review, not a PostgreSQL parser or proof that arbitrary functions called by SELECT are side-effect-free; data-dependent RLS behavior remains NOT VERIFIED.

The QA RLS job is now manual-dispatch-only on `main`. All four required boolean acknowledgements default to false (schema changes, QA backup/restore, canonical schema baseline, and exact owner approval); the repository variable `EAH_RLS_TESTS_ENABLED=true` is still required. The job also targets the `eah-qa-ddl` GitHub Environment. Ordinary pushes to `main` cannot enter the DDL job. Before any future invocation, the owner must configure required reviewers/protection for that environment and complete all documented QA prerequisites.

**Validation status:** the strengthened scanner, updated 88-assertion catalog source and coverage guard passed Quality Gate `50528658700` on `43b5485`. The database RLS/pgTAP job remains SKIPPED / NOT RUN. No QA or production SQL was executed, no database setting or repository secret was changed, and no deployment was created.


## Business-media concurrency and least-privilege recheck — 19 December 2026

A fresh **read-only** production query verified the following for `public.business_media`:

- The table has RLS enabled; the existing `business_media_sync_business_images` AFTER trigger is present and calls `private.sync_business_media_image_columns`.
- The public SELECT policy requires `is_published IS TRUE` and `private.is_public_non_qa_business(business_id)`; the owner/admin SELECT policy remains present.
- The table contains **0 rows**, including **0 duplicate groups** of published `logo`/`cover` media.
- Only `business_media_business_id_idx` and the primary-key index exist; the required partial unique index `business_media_one_published_primary_per_business` is absent.
- `anon` has no table-level DML privileges. `authenticated` still has table-level INSERT/UPDATE/DELETE grants, although no corresponding write RLS policy exists. The application source search found the actual INSERT/UPDATE/DELETE paths only in the admin and merchant server routes, which authenticate/verify ownership and then use the service-role client; the data-layer references are reads. This grant excess should be removed in an approved QA migration after confirming no out-of-repository writer.

The existing API handlers handle a matching `23505` error and perform exact read-back on ambiguous writes. That helps the losing request clean up its Cloudinary asset, but **does not prevent both requests inserting successfully when no database unique index exists**. The intended partial unique index is on `(business_id, media_type)` where `media_type IN ('logo','cover') AND is_published IS TRUE`. A four-assertion extension was added to the read-only catalog test (plan now **87**) to verify the index, browser DML grants, public read policy, and hardened sync trigger.

**Not yet closed:** no source migration creating the index and revoking authenticated DML grants exists or was applied. The Supabase CLI required to create a correctly generated migration was not available in this session (the package invocation timed out); no filename was fabricated and no live migration was run. QA backup/restore, canonical schema baseline and owner-approved QA DDL remain prerequisites. The new catalog assertions intentionally express the target state and have not yet been run against any database. Production was queried only with SELECT; no rows or settings were changed.


## Follow-up — full browser-role media ACL and referral RPC recheck (20 December 2026)

A second read-only production catalog pass found that the first table-only privilege check understated the browser grant surface:

- `anon` has no table-level INSERT/UPDATE/DELETE, but does retain the PostgreSQL 17 `MAINTAIN` privilege on `public.business_media`.
- `authenticated` retains table-level INSERT/UPDATE/DELETE and `MAINTAIN`.
- `authenticated` also has independent column-level INSERT and UPDATE grants on **all eight** `business_media` columns. A read-only `has_column_privilege` aggregate returned eight columns with effective browser write privileges.
- No column-level write privileges were found for `anon`; the service-role server path retains the required CRUD. Current app routes use `requireAdmin()` or `requireMerchantBusiness()` before creating the service client.
- The table still has zero rows and no published duplicate logo/cover groups. The required partial unique index is absent.

Draft PR [#72](https://github.com/NExB7R/EAH/pull/72) now carries a QA-only migration which fails closed on duplicate groups, creates the partial unique index, revokes table-level INSERT/UPDATE/DELETE/TRUNCATE/MAINTAIN and column-level INSERT/UPDATE from browser roles, and adds catalog assertions for effective privileges across every live column. It remains **Draft / unmerged**. The migration has not been applied to QA or production; its database assertions remain unexecuted until QA credentials, backup/restore, and canonical schema baseline are verified.

### Referral summary volatility drift

A read-only production definition check found `public.get_my_referral_summary()` still marked `STABLE` with `search_path=public`, while its function body performs `UPDATE public.profiles` when a referral code is missing. PostgreSQL does not permit a STABLE function to perform that write. The source migration `docs/migrations/2026-12-19-referral-summary-volatility.sql` changes it to `VOLATILE` and pins `search_path` to `pg_catalog, public, extensions`, but that migration is not recorded in the production migration history.

The current production profile aggregate is 1 profile and 0 profiles without a referral code. The enabled `auto_referral_code_trigger` is a `BEFORE INSERT` trigger on `public.profiles`, so new profiles receive a code during insert. This reduces current exposure but does not remove the latent failure for a legacy/missing-code row. Do not apply the source migration to production without the separate migration review and owner approval.

### Current verification boundaries

- GitHub source checks on the media PR are being rerun after aligning the coverage guard with the new assertion description. CodeQL and Invariants passed on the latest code head; Quality Gate is still in progress at the last check.
- RLS/pgTAP remains SKIPPED / NOT RUN. QA metadata reports ACTIVE_HEALTHY, but the available database tools continue to fail password authentication.
- The Preview environment inventory was read with decryption disabled. The QA URL, publishable key, and allow-list exist; the QA-only `SUPABASE_SERVICE_ROLE_KEY` is absent from Preview. Do not copy the production service key into Preview.
- No QA or production SQL was written; no backup/restore was performed; no accounts, profiles, activities, offers, media, or fixtures were created; no Vercel deployment was created. GitHub previously reported a Netlify Deploy Preview before the PR title was changed to include `[skip netlify]`; that earlier preview was not deleted and Netlify logs are not connected here.

**Disposition remains NO-GO for the first real activity.** Close QA connection, verified backup/restore, canonical schema baseline, and manually approved QA-only catalog/RLS validation before considering the media migration or any real activity.


### Chat/message direct-write and RPC drift — read-only verification (20 December 2026)

A fresh Production catalog review confirmed the previously recorded chat migration gap and sharpened its impact:

- `authenticated` has table-level INSERT and UPDATE privileges on both `public.chats` and `public.messages`; `anon` has neither. RLS is enabled.
- The direct `chats_customer_insert` policy requires only `customer_id = auth.uid()` plus the registered-account restrictive policy. It does not require a published non-QA parent business.
- The direct `messages_chat_insert` policy requires the caller as `sender_id` and membership in the referenced chat, but it does not reuse the `start_chat` public-business/QA checks.
- The `chats_participants_update` and `messages_chat_update` policies authorize any participant for row updates. The message update policy does not constrain edits to messages authored by the caller or to a safe subset of columns; with table-level UPDATE granted this lets a conversation participant alter the other side's message row.
- Production currently has **0 chat rows** and **0 duplicate business/customer groups**. The valid, non-partial unique index `chats_business_id_customer_id_key` is present.
- There are **50 published businesses** with `demo-`, `qa-test-`, or `eah-qa-test-` slug prefixes. The live `start_chat` RPC checks `is_published` but does not exclude those prefixes. It performs SELECT-then-INSERT without `ON CONFLICT` or `FOR UPDATE`; the unique index prevents duplicate rows, but a concurrent losing request can fail rather than re-use the existing chat.

The reviewed source migrations already address these boundaries:
- `20261216122000_make_chat_writes_rpc_only.sql` revokes browser-role INSERT/UPDATE from chats and messages (including PUBLIC).
- `20261216123000_make_start_chat_idempotent_under_concurrency.sql` excludes all three QA/demo prefixes, uses the existing unique key with `ON CONFLICT DO NOTHING`, then locks/reuses the winning row with `FOR UPDATE`.
- `security-definer-rpc-boundaries.test.sql` asserts browser-role write revocation, the public/non-QA guards, and the unique-key/row-lock contract.

Production is still on the earlier function definitions and grants; these December migrations are not recorded in the production ledger. No SQL was applied. Keep the workflow manual-only and QA-only after the backup/restore and baseline prerequisites; do not test by inserting chats, messages, activities, or synthetic identities into Production.

### Other live RPC transition and resource-boundary drift

The same read-only function-definition check reconfirmed:
- `review_promo_post` updates a promo row by ID without requiring its current status to be `pending`; repeated approval can extend an active subscription repeatedly. Source migration `20261216120000_make_promo_post_review_transition_idempotent.sql` adds the pending-state transition guard and only grants the benefit after a successful transition.
- `accept_partner_invitation` and `reject_partner_invitation` perform a status precheck then update by ID without row locks. Source migration `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` adds row locking and state-transition protection.
- `merchant_business_report` clamps `p_days` to a minimum of one but has no upper bound in Production. Source migration `20261216121000_bound_merchant_business_report_period.sql` caps history at 365 days.

These are source fixes already present and listed in the gated QA sequence, not live fixes. The Production migration ledger still ends at `20261211110948`. Treat the migration chain as unapplied until the owner-controlled QA workflow has a verified backup/restore, reconciled baseline, and a successful catalog/RLS run.


A targeted trigger catalog check on the same Production tables found only `trg_on_new_message` on `messages`, an **AFTER INSERT** notification/unread-counter trigger. No message UPDATE trigger was present to validate sender ownership, make message bodies immutable, or reconcile unread/last-message projections after direct updates. This reinforces the need to revoke browser-role UPDATE and keep supported transitions in narrowly scoped server/RPC paths; it is not evidence that any existing message row was altered (the table currently has zero chat rows).


### QA/demo child-resource read-boundary recheck — 20 December 2026

The production table grants and policies were rechecked to distinguish stored QA rows from actual direct API visibility:

- `businesses`, `business_branches`, and `business_locations` have RLS enabled and no table-level SELECT grant for `anon` or `authenticated`; the corresponding public/owner policies do not independently grant SQL SELECT.
- `business_media` and `offers` retain browser SELECT grants, but their public SELECT policies require a published row whose parent passes `private.is_public_non_qa_business(business_id)`. That helper requires `is_published IS TRUE` and rejects `demo-`, `qa-test-`, and `eah-qa-test-` slug prefixes.
- `business_contact_methods` retains SELECT grants, but the public policy is limited to `facebook`, `instagram`, and `website` methods with `is_public IS TRUE` and the same parent visibility helper. Owner/admin reads are separate.
- Direct branch/location SELECT remains unavailable to browser roles; application-side reads therefore depend on the reviewed server/service path and its explicit parent filtering.

This is a catalog/policy review, not a full end-to-end browser/RLS run. It supports that the 50 published QA/demo parent rows are not automatically exposed through these child-table public SELECT policies. The chat path remains a separate exception: current direct chat INSERT and the live `start_chat` RPC do not enforce the non-QA parent helper.


### RLS-enabled tables with no policies — privilege verification (20 December 2026)

The Supabase Advisor reports eight public tables with RLS enabled and no policies: `ad_events`, `ad_slot_pricing`, `badge_catalog`, `loyalty_tiers`, `order_counters`, `rate_limits`, `standing_events`, and `user_2fa`. A read-only privilege check confirmed **none** grants table-level SELECT/INSERT/UPDATE/DELETE to either `anon` or `authenticated`. Therefore the no-policy warnings are not, by themselves, evidence of public data exposure; with RLS enabled and no browser grants, these tables remain inaccessible through direct browser table access.

Some operational tables (`ad_events`, `loyalty_tiers`, `order_counters`, `rate_limits`) grant CRUD to `service_role`; `ad_slot_pricing`, `badge_catalog`, `standing_events`, and `user_2fa` do not grant direct table CRUD to the service role in the inspected ACL either. Do not add public policies merely to silence the advisor; trace each supported RPC/server/trigger path before making any permission changes.


### Full source-to-production migration ledger diff — 20 December 2026

The Supabase migration ledger returned **104 applied versions**, with latest recorded version **`20261211110948`**. A separate GitHub directory comparison of every timestamped SQL file under `web/supabase/migrations` on `main` found **9 source migrations not recorded in Production**:

1. `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
2. `20261211114000_index_reviewed_foreign_key_columns.sql`
3. `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
4. `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
5. `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
6. `20261216120000_make_promo_post_review_transition_idempotent.sql`
7. `20261216121000_bound_merchant_business_report_period.sql`
8. `20261216122000_make_chat_writes_rpc_only.sql`
9. `20261216123000_make_start_chat_idempotent_under_concurrency.sql`

All nine are already included in the manual QA migration sequence in `.github/workflows/quality.yml`. The separately stored `docs/migrations/2026-12-19-referral-summary-volatility.sql` is also included in that sequence and is not represented by a timestamped filename in `web/supabase/migrations`.

This is a direct version-set comparison, not an assumption based only on dates. It confirms the chat, direct-read, partner-transition, promo-idempotency, and merchant-report source fixes have not reached the current Production migration ledger. No attempt was made to apply any of them. Their ordered QA execution remains blocked on an authenticated QA DB connection, verified backup/restore, canonical baseline, and exact approvals.


### Current Supabase security/performance advisor recheck — 20 December 2026

The current issue feed reports **zero Critical issues** across security, performance, and health categories. Warning-level security findings remain:

- `auth_leaked_password_protection`: password breach checks are disabled in Supabase Auth. This is an Auth project setting; the available database connection does not expose a safe configuration write tool here.
- `anon_security_definer_function_executable`: 5 functions.
- `authenticated_security_definer_function_executable`: 43 functions.

The 5 anon-executable functions were inspected individually:
- `search_businesses` returns only published rows and explicitly excludes `demo-`, `qa-test-`, and `eah-qa-test-` prefixes; its limit and offset are bounded.
- `get_business_follower_count` first checks `private.is_public_non_qa_business`.
- `get_follower_counts` deduplicates/caps the requested input and filters to published non-QA parent businesses.
- `auth_is_admin()` and `is_admin()` return only whether `auth.uid()` has the `super_admin` role; they do not accept an arbitrary user ID.
  
These are intentionally public surface functions in the current design. Do not revoke them as a group. The 43 authenticated SECURITY DEFINER functions also require per-function authorization/dependency review; three public delegators inspected in this pass route through private helpers that independently check the caller's identity, admin role, or business permission. This is not a complete re-audit of all 43 functions.

Warning-level performance findings include **114 multiple-permissive-policy findings**. No blanket policy deletion was performed because permissive policies combine with OR semantics and seemingly duplicate policies may encode distinct owner/admin/public access. A prior warning list also includes unused indexes and unindexed foreign keys; remove or add indexes only after checking query plans and write overhead.

The eight RLS-enabled tables with no policies were separately checked for effective browser grants: none grants table SELECT/INSERT/UPDATE/DELETE to `anon` or `authenticated`. Do not add public policies merely to silence the advisor.

Official remediation reference for leaked-password protection: https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection


### Business reviews — read access and moderation boundary (20 December 2026)

A read-only check found `business_reviews` currently contains **0 rows**. The existing trigger layer enforces important business rules:
- `guard_review_submission_state` forces authenticated user submissions to pending and clears moderation/reply fields.
- `enforce_transaction_verified_review` checks for a delivered order and computes verification/quality fields.
- `prevent_self_review` blocks self-reviews.
- `guard_review_moderation_fields` protects moderation fields and allows an owner reply once on an approved review.
  
The current ACL/RLS combination is unnecessarily broad for browser clients: anon has column-level SELECT grants but no SELECT policy (so anonymous direct reads return 0 rows); authenticated has table-level SELECT/INSERT/UPDATE plus column-level grants across all 19 columns. Its RLS policies restrict rows to approved reviews, the review author, the activity owner, or an admin, but authenticated users can see moderation/verification metadata on rows they are allowed to read. The public business-detail loader attempted a direct anon query even though no anon SELECT policy exists, so public review cards could not be fetched through that path.

Draft PR #72 now changes the application and stages `20261220130000_business_reviews_safe_server_projection.sql`:
- Public review cards are fetched only server-side after the parent business is confirmed published and not a QA/demo slug; the response is an explicit projection and reviewer data is mapped through the existing public profile projection.
- Review submission and merchant reply use service-role writes only after server-side session, non-QA business, delivered-order, standing, ownership, and rate-limit validation. Merchant reply update is conditional on status still being approved and no existing reply.
- Admin approve/reject/delete actions use service-role only after `requireAdmin()`; approval/rejection updates are conditional on the row still being pending/flagged.
- Browser table-level SELECT/INSERT/UPDATE/DELETE is revoked. All column-level browser SELECT/INSERT/UPDATE is revoked; authenticated merchants receive only the nine columns required for their own insights UI. The service role retains CRUD.
- The catalog suite now plans **88 assertions** and verifies no anonymous reads, no browser writes, the exact authenticated safe-column projection, and service-role CRUD. The coverage guard checks the migration, public server projection, authenticated self-lookup, conditional reply, and conditional moderation source paths.

This is a source/ACL target only. The migration is not merged or applied; no live review data exists to mutate. RLS/pgTAP remains SKIPPED / NOT RUN. Do not claim review privacy is runtime-verified until the migration and catalog assertions pass on isolated QA.


### Branch owner policy follow-up — 20 December 2026

The branch-owner RLS follow-up migration 20261220140000_scope_branch_owner_policy_to_authenticated.sql is included in the Draft PR QA sequence; it scopes the owner/admin FOR ALL policy to authenticated so anon only uses the published/non-QA branch read policy.
