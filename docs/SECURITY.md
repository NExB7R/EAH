## Live Production recheck — 24 December 2026 (read-only)

A fresh read-only Supabase catalog query reconfirmed and refined the high-impact findings below. Production remains on PostgreSQL 17 with 104 recorded migrations; the ten source migrations dated 11–22 December listed in `docs/SESSION_STATE.md` are not recorded as applied.

| Boundary | Confirmed live Production state on 24 December | Staged source remediation (not applied) |
|---|---|---|
| Direct business reads | All **50 of 50** rows with `is_published = true` currently use `qa-test-*` slugs. `businesses_public_select` is PERMISSIVE for both `anon` and `authenticated` and checks publication only. Anon has 41 column-level SELECT grants; authenticated has 57, including `owner_profile_id`, `trust_score`, `trust_tier`, `trust_updated_at`, `velocity_score`, `diversity_score` and `engagement_score`. | `20261211120000_restrict_direct_business_reads_to_public_anon.sql` makes the public policy anon-only and excludes QA/demo prefixes while retaining separate owner/admin policies. |
| Chat/message writes | `authenticated` has direct table INSERT/UPDATE on `public.chats` and `public.messages`; participant policies permit direct writes outside the validated `start_chat` RPC. | `20261216122000_make_chat_writes_rpc_only.sql` revokes browser-role INSERT/UPDATE while preserving reads and service-role writes. |
| Order creation | `authenticated` has direct INSERT on `public.order_requests`; its live customer policy checks only that `customer_profile_id` equals the session user. It does not enforce published/non-QA parent, merchant owner, online-order flag or active order settings. Existing update policies remain role/state-scoped; do not describe this finding as unrestricted UPDATE. | `20261222160000_restrict_order_requests_to_validated_server_writes.sql` revokes browser INSERT and adds a locked server-only eligibility trigger with server-derived state/deadlines. |
| Promo approval | Live `review_promo_post` is SECURITY DEFINER with an in-body super-admin check, but its UPDATE lacks a `status = 'pending'` transition guard; repeat approval can regrant 15 days to an active subscription. | `20261216120000_make_promo_post_review_transition_idempotent.sql` permits only one pending-to-approved/rejected transition and grants the benefit after that transition. |
| Chat creation and partner invitation state | Live `start_chat` verifies publication but has no QA slug exclusion or conflict-safe concurrency reuse. Live invitation accept/reject functions do not lock the pending row or recheck its state in the UPDATE. | `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` and `20261216123000_make_start_chat_idempotent_under_concurrency.sql` add the staged parent filter/state guards and conflict-safe reuse. A separate source-only P2 parent-row `FOR SHARE` race review remains open. |

**RLS policy interpretation:** policies named `registered_account_only_*` were confirmed as **RESTRICTIVE**; they are not the permissive grant path and should not be described as broadening access on their own. The effective write risks above come from browser-role SQL privileges combined with the existing permissive owner/participant/customer policies.

**Private phone-search material:** `private.phone_search_hmac_keys` still has RLS disabled, but catalog review found no direct table privileges for `anon` or `authenticated`; the table is owned by `postgres`. `search_customer_by_phone(text, uuid)` is SECURITY DEFINER, fixed to `pg_catalog, public`, and executable by `service_role` only (not anon/authenticated). The hosted PostgREST Exposed schemas setting could not be read through the database integration, so `private` exposure remains **unverified**, not confirmed. Owner must inspect the Production API → Exposed schemas setting and confirm `private` is absent. Do not infer public readability from the RLS-disabled flag alone.

All observations above came from SELECT/catalog inspection. No Production or QA writes, migration, Auth/Storage mutation, deployment or setting change was made. These are release blockers until the complete migration set is tested on recoverable isolated QA and a separate owner-approved Production plan is completed.

---

## Fresh live Production RLS/RPC boundary checkpoint — 22 December 2026 (read-only)

The primary EAH project is ACTIVE_HEALTHY on PostgreSQL 17.6.1.166. Read-only catalog inspection now confirms that Production has not caught up with the later source security migrations. Its migration history ends at `20261211110948`. The following gaps are **live**, not hypothetical source concerns:

| Boundary | Live Production state | Source remediation (not yet applied) |
|---|---|---|
| Direct `businesses` read | `businesses_public_select` applies to `anon, authenticated` and checks only `is_published = true`. Selected-column grants exist for both roles. A read-only count found **50 published QA/demo-prefixed businesses**. | `20261211120000_restrict_direct_business_reads_to_public_anon.sql` makes the public row policy anon-only and excludes all three QA/demo prefixes while retaining separate owner/admin policies. |
| Chat/message writes | `authenticated` retains direct INSERT/UPDATE privileges on `chats` and `messages`; permissive participant policies leave direct write paths outside the validated RPC contract. Counts were 0 rows in both tables at the check. | `20261216122000_make_chat_writes_rpc_only.sql` revokes browser-role INSERT/UPDATE; `20261211115000` and `20261216123000` harden parent checks and chat idempotency. |
| `start_chat` RPC | Current Production body checks publication only and uses SELECT-then-INSERT; missing QA/demo prefixes and concurrency-safe reuse. | `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` plus `20261216123000_make_start_chat_idempotent_under_concurrency.sql` add the published/non-QA guard and idempotent reuse, but the staged source still does not lock the parent business row during eligibility validation; add `FOR SHARE` in a follow-up migration. |
| `request_promo_post` RPC | Requires a registered account and owner match but lacks the published/non-QA parent rule. | `docs/migrations/2026-12-02-public-search-definer-hardening.sql`. |
| `reply_to_review` RPC | Current body does not require approved review state, single reply, or published non-QA parent. | `docs/migrations/2026-12-02-public-search-definer-hardening.sql`. |
| `review_promo_post` RPC | Replayed approval can extend an active subscription again because UPDATE does not require pending status. | `20261216120000_make_promo_post_review_transition_idempotent.sql` uses a pending-only state transition before granting the 15-day extension. |
| Partner invitations | Accept/reject functions read pending rows without `FOR UPDATE` and update by ID without a pending-state condition. | `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` adds row locks and guarded state transitions. |

The public search RPC itself does exclude the three QA/demo prefixes, and the public follower-count functions return counts only for published non-QA parents with bounded inputs. That does **not** close direct `businesses` table reads; both access paths must be reviewed independently.

### Staged-source follow-up — `start_chat` parent-row race (23 December 2026)

The latest staged `start_chat` definition now filters published non-QA businesses and handles concurrent first-contact reuse, but its parent eligibility query does not take a shared row lock. A concurrent unpublish or slug change to a QA/demo prefix can race between the check and the chat/message writes. This is a **source-only P2 follow-up**, not a claim that the correction is live in Production: both migrations remain unapplied. Add a parent-row `FOR SHARE` lock and verify the behavior on the complete isolated QA baseline before treating the path as hardened. No database function was invoked.

### Public-schema default privileges and QA/Production parity — 23 December 2026 (read-only)

Production has 85 public base tables, all owned by `postgres` with RLS enabled. Current effective browser grants include MAINTAIN on 75 tables for anon and 77 for authenticated, plus TRUNCATE/TRIGGER on eight tables. These are excess existing-object privileges, not a confirmed direct REST table-wipe route.

Future-object defaults differ. Production's `postgres` default ACL for `public` grants anon/authenticated only MAINTAIN, TRUNCATE and TRIGGER. QA's corresponding default grants all eight table privileges to both roles. QA currently has no EAH app relations in public/private and no app migration history, so the wider QA default is a future-object risk that must be corrected before building its schema.

The `supabase_admin` default ACL is platform-managed and grants all table privileges to API roles in both projects. Supabase documents that `postgres` cannot change this internal role's defaults; they affect only objects actually created/owned by `supabase_admin`. The current read-only ownership audit found no public relations or functions owned by that role in either project. Do not attempt to revoke these internal defaults. Keep extensions and managed objects outside `public` and retain a catalog regression check that the role owns no public relations/functions.

QA also lacks `pgtap` and `fuzzystrmatch`; `supabase_vault` is 0.3.2 on QA vs 0.3.1 in Production. These are inventory differences only; no extension change was performed.

The 111-plan catalog suite checks existing browser grants, `postgres` global/public defaults, and absence of `supabase_admin`-owned public relations/functions. Quality Gate [51386110962](https://github.com/NExB7R/EAH/actions/runs/51386110962), CodeQL [51386111017](https://github.com/NExB7R/EAH/actions/runs/51386111017), Invariants [51386110959](https://github.com/NExB7R/EAH/actions/runs/51386110959), Context Map [51386111048](https://github.com/NExB7R/EAH/actions/runs/51386111048), and Full Git History Secret Scan [51386111382](https://github.com/NExB7R/EAH/actions/runs/51386111382) passed on `d1de9f8`. The database companion remains NOT RUN and RLS/pgTAP SKIPPED; no live assertion or ACL change is claimed.

Before QA schema creation, recover the isolated project and prove a reproducible baseline; then revoke future browser-role table defaults for objects created by `postgres`, retain explicit least-privilege grants in migrations, and preserve expected service-role/RLS behavior. Do not modify Production ACLs or Supabase-managed `supabase_admin` defaults in this pre-bootstrap step.
### Conditional private-schema API exposure

Read-only catalog inspection confirms schema USAGE for `anon` and `authenticated` on `private`. Authenticated EXECUTE is granted on the SECURITY DEFINER helpers `private.admin_set_business_permission`, `private.authorize`, `private.has_business_permission`, `private.has_role` and `private.is_admin`; anon EXECUTE is granted only on `private.is_public_non_qa_business` in this set. Several helpers accept explicit user/business UUIDs and return boolean authorization/role state. The admin permission mutator still checks `private.is_admin(auth.uid())` before changing permissions.

Whether these functions are directly reachable through PostgREST depends on the project's API → Exposed schemas setting. Attempts to read a `pgrst.db_schemas` setting or database/role override returned no value, and the connected integration does not expose the hosted API schema allow-list. Therefore exposure is **unverified**, not confirmed. The only private base table currently found with RLS disabled is `private.phone_search_hmac_keys`; the same catalog query found no `SELECT`, `INSERT`, `UPDATE` or `DELETE` grants for `anon` or `authenticated` and no policies on that table. Do not characterize it as publicly readable based on the RLS flag alone. Keep the launch gate open until the Production Exposed schemas list is inspected and `private` is confirmed absent. Do not revoke helper execution blindly: several functions are required by RLS policies and guarded internal RPCs.

A separate read-only count returned **0** rows in `chats`, `messages`, `promo_posts` and `business_reviews` at this check. This is not evidence that the write paths are safe; it only establishes that no rows were present in those tables at the snapshot.

The source CI chain includes the corresponding migrations and catalog assertions, but RLS/pgTAP remains **SKIPPED / NOT RUN** because isolated QA has no EAH schema. No Production or QA SQL, grants, policies, migrations, cleanup, backup/restore, Auth/Storage writes or deployments were performed. Production stays NO-GO.

## Current Production Advisor checkpoint — 22 December 2026 (read-only)

The primary Supabase project `EAH` was confirmed `ACTIVE_HEALTHY` on PostgreSQL 17.6.1.166. The current Supabase Issues API reported all check categories complete. Its Critical-severity query returned **0 findings**; warning-level results remain open:

| Finding | Count | Interpretation / handling |
|---|---:|---|
| Anon can execute SECURITY DEFINER functions | 5 | Previously reviewed as bounded public discovery or admin-boolean helpers. Recheck bodies, search paths and return projections before deciding whether any grant is unnecessary. |
| Authenticated can execute SECURITY DEFINER functions | 43 | Not a complete body-level audit. Prioritize identity-parameter and state-changing functions; retain intentionally authenticated self-service/admin RPCs only with in-body authorization. |
| Multiple permissive RLS policies | 114 | Performance lint warning. PostgreSQL permissive policies combine with OR; inspect table/action combinations for unintended broadening, but do not remove policies solely to silence the count. |
| Leaked-password protection disabled | 1 Auth setting | Review enabling through the Supabase Auth configuration as a separate owner-approved security-setting change. |

The Advisor sample includes `auth_is_admin()`, `is_admin()`, `get_business_follower_count()`, `get_follower_counts()` and `search_businesses(...)` in the anonymous SECURITY DEFINER group. The first two are helper booleans; discovery/follower RPCs are expected public capabilities only if their body, query bounds, public projection and QA/publication filters remain safe. No blanket EXECUTE revocation is appropriate.

The authenticated finding includes admin wrappers (for example `admin_manage_standing`, `admin_review_business_change_request`, `admin_set_business_permission`), participant/self-service paths (for example `accept_partner_invitation`, `award_daily_login`, `can_interact`, `claim_referral`) and read projections. Each requires an owner/session gate or self-scope check in the function body; the warning itself does not tell whether that check is present.

The isolated `eah-qa` project is currently blank of EAH application tables in `public/private`, has no migration history, and no Auth identities. Its Advisor response has no findings because there is no EAH schema to assess. Do not interpret this as a passing EAH RLS/pgTAP run.

**No database mutation was performed:** no SQL, DDL/DML, GRANT/REVOKE, function/policy edit, Auth setting, migration, backup/restore, fixture, deployment or secret/billing change. The launch gate remains NO-GO until a recoverable QA schema is established and the high-impact boundaries are tested there.

References: [Supabase database linter — anon SECURITY DEFINER](https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable), [authenticated SECURITY DEFINER](https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable), [multiple permissive policies](https://supabase.com/docs/guides/database/database-linter?lint=0006_multiple_permissive_policies), [leaked password protection](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection).

---

## Latest security checkpoint — 19 December 2026

**Latest tested application/source SHA:** `43b54851089deaa8880ef28d77e775654cb3a4e6` (Quality Gate and source workflows linked below). Subsequent `main` commits through `1d64d09ff646e392acadd07bdb6e92dfc8a939b6` changed documentation only; no application/source code changed after the tested SHA. The latest docs-only parent commit's Full Git History Secret Scan [50529653534](https://github.com/NExB7R/EAH/actions/runs/50529653534) succeeded.  
**Release decision:** **NO-GO** for the first real activity, production migrations, public launch, or Vercel Preview.

- Quality Gate [50528658700](https://github.com/NExB7R/EAH/actions/runs/50528658700), CodeQL [50528658719](https://github.com/NExB7R/EAH/actions/runs/50528658719), Invariants [50528658691](https://github.com/NExB7R/EAH/actions/runs/50528658691), Context Map [50528658732](https://github.com/NExB7R/EAH/actions/runs/50528658732), and Full Git History Secret Scan [50528658708](https://github.com/NExB7R/EAH/actions/runs/50528658708) all completed **SUCCESS** on this SHA.
- Quality Gate completed TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack build, QA fixture safety (60/60), QA DB-target guard (8/8), SQL scanner regression cases (11), SQL read-only source scan (27 files: 26 selected pgTAP + `rls-audit.sql`), full 34-test inventory/coverage guard, Vitest, production npm audit, Knip and jscpd successfully.
- `security-boundary-catalog.test.sql` now contains **87 planned catalog assertions** (four newly added business-media checks). These are source assertions only; none were executed against a database. The actual RLS/pgTAP job is **SKIPPED**, and the companion job records **NOT RUN**. This is not an RLS pass.
- The QA DDL job is manual-only on `main`, requires four required Boolean acknowledgements defaulting to false, `EAH_RLS_TESTS_ENABLED=true`, and GitHub Environment `eah-qa-ddl`. The owner must configure required reviewers on that Environment. QA backup/restore and clean-install schema baseline remain unverified; QA SQL/catalog reads still fail connector authentication.
- **Fresh read-only production check for `business_media`:** 0 rows, 0 duplicate published logo/cover groups; the image-sync trigger and published/non-QA public SELECT policy exist; the required partial unique index `business_media_one_published_primary_per_business` is absent. `anon` has no DML table grants, but `authenticated` still has INSERT/UPDATE/DELETE table grants; application code writes only through the verified admin/merchant server routes using the service-role client. The new catalog assertions deliberately fail this current target state until an approved QA migration establishes the index and removes the extra browser-role grants. No migration creating that index exists yet.
- Supabase Advisors: **0 critical security/performance issues** and no health warnings at the queried threshold. Remaining warnings include 5 anon-executable SECURITY DEFINER functions, 43 authenticated-executable SECURITY DEFINER functions, 114 multiple-permissive-policy overlaps, and disabled leaked-password protection. The five anonymous functions were reviewed: the two admin booleans are used by PUBLIC-target RLS policies and return false with no UID; the follower-count and business-search RPCs are bounded public discovery functions with publication/QA filters. Do not blanket-revoke these grants. The 43 authenticated functions and policy overlaps still need per-function/table review.
- Production migration history last verified at `20261211110948`; nine later source migrations remain unrecorded in production. The existing source migrations do not yet implement the business-media unique index / browser-role grant revocation.
- GitHub repository remains **Public**. Vercel Hobby is not cleared for EAH's commercial intent; Preview still lacks a dedicated QA Service Role key. Vercel deployment lookup for this SHA returned no matching deployment. This commit included `[skip netlify]`; Netlify history remains inaccessible from connected tools.
- No production/QA DDL or DML, migration, synthetic fixture/account, Storage upload, secret change, provider-setting change, or deployment was performed. A Supabase CLI invocation needed to generate the migration timed out; no migration filename was fabricated and no DDL was run.

This checkpoint supersedes older source SHAs, 83-assertion catalog counts, pending-CI statements, and prior live-media audit wording below.

### Authenticated RPC and chat/write boundary — fresh read-only production review, 19 December 2026

The 43 authenticated-executable SECURITY DEFINER functions were inventoried by name, signature, fixed search_path and return type; this is not yet a complete manual review of every body. A deeper review of the high-impact mutation paths found the following **live production** gaps. The relevant migration files and matching read-only catalog assertions already exist on `main`, but are not recorded in the production migration ledger.

1. **P1 — direct chat/message writes remain available.** `authenticated` has direct INSERT/UPDATE grants on `public.chats` and `public.messages`. RLS is enabled and registered-account restrictive policies are present, but the permissive policies `chats_customer_insert`, `messages_chat_insert`, `chats_participants_update`, and `messages_chat_update` still allow a registered participant to create their own chat row for a supplied business ID, post messages in that chat, and update chat/message rows in conversations they participate in. A fresh read-only count found **50 published businesses** with `demo-`, `qa-test-`, or `eah-qa-test-` slug prefixes. The chat insert policy does not test publication or those prefixes. The direct write path therefore bypasses the stricter RPC boundary and can create chat/message rows for QA/demo activities. `anon` has no DML grants. Source migration `20261216122000_make_chat_writes_rpc_only.sql` revokes browser-role INSERT/UPDATE while preserving reads and service-role writes.

2. **P1 — promo approval can be replayed.** The live `review_promo_post` SECDEF body updates a row by id without `status = 'pending'`; repeated approvals can each extend an active subscription by another 15 days. Source migration `20261216120000_make_promo_post_review_transition_idempotent.sql` enforces a single pending-to-approved/rejected transition and only applies the benefit after a successful transition. The function already has an in-body super-admin check; anon cannot execute it.

3. **High — chat creation RPC omits QA exclusion and has a first-contact race.** Live `start_chat` checks `is_published` only, not demo/QA slug prefixes, and uses SELECT-then-INSERT. The valid unique index `chats_business_id_customer_id_key` prevents duplicate rows, but a concurrent losing request can fail on the unique key instead of reusing the existing chat. Source migrations `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` and `20261216123000_make_start_chat_idempotent_under_concurrency.sql` add non-QA validation and conflict-safe row reuse/locking.

4. **High — partner invitation accept/reject can race.** Live `accept_partner_invitation` and `reject_partner_invitation` read a pending row without `FOR UPDATE` and update by id without rechecking pending status. Concurrent decisions can both observe pending and race to conflicting outcomes. The source migration `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` locks the row and performs a conditional pending-state transition.

5. **High — merchant report has no maximum date range.** Live `merchant_business_report` clamps `p_days` to at least one but has no upper limit, allowing unbounded historical scans. Source migration `20261216121000_bound_merchant_business_report_period.sql` clamps requests to 1–365 days.

The selected `security-definer-rpc-boundaries.test.sql` already contains read-only catalog assertions for these intended boundaries: chat/business QA filters, partner invitation locks, promo single-use transition and benefit ordering, report-period cap, direct chat/message write revocations, and unique-key plus ON CONFLICT/row-lock idempotency. These tests passed the source-only scanner and Quality Gate on `43b5485`; they have **not** run against a database because RLS/pgTAP remains SKIPPED / NOT RUN.

**No live changes were made.** No chats, messages, promo decisions, subscriptions, invitations, or other application rows were created or changed. All corresponding source migrations remain unapplied in Production pending QA backup/restore, a clean schema baseline and explicit QA DDL approval.


---

## No-data RLS/pgTAP policy — 19 December 2026

> **Active policy — 19 December 2026:** Historical references below to the old `public-qa-fixture-boundary` assertion counts, direct-read sentinels, or branch/location fixture tests are archival records only. The active test inventory is `docs/operations/RLS_TEST_COVERAGE_MATRIX_2026-12-19.md`: 26 catalog/read-only pgTAP tests plus the separate `rls-audit.sql`; seven fixture-writing tests are DO NOT EXECUTE, and one behavioural RPC test is deferred. No fixture-writing test may be run, even inside `ROLLBACK`.

- The automatic database test command now selects 26 read-only pgTAP files plus the read-only `rls-audit.sql`. The 87-assertion `security-boundary-catalog.test.sql` is included within those 26 files and verifies catalog policies, role grants and critical RPC definitions without application-row writes.
- `web/scripts/verify-rls-tests-read-only.mjs` is part of the normal Quality Gate and rejects selected test files containing DML/DDL, grants/revokes, or dynamic execution. An over-escaped initial pattern was fixed in `d69adb7`; Quality Gate `50476445016` succeeded with the corrected scanner, verifying all 27 SQL files including `rls-audit.sql`; the inventory guard confirmed all 34 pgTAP tests are partitioned into 26 read-only, 7 blocked legacy and 1 deferred behavioural test.
- Seven older fixture-writing/attempting tests are excluded and marked LEGACY/DO NOT EXECUTE. No rolled-back synthetic business/profile/media/offer records are allowed under the current owner policy.
- The CI migration patch chain is now aligned on `private.is_public_non_qa_business(uuid)`: the private-helper migration precedes the parent/child policy patches, which no longer create/call a duplicate public helper.
- This does not prove row-level behavior. QA backup/restore, schema baseline, approved DDL execution and runtime RLS testing remain open. No database changes were made.

---

## Canonical business-media batch completeness — fixed in code 2026-12-14

- Admin and merchant logo/cover upload paths now use an exact count plus a bounded 1000-row result set. They verify count/result equality before any media-row insert, update or duplicate deletion.
- Unknown count/result returns 503; truncated, mismatched or over-cap result returns 409 with no database media mutation. The newly uploaded object is treated as unpersisted and passed to the existing best-effort cleanup helper.
- Tests exercise the incomplete-result and unavailable-count guards plus a complete 1000-row batch in both endpoints. Corrected SHA `49851db8d4bde668fff84e716fe921783ee65752` passed Quality Gate `49257426608` (144 files / 809 tests), CodeQL `49257426534`, Invariants `49257426462`, Context Map `49257426439` and Public UI Smoke `49257426445` (23/23). Production npm audit: 0 vulnerabilities.
- The initial TypeScript failure in the first test attempt was confined to a missing test-fixture return property and was corrected in `49851db`; all blocking checks passed on the corrected SHA.
- RLS/pgTAP remains unverified because isolated QA is unavailable. The exact-count read is not a transaction and does not serialize a second writer after the query; database-level concurrency control remains open.
- No production data or provider object was touched; no deployment occurred.

---
## Comment image reference ownership — fixed in code 2026-12-14

- `createComment()` no longer accepts arbitrary HTTPS URLs as image references. Each URL must parse as an image/upload URL from the exact configured Cloudinary account and resolve to a public ID under `eah/comments/{current user ID}/`.
- This prevents a comment from attaching another user's public media, avatar/business media, arbitrary external URLs or a private authenticated order asset URL. The validation occurs before the database insert.
- Added `web/lib/comment-image-ownership.ts`, nine helper tests and seven action tests. The valid case proves the existing user-owned comment upload flow remains supported; six invalid cross-owner/cross-namespace categories are rejected.
- CI on `182b5ceec2f25973021675a3262cfbfbe8a3ee60`: Quality Gate `49255727964` PASS (144 files / 803 tests), CodeQL `49255727896`, Invariants `49255727986`, Context Map `49255727892`, and Public UI Smoke `49255727975` PASS (23/23). Production npm audit reported 0 vulnerabilities.
- RLS/pgTAP was skipped because no isolated QA database is configured. No existing comment rows, live database, provider object, credential or deployment was changed.
- Separate lifecycle risk remains: an image may be uploaded and never attached to a comment; soft-deleted comments preserve references. Do not add destructive cleanup until global references and a durable outbox exist.

---
## Avatar upload compare-and-set and ambiguous-write handling — fixed in code 2026-12-14

- POST /api/upload/avatar now uses compare-and-set against the exact prior profiles.avatar_url value; a missing prior avatar is guarded by IS NULL. A concurrent update therefore cannot be silently replaced by a stale upload.
- After a failed or non-matching write, the route reads the exact new URL back from the profile. It calls provider deletion only when this read succeeds and confirms the object is not referenced. If verification fails, the route returns 503 and retains the object; if verification confirms the write, the upload is returned as successful.
- The previous avatar is not deleted on successful replacement. This conservative choice avoids deleting an object that may still be referenced elsewhere. Global reference tracking and durable retryable cleanup remain open.
- Tests: seven POST scenarios and five DELETE scenarios in web/app/api/upload/avatar/route.test.ts; DB/provider calls are mocked.
- CI for dcf7267591cac47e28d0d630a765e5cc93cef4e5: Quality Gate 49246124545 PASS (142 test files / 787 tests), CodeQL 49246124554, Invariants 49246124613, Context Map 49246124537, Public UI Smoke 49246124522 PASS. RLS/pgTAP was skipped because no isolated QA database is configured.
- No production database, real media object, credential, provider setting or deployment was changed.

---
## Admin logo/cover delete batch integrity — fixed in code 2026-12-14

- The admin logo/cover DELETE route now retrieves an exact count and up to 1000 matching media rows, and refuses to change DB pointers or delete rows unless the returned row count equals the exact count. Truncated/unknown results return 409 rather than partial success.
- Tests in `web/app/api/admin/upload-business-image/route.delete.test.ts` cover a 23-row full deletion and a 1001-row truncated result that must make no DB changes.
- Commit `6d50200c534110942e7fbac55ff70c26165156e8` passed Quality Gate (`49244362405`, 142 test files / 780 tests), CodeQL, Invariants, Context Map and Public UI Smoke (23/23). RLS/pgTAP was skipped because isolated QA is unavailable.
- The endpoint still detaches DB references only; provider objects are not deleted until global reference accounting and a durable asset cleanup path exist.

---
## Admin business-media canonical row selection — fixed in code 2026-12-14

- `POST /api/admin/upload-business-image` now selects only published `business_media` rows and orders them by `sort_order`, `created_at`, `id`, matching the database sync trigger that mirrors logo/cover URLs to `businesses`.
- Regression test `web/app/api/admin/upload-business-image/route.test.ts` verifies the filter and trigger ordering before the row update.
- Commit `1e224441f7048d7920308d851b8f9ae731ec7e1a` passed Quality Gate (`49243224972`, 141 test files / 777 unit tests), CodeQL, Invariants, Context Map and Public UI Smoke. RLS/pgTAP was skipped because no isolated QA project is available.
- This does not resolve old-object retirement or provider deletion in the admin DELETE path; those remain separate lifecycle issues.

---
## Merchant business-media duplicate cleanup — fixed in code 2026-12-14

- The merchant image upload route previously deleted the new Cloudinary object if secondary duplicate-row cleanup failed after the canonical `business_media` row had already been updated to reference that object.
- It now selects the published canonical row using the same `sort_order`, `created_at`, `id` ordering as the database image-sync trigger. If secondary cleanup fails after the main write, the route keeps the image, returns success with `duplicateCleanupPending: true`, and logs a generic warning. If the primary write fails, the unpersisted upload is still discarded.
- Regression tests in `web/app/api/merchant/upload-business-image/route.test.ts` mock the service client and ensure the live referenced object is not deleted.
- Corrected commit `ccafc771cf1e41f951249f6b317c6e6edd7b7bab` passed Quality Gate (`49242104392`, 140 test files / 776 unit tests), CodeQL, Invariants, Context Map and Public UI Smoke. RLS/pgTAP was skipped without isolated QA.
- Secondary duplicate rows may remain pending; no durable cleanup queue exists, and retirement of old replaced assets is a separate open issue.

---
## Avatar DELETE pointer integrity — fixed in code 2026-12-14

- `DELETE /api/upload/avatar` now conditionally clears the exact `profiles.avatar_url` value before asking Cloudinary to delete the object. The update matches both the authenticated user's ID and the previously-read URL, preventing a stale DELETE request from clearing a newer avatar uploaded concurrently.
- Database update failure or compare-and-clear conflict prevents the provider delete call. A concurrent change returns 409. After a successful detach, provider deletion is best-effort; failure is logged while the profile remains detached, so an orphan may remain but the profile does not point at a deleted object.
- Tests in `web/app/api/upload/avatar/route.test.ts` mock Supabase and Cloudinary and verify DB-before-provider ordering, no provider call after DB error/conflict, and behavior when provider deletion fails.
- Quality Gate `49240522607` passed with **139 Vitest files / 773 tests**; CodeQL `49240522567`, Invariants `49240522532`, Context Map `49240522648` and Public UI Smoke `49240522496` passed. RLS/pgTAP remained skipped due absent isolated QA.
- This does not yet clean up avatars replaced through POST or provide durable retries for failed provider deletion.

---
## Private order upload cleanup after proof failure — verified 2026-12-14

- `POST /api/orders/upload` now attempts to remove a just-uploaded authenticated image/voice object when HMAC proof issuance fails.
- `deleteAuthenticatedOrderAsset()` in `web/lib/cloudinary.ts` verifies the exact configured cloud, authenticated URL signature, expected image/video kind and `eah/orders` namespace before invoking the signed authenticated destroy endpoint. Invalid/public/foreign/wrong-kind URLs fail closed before `fetch`.
- Regression tests in `web/lib/cloudinary-authenticated-delete.test.ts` mock `fetch` and verify valid image/voice destruction plus rejection of forged or foreign inputs. No real provider request was made.
- Corrected commit `e3c75ae7d2c4019992cf99387d15079fd726ed8d` passed Quality Gate (`49239491057`, 138 test files / 768 unit tests), CodeQL, Invariants, Context Map and Public UI Smoke. RLS/pgTAP remained skipped for lack of isolated QA.
- Cleanup is best-effort. Provider failure is logged but not durably queued; a transactional outbox/retry mechanism remains open. General orphaned media and provider replacement are separate issues.

---
## Media deletion input boundary — fixed in code 2026-12-14

- `deleteImage()` now delegates URL parsing to `web/lib/cloudinary-delete-url.ts`. It accepts only an HTTPS URL for the exact configured Cloudinary account and `image/upload` resource, with no credentials, non-default port, query, fragment, percent-encoding or malformed path.
- The parser limits deletion to the EAH public media namespaces `eah/avatars`, `eah/comments` and `eah/businesses`; it validates version/transformation segments and supported image formats. Private authenticated order assets and video/raw resources are not accepted by this helper.
- Regression tests are in `web/lib/cloudinary-delete-url.test.ts`. The corrected commit `de4be8084b009a4260528805bee7ef2f9e50118a` passed TypeScript, ESLint, changed-file Prettier, webpack build and all 764 Vitest unit tests; CodeQL, Invariants and public UI smoke also passed.
- The original source concern was defensive; this review did not prove arbitrary user control of `profiles.avatar_url` or a successful exploit. Do not describe it as a confirmed compromise.
- This does not close the separate media-object lifecycle issue: safe replacement, detach and retryable garbage collection remain open.

---

## Operational status note — reviewed 2026-12-13

This file includes point-in-time reviews from several dates. Older hosting status and release dates are historical snapshots, not permission to deploy or change hosting. Current hosting authority is `docs/operations/HOSTING_POLICY.md`, `AGENTS.md` and `docs/LAUNCH_CHECKLIST.md`. The actual request/session entrypoint is `web/middleware.ts` (Edge); no `web/proxy.ts` exists. RLS/pgTAP remains unverified where QA database checks were skipped.

## Current QA boundary — 2026-12-11 (supersedes older same-project authorization)

- The primary EAH Supabase project is not a QA target. Do not use it for synthetic fixtures, Seeder/Cleanup, Playwright E2E, QA migrations, Registry DDL or pgTAP. The same-project exception and legacy confirmation flags are disabled in code.
- Earlier owner-authorized development database changes recorded below are historical operations, not continuing permission for more writes or database tests on EAH. They do not replace isolated QA verification.
- Current direct parent-table audit found a live P1 exposure: direct column-scoped SELECT returned all 50 published `qa-test-*` rows to both `anon` and an authenticated non-owner. `businesses_public_select` still targets `anon, authenticated`; migration `20261211120000_restrict_direct_business_reads_to_public_anon.sql` replaces it with an anon-only policy that excludes all three prefixes, retaining owner/admin policies. Its 7-assertion role-boundary test and 2 direct-read assertions in the 95-assertion fixture suite are wired to CI. Both remain Git-only pending isolated QA; no live database change was made.
- Live child-policy review found `branches_public_read` and `bl_read_public` were based on `is_published` without explicitly calling `private.is_public_non_qa_business`. Both child tables currently contain zero rows; an anon branch read fails closed with a parent permission error, and no branch/location data exposure was confirmed. Git-only migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` now applies the shared parent helper, narrows `branches_owner_write` from `PUBLIC` to `authenticated`, and preserves owner/admin policies; the 12-assertion `branch-location-qa-visibility.test.sql` verifies hidden synthetic parents and visible genuine public parents. The RLS CI chain includes the helper-defining migration and this test.
- Live audit also reconfirmed `merchant_order_settings` has only `mos_select_own` (owner) and an admin insert/update scope; the old broad `mos_select_authenticated USING (true)` policy is absent. The table currently has zero rows. This matches the existing `MERCHANT-ORDER-SETTINGS-PRIVACY-04` database fix record.
- No dedicated non-production QA project is currently verified. Database mutation tests, isolated RLS/pgTAP and fixture journeys therefore remain BLOCKED/UNVERIFIED. Keep existing historical rows intact.

## Server-only table read boundary review — 2026-12-11

- Read-only PostgreSQL catalog inspection found `public.badge_catalog` and `public.standing_events` with RLS enabled, zero policies and no SELECT privilege for anon, authenticated or service_role. The badge reader was already behind application identity/target checks but could not query the catalog; admin standing history queried with a normal authenticated client and therefore could not read its protected table.
- Source fix: `getStandingEvents()` now uses `createAdminServiceClient()`, which independently requires admin authorization and fails closed on errors.
- Staged, Git-only migration: `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`. It grants SELECT only to service_role on those two tables, retains no browser SELECT grants, and does not grant INSERT/UPDATE/DELETE. Regression file: `web/supabase/tests/server-only-table-read-grants.test.sql` (14 assertions).
- Neither migration nor pgTAP was applied/run. They require a dedicated non-production QA database; the primary EAH database remains forbidden as a QA target. Do not mark these table reads fixed at runtime until QA verification and separately approved application.
- Live Advisor snapshot: 114 multiple-permissive-policy findings, 3 uncovered foreign keys (`business_subscriptions.approved_by`, `standing_events.admin_id`, `standing_events.user_id`), 70 unused-index findings and Leaked Password Protection disabled. A Git-only additive migration and 3-assertion pgTAP test now stage indexes for those three FK columns; the live warnings remain until isolated QA and a separately approved application. No policies or indexes were removed, and Auth settings were not changed.
- SQL inventory: 143 public and 15 private SECURITY DEFINER functions have fixed function-level search_path. Five public functions are executable by anon and 43 by authenticated; each requires its own caller/data-exposure review. The private schema's actual Data API exposure setting was not confirmed from the project dashboard, so do not assume it is or is not exposed based only on SQL catalog visibility.

- Caller review: the five anonymous-executable public functions are `auth_is_admin()`, `is_admin()`, `get_business_follower_count(uuid)`, `get_follower_counts(uuid[])` and `search_businesses(...)`. The first two return authorization state only; the aggregate/search RPCs return public-only data, cap input, and exclude QA prefixes. The authenticated-executable set was reviewed by caller scope for self/admin/business ownership; no blanket grant revocation was performed.
- Remaining direct-RPC gaps found in the live definitions: `start_chat` checks publication but not the synthetic QA/demo slug prefixes; `request_promo_post` checks owner but not the published/non-QA parent boundary; `reply_to_review` does not require an approved review or reject an existing reply. The reviewed migration `docs/migrations/2026-12-02-public-search-definer-hardening.sql` and the additive `20261211115000...` migration contain the stricter contracts and are in the isolated-QA CI chain, but have not been applied to the primary EAH project.
- `accept_partner_invitation` and `reject_partner_invitation` also lacked row locks during pending-state transitions. Git-only migration `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` adds `FOR UPDATE`/conditional updates and related pgTAP coverage. No live database change was made.

- Additional live RPC integrity finding (2026-12-16): `review_promo_post(uuid,boolean,text)` only checked the super-admin role and updated a post by ID regardless of its current state. Replaying approval could grant repeated 15-day subscription extensions. Git-only fix: `web/supabase/migrations/20261216120000_make_promo_post_review_transition_idempotent.sql`; it transitions only `pending` rows and grants the extension only once after a successful transition. Five pgTAP assertions were added; subsequent merchant-report and chat-table hardening brings the targeted test plan to 51 assertions. All changes remain **unapplied/unexecuted** pending isolated QA.
- Aggregate-only live snapshot on 2026-12-16 found zero pending and zero approved promo posts, with three active business subscriptions. No present approved promo row showed evidence of repeated approval, but the function defect remains a future integrity risk until the migration is verified and separately approved.
- The authenticated `merchant_business_report(uuid,integer)` RPC also accepted an unbounded historical period. Git-only migration `20261216121000_bound_merchant_business_report_period.sql` caps the window to 365 days, matching `merchant_business_analytics`; one pgTAP assertion verifies the cap. It is likewise not applied or executed.
- Live RLS/ACL inspection found authenticated users had direct `INSERT` and `UPDATE` grants on both `public.chats` and `public.messages`. The permissive insert policies only bound the sender/customer identity; they did not require a genuinely public non-QA parent. The chat update policy also allowed a customer to change the business reference while retaining their own `customer_id`. No direct table-write callsite was found in application source; the intended writer is the validated `start_chat` SECURITY DEFINER RPC. Git-only migration `20261216122000_make_chat_writes_rpc_only.sql` revokes browser `INSERT`/`UPDATE` on both tables while retaining participant `SELECT` and `service_role` writes. Twelve new pgTAP assertions cover the grants. This closes the direct-table bypass only after QA application; live production grants remain unchanged until then. A separate additive migration, `20261216123000_make_start_chat_idempotent_under_concurrency.sql`, now uses the `(business_id, customer_id)` unique constraint and row lock so concurrent first-contact requests reuse the same chat; one additional pgTAP assertion covers this behavior. The targeted test plan is 52.
- Latest CI on code SHA `f47a617a`: Quality Gate `48861982533`, CodeQL `48861982620`, Invariants `48861982448`, Context Map `48861982637` PASS. The RLS job still skipped every database step because no dedicated QA database URL is configured; passing code gates do not validate the staged SQL.


## Public discovery and private configuration RPC hardening — 2026-12-11

- Applied `20261211100312_harden_public_discovery_and_private_configuration_rpcs`, `20261211100405_deduplicate_public_follower_count_inputs`, and `20261211100647_cap_follower_count_inputs_with_ordinality`.
- Public `search_businesses(...)` has pinned `pg_catalog, public` search_path and returns only published businesses excluding `qa-test-*`, `demo-*`, and `eah-qa-test-*`.
- Follower-count RPCs only count published non-QA businesses. Batch input is capped at 100 IDs by ordinality (without assuming array lower bounds), nulls are ignored, and duplicate IDs are removed.
- `has_feature(uuid,text)` and `get_referral_settings()` had no application call sites and expose subscription/incentive configuration. Direct browser EXECUTE was revoked; service_role retains access.
- `get_active_ad(...)` remains public for ad delivery, with pinned search_path. `auth_is_admin()` and `is_admin()` remain callable because existing public-targeted RLS policies use them; they return only authorization state.
- pgTAP passed **12/12** against the development database.
- Current database contains 50 published QA fixtures and 0 genuine public business rows; public search correctly excludes all fixtures until a real business is published.
- Advisor: anonymous SECURITY DEFINER **6**, authenticated SECURITY DEFINER **63**, mutable search_path **0**, auth RLS initplan **0**, multiple permissive policies **139**.

## Public child-resource privacy and parent visibility — 2026-12-11

- Applied migrations `20261211095233_scope_public_child_resources_and_hide_site_design_drafts`, `20261211095336_grant_server_read_for_comment_projection_and_notifications`, `20261211095426_revoke_public_execution_of_private_media_helpers`, and `20261211095509_preserve_self_removal_for_hidden_business_engagements`.
- Added `private.is_public_non_qa_business(uuid)` with `SECURITY DEFINER` and empty search_path. It returns true only for published businesses whose slugs do not match QA/demo prefixes. It lives in the private schema (not a public RPC) and is executable only by the roles needed for RLS.
- Removed broad read policies from `comment_likes` and `comment_thread_follows`; authenticated users can read only their own rows. Insert/update requires a registered account and a published non-QA parent comment/business. Users can still remove their own reactions/follows after a parent is unpublished.
- Scoped approved comments, reviews, food categories, menu items, and business activity writes to published non-QA parent businesses. Comment/review/activity creators retain the ability to remove their own content/activity when the parent is later hidden.
- Removed public SELECT from `site_designs` because its single existing home row contains `draft_data`. Authenticated access remains behind the admin-only RLS policy. No site-design row was changed.
- Granted `service_role` **SELECT only** on `business_comments` and `comment_thread_follows`, which the server comment projection/follower notification code reads. No service-role write privilege was added. Personal like-state reads remain on the signed-in owner client.
- Revoked direct browser EXECUTE on the two private business-media maintenance functions; their PostgreSQL trigger remains installed.
- pgTAP passed **30/30**. Existing rows are unchanged: 50 businesses, 3 subscriptions, 1 site-design row with a draft, and zero rows in comments, likes, thread follows, reviews, menu items, food categories, and activity events.
- Advisor counts after this batch: anonymous SECURITY DEFINER functions **8**, authenticated SECURITY DEFINER functions **65**, mutable search_path **0**, auth RLS initplan **0**, multiple permissive policies **139** (down from 149). Leaked-password protection is still disabled on the current Free plan and remains an account-level follow-up, not a schema migration.

## Audit and phone-search RLS initplan optimization — 2026-12-11

- Applied migration `20261211094655_optimize_audit_and_phone_search_rls_uid_initplans`.
- Optimized the four SELECT policies on `audit_events` and `phone_search_log` to evaluate `auth.uid()` as a scalar initplan (`(SELECT auth.uid())`) instead of invoking it per row.
- The authorization predicates are unchanged: super-admins retain all-row access; each user retains access only to their own audit/search records.
- pgTAP passed **4/4**. Supabase Advisor `auth_rls_initplan` warnings decreased from 4 to **0**.
- `multiple_permissive_policies` is now 139 and continues under targeted review.

## Merchant order settings RLS and column-grant hardening — 2026-12-11

- Applied migration `20261211094514_scope_merchant_order_settings_rls_and_grants`.
- Removed `mos_select_authenticated USING (true)`, which allowed every signed-in account to read any seller's order settings.
- Kept `mos_select_own` and `mos_update_own` restricted to the authenticated business owner or admin.
- Anonymous role has no table/column privileges. Authenticated users can SELECT through scoped RLS and UPDATE only `offline_mode`, `offline_until`, `delivery_eta_minutes`, and `updated_at`. Enabling/disabling orders, full settings writes, and administrative operations remain on the service-role server path.
- pgTAP passed **9/9**. RLS remains enabled; `merchant_order_settings` had **0 rows** before and after, so no data rows were changed.
- Performance advisor multiple-permissive-policy findings decreased from 149 to 139. The remaining set is still under table-by-table review.

## Role and RPC privacy hardening — 2026-12-11
- Migration `20261211094310_lock_unused_user_badges_rpc` fixed the search_path and revoked direct execution of the unused legacy `get_user_badges(uuid)` RPC from PUBLIC/anon/authenticated/service_role. The application reads earned badges only via the authenticated server data layer after `canReadBadgeTarget()`; pgTAP passed **5/5**. Advisor anonymous SECURITY DEFINER warnings are now **8** and authenticated warnings **65**.


The following migrations were applied to the owner-authorized development/testing project `npmpiivmdksdirrumbmt`. They do not change business or subscription rows.

- `20261211093457_can_interact_caller_scope`: restricts `public.can_interact(uuid)` to the signed-in caller's own account; only a verified `service_role` JWT may perform cross-account checks after server-side authorization. Anonymous execution is revoked.
- `20261211093517_tighten_standing_and_trigger_rpc_permissions`: restricts `expire_standings()` to `service_role`; restricts `check_trigger_status(text,text)` to `service_role`; hardens `admin_manage_standing(...)` with admin validation, self/protected-super-admin rejection, strict action/state mapping, bounded reason text, and row locking; removes direct browser execution from trigger-only functions.
- `20261211093651_can_interact_use_verified_role_claim` was an intermediate compatibility revision. It is superseded by the final JWT-claims implementation in `20261211093925_can_interact_validate_service_jwt_claims`, which uses the signed Supabase JWT claims via `auth.jwt() ->> 'role'`.
- The four trigger functions remain attached to their original tables. Only direct PostgREST invocation was revoked; normal trigger execution remains intact.
- pgTAP passed **9/9** caller-scoping assertions using realistic `request.jwt.claims` payloads, and **29/29** maintenance/trigger permission assertions.
- Supabase security advisor warnings for anonymous SECURITY DEFINER functions decreased from 14 to 8, and mutable search-path warnings decreased from 5 to 0. The unused legacy `get_user_badges(uuid)` RPC is also locked; remaining public discovery/aggregate RPCs require individual review, not batch revocation.
- Remaining warnings include 65 authenticated SECURITY DEFINER functions, leaked-password protection disabled, 0 RLS init-plan findings, and 139 multiple-permissive-policy findings. These remain open and should be handled individually.
- Current full-row fingerprints remain unchanged: 50 businesses (`30385aa095bb5df0317d1ec24e77649f`) and 3 subscriptions (`407254bb66106b8d6823bb98eeae2ef8`).

## Historical development/testing database authorization — 2026-12-11 (superseded; do not execute)

> Historical record only: the owner had temporarily authorized a limited test cycle on the connected EAH development database. That authorization was subsequently superseded on 2026-12-11 by the current QA boundary at the top of this file. It is not continuing permission for any QA writes, tests, cleanup, Registry DDL or migrations on the primary EAH project.
- Project: `npmpiivmdksdirrumbmt` (PostgreSQL 17). No separate Supabase project or paid database branch was created.
- Migration `20261211092523_business_owner_link_disable_legacy_auto_trial` was applied. It removed the legacy `public.businesses_grant_trial` trigger and `public.grant_trial_on_owner()` SECURITY DEFINER trigger function, then inserted the exact runtime marker:
  `{"enabled":true,"legacy_owner_trial_trigger_removed":true,"version":1}`.
- Migration `20261211092634_enable_pgtap_for_development_database_tests` enabled pgTAP 1.3.3 in the `extensions` schema so the structural database regression test can run in this development database.
- Database assertions passed: no legacy trigger remains; the legacy function is absent; the marker is a JSON object with exact boolean/number types. pgTAP reported **3/3 passing assertions**.
- A transactional owner-link regression check updated one eligible ownerless business to an existing profile only inside a transaction, confirmed no subscription was created, and rolled back. No persistent owner link was added.
- Before/after data fingerprints match exactly: **50 businesses** and **3 business_subscriptions** rows are unchanged. No cleanup, backfill, subscription rewrite, or trial grant was performed.
- Only one role-bearing profile (`super_admin`) exists at the time of the test; there is no real seller account yet. End-to-end linking of an eligible seller through the admin wizard remains pending creation of a proper seller test account.
- The source tree now records the two newly applied migrations. Historical database migration SQL from earlier schema changes was not present in this repository; migration-history reconciliation remains a separate maintenance task before relying on `supabase db push` from a fresh clone.
- Existing unrelated Supabase Advisor findings remain open and were not changed by this fix. The Netlify production/deploy-preview locks remain in place; the Vercel status failure is still an account restriction, not a result of this database change.




# EAH — SECURITY.md

## تحديث الحالة الأمنية — 2026-12-09

**المرجع الحالي:** `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`. هذا التحديث يتقدم على أي تعداد أقدم أدناه.

- إصلاحات EAH-003 إلى EAH-008 تحققت بالقراءة الحية للسياسات والمنح: دور صاحب النشاط في إدخال الإعلان، قراءة الحساب ذاتيًا، هوية المستخدم عند إدخال الطلب، الأعمدة الداخلية التسعة في businesses، وقراءة business_activities الذاتية.
- تحديث 2026-12-11: RPC `search_businesses` أصبحت تستبعد بادئات `demo-*`, `qa-test-*`, `eah-qa-test-*`؛ استدعاؤها بدور anon أعاد صفر نشاط QA. لكن قراءة `businesses.slug` مباشرة ما زالت تكشف 50 نشاطًا QA لكل من anon وauthenticated غير المالك بسبب Column Grants وسياسة `businesses_public_select`. أضيف ترحيل `20261211120000` لحصر السياسة في anon واستبعاد البادئات الثلاث؛ Git-only ولم يُطبق. سياسة العروض الحية تستخدم `private.is_public_non_qa_business`، ولا يوجد دليل حالي على تسرب العروض عبر المسار المباشر.
- اكتُشفت سياسة `mos_select_authenticated USING (true)` على `merchant_order_settings`. الجدول فارغ حاليًا (0 صفوف)، لكن السياسة تمنح أي مستخدم مسجل قراءة إعدادات صاحب النشاط وعدّادات الفوات والسبب/مدة الإيقاف عند وجود صفوف. أُضيف حذفها إلى migration المرحلية مع إبقاء `mos_select_own` للمالك والأدمن، واختبار pgTAP مستقل. لم تُطبق migration.
- suite `public-qa-fixture-boundary.test.sql` أصبح 88 assertion؛ مع `can-interact-scope.test.sql` (9) الإجمالي 97. هذه اختبارات مخططة في Git وليست منفذة في قاعدة EAH؛ pgTAP غير مثبت ولا توجد QA DB مستقلة.
- لا DDL/DML/GRANT/RLS/Auth/Storage/Secret أو Deploy في هذه المراجعة. لا تعتبر حدود قاعدة البيانات محمية قبل Backup وهدف QA معتمد وتشغيل pgTAP/مراجعة الكتالوج بعد التطبيق.

---


> الحمايات الأمنية + الملاحظات + خطة التحسين. تُقدّم الحالة التشغيلية الحالية على التفاصيل التاريخية عند التعارض.
> آخر مراجعة للحالة التشغيلية: 2026-12-06. نتائج Advisor وقراءة قاعدة البيانات موضحة بتاريخ المراجعة، ولا تعني اجتياز اختبارات runtime.

## برنامج التدقيق الأمني الشامل — سجل التنفيذ الحالي 2026-12-06

**آخر كود تطبيق تمت مراجعته:** SHA `ade58c51edf13f70a4dceb523a9217d05dcee1d0` (6 ديسمبر 2026). اجتاز Quality Gate `47579328759` (71 ملف اختبار و409 اختبارات Vitest، مع TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وQA fixture safety وproduction audit وKnip وjscpd)، وCodeQL `47579328828` وInvariants `47579328792` وContext Map `47579328772`. اختبار RLS/pgTAP تخطّى لغياب قاعدة QA منفصلة؛ لا يُعد Pass.  
**قاعدة البيانات:** مشروع EAH المتصل، Project Ref `npmpiivmdksdirrumbmt`، PostgreSQL 17.6.1، فحص قراءة فقط.  
**حدود التنفيذ:** لا migrations أو DDL/DML أو إعدادات Auth/Storage أو أسرار أو نشر أو بيانات اختبار على قاعدة EAH. اختبارات RLS التي تحتاج قاعدة غير إنتاجية تظل غير متحققة حتى توفير هدف معزول معتمد بلا تكلفة إضافية.

### تقدم المراحل

| المرحلة | النطاق | الحالة عند آخر مراجعة |
|---|---|---|
| 1 | البنية، الإعدادات، Git/CI، الاعتماديات والأسرار | جرد Git/CI؛ تم إغلاق 11 advisory في شجرة التطوير بتحديثات lockfile غير كاسرة، واجتازت شجرة الاعتماديات كاملة التدقيق والتثبيت والبناء والاختبارات. مراجعة تاريخ الأسرار وإعدادات CI/branch protection ما زالت مفتوحة |
| 2 | الهوية والمصادقة والجلسات | غير مكتمل؛ Auth Advisor أظهر أن Leaked Password Protection معطلة، ولم تتغير إعدادات Auth |
| 3 | الصلاحيات والملكية وIDOR | بدأ؛ تأكدت ثغرتا وصول عابر للحسابات في `can_interact(uuid)` و`get_user_badges(uuid)`، ولم تُراجع كل مسارات التطبيق بعد |
| 4 | PostgreSQL وSupabase وRLS وStorage وRPC | فحص حيّ للقراءة فقط؛ إصلاحات Git موجودة لكن غير مطبقة، واختبارات قاعدة البيانات محجوبة لغياب QA معزولة |
| 5 | ثغرات الويب وواجهات API | لم يكتمل |
| 6 | منطق الأعمال والمعاملات والتزامن | لم يكتمل |
| 7 | الخصوصية والملفات وPWA وCache | لم يكتمل |
| 8 | منع الإساءة وRate Limiting والمراقبة | لم يكتمل |
| 9 | مراجعة مستقلة واختبار نهائي | لم يبدأ؛ لا يُعتمد الإطلاق قبل إتمامه |

### اعتماديات JavaScript — 2026-12-05

- تم إغلاق نتائج npm الـ11 في شجرة التطوير (1 Critical، 1 High، 9 Moderate) عبر تحديثات transitive غير كاسرة؛ لا تغيير في `web/package.json`، والتغيير الوحيد في هذا الإصلاح هو `web/package-lock.json`.
- تحديث lockfile: `f3d8cb849c38e744a95bde3af797eb6f74b9940e`.
- تحقق GitHub Actions: `47561193792` نجح في `npm audit --audit-level=low` للشجرة كاملة، و`npm ci`، وTypeScript، وESLint، وPrettier للـmanifests، وStylelint، وWebpack Build، و53 QA fixture test، وVitest، وproduction audit، وKnip، وjscpd. ثبت Gitleaks بإصدار ثابت وبصمة SHA-256 موثقة واجتاز hook الأسرار قبل commit.
- أزيل `.github/workflows/security-deps-remediation-once.yml` بعد إتمام المهمة؛ لا يبقى runner أو workflow مؤقت في المشروع.

### إصلاحات كود الطلبات — 2026-12-05

- **مرفقات الطلب:** أُغلقت في الكود ثغرات الثقة بالمدخلات في `/api/orders/upload` و`submitOrder`: لم يعد رفع المرفقات يستخدم Upload Preset غير موقّع، وفُحصت بصمات الصور والصوت، وأصبحت مدة الصوت تُقرأ من Cloudinary وتُرفض إذا تجاوزت 60 ثانية، كما أصبح قبول المرفق يتطلب HMAC صادرًا من الخادم ومربوطًا بمعرّف الحساب والرابط والحجم والنوع والمدة، بصلاحية ساعتين. لا يُحفظ الرمز في سجل الطلب. الحالة: **FIXED IN CODE — QUALITY GATE + CODEQL PASSED; E2E PENDING**. لا يُعد ذلك اختبار رفع فعليًا؛ ما زال يلزم E2E لصورة وصوت وإنشاء طلب والتحقق من صلاحيات الوصول.

### بحث الهاتف — إصلاح مقترح بانتظار اعتماد المالك — 2026-12-05

- المراجعة الحية أثبتت أن RPC القديمة متاحة لـ`authenticated` وتعيد `trust_score/trust_tier` وعدادات شخصية؛ وهذا يتعارض مع `REPUTATION_POLICY.md` الذي يمنع عرض درجات المشاركة الشخصية من بحث الهاتف.
- أضيف إلى Git مسار Server Action يتحقق من الجلسة، ويستخدم Service Role داخليًا، مع مخطط Zod يحذف الحقول غير المدرجة. كما أضيفت Migration جديدة لتقييد تنفيذ RPC بالخادم وإزالة الدرجات والمعرفات والعدادات الشخصية.
- هذا تغيير عقد API: التوقيع المقترح يختلف عن الموجود حاليًا. لم تُطبق Migration ولم يُنشر التغيير؛ القاعدة الفعلية ما زالت على التوقيع القديم.
- معنى `trust_only` المقترح (النشاط العام فقط دون الهوية أو الدرجات) يحتاج موافقة المالك قبل تحويله إلى قرار منتج نافذ.
- اختبارات Zod وpgTAP مضافة/مقترحة، لكن اختبارات قاعدة البيانات لم تُنفذ فعليًا على EAH. يلزم اختبارها في بيئة معتمدة بعد الموافقة.
- تدقيق CI كشف خطأ نوع في cleanup الصوتي وتم ربطه بدالة الإزالة الصحيحة للوسائط authenticated. كما أثبت فحص schema الحي أن جدول الفروع الصحيح هو `business_branches` وليس `branches`؛ تم تصحيح Migration لتستخدم الفروع النشطة فقط وتطابق أرقام الهاتف بعد التطبيع، وأضيف assertion pgTAP عاشر لتثبيت ذلك. لم تُطبق Migration على EAH.
- بصمة MD5 في سجل البحث تظل مخاطرة مستقلة تحتاج HMAC بمفتاح سري.
- الحالة: **CODE STAGED — OWNER PRODUCT APPROVAL + DATABASE MIGRATION + pgTAP PENDING**.

- **خصوصية سجل بحث الهاتف:** أضيفت إلى Migration المقترحة آلية HMAC-SHA256 بمفتاح عشوائي 256-bit يُولد مرة واحدة في `private.phone_search_hmac_keys`، مع منع قراءة الجدول من `PUBLIC/anon/authenticated/service_role`. استبدلت MD5 غير المملح في دالة RPC المقترحة وأضيفت assertions للتحقق من حماية المفتاح وغياب MD5. لا تصبح الحماية نافذة إلا بعد تطبيق Migration واختبارها على قاعدة معتمدة.

### سياسة تخزين صوت طلبات قديمة — 2026-12-05

- فحص `storage.buckets` و`pg_policies` مباشرة أظهر أن `order-voice` bucket خاص وحده الأقصى 5MB، ويحتوي حاليًا **0 objects**.
- سياسة `voice_upload_authenticated` تسمح لأي مستخدم `authenticated` بإنشاء object داخل bucket دون التحقق من أن أول مجلد في المسار يساوي `auth.uid()`. سياسات القراءة والحذف تقيد المستخدم بملكيته.
- لم يظهر مسار رفع نشط في التطبيق يعتمد على Supabase Storage؛ الطلبات ترفع إلى Cloudinary. لذلك سجلت النتيجة كـ`STORAGE-ORDER-VOICE-LEGACY-01` (P2) وليست تسريبًا مثبتًا لملفات قائمة. لم أعدل السياسة الحية.

### نتيجة تدقيق الاعتماديات — 2026-12-05

- Quality Gate على الكود commit `c54e9f059bc16af80f18cac1b19df4050a32bdc5` اكتمل بنجاح، بما في ذلك TypeScript وESLint وPrettier وStylelint وWebpack Build وQA fixture safety tests وVitest وKnip وjscpd.
- CodeQL وInvariants وContext Map نجحت كذلك. CI run IDs: Quality Gate `47559213387`، CodeQL `47559213394`، Invariants `47559213405`، Context Map `47559213399`.
- فحص dependency tree الكامل (يتضمن devDependencies) وجد 11 advisory: 1 Critical و1 High و9 Moderate. أبرز النتائج من سلسلة التطوير `cross-spawn` (Windows batch command injection) و`ws` (memory exhaustion). فحص الإنتاج فقط `npm audit --omit=dev` نجح. الحالة `DEPENDENCY-AUDIT-DEV-01` (P2 — OPEN)؛ لم تُحدّث الحزم بعد، لأن المطلوب تتبع السلسلة وتحديث مباشر متوافق ثم إعادة كل الاختبارات.
- وظيفة RLS في CI أنهت كـsuccess مع تخطي Supabase CLI وpgTAP وكل اختبارات RLS لعدم توفر قاعدة QA غير إنتاجية؛ هذا **ليس** اجتيازًا لاختبارات قاعدة البيانات. اختبار upload/order end-to-end لم يُشغّل.

### سلامة استحقاق التجربة المجانية — 2026-12-05

- **خلل مباشر في قاعدة البيانات:** Trigger `public.businesses_grant_trial` يعمل بعد `INSERT` أو تغيير `owner_profile_id` في `public.businesses`، ويستدعي `public.grant_trial_on_owner()` ذات `SECURITY DEFINER` و`search_path=public`. الدالة تنشئ سجل `trial` تلقائيًا بمجرد ربط المالك، وتختار أول خطة نشطة بدل `featured_monthly`، ولا تتحقق من دور `merchant` أو النشر أو `trial_used`. هذا يتجاوز موافقة صاحب النشاط الصريحة وشروط Runtime v3.
- **تاريخ سابق يحتاج حماية من التكرار:** القراءة الحية وجدت سجل تجربة واحدًا قائمًا (`is_trial=true`) لنشاط لا مالك له حاليًا، مع `plan_id=NULL` و`businesses.trial_used=false` وانتهاء في 27 ديسمبر 2026. لا يُغيَّر سجل الاشتراك أو المالك.
- الـSeeder أصبح يفشل مغلقًا إذا أدى ربط مالك لنشاط QA إلى اشتراك تلقائي، ويحاول التراجع عن بيانات النشاط الجديد فقط. كما يشترط التطبيق الآن Marker منفصلًا `business_owner_link_runtime` قبل إنشاء نشاط مع مالك أو تغيير المالك أو قبول تقديم نشاط من صاحب النشاط. غياب Marker يغلق هذه المسارات؛ إنشاء نشاط أدمن بلا مالك يظل متاحًا.
- Marker ربط المالك لا يساوي `subscription_trial_runtime` v3. يجب أن يثبت صراحةً `legacy_owner_trial_trigger_removed=true` بعد حذف Trigger والدالة واختبارهما. لا يُسمح بتفعيله يدويًا.
- **الحالة:** LIVE TRIGGER STILL ACTIVE; APPLICATION OWNER-LINK PATHS FAIL CLOSED. تعديل Migration لإزالة Trigger والدالة وعمل backfill يحتاج موافقة المالك الصريحة؛ لا يمكن اعتبار Runtime v3 أو ربط المالك جاهزًا قبل pgTAP وBackup وتطبيق مصرح به.

### نزاهة إدخال الطلبات عبر PostgREST — 2026-12-05

- القراءة الحية أظهرت أن `order_requests_customer_insert` تسمح بـ`customer_profile_id = auth.uid() OR customer_profile_id IS NULL`، مع سياسة `registered_account_only_order_requests_insert` من نوع RESTRICTIVE تشترط حسابًا مسجلًا غير مجهول فقط.
- `authenticated` لديه INSERT على الجدول. Trigger `prevent_self_order()` يقارن مالك النشاط بـ`NEW.customer_profile_id` فقط؛ لذلك تمر قيمة NULL من فحص منع الطلب الذاتي. وTrigger إدخال الطلب يثبت الحالة والحقول الحساسة، لكنه لا يفرض هوية صاحب الجلسة أو شروط نشاط منشور/يقبل الطلبات.
- لم يظهر في البحث عن مسارات الإدخال سوى Server Action الطلب وSeeder، وكلاهما يرسل معرف حساب. Server Action يتحقق من الجلسة والملكية والنشر وقبول الطلبات والإعدادات ووقت التوقف وETA. لذا لا يوجد مسار ضيف نشط في واجهة التطبيق، لكن direct REST يظل أوسع من عقد الخادم.
- سُجلت النتيجة `ORDER-RLS-NULL-CUSTOMER-01` (P2). لا يُعد هذا انتحال UUID لحساب آخر لأن سياسة المالك الذاتي تمنع ذلك؛ المسار المرصود هو طلب يتيم بـNULL وقد يتجاوز منع الطلب الذاتي وبوابات قبول الطلبات. يلزم حسم دعم guest orders قبل تغيير السياسة. لا DDL/DML أو سياسة حية تغيرت.
### تحديث نزاهة الطلبات — 2026-12-22

- **إغلاق NULL customer:** سجل DEVLOG يوثق تطبيق EAH-005 في 9 ديسمبر. فحص `pg_policies` الحالي يؤكد أن `order_requests_customer_insert` يشترط `customer_profile_id IS NOT NULL AND customer_profile_id = auth.uid()`، مع سياسة الحساب المسجل غير المجهول. لذلك `ORDER-RLS-NULL-CUSTOMER-01` مغلق في RLS الحية؛ لا تستخدم الملاحظة التاريخية أعلاه كحالة راهنة.
- **فجوة Production مفتوحة؛ إصلاح المصدر مُجهّز:** Production ما زالت تملك `authenticated` table-level INSERT على `public.order_requests` وقت آخر فحص للقراءة فقط (`has_table_privilege(..., 'INSERT') = true`). فحص `information_schema.column_privileges` لم يُظهر منح INSERT مستقلة على الأعمدة؛ المنحة الحالية على مستوى الجدول. سياسة الإدخال لا تفرض نشر النشاط/استبعاده من QA أو أهلية صاحب النشاط وإعدادات التشغيل. لذلك تبقى الفجوة قائمة حيًا حتى تطبيق ترحيل معتمد.
- أُضيف المصدر `20261222160000_restrict_order_requests_to_validated_server_writes.sql`: يسحب INSERT على مستوى الجدول من `PUBLIC`, `anon`, `authenticated`، ويضيف أيضًا REVOKE احتياطيًا على 52 عمودًا مسمى (وليس 52 منحة حية منفصلة)، ويحافظ على صلاحية `service_role`. Trigger SECURITY DEFINER قبل الإدخال يعيد التحقق من هوية المستخدم والنشاط المنشور غير التجريبي والمالك صاحب النشاط وإعدادات الطلب ونوافذ التشغيل تحت `FOR SHARE` locks، ويعيد ضبط الحالة والحقول الحساسة والمواعيد من إعدادات الخادم. `submitOrder` يستخدم الآن مستخدم الخدمة بعد تحقق الجلسة ومحدد المعدل المغلق 5/15 دقيقة وباقي التحقق/إثباتات المرفقات.
- تمت إضافة 20 assertion كتالوجية للحد الجديد؛ إجمالي `security-boundary-catalog.test.sql` أصبح 107. حارس التغطية يطابق الخطة ويشترط وجود migration في سلسلة QA اليدوية. هذا فحص مصدر فقط؛ الترحيل غير مطبق على QA أو Production، وRLS/pgTAP ما زالت SKIPPED / NOT RUN. لا يتم تفعيل DDL اليدوي قبل backup/restore وschema baseline وموافقة المالك الدقيقة. راجع `ORDER-RLS-BUSINESS-ELIGIBILITY-01` في `ERROR_REGISTER.md`.
- **نتيجة CI للمصدر المصحح:** Quality Gate [51066942523](https://github.com/NExB7R/EAH/actions/runs/51066942523) نجح (149/149 ملفات اختبار و871/871 اختبار وحدة، TypeScript/ESLint/Prettier/Stylelint/Webpack، حارس inventory، 27 ملف SQL read-only، production audit = صفر ثغرات). CodeQL [51066942432](https://github.com/NExB7R/EAH/actions/runs/51066942432)، Invariants [51066942402](https://github.com/NExB7R/EAH/actions/runs/51066942402)، Context Map [51066942439](https://github.com/NExB7R/EAH/actions/runs/51066942439) وSecret Scan [51066942417](https://github.com/NExB7R/EAH/actions/runs/51066942417) نجحت أيضًا. قاعدة البيانات لم تختبر: DB companion = NOT RUN وRLS/pgTAP = SKIPPED. لا تعتبر نجاح CI تطبيقًا على Production.

### قراءة مباشرة غير مقيدة لأعمدة النشاط المنشور — 2026-12-05 (تأكيد حي 2026-12-11)

- **تسريب مؤكد حاليًا عبر القراءة المباشرة:** `has_table_privilege(...,'SELECT')` يعيد `false` لكل من anon/authenticated، لكن Column-level SELECT grants موجودة على أعمدة مثل `slug` و`name` و`owner_profile_id` وحقول الثقة. الاختبار المباشر داخل معاملة قراءة فقط أعاد 50 صفًا `qa-test-*` لكل من anon وauthenticated غير المالك؛ لأن `businesses_public_select` PERMISSIVE تشمل الدورين وتكتفي بـ`is_published=true`. لذلك فحص table-level privilege وحده غير كافٍ، وتجاوز المشكلة RPC البحث العام لا يحمي PostgREST المباشر.
- فحص البيانات الحي: 50 نشاطًا منشورًا من أصل 50 وكلها `qa-test-*`، مع 10 عروض مرتبطة. RPC البحث الحالية تستبعد البادئات الثلاث، واستدعاء anon أعاد صفر نشاط QA. سياسة العروض الحالية تتطلب `private.is_public_non_qa_business` للوالد؛ لذلك لم يثبت كشف هذه العروض في الفحص الحالي. لم تُقرأ قيم الاتصال؛ كانت قراءة الكتالوج السابقة تشير إلى أن وسائل الاتصال الـ50 من النوع `phone` وغير public.
- الإصلاح المرحلي موجود في Git: `docs/migrations/2026-12-02-public-business-qa-boundary.sql` يقصر القراءة إلى anon ويستبعد البادئات الثلاث، ويُبقي سياسات owner/admin؛ كما أن الترحيل الجديد `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql` يعيد تثبيت هذا العقد بعد بقية ترحيلات CI ويضيف guard داخل الترحيل. اختبار `public-qa-fixture-boundary.test.sql` أصبح 95 assertion، وأضيف `business-direct-read-role-boundary.test.sql` (7 assertions). جميعها Git-only وغير مطبقة على قاعدة EAH الأساسية.
- الحالة: **P1 — LIVE DIRECT READ EXPOSURE CONFIRMED — CORRECTIVE MIGRATIONS/PGTAP STAGED, NOT APPLIED**. لا DDL/DML أو تغيير grants/سياسات نفذ على Supabase الحي خلال هذه المراجعة.

### قراءة ملفات حسابات الآخرين عبر PostgREST — 2026-12-05 (تم إصلاح القراءة الخام وتأكيدها 2026-12-11)

- **الحالة الحية الحالية:** سياسة `profiles_authenticated_read` لم تعد موجودة. `profiles_self_read` هي سياسة SELECT الوحيدة من نوع PERMISSIVE وتقيّد الصف بـ`auth.uid() = id`. `anon` لا يملك SELECT، وauthenticated لديه Column Grants محدودة لكن RLS تمنع قراءة صفوف الحسابات الأخرى.
- Column Grants الحالية ما زالت محدودة إلى أعمدة غير حساسة نسبيًا للمستخدم؛ الهاتف و`phone_e164` والعنوان والإحداثيات وحقول الحظر/سبب الحظر غير قابلة للقراءة من authenticated. وبسبب سياسة self-only لا تُقرأ الأعمدة الممنوحة إلا من صف الحساب نفسه.
- سياسة RLS/Column Grants الخام لا تفرض hide flags؛ يمكن قراءة avatar_url مباشرة حتى مع hide_avatar=true. على مستوى التطبيق، صفحة تقييمات النشاط لم تعد تستخدم join مباشرًا إلى profiles: تجلب إسقاطًا خادميًا محدودًا ثم تطبق toPublicReviewer لاختيار display_name_mode واحترام hide_avatar في أوضاع الاسم الحقيقي/المستعار/الاسمين، بينما الوضع المجهول لا يعيد صورة. اجتازت هذه المعالجة اختبار الوحدة وQuality Gate. هذا يحمي مخرجات مسار تقييمات النشاط فقط؛ ولا يمنع PostgREST المباشر أو يعالج تلقائيًا بقية مستهلكي profiles.
- فحص السياسات أثبت أيضًا أن `profiles_self_update` تقيد تحديث الصف بـ`auth.uid() = id`، وأن `registered_account_only_profiles_update` من نوع RESTRICTIVE (لا توسّع صلاحية التحديث).
- النتيجة `LIVE-PROFILES-AUTH-DIRECTORY-01` **FIXED IN LIVE RLS** بعد migration `2026-12-05-profiles-self-only-read.sql`؛ تأكد حيًا من اختفاء سياسة القراءة الشاملة وبقاء سياسة self-only. إسقاطات الملفات العامة تظل Server-side وتحتاج استمرار اختبار إعدادات إخفاء الاسم/الصورة في كل مسار.

### نتائج التحقق المباشر من Supabase

- Advisor يعرض **14** دالة `SECURITY DEFINER` متاحة لـ`anon` و**69** متاحة لـ`authenticated`. هذه تحذيرات صلاحيات يجب فرز كل دالة فيها بحسب جسمها والغرض منها؛ ليست 83 ثغرة مثبتة.
- **تسريب مؤكد — `public.can_interact(uuid)`:** الدالة الحالية `SECURITY DEFINER` وتسمح لـ`anon` و`authenticated` بالتنفيذ، وتقبل UUID اعتباطيًا وتعيد حالة الالتزام وسببها ووقت انتهائها. هذا يكشف بيانات حالة حساب مستخدم آخر دون إذنه. سجل الإصلاح موجود في `docs/migrations/2026-11-20-can-interact-scope-authenticated-user.sql` واختباره في `web/supabase/tests/can-interact-scope.test.sql`، لكنه **لم يُطبق على قاعدة EAH**؛ لذلك التسريب قائم في Runtime حتى يثبت العكس على قاعدة اختبار معتمدة ثم في إجراء نشر مصرح به.
- **تنفيذ تغيير حالة دون صلاحية كافية — `public.expire_standings()`:** الدالة `SECURITY DEFINER` بلا `search_path` ثابت وتسمح حاليًا لـ`anon` و`authenticated` بالتنفيذ؛ ويمكنها تحديث سجلات الحالات المنتهية وإضافة أحداثها. ملف `docs/migrations/2026-12-02-public-search-definer-hardening.sql` يقصرها على `service_role` ويثبت المسار، لكنه غير مطبق.
- **كشف معلومات تشغيلية — `public.check_trigger_status(text,text)`:** الدالة متاحة لـ`anon` و`authenticated` وتكشف وجود/حالة triggers بالاسم. الإصلاح الموجود يقصرها على `service_role` بعد التحقق الإداري على الخادم، لكنه غير مطبق.
- **كشف بيانات شارات المستخدم — `public.get_user_badges(uuid)`:** فحص الكتالوج الحي أكد `SECURITY DEFINER` مع `EXECUTE` لـ`anon` و`authenticated` و`service_role`. الدالة تقبل UUID اعتباطيًا وتعيد مفاتيح الشارات ووصفها وفئتها ووقت اكتسابها؛ وهذا يتجاوز حارس التطبيق الحالي الذي يسمح لصاحب الحساب أو الأدمن فقط بقراءة الشارات. بحث callsites لم يجد استدعاءً لهذه الـRPC داخل التطبيق؛ لذلك أُضيف سحب EXECUTE من أدوار API إلى migration hardening مع اختبار pgTAP، دون إسقاط الدالة أو تغيير بياناتها. الإصلاح **في Git فقط وغير مطبق على قاعدة EAH**.
- Advisor رصد **5** دوال ذات `search_path` غير ثابت: `expire_standings` و`force_phone_whatsapp_private` و`handle_trust_event_autopilot` و`notify_merchant_on_review` و`touch_2fa_updated_at`. توجد معالجة لها في migration السابقة، وتحتاج اختبار pgTAP فعليًا.
- **8** جداول عامة عليها RLS دون Policies: `ad_events` و`ad_slot_pricing` و`badge_catalog` و`loyalty_tiers` و`order_counters` و`rate_limits` و`standing_events` و`user_2fa`. الفحص المباشر لم يجد لها منح `SELECT` أو `INSERT` لـ`anon` أو `authenticated`؛ غياب السياسات هنا لا يثبت وحده تعرض البيانات، وRLS يمنع الصفوف افتراضيًا. لا تُضف سياسات عامة تلقائيًا.
- كل جداول مخطط `public` التي جرى جردها كان RLS مفعّلًا عليها. جداول المخططات الداخلية مثل `auth` و`vault` و`realtime` تُراجع وفق حدود تعرضها وصلاحياتها، ولا يُعامل مجرد غياب RLS عنها كدليل اختراق.
- Auth Advisor: **Leaked Password Protection معطلة**. لم يتم تشغيلها أو تغيير إعدادات Auth.
- Performance Advisor: **149** مجموعة سياسات permissive متكررة، و**4** ملاحظات Auth RLS initplan، و**3** مفاتيح خارجية بلا فهرس مغطي، و**73** فهرسًا غير مستخدم في إحصاءات الاستخدام الحالية. هذه ليست كلها ثغرات؛ لا تُحذف سياسات أو فهارس دون تحليل سلوك وخطة تنفيذ واختبارات.
- آخر migration مسجلة في قاعدة EAH هي `20261106043104`. ملفات hardening المؤرخة 2026-11-20 و2026-12-02 موجودة في Git ولم تظهر ضمن migrations المطبقة.

### حالة الكود وCI عند نقطة المراجعة

- آخر SHA يتضمن تغييرات كود التطبيق: `c54e9f059bc16af80f18cac1b19df4050a32bdc5`. نجحت Quality Gate `47559213387` بالكامل: TypeScript وESLint وPrettier للملفات المتغيرة وPrettier baseline وStylelint وWebpack Build وQA fixture safety tests وUnit Tests وnpm audit للإنتاج وKnip وjscpd.
- نجحت كذلك CodeQL `47559213394` وInvariants `47559213405` وContext Map `47559213399`. التغييرات اللاحقة حتى رأس `main` `0db2ff30639b9da93602436aea33d37184eb41af` توثيقية فقط.
- وظيفة RLS انتهت بحالة نجاح للحارس، لكنها تخطت Supabase CLI وpgTAP وmigrations وRLS regression وRLS Audit لعدم وجود قاعدة QA منفصلة؛ هذا **Skipped / Unverified** وليس Pass لاختبارات قاعدة البيانات.
- لم يحدث Deploy. وفق قرار المالك، النشر مؤجل إلى إعادة التحقق بعد 2026-12-15؛ لا تغيير للفوترة أو الخطة أو الأسرار ولا محاولات التفاف.
- يحتوي المستودع بالفعل على مهارة `.agents/skills/eah-security-review/SKILL.md` واختبارات pgTAP وVitest وCodeQL. سنبني عليها ولا ننشئ سجلًا موازيًا للمشكلات. المعرّفات المرجعية في `docs/ERROR_REGISTER.md` تشمل `SUPABASE-ADVISOR-2026-12-03` و`LIVE-DEFINER-EXECUTE-01` و`LIVE-USER-BADGES-RPC-01`.

### سياسة إغلاق النتائج

1. `FIXED IN CODE` لا يعني أن قاعدة البيانات أصلحت؛ نتائج DB تبقى `FIXED — VERIFY` أو `BLOCKED — INFRA` إلى أن تنجح اختبارات QA المعزولة.
2. لا تُغلق نتيجة Advisor إلا بعد مراجعة ACL وجسم الدالة ومسار الاستدعاء واختبار السماح والمنع.
3. لا تُجرَ تغييرات على سياسات RLS أو Grants أو Auth أو البيانات أو Storage في مشروع EAH المتصل من جلسة التدقيق.
4. كل مرحلة تحدث هذا الملف وسجل `docs/ERROR_REGISTER.md` عند تغير الحالة، مع SHA والملفات والاختبارات والنتيجة والمخاطر المتبقية.
5. الاعتماد النهائي يتطلب إغلاق Critical/High، واجتياز اختبارات الصلاحيات وRLS وRegression، ومراجعة مستقلة؛ لا يُمنح وصف «آمن تمامًا» أو اعتماد أمني غير مثبت.

---

## الحالة الأمنية المؤكدة — 2026-12-02

> هذا القسم هو المرجع الحالي. EAH ما زالت قبل الإطلاق، والعمل البرمجي على `main` فقط. قاعدة Supabase المتصلة هي القاعدة الأساسية، لكن لم يُسمح بتطبيق migrations أو تعديل بياناتها في هذه المرحلة.

- **Git/CI:** آخر SHA برمجي اجتاز Quality Gate وCodeQL وInvariants هو `90a9f49cb6cfc05bf564dfd833ae0f9482a740c`. Quality run `47001843828` شمل 37 ملف اختبار و238 اختبارًا ناجحًا، وبناء 23 صفحة ثابتة، وnpm audit بإجمالي 0 vulnerabilities. التحديثات اللاحقة على `main` كانت توثيقية.
- **RLS:** وظيفة `rls-tests` في CI تتخطّى خطوات Supabase/pgTAP عند عدم وجود `SUPABASE_DB_URL` لقاعدة غير إنتاجية، مع Notice صريح. هذا التخطي ليس نجاحًا لاختبارات RLS. يمنع الحارس استخدام مشروع EAH الأساسي في CI.
- **حد بيانات QA:** قراءة 2026-12-02 وجدت 50 نشاطًا منشورًا ببادئة `qa-test-*` و10 عروض مرتبطة بها. إصلاحات التطبيق تستبعد البادئتين `qa-test-*` و`eah-qa-test-*` من الاكتشاف والتفاصيل والعروض والاقتراحات وAI وSitemap والتواصل والطلبات وبعض التفاعلات. لم تُحذف أو تُعدّل السجلات.
- **سياسات قاعدة البيانات:** ثلاث migrations بتاريخ 2026-12-02 في `docs/migrations/` تفصل حد النشاط الأب عن الموارد التابعة، وتشدّد القراءة والكتابة والحذف للتفاعلات، وتصلح search RPC وSECURITY DEFINER. اختبار `public-qa-fixture-boundary.test.sql` يحتوي 88 assertion (20 results_eq، 25 is، 40 ok). الملفات الثلاثة تشمل أيضًا حواجز دوال `start_chat` و`request_promo_post` و`reply_to_review`، و`get_business_follower_count` و`get_follower_counts` و`has_feature`. كلها ملفات Git فقط ولم تُطبق أو تُشغّل على قاعدة اختبار.
- **خصوصية التفاعلات:** Migration الموارد التابعة تسحب القراءة العامة من `business_activities` و`comment_likes` و`comment_thread_follows` وتحوّلها إلى قراءة ذاتية للمستخدم، وتضيف قيودًا مقيدة على الإدخال والتعديل والحذف للتعليقات والتقييمات والإعجابات والمتابعات والأنشطة المرتبطة.
- **Standing / العقوبات:** فحص الإنتاج للقراءة فقط أكد أن `can_interact(uuid)` ما زالت دالة SECURITY DEFINER تسمح حاليًا لـPUBLIC/anon/authenticated بفحص UUID مستخدم آخر، وتُرجع حالة الالتزام والسبب وتاريخ الانتهاء. توجد Migration تصحيح سابقة `2026-11-20-can-interact-scope-authenticated-user.sql` ضمن سلسلة CI، لكنها **لم تُطبق على قاعدة EAH**؛ لذلك يجب اعتبار التسريب قائمًا إلى أن تُطبق وتُتحقق الصلاحية في قاعدة معتمدة.
- **إجراء العقوبات الإداري:** `manageStandingAction` أصبح يستخدم `requireAdmin()` والتحقق من المدخلات والهدف. Migration 2026-12-02 تعيد تعريف RPC بحيث تمنع تعديل حساب المستدعي أو حساب أدمن آخر حتى عند استدعائها مباشرة، وتتحقق من توافق الإجراء والحالة. تغييرات DB ما زالت غير مطبقة.
- **الأوفلاين وحالة الحساب:** المفضلة والمتابعة وإعجاب التعليق عبر المزامنة المؤجلة تتحقق من النشاط العام غير التجريبي وحالة الالتزام قبل إضافة أي تفاعل؛ الحذف/إلغاء الإعجاب يظل متاحًا لإزالة التفاعل القديم. العمليات غير الصالحة تُسقط من الطابور مع رمز discard واضح.
- **RPC عامة مرتبطة بالنشاط:** القراءة المباشرة لتعريفات `start_chat(uuid,text)` و`request_promo_post(uuid,text,text)` و`reply_to_review(uuid,text)` أظهرت أنها دوال SECURITY DEFINER. Migration 2026-12 تعيد تعريفها بحيث لا تعمل إلا على أنشطة منشورة وغير QA؛ طلب الترويج يشترط المالك، ورد التقييم يشترط تقييمًا معتمدًا بلا رد سابق. `get_business_follower_count` و`get_follower_counts` و`has_feature` أصبحت تفلتر الأنشطة غير المنشورة وQA. لم تُطبق هذه التغييرات على قاعدة EAH.
- **حدود RPC/الملكية:** `start_chat(uuid,text)` و`request_promo_post(uuid,text,text)` و`reply_to_review(uuid,text)` أصبحت في Migration تقبل فقط نشاطًا منشورًا وغير QA؛ طلب الترويج يتحقق من ملكية صاحب النشاط، ورد التقييم يشترط مراجعة معتمدة بلا رد سابق. صلاحية EXECUTE لهذه الثلاثة محصورة في `authenticated`، واختبارات pgTAP تتحقق من منع `anon` ومن شروط النشاط.
- **أمن إضافي:** لا تُعتبر دوال `auth_is_admin()` و`is_admin()` تسريبًا لمجرد أنها قابلة للتنفيذ من anon؛ هما مساعدتا Boolean لسياسات RLS وترجعان false للزائر. ما زالت مراجعة كل SECURITY DEFINER عامة أخرى مطلوبة حسب الغرض والمخرجات.
- **النشر:** لم يحدث نشر Vercel. المالك أوضح أن التوقف مرتبط بانتهاء التجربة/الحد المجاني، والعودة المتوقعة 2026-12-15؛ يعاد التحقق بعد التاريخ دون تعديل فوترة أو خطة أو أسرار.
- **بيانات الدخول:** أُزيلت كلمة مرور الاختبار المضمنة من دليل الاختبار الحالي؛ Git history لم يُنظف ولم يتم تدوير أي كلمة مرور أو سر.


### فحص Supabase Advisor — 2026-12-03 (قراءة فقط)

- Security Advisor أظهر 14 دالة SECURITY DEFINER متاحة لـanon و69 متاحة لـauthenticated؛ هذه تحذيرات ACL وليست كلها ثغرات مؤكدة، لأن بعض الدوال عامة مقصودة أو تتحقق من صلاحية المستدعي داخل body.
- فحص أجسام الدوال أثبت مخاطر محددة في `can_interact(uuid)` (كشف standing/reason/expiry لمعرف اعتباطي)، و`expire_standings()` (تعديل حالة standing)، و`check_trigger_status(text,text)` (كشف حالة triggers). توجد migrations في Git لتقييدها، لكنها غير مطبقة على Supabase EAH.
- خمسة findings لـmutable search_path، تشمل دوال maintenance/trigger؛ Migration `2026-12-02-public-search-definer-hardening.sql` تضبط المسار وتزيل EXECUTE غير اللازم. يلزم تشغيلها على QA فقط أولًا.
- Auth Advisor: Leaked Password Protection معطلة. يجب تفعيلها بعد مراجعة أثرها على التسجيل وتغيير كلمات المرور.
- Performance Advisor: 149 findings لتعدد permissive RLS policies و4 لـauth initplan. يلزم فرزها؛ لا تُجرَ تغييرات bulk على سياسات الإنتاج دون اختبار QA.
- كل ما سبق قراءة Advisor/تعريفات فقط؛ لم تتغير قاعدة البيانات أو إعدادات Auth.

### إجراءات لم تُنفذ حتى الآن
- لم تُطبق أي migration أو تغييرات RLS أو صلاحيات أو Storage في Supabase.
- لم تُنفذ اختبارات pgTAP/RLS أو E2E أو مراجعة بصرية على بيئة اختبار منفصلة.
- لم تُحذف أو تُعدّل أنشطة QA أو عروض أو حسابات أو ملفات Storage.
- لم يُنشر إلى Vercel ولم تُدوّر أسرار/كلمات مرور.

---

## خط أساس أمني تاريخي — 2026-11-20

- آخر Quality Gate مكتمل على الكود/الـworkflow: commit `cd537185b00004b99997d0c746066883fb2bcfad`، run `44818572502`. الـquality job نجح بالكامل؛ أما الـworkflow الإجمالي ففشل عند guard وظيفة RLS بسبب غياب `SUPABASE_DB_URL` لقاعدة QA مستقلة.
- على SHA `cd537185`: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest وnpm audit للإنتاج عند high وKnip وjscpd نجحت. Vitest: 37 ملفًا و234 اختبارًا.
- فحص Prettier الشامل ما زال يرصد 170 ملفًا قديمًا. هذا دين تنسيق معلن، ولا يغيّر حقيقة نجاح فحص الملفات المتغيرة. يجب خفضه تدريجيًا حتى الصفر.
- CodeQL run `44818572947` وInvariants run `44818572702` نجحا على `cd537185`.
- RLS/pgTAP لم تُنفّذ: وظيفة `rls-tests` توقفت عند شرط قاعدة الاختبار؛ لم يبدأ Supabase CLI ولم تُطبق migrations ولم يعمل RLS audit. لا تعتبره فشل اختبار RLS.
- لا توجد قاعدة Supabase QA مستقلة تم التحقق من Project Ref الخاص بها واعتمادها. لا تُجرَ أي writes أو migrations أو seeding أو رفع أو تنظيف على الإنتاج.
- Vercel يعيد `Account is blocked` على commits الحديثة؛ هذا حظر حساب خارجي وليس فشل Build. لا تطلب deploy قبل 2026-12-15 وإعادة فحص الحالة.
- GitHub API يعرّف المستودع على أنه Public. وثائق تاريخية كانت تتضمن كلمة مرور اختبار ثابتة ومعرّفات حسابات؛ أزيلت من النسخ الحالية، لكن Git history لم يُنظف. تُعامل كلمات المرور التاريخية على أنها مكشوفة، ويلزم أن يراجع مالك المشروع الحسابات المرتبطة ويدوّر كلمات مرورها أو يعطّلها. لم يتم تغيير أي حساب أو سر في هذه الجلسة.
- المسميات الظاهرة الرسمية: الأدمن وصاحب النشاط والمستخدم فقط. القيم التقنية تظل `super_admin` و`merchant` و`customer`. تم توحيد دفعة من شاشات الإدارة والملفات العامة؛ يبقى المسح الشامل والاختبار البصري للواجهة غير مكتملين.
- تم فحص Supabase Advisor وRLS/EXECUTE grants قراءةً فقط بتاريخ 2026-12-02؛ لم يُنفذ اختبار اختراق أو تدقيق أسرار كامل. لا تفسّر هذا الملخص على أنه شهادة أمن شاملة أو إغلاق لكل المخاطر.

### إجراءات لم تُنفذ

- لا يوجد فحص حي جديد لـRLS أو pgTAP، ولم تُطبق أي migration.
- لم يتم تدوير أي كلمة مرور أو API key أو secret.
- لم يُنظف تاريخ Git؛ لا تستخدم force-push أو إعادة كتابة التاريخ دون قرار مستقل وخطة استرداد.
- لم يتم اختبار رحلة E2E أو فحص بصري/أجهزة لهذه الجلسة.

---

## تحديث فحص 2026-12-02 — نتائج مؤكدة وحدود المعالجة

- قاعدة Supabase الوحيدة المتصلة هي الإنتاج. القراءة فقط وجدت 50 نشاطًا منشورًا ببادئة qa-test- و10 عروض منشورة مرتبطة بها. لا توجد سجلات في business_media أو business_reviews أو business_comments أو فروع أو مواقع أو تصنيفات أو كوبونات مرتبطة بهذه الأنشطة وقت الفحص.
- تم دمج PR #59 في `main`؛ استبعاد `qa-test-*` و`eah-qa-test-*` مطبق في كود العرض العام ومسارات الاكتشاف والتفاصيل والتواصل والطلب.
- migrations الخاصة بحد QA وRLS والموارد التابعة و`search_businesses` موجودة الآن في `main` في ثلاثة ملفات `2026-12-02-*`. تُضيف حواجز parent-business للقراءة والكتابة والحذف وتُزيل القراءة العامة لمعرفات التفاعل الخاصة. لم تُطبق على Supabase.
- فحص الإنتاج للقراءة فقط رصد دوال SECURITY DEFINER ذات صلاحيات أوسع من المطلوب، بما فيها `expire_standings()`, `check_trigger_status(text,text)`, ودوال trigger، وأكد أيضًا أن `can_interact(uuid)` تسمح بفحص حسابات أخرى بسبب EXECUTE عام؛ يوجد تصحيح في Git فقط ولم يُطبق.
- expire_standings() لم يظهر لها cron job في قاعدة البيانات، وwrapper التطبيق runStandingsExpiry() لم يكن له مستهلك. أزيل wrapper غير المستخدم من الفرع، واقتراح migration يقصر تنفيذ RPC على service_role.
- نتائج جودة الكود القديمة لا تحل محل نتائج SHA الحالي. على SHA `5d694ea...` نجحت Quality Gate وCodeQL وInvariants، بينما RLS متخطّى لعدم وجود QA. الفحوص بعد آخر التعديلات تُراجع حسب SHA ولا تُنسب إلى هذا التشغيل.
- لا تُفسر نجاح جودة التطبيق على أنه اعتماد أمني كامل. ما زالت هناك تحذيرات لدوال عامة أخرى يلزم مراجعتها كل واحدة على حدة، ولم يُجرَ اختبار اختراق شامل أو فحص بصري/E2E.
- لا كتابة أو حذف أو migration أو seed أو تنظيف في Supabase الإنتاجي. لا نشر Vercel قبل 2026-12-15 وإعادة التحقق.

## 1. الحمايات الحالية ✅

### 1.1 Database (Supabase)

| الحماية | الحالة |
|---------|--------|
| Row Level Security (RLS) | ⚠️ مفعّل على الجداول؛ سياسات القراءة/الكتابة الحالية لم تُختبر بالكامل على QA معزولة |
| Service Role Key | ✅ Server-only |
| SQL Injection | ✅ Prevention (parameterized) |
| Password hashing | ✅ Supabase Auth (bcrypt) |
| Session management | ✅ Supabase |
| Rate limiting (DB) | ⚠️ جزئي (rate_limits table) |

**DB Triggers:**

| # | الحماية | الدالة |
|---|---------|--------|
| 1 | منع تقييم النفس | prevent_self_review |
| 2 | منع طلب النفس | prevent_self_order |
| 3 | كشف Velocity (10+/ساعة) | detect_review_velocity |
| 4 | Audit log للتقييمات | log_review_changes |

**Indexes + Constraints:**

| # | الحماية |
|---|---------|
| 5 | Unique follow/favorite |
| 6 | CHECK على كل enum |
| 7 | CHECK على ranges (impact, wanted) |

### 1.2 Application (Next.js)

| الحماية | الحالة |
|---------|--------|
| CSP | ✅ `next.config.ts` |
| X-Frame-Options | ✅ DENY |
| X-Content-Type-Options | ✅ nosniff |
| Referrer-Policy | ✅ strict-origin-when-cross-origin |
| Permissions-Policy | ✅ camera=(), mic=(self), geo=(self) |
| HSTS | ✅ max-age=63072000; includeSubDomains |
| CSRF | ✅ Next.js Server Actions |
| Input validation | ✅ Zod schemas |
| Route protection | ✅ `middleware.ts` |
| gitleaks | ✅ pre-commit |
| npm audit | ✅ zero high |

### 1.3 Secrets

| الحماية | الحالة |
|---------|--------|
| `.env.local` | ✅ في `.gitignore` |
| Service Role Key | ✅ Server-only |
| Cloudinary keys | ✅ Server-only |
| VAPID keys | ✅ Server-only (private) |

---

## 2. الحمايات المطبقة فعلياً

### 2.1 CSP (next.config.ts)

default-src 'self'
script-src 'self' 'unsafe-inline'
style-src 'self' 'unsafe-inline'
img-src 'self' data: blob: cloudinary + supabase
connect-src 'self' supabase + cloudinary
font-src 'self' data:
frame-ancestors 'none'
base-uri 'self'
form-action 'self'
object-src 'none'
upgrade-insecure-requests

### 2.2 RLS (Supabase)

- Public read: businesses, business_media, reviews, offers
- Owner read/write: حسب owner_profile_id
- Self read/write: profiles, favorites, follows, orders
- Admin full: عبر is_admin()
- أي RPC من نوع `SECURITY DEFINER` يستقبل معرّف مستخدم لازم يفرض تطابقه مع `auth.uid()`، مع استثناء واضح للأدمن أو `service_role` الموثوق فقط.
- `can_interact(uuid)` يسمح للمستخدم/صاحب النشاط بفحص حسابه فقط. فحص حساب آخر يتم من مسار سيرفر محمي باستخدام `service_role`.

### 2.3 Zod Validation

- كل input → Zod schema
- Server-side فقط
- رسائل خطأ عربية

### 2.4 Route Protection (middleware.ts — current Edge entrypoint)

- /account/* → login required
- /merchant/* → login required (ما عدا /merchant/apply)
- /admin/* → super_admin
- /notifications/* → login required


---

## 3. الثغرات المحتملة (من منظور مهاجم)

### 3.1 من ناحية المستخدم/الزائر

| الثغرة | الاستغلال | الحل الحالي | الحل المستقبلي |
|--------|-----------|-------------|-----------------|
| حسابات متعددة | حسابات بأرقام مختلفة | Supabase Auth | Turnstile + Fingerprint |
| Review Bombing | حشد لتقييم سلبي | DB Trigger ✅ | - |
| تضخيم الأثر | تعليقات قصيرة متكررة | Log Scale ✅ | Rate Limit |
| صور مسروقة | صور من الإنترنت | - | Reverse Image Search |

### 3.2 من ناحية صاحب النشاط

| الثغرة | الاستغلال | الحل الحالي |
|--------|-----------|-------------|
| تقييم النفس | حساب مستخدم ويقيّم | DB Trigger ✅ |
| طلبات وهمية | طلبات لنفسه | DB Trigger ✅ |
| ردود متطابقة | رد متكرر | Rate Limit (بعدين) |

### 3.3 من ناحية النظام

| الثغرة | الاستغلال | الحل الحالي |
|--------|-----------|-------------|
| انتحال | رقم قديم | سياسة 30 يوم (بعدين) |
| تجاوز RLS | ثغرة | RLS Audit (بعدين) |
| SQL Injection | حقن | Zod + Parameterized ✅ |
| DDoS | هجوم | Cloudflare (بعدين) |
| Brute Force | محاولات دخول | Auth Rate Limits (بعدين) |
| Rate Limit عام | 1000 req/s | Upstash (بعدين) |


---

## 4. خطة التحسين

### 4.1 المرحلة 1: حمايات حرجة (مجانية) — قبل الإطلاق

| # | الحماية | الأداة | الوقت |
|---|---------|--------|-------|
| 1 | Turnstile على التسجيل | Cloudflare Turnstile | 20 دقيقة |
| 2 | Auth Rate Limits | Supabase Dashboard | 5 دقايق |
| 3 | API Rate Limiting | Upstash Redis | 30 دقيقة |
| 4 | RLS Audit | supabase-rls-linter | 15 دقيقة |

**تفاصيل:**

**1. Cloudflare Turnstile:**
- حماية من البوتات
- 88% من تطبيقات Supabase فيها RLS misconfigured
- الخطوات: حساب Cloudflare → Turnstile → Add Site → Site Key + Secret
- npm install @marsidev/react-turnstile
- الـ widget في auth-form.tsx + التحقق في actions.ts

**2. Supabase Auth Rate Limits:**
- Dashboard → Authentication → Rate Limits
- Sign-up/Sign-in: 5 / 15 دقيقة
- Password reset: 3 / ساعة
- Token refresh: 60 / ساعة

**3. Upstash Rate Limiting:**
- Vercel serverless مفيش shared state → Redis خارجي
- الحدود المجانية: 10K commands/day + 256MB
- npm install @upstash/ratelimit @upstash/redis
- lib/rate-limit.ts + route-specific server-side limiters; middleware.ts handles request/session gates

**4. RLS Audit:**
- npx supabase-rls-linter
- RLS001 (missing RLS) = CRITICAL
- RLS002 (USING true) = CRITICAL
- SECURITY DEFINER بدون search_path = HIGH

### 4.2 المرحلة 2: حمايات متوسطة — قبل الإطلاق الرسمي

| # | الحماية | الأداة | الوقت |
|---|---------|--------|-------|
| 5 | Device Fingerprinting | FingerprintJS OSS | ساعة |
| 6 | Audit Logs شاملة | Triggers إضافية | ساعة |
| 7 | Open Redirect Protection | Next.js config | 15 دقيقة |

**تفاصيل:**

**5. Device Fingerprinting:**
- منع الحسابات المتعددة
- FingerprintJS (open source)
- useFingerprint() hook
- تخزين الـ fingerprint في profiles
- لو 3+ حسابات من نفس الجهاز → flag

**6. Audit Logs شاملة:**
- كل عملية إدارية + تعديل بيانات حساسة
- Trigger على: businesses, profiles, subscriptions

**7. Open Redirect Protection:**
- منع تحويلات ضارة
- التحقق من next parameter في الـ redirects

### 4.3 المرحلة 3: حمايات متقدمة — بعد Vercel Pro

| # | الحماية | الأداة | السبب |
|---|---------|--------|-------|
| 9 | WAF متقدم | Cloudflare Pro | مدفوع |
| 10 | Penetration Testing | شركة متخصصة | مكلف |
| 11 | ShieldLabs / Sift | كشف احتيال متقدم | 99$/شهر |
| 12 | 2FA | TOTP | مش حرج دلوقتي |


---

## 5. القواعد الإجبارية

### ممنوع

- secrets في Git
- Service Role Key على client
- RLS متعطّل
- HTML غير موثوق (بدون sanitize)
- بيانات شخصية بدون تشفير
- أي تعديل DB بدون migration
- eval() أو Function()
- raw SQL queries
- trust على client input

### إجباري

- كل حماية حرجة في DB
- Zod على كل input
- RLS على كل جدول
- Audit log للعمليات الحساسة
- Rate limit لكل endpoint
- Server Actions (CSRF protected)
- Service Role على server only
- HTTPS إجباري

---

## 6. الاستجابة للحوادث

### 6.1 Secret اتكشف

1. غيّره فوراً (Supabase / Cloudinary / Vercel)
2. امسح من Git history
3. بلّغ
4. راجع كل الـ secrets

### 6.2 Production data اتمسحت

1. ما تعدّلش أي حاجة
2. افحص Supabase backups
3. بلّغ
4. استنى تعليمات

### 6.3 الموقع وقع

1. افحص Vercel logs
2. افحص Supabase status
3. بلّغ بالتشخيص
4. استنى تعليمات

---

## 7. الأدوات

| الأداة | المجال | التكلفة |
|--------|--------|---------|
| Supabase RLS | DB | مجاني |
| DB Triggers | DB | مجاني |
| Zod | Validation | مجاني |
| gitleaks | Secrets | مجاني |
| npm audit | Dependencies | مجاني |
| Cloudflare Turnstile | Anti-Bot | مجاني |
| Upstash Redis | Rate Limit | مجاني (10K/day) |
| FingerprintJS | Device ID | مجاني (OSS) |
| Cloudflare WAF | DDoS | مجاني (basic) |

---

## 8. Known Dev-Only Vulnerabilities (مقبولة)

### braces — Stack exhaustion DoS
- **CVE:** GHSA-vfj7-8cjw-p6xm
- **الخطورة:** High (لكن dev-only)
- **المصدر:** `eslint-config-next` → `@next/eslint-plugin-next` → `fast-glob` → `micromatch` → `braces`
- **التأثير:** ❌ صفر في production — المكتبة بتُستخدم فقط في eslint (dev tools)
- **الحل:** انتظار تحديث من Next.js (مش عندنا)
- **القرار:** مقبول مؤقتاً — مش بيأثر على الإنتاج
- **التاريخ:** 2026-10-05

**ملاحظة:** أي ثغرة جديدة → تُراجع أسبوعياً. لو الـ production affected → إصلاح فوري.

---

## 8. المراجع

- AI_CONTRACT.md — القواعد
- ARCHITECTURE.md §15 — Security
- SACRED.md §11 — ممنوعات الأمان
- QUALITY.md — نظام الجودة
- LESSONS.md — أصحاب الأنشطةب

---

آخر تحديث: 2026-10-03


## سجل أمني تاريخي ملغى — 2026-12-05 (لا يُتبع كسياسة حالية)

- **قرار المالك:** لا حاجة لمشروع Supabase منفصل حاليًا لأن EAH لم تُطلق للجمهور. يستخدم مشروع EAH الحالي للاختبار المحدود فقط مع حارس same-project-prelaunch وBackup محلي حديث وتأكيد صريح. لا يشمل ذلك تطبيق migrations بالجملة أو اختبار RLS عبر CI.
- **Vercel:** المالك أوضح أن حظر النشر مرتبط بانتهاء التجربة/الحد المجاني، والعودة المتوقعة 15 ديسمبر 2026. لا تغيير للفوترة أو الخطة أو الأسرار الآن؛ يعاد الفحص بعد التاريخ.
- **حالة القاعدة للقراءة فقط:** Project Ref npmpiivmdksdirrumbmt، ACTIVE_HEALTHY؛ 50 نشاطًا ببادئة qa-test- التاريخية، 10 عروض، 3 اشتراكات نشاط، 24 سجل ثقة، ودور أدمن واحد. لا توجد دفعات eah-qa-test- جديدة أو جداول Registry؛ السجلات التاريخية لا تُلمس.
- **Supabase Security Advisor:** لا توجد findings بدرجة Critical في الفحص الحالي. التحذيرات تتضمن 14 SECURITY DEFINER متاحة لـanon، و69 متاحة لـauthenticated، و5 دوال ذات search_path قابل للتغيير، وLeaked Password Protection معطلة. يجب فحص GRANT وتعريف كل دالة قبل أي تعديل؛ التحذير لا يثبت وحده وجود ثغرة لكل دالة.
- **Migration state:** آخر migration مطبقة حسب القائمة هي 20261106043104 rls_auth_initplan_optimization. migrations اللاحقة في Git غير مطبقة ولا يُفترض خلاف ذلك.
- **CI:** RLS/pgTAP يبقى ممنوعًا من استخدام EAH لأن Workflow يطبق migrations. الاختبار الحي المسموح قبل الإطلاق محلي ومحصور بصفوف Registry الجديدة فقط.
- **Auth/Storage:** Backup الحالي من Supabase CLI يغطي هيكل وبيانات التطبيق العامة، ولا يشمل Auth أو Storage. لذلك لا يتم تعديل مستخدم حالي أو حساب الأدمن أو Storage objects؛ حسابات الاختبار الاصطناعية الجديدة فقط تُسجل وتُحذف بمعرفاتها المحددة.
- لم يتم تركيب Registry أو تشغيل Seed/Cleanup أو تطبيق Migration أو تعديل بيانات في هذه المراجعة.


## قراءة RLS للقاعدة الحالية — 2026-12-05 (غير مطبقة بعد)

- مراجعة `pg_policies` للقراءة فقط وجدت أن السياسة الحالية `businesses_public_select` تسمح لـanon/authenticated بقراءة أي نشاط `is_published=true` دون استثناء `qa-test-*` أو `eah-qa-test-*`. وبما أن الـ50 نشاطًا الحاليين منشورون وكلهم ببادئة `qa-test-*`، فهم مؤهلون للقراءة المباشرة عبر Supabase REST رغم أن طبقة الواجهة الخادمية تستبعد البادئة. قد تكون بعض العروض والموارد التابعة المنشورة/العامة قابلة للقراءة وفق شروط سياساتها.
- هذا التعرض قائم في سياسات القاعدة الآن؛ لا يعني أن المستخدمين يشاهدونه في واجهة المنصة، لكنه يعني أن إخفاءه في Next.js وحده غير كافٍ.
- توجد ثلاث migrations في Git لإصلاح ذلك: `2026-12-02-public-business-qa-boundary.sql` و`2026-12-02-public-child-qa-boundary.sql` و`2026-12-02-public-search-definer-hardening.sql`. لم تطبق على Supabase حتى آخر مراجعة.
- تعمد migration الأولى قصر القراءة المباشرة لجدول `businesses` على `anon`، بينما تبقى قراءة المالك/الأدمن عبر سياساتهم. المستخدم المسجل غير المالك لا يقرأ `owner_profile_id` من الجدول الخام؛ البحث العام يستمر عبر RPC `search_businesses` والصفحات العامة عبر طبقة القراءة الخادمية. تم تصحيح pgTAP ليثبت هذا السلوك.
- تم توسيع pgTAP sentinel ليغطي البادئتين التاريخية والجديدة. وبعد تطبيق migrations، يجب أن تنجح جميع assertions الـ85 قبل تثبيت Registry أو Seed. الـSeeder أضيف إليه فحص قراءة فقط لمستخدم anon على نشاط QA قديم وRPC البحث وموارد الأب؛ يتوقف إذا لم تُخفَ.
- **لم يحدث DDL أو DML:** لا migrations، لا Registry، لا Seed/Cleanup ولا تغيير RLS فعلي حتى الآن. يلزم Backup خاص صالح قبل تطبيق أي SQL دائم.

## المصادقة الثنائية — غير متاحة لحين فرضها عند تسجيل الدخول — 2026-12-06

### القرار التشغيلي
- كان مسار TOTP المخصص ينشئ سرًا ويضع `enabled_at`، لكن مسار `loginAction` لم يكن يفرض challenge/verify قبل إنشاء جلسة دخول مكتملة. لذلك لم تكن الميزة تحمي تسجيل الدخول كما توحي الواجهة القديمة.
- تم إيقاف `setupTwoFactor` و`verifyTwoFactor` من جهة الخادم؛ كلاهما يرفض العملية حتى يكتمل تكامل تحدي MFA مع تسجيل الدخول وكل المسارات المحمية. إخفاء أزرار الواجهة وحده ليس حاجزًا كافيًا.
- واجهة الحساب لم تعد تصف الميزة بأنها مفعّلة أو تحمي الحساب. تعرض سبب عدم الإتاحة، وتسمح فقط بمسار إزالة إعداد قديم إن وُجد، بعد تحقق الجلسة ورمز TOTP وحدود المحاولات.
- استعلام قراءة فقط بتاريخ 2026-12-06 أكد وجود جدول `public.user_2fa` مع **0 سجلات**. لا توجد إعدادات مستخدمين حالية تحتاج نقلًا أو حذفًا.

### تخزين السر عند إعادة فتح الميزة
- أضيفت طبقة AES-256-GCM خادمية بصيغة envelope versioned (`v1`) وIV عشوائي 12-byte وauthentication tag بطول 16-byte.
- يعتمد التشفير على متغير خادمي مستقل `EAH_2FA_ENCRYPTION_KEY` بقيمة hex بطول 64 حرفًا (32 bytes). لا يوضع المفتاح في Git أو `NEXT_PUBLIC_`، ولا تُنشأ سجلات 2FA عند غياب المفتاح أو عدم صلاحيته.
- الاختبارات تغطي round-trip، اختلاف IV، المفتاح الخطأ، التلاعب بالبيانات، وصيغة envelope غير الصالحة.
- التشفير وحده لا يحقق MFA: قبل إعادة تفعيل الميزة يلزم دمج challenge/verify مع `loginAction`، ورفع مستوى الجلسة بعد تحقق العامل الثاني، وحماية استرداد الحساب والجلسات الموجودة، واختبارات E2E/authorization.
- لا تعتبر Migration التاريخية `2026-11-11-2fa-totp.sql` أو تعليقها عن سر مشفر إثباتًا لفرض MFA؛ الحماية الفعلية تتطلب تكامل تسجيل الدخول. لا تغيير على Schema أو RLS أو Auth في قاعدة EAH أثناء هذه الجولة.

## تنظيف تكرار سياسات القراءة العامة — 2026-12-11

- طُبقت migration `20261211101642_deduplicate_identical_public_read_policies` على قاعدة التطوير وسُجلت في سجل migrations.
- حُذفت سياستا القراءة المكررتان حرفيًا `public_read_slots` و`public_read_plans` فقط؛ بقيت `ads_slots_read` و`plans_public_read` بنفس شرط `is_active = true` وللدورين `anon` و`authenticated`.
- بقيت سياستا الإدارة `ads_slots_admin` و`plans_admin_all` دون تغيير. تحتوي migration على assertions توقف التطبيق إذا غابت سياسات القراءة العامة أو سياسات الإدارة المطلوبة.
- انخفض عدد سياسات public من 234 إلى 232، واختفى التكرار في الجدولين، وانخفض تحذير Multiple Permissive Policies من 139 إلى 137. لم يتم دمج السياسات ذات الشروط المختلفة لأنها تمثل نطاقات وصول منفصلة.
- إعادة التحقق بعد التطبيق: لا توجد جداول public بلا RLS. عدد الأنشطة 50 والاشتراكات 3 كما كان؛ لم يحدث أي تغيير في بيانات المستخدمين أو الأنشطة أو الاشتراكات.
- ما زالت مراجعة دوال SECURITY DEFINER وإعداد Leaked Password Protection مفتوحة، ولا يُعد هذا التنظيف إغلاقًا لمراجعة الأمان الكاملة.


## استكمال إزالة تكرار سياسات RLS — 2026-12-11

- طُبقت وسُجلت migration `20261211101857_deduplicate_notification_type_admin_policy`.
- أزيلت السياسة القديمة `nt admin write` من `notification_types` بعد التحقق من تطابق شرطها مع `notif_types_admin_all`: الدالة `private.is_admin()` تفوض إلى `private.has_role(auth.uid(), 'super_admin')`. بقيت سياسة الأدمن الموحدة وسياسة القراءة العامة `notif_types_public_read`.
- انخفض إجمالي سياسات public من 232 إلى 231. انخفض تحذير Multiple Permissive Policies من 137 إلى 122؛ ما زالت المجموعات الأخرى تحتاج مراجعة حسب سلوك الوصول ولا تُدمج آليًا.
- التحقق بعد التطبيق: كل جداول public ما زالت محمية بـRLS؛ البيانات ثابتة عند 50 نشاطًا و3 اشتراكات.
- لا يزال تحذير 63 دالة SECURITY DEFINER متاحة للمستخدم المسجل، و6 دوال متاحة للزائر، وإعداد Leaked Password Protection؛ تظل هذه بنود تدقيق مستقلة ولا تُعالج بإلغاء جماعي للصلاحيات.


- Smoke test بعد الترحيل باستخدام `SET LOCAL ROLE`: كل من `anon` و`authenticated` غير الأدمن قرأ 4 خانات إعلان نشطة و13 باقة نشطة و33 نوع إشعار؛ لم تظهر أي خانة أو باقة غير نشطة (0). نُفذ الاختبار داخل معاملة ثم `ROLLBACK` دون كتابة بيانات.


- **CI verification for the policy-cleanup migrations:** Quality Gate run `3989` passed, including Webpack Build, QA fixture safety, unit tests, production npm audit, Knip, and jscpd. CodeQL `2748`, Invariants `2472`, and Context Map `2296` also passed on the migration commit `d30aaee2db7655d4c044732c23118d9aaa383a17`.
- RLS/pgTAP CI remained **skipped**, not passed, because no separate QA database URL is configured. Direct read-policy smoke tests and migration assertions were executed against the current development database.
