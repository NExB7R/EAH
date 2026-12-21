## Retired historical SQL — 21 December 2026

- The two legacy `docs/qa/verify-launch*.sql` files and five `docs/rollback/*.sql` downgrade files are now exception-only stubs.
- The old launch checks depended on prohibited synthetic records. The rollback files deliberately reopened weaker access controls. Their original text remains in Git history but is not an executable recovery path.
- `qa:test` has a regression guard for all seven files. No SQL was run.

# EAH — Developer Handoff (current)

**Last verified:** 21 December 2026  
**Release status:** **NO-GO**.

## Latest QA connectivity finding — 21 December 2026

- The owner’s local PostgreSQL TCP path is blocked/unreachable on pooler ports 5432 and 6543. DNS/HTTPS work; Supabase Network Restrictions allow all addresses. Do not repeat password resets or ask for a mobile hotspot test.
- Supabase integration provides working read-only SQL against `eah-qa`. The application schema is empty: no public application objects, RLS policies, migration ledger, Auth users or Storage content.
- Keep QA writes and migrations blocked. Backup/restore is still not verified; the existing `qa:backup:prelaunch` script is scoped to the primary EAH project and must not be used for QA.
- Read [the connectivity recheck](./operations/QA_CONNECTIVITY_RECHECK_2026-12-21.md) before proceeding.

## Conditional private-schema API gate — 21 December 2026

- Production catalog shows authenticated USAGE and EXECUTE grants on two `private` helper functions that accept a user UUID parameter. Direct Data API exposure is not confirmed.
- Verify that `private` is absent from Production **API → Exposed schemas** before launch. Supabase's default exposes `public`; custom schemas require explicit exposure. No grants or dashboard settings were changed.
- See `PRIVATE-SCHEMA-API-EXPOSURE-REVIEW-01` in the Error Register.

## Latest PR #72 review — 21 December 2026

- Draft PR #72 source changes were statically reviewed. Four SQL migrations target business-media browser writes, chat/message column writes, review-table projection/ACLs, and branch-owner policy scope. Public review display goes through a privacy-aware server projection; the existing trigger enforces delivered-order review eligibility and derives quality metadata.
- PR branch is **39 commits behind** current `main` and diverged from it. Keep it Draft; update/review/retest before any merge. Its previous Quality Gate, CodeQL and Invariants results do not validate a future synced head.
- RLS/pgTAP remains SKIPPED / NOT RUN; no migration applied. Read [PR #72 static review](./operations/PR_72_STATIC_REVIEW_2026-12-21.md).

## Start here

- [Owner terminal guide](./OWNER_WORKING_GUIDE.md)
- [Launch-readiness report](./operations/LAUNCH_READINESS_STATUS_2026-12-21.md)
- [Vercel Preview setup](./operations/VERCEL_PREVIEW_SETUP_2026-12-16.md)
- [Hosting/release policy](./operations/HOSTING_POLICY.md)
- [Project instructions](../AGENTS.md)

## Source control

## Latest verified main checks — 21 December 2026

- Latest verified main: d51a0aa91e23bdda3fa8befb4a4dab663115c0fe. Owner last confirmed local sync at ece69a30; pull the subsequent security/test commits and final docs checkpoint before further terminal work.
- Quality Gate [50802710958](https://github.com/NExB7R/EAH/actions/runs/50802710958): **SUCCESS**, 147 test files / 859 tests. QA fixture safety **61/61**, DB target guard **8/8**, SQL scanner regression **11/11**; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack Build, production npm audit (0 vulnerabilities), Knip and jscpd passed.
- CodeQL [50802710893](https://github.com/NExB7R/EAH/actions/runs/50802710893), Invariants [50802710705](https://github.com/NExB7R/EAH/actions/runs/50802710705), Context Map [50802710942](https://github.com/NExB7R/EAH/actions/runs/50802710942), and Full Git History Secret Scan [50802710787](https://github.com/NExB7R/EAH/actions/runs/50802710787): **SUCCESS**. Gitleaks scanned 4,968 commits / 13.99 MB with no leaks.
- Seven legacy QA verification and rollback SQL files are fail-closed; regression test passed. No SQL was run.
- Vercel team Hobby/free; live=false; filtered Preview query returned zero deployments. Old READY Production artifact from 14 Nov 2026 remains. Preview lacks a QA Service Role key; never copy Production key.
- QA application schema remains empty. Backup/restore and canonical schema baseline are not verified. RLS/pgTAP is **SKIPPED / NOT RUN**; PR #72 remains Draft/unmerged.
- No DB writes, migrations, deployments, secret edits, billing, domains or hosting changes occurred.


- Owner's terminal last showed a clean fast-forward through ece69a30; remote main has since advanced through d51a0aa9 and this final docs checkpoint. Fast-forward local main before the next terminal task.


- Owner's terminal last showed a clean fast-forward through `9b137b6a`; remote `main` has since received documentation-only and test-only scanner maintenance commits. Fast-forward the local checkout before the next local task.
- Recent documentation-only work includes the terminal guide and launch report, professional neutralization of personal identifiers in project notes, and conversion of a historical destructive cleanup SQL file into an exception-only stub.
- PR #72 is Draft, open and unmerged. Latest checked head `fb7a97e` has Quality Gate, CodeQL and Invariants **SUCCESS**. Its base is the earlier `a38d9a7` main checkpoint; update/reconcile with latest main before any eventual merge.
- Do not merge PR #72 before QA database baseline, backup/restore and live RLS/pgTAP gates pass.

## Verified quality

- 147 test files / 861 tests passed on the PR head.
- TypeScript, ESLint, Stylelint, Webpack Build, changed-file Prettier, production npm audit (0 vulnerabilities), Knip and jscpd passed.
- Full-repository Prettier baseline: 439 existing legacy files; informational only. Changed-file formatting is blocking and passed.
- RLS/pgTAP: **SKIPPED / NOT RUN**. Do not report a live database security pass.

## Database and data protection

- QA project metadata is ACTIVE_HEALTHY. Supabase integration read-only SQL now succeeds; native local `psql` is blocked before authentication because TCP 5432/6543 are unreachable from the owner's current network.
- QA backup/restore and clean-install schema baseline remain unverified. The 141 SQL files are not a safe alphabetical bootstrap.
- Production has 50 synthetic QA activities, 10 offers, 50 contact methods, 3 related subscriptions and 10 audit-log records that must be preserved during any approved cleanup.
- No fake Auth accounts, synthetic persisted records, database writes, migrations, cleanup or Storage uploads have been created during these checks.

## Hosting and release

- Vercel team is already Hobby/free. No Preview deployment exists. The project reports `live=false`, SSO protection is enabled, and one old READY Production deployment from 14 November 2026 remains mapped to three aliases.
- `web/vercel.json` currently blocks all automatic Git deployments. Do not alter the lock until the plan/policy and QA prerequisites are resolved.
- GitHub reports `main` unprotected with no required checks; the repository is Public. Configure branch rules and decide visibility before broader collaboration/launch.
- Reviewed current docs have been neutralized; historical commits remain unchanged. The app's named signature remains in UI components pending explicit brand direction.
- EAH has ads/paid-package intent. Hobby's personal/non-commercial terms and Vercel's own prototype guidance require written approval for the exact private staging use or an eligible plan before Preview.
- Preview has QA URL/publishable key/ref allow-list only; a fresh Vercel metadata query confirms the QA Service Role key is missing and the Production key is Production-scoped only. Never copy the Production key. Other Preview provider credentials need separate verification.
- No deployment, billing/plan, secret, environment, alias, domain, DNS or database setting was changed.

## Next safe action

Before the next terminal task, fast-forward local `main`; Supabase integration read-only catalog access is working. Next, establish a private/encrypted `pg_dump` path and verify QA backup/restore before any schema work.

---

## Historical handoff checkpoints (preserved)

## Latest verified source checkpoint — 19 December 2026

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

## CI database gate and chat concurrency verification — 19 December 2026

- The Quality workflow now runs database security tests only when the repository variable `EAH_RLS_TESTS_ENABLED=true` is explicitly enabled.
- When the variable is absent/disabled, GitHub shows a separate **Database security tests NOT RUN** job and marks the RLS/pgTAP job as skipped. This is not a database security pass.
- When enabled, the workflow requires `EAH_QA_ALLOWED_PROJECT_REF` plus the QA-only `SUPABASE_DB_URL`, verifies that the connection host or pooler username matches the approved non-production project ref, and rejects the primary EAH project or an unknown target without printing connection details.
- The curated CI security patch sequence now contains 46 files and includes `20261216123000_make_start_chat_idempotent_under_concurrency.sql` after the RPC-only chat-write migration.
- `security-definer-rpc-boundaries.test.sql` now has 53 assertions. A new assertion verifies the valid unique `(business_id, customer_id)` index required for the concurrent `start_chat` upsert.
- Commits: workflow `7c71d513db604ecf7b4aead7d7582bcf03d4eae5`; pgTAP regression `37a6e8507f7fc1e3ff92d1b2a5bafaaf1806169c`; QA documentation updates `d0abb410361176f8ff3e93ea3ad6124033491927` and `a5414f3f857888c7b44d6aed7c42c3cbecc19afa`.
- SUPERSEDED: the later validation on f5d672a completed Quality Gate, CodeQL, Invariants, Context Map and Full Git History Secret Scan successfully; see the latest checkpoint at the top of this file.
- The QA schema remains uninitialized. No DB migrations, data changes, seed, fake Auth users, production writes, deployments, DNS changes, or paid upgrades were performed. First real activity remains NO-GO.

This is a curated security-patch workflow, not a clean-install schema baseline. Do not enable database CI until the isolated QA project has a verified private backup/restore path and its application schema baseline is reconciled.

---

## Vercel-first Preview hand-off — 16 December 2026

- Owner selected Vercel as the primary intended private Preview host; Netlify is only a temporary fallback.
- Vercel team remains Hobby. Commercial EAH Preview requires Pro/Enterprise under current Terms and explicit owner authorization. No upgrade, payment or deployment occurred.
- Production Supabase URL, publishable key, Service Role and canonical site URL are Production-only. Preview URL, publishable key and allow-list point to isolated eah-qa (qtuiklyvlboazwcgyvoz). QA Service Role secret is still missing; the owner must add the QA-specific key directly in Vercel Preview scope. The Next.js build now fails closed until the key exists.
- Source includes exact Supabase URL/ref/key guards, dynamic QA CSP/image/Service Worker host, Preview-only Server Action origin, deployment-derived canonical URL, noindex and exact host/ref fixture gating.
- Business-image upload compatibility: retain 5 MiB selected-file limit, compress >3.75 MiB to WebP in the browser, then cap API at 4 MiB file / 4.25 MiB multipart request. CI passed 147 Vitest files / 838 tests; Public UI Smoke 23/23; CodeQL, Invariants and Context Map passed.
- RLS/pgTAP was skipped, not passed. QA database is still empty, with no private backup/restore, full schema baseline, applied application migrations or role tests.
- Larger order/comment/transcription/voice uploads remain open against Vercel's 4.5 MB Function body limit. Moderate semver dependency advisory also remains open pending compatible remediation.
- Do not add the first real business until QA bootstrap, role-boundary tests and admin create/link/media/publish/search journey pass.

See docs/operations/VERCEL_PREVIEW_SETUP_2026-12-16.md.

---

## Vercel migration readiness recheck — 2026-12-15

- Current main: `dd5e62950621b9b5d00fec113a5c33aa9f77444d`; latest independently verified application code: `34b0a47f6560815a3aa0695143a4134cee22553c`.
- Linked Vercel team `eah-74a0` remains Hobby. The API's latest deployment is READY but was built on 14 Nov 2026 from old SHA `62e152d3a1d834416a4a307a279a9403298fb18f`. Hobby is not an approved commercial EAH Production target under current Terms/Fair Use. No upgrade/trial/spend or deploy was initiated.
- Upload routes exceed the default 4.5 MB request body limit; 20 MiB beta requires 4 GB Performance memory and Node runtime, while current Middleware is Edge-based. Do not lower file-size caps silently or opt into the beta.
- Vercel env inventory is metadata only: 35 records / 20 names. `SUPABASE_SERVICE_ROLE_KEY` targets Production, Preview and Development; values were not compared. No isolated QA Supabase project is verified, so Preview/Development must remain blocked until dedicated QA credentials are configured and the production key is removed from non-production targets.
- Seven current Cron definitions are daily and within the 100/project limit. However, global order housekeeping still runs from buyer/merchant/admin page requests, and notification send/mark operations have an overlap race. A proper scheduled/atomic replacement needs a cadence faster than Hobby's once-daily minimum and real isolated QA verification.
- Root Directory, dashboard Ignored Build Step, Git auto-deploy/Deploy Hook state and target-specific Preview protection were not exposed by the read-only project API. The repository guard exists in `web/vercel.json` but has not been proven active by a post-guard deployment.
- `web/.env.example` now uses `https://your-domain.example` rather than a Netlify-specific placeholder.
- Read `docs/operations/VERCEL_MIGRATION_READINESS_2026-12-15.md` before the next step. It defines sequential blockers and approvals.
- No Vercel build, Preview, Production deploy, project/env/billing/domain/DNS change, Supabase mutation/migration, Cloudinary object operation or public release was performed.

---

## Business-media ambiguous-write confirmation hand-off — 2026-12-14

- Verified code SHA: `34b0a47f6560815a3aa0695143a4134cee22553c`.
- Admin and merchant upload paths now use compare-and-set against the old canonical media pointer and exact read-back after ambiguous update/insert results. Confirmed persistence is accepted; unknown persistence returns 503 without deleting the potentially referenced object; cleanup requires successful confirmation that the new URL is absent.
- Four additional regressions per path (eight total) cover ambiguous update success, unknown confirmation, safe cleanup after confirmed absence, and ambiguous initial insert success.
- Quality Gate `49287047400`: PASS — **144 Vitest files / 817 tests**; TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture-safety tests, production npm audit (**0 vulnerabilities**), Knip and jscpd passed.
- CodeQL `49287047408`, Invariants `49287047246`, Context Map `49287047348`, and Public UI Smoke `49287047261`: PASS; Playwright public-route suite **23/23**.
- The repository-wide informational Prettier baseline still reports style differences in **427 files**; the blocking check for changed files passed.
- RLS/pgTAP was skipped because no dedicated non-production Supabase database is configured. This is not an RLS pass. Tests use mocks; no live DB or provider object was changed.
- Remaining engineering work: concurrent first inserts from an empty media set still require a DB transaction/RPC or uniqueness/locking strategy; provider-object retirement and durable retryable cleanup need global reference accounting and an outbox. Do not run cleanup or migrations against the connected EAH database.
- Hosting/provider credentials, Vercel/Netlify configuration, domains/DNS, and production deployment were not changed.

---

## Admin/merchant canonical media batch guard hand-off — 2026-12-14

- Verified code SHA: `49851db8d4bde668fff84e716fe921783ee65752`.
- `POST /api/admin/upload-business-image` and `POST /api/merchant/upload-business-image` now use exact count + up to 1000 published logo/cover rows in canonical trigger order, and compare count to fetched row length before any media-row write/delete.
- Unknown count/result returns 503; a truncated, mismatched or over-cap result returns 409 with no `business_media` mutations. The new upload is passed through existing best-effort cleanup because it has not been persisted.
- Six new cases in both route test files cover 1001-vs-1000 truncation, unavailable exact count, and exactly 1000 valid rows. Tests mock the Supabase service client and Cloudinary helpers.
- Quality Gate `49257426608` passed with **144 files / 809 tests**; CodeQL `49257426534`, Invariants `49257426462`, Context Map `49257426439`, and Public UI Smoke `49257426445` (23/23) passed. Production npm audit reported 0 vulnerabilities.
- The initial `d1d3950` attempt had a test-only TypeScript fixture error; corrected in `49851db`. RLS/pgTAP was skipped because no isolated non-production Supabase DB is configured.
- This does not make the select-plus-update/delete transactional. Concurrent writes after the read remain a database-level follow-up. Do not delete provider objects for replaced or duplicate rows absent global reference accounting and a durable cleanup outbox.

---
## Comment-image ownership hand-off — 2026-12-14

- Verified code SHA: `182b5ceec2f25973021675a3262cfbfbe8a3ee60`.
- `createComment()` now accepts image URLs only from the configured Cloudinary account and only under the authenticated user's `eah/comments/{userId}/` namespace. Other users' images, business/avatar media, authenticated order assets and arbitrary HTTPS URLs are rejected before DB insert.
- New helper: `web/lib/comment-image-ownership.ts`; tests: `web/lib/comment-image-ownership.test.ts` (9 cases) and `web/app/comments/actions.test.ts` (7 cases).
- CI: Quality Gate `49255727964` passed with **144 files / 803 tests**; CodeQL `49255727896`, Invariants `49255727986`, Context Map `49255727892`, and Public UI Smoke `49255727975` passed (23/23). Production npm audit found 0 vulnerabilities.
- RLS/pgTAP was skipped because no separate non-production Supabase DB is configured. No existing comment records, live database or real provider object was touched.
- Abandoned comment uploads and soft-deleted image references remain open lifecycle items. Do not delete media until all references and a durable retryable cleanup registry/outbox are implemented.

---
## Avatar upload concurrency and safe failure handling — 2026-12-14

- Verified code SHA: dcf7267591cac47e28d0d630a765e5cc93cef4e5.
- POST /api/upload/avatar now performs a compare-and-set update against the avatar URL read before upload (or IS NULL when the profile had no avatar).
- If the write fails or matches no row, it reads back the exact uploaded URL. Delete the new provider object only after a successful read proves it is not referenced. If verification is unavailable, return 503 and retain the object. A concurrent pointer change returns 409; a verified ambiguous write is accepted as success.
- Regression coverage: 7 POST cases plus 5 existing DELETE cases in web/app/api/upload/avatar/route.test.ts. All service/provider operations are mocked.
- CI: Quality Gate 49246124545 passed with 142 files / 787 tests; CodeQL 49246124554, Invariants 49246124613, Context Map 49246124537, and Public UI Smoke 49246124522 passed.
- RLS/pgTAP did not run because a separate non-production Supabase database is unavailable. No production DB or actual provider object was touched; no deployment occurred.
- Do not add deletion of the previous avatar as part of this route-only fix. Old-avatar retirement is still open until global references and a durable cleanup registry/outbox exist.

---
## Admin media DELETE batch hand-off — 2026-12-14

- Verified code SHA: `6d50200c534110942e7fbac55ff70c26165156e8`.
- Admin logo/cover delete requests exact row count and fetches at most 1000 IDs. It changes `cover_image_url` or deletes media rows only if `count === fetched.length`; incomplete/truncated results return 409 without mutation.
- Regression tests in `web/app/api/admin/upload-business-image/route.delete.test.ts` cover full 23-row deletion, refusing an incomplete 1001-row batch, and ordering of the cover pointer update.
- Quality Gate `49244362405` passed with 142 files / 780 tests; CodeQL, Invariants, Context Map and Public UI Smoke (23/23) passed.
- RLS/pgTAP remained skipped because isolated QA is unavailable. The endpoint does not delete provider objects; keep this separate until global references and durable cleanup are available.

---
## Admin business-media hand-off — 2026-12-14

- Verified code SHA: `1e224441f7048d7920308d851b8f9ae731ec7e1a`.
- Admin logo/cover upload now filters published `business_media` rows and chooses the canonical row in trigger order: `sort_order`, `created_at`, `id`. The legacy `businesses.logo_url` / `cover_image_url` mirror therefore tracks the same row the admin route updates.
- New test: `web/app/api/admin/upload-business-image/route.test.ts` verifies filtering, ordering and update target.
- Quality Gate `49243224972` passed with 141 files / 777 tests; CodeQL, Invariants, Context Map and Public UI Smoke also passed.
- RLS/pgTAP is still skipped because no dedicated QA database exists. No live database/provider object changed and no deployment occurred.
- Old business-media replacement assets remain unretired and admin DELETE still removes rows/pointers without deleting provider objects; see `MEDIA-ASSET-LIFECYCLE-01`.

---
## Merchant business-media hand-off — 2026-12-14

- Verified code SHA: `ccafc771cf1e41f951249f6b317c6e6edd7b7bab`.
- Merchant upload selects the canonical published `business_media` row using `sort_order`, `created_at`, `id`, matching the image-sync trigger. If the primary row is updated but secondary duplicate-row deletion fails, the route preserves the new object and returns success with `duplicateCleanupPending: true` rather than deleting a live reference.
- If primary persistence fails, the new unpersisted upload is still discarded. Admin upload ordering differs (duplicate removal before update) and remains separately reviewed.
- Route tests: `web/app/api/merchant/upload-business-image/route.test.ts`. The first test fixture used Node Request FormData with jsdom File and failed `instanceof File`; corrected in `ccafc771` by mocking `formData()` in the same realm. Production validation was not weakened.
- Quality Gate `49242104392` passed with 140 test files / 776 tests; CodeQL, Invariants, Context Map and Public UI Smoke passed on the same SHA.
- Duplicate rows may remain until a future cleanup; there is no durable worker/outbox yet. Replacing media still leaves old provider objects, so reference-safe asset retirement is open.
- RLS/pgTAP remains skipped without isolated QA. No real provider object or DB row was touched; no deployment.

---
## Avatar DELETE hand-off — 2026-12-14

- Verified code SHA: `86f788bc7d583a46056290a11a28ff20dbe06798`.
- `DELETE /api/upload/avatar` now conditionally clears the same URL it read, scoped by current user ID, before `deleteImage()`. DB failure or concurrent avatar replacement prevents provider deletion; concurrent replacement returns 409.
- Provider deletion occurs only after pointer detach and is best-effort. Failure is logged; profile stays without the old URL, but a storage orphan may remain because no durable retry queue exists.
- New tests: `web/app/api/upload/avatar/route.test.ts`; Quality Gate `49240522607` passed with 139 files / 773 tests. CodeQL, Invariants, Context Map and Public UI Smoke all passed.
- Avatar POST replacement still does not retire the prior object. The broader media asset registry/outbox and reference-safe garbage collection remain open.
- RLS/pgTAP remains blocked/skipped without isolated QA. No real provider deletion, live database change or deployment was performed.

---
## Authenticated order upload cleanup hand-off — 2026-12-14

- Current verified code SHA: `e3c75ae7d2c4019992cf99387d15079fd726ed8d`.
- When HMAC proof issuance fails after uploading an order image or voice asset, `POST /api/orders/upload` now calls `deleteAuthenticatedOrderAsset()`. The helper verifies the configured cloud, authenticated URL signature, resource type/kind and `eah/orders` namespace before signed deletion.
- Tests in `web/lib/cloudinary-authenticated-delete.test.ts` mock fetch; no live Cloudinary object was deleted. They cover valid image/voice routing and invalid/public/altered/foreign/wrong-kind rejection.
- Quality Gate `49239491057` passed with **138 test files / 768 tests**; CodeQL, Invariants, Context Map and Public UI Smoke also passed on the same SHA.
- First attempt `067bac2` failed ESLint due to a test local named `module`. Fixed by renaming to `cloudinaryModule` in `e3c75ae`. The failed run is recorded; do not count it as PASS.
- Cleanup is best-effort only. If the provider refuses/fails deletion, the route logs a generic warning but does not persist a retry/outbox item. Durable retry/dead-letter support remains open, as do avatar/business/comment lifecycle gaps.
- RLS/pgTAP remains blocked without isolated QA. No DB, secrets, storage setting or real provider object changed; no deployment.

---
## Cloudinary deletion-boundary hand-off — 2026-12-14

- Current code is at `de4be8084b009a4260528805bee7ef2f9e50118a`. Read `docs/STORAGE_AND_MEDIA_ARCHITECTURE.md` before changing media code.
- `deleteImage()` now accepts only signed-delete inputs parsed from exact configured-cloud HTTPS image-upload URLs in `eah/avatars`, `eah/comments` or `eah/businesses`. Order-authenticated media is deliberately outside this helper.
- New parser unit suite is `web/lib/cloudinary-delete-url.test.ts`; full Quality Gate passed, including 137 test files / 764 Vitest tests, webpack build and strict type/lint/changed-file formatting. CodeQL, Invariants, Context Map and Public UI Smoke also passed.
- First attempt `1f955515` had strict-TypeScript TS2538; corrected in `de4be808`. The CI failure was recorded; it must not be reported as a pass.
- RLS/pgTAP was skipped due the missing isolated QA database. Cloudinary actual API deletion, storage migration, object inventory, browser upload/read flows and restore remain unverified.
- Separate work remains for orphaned objects, a durable reference-safe cleanup queue, Cloudinary provider replacement, and the 4.5 MiB Vercel body limit. No provider or deletion/cleanup migration is authorized by this patch.

---

## Backup/restore hand-off — 2026-12-14

- Current workflow is manual-only and unrun. No backup artifact is confirmed and no restore drill has passed.
- Script creates `roles.sql`, `schema.sql`, `data.sql` and `manifest.json`; SQL files are mode 0600, directories mode 0700, and manifest contains SHA-256 digests. The workflow encrypts the archive before uploading ciphertext plus checksum with seven-day retention.
- Supabase CLI `db dump` excludes managed `auth` and `storage` schemas: not covered are Auth users/factors and Storage object bytes/bucket configuration. This is not a full platform backup.
- Workflow intentionally installs Supabase CLI `v2.stable`; the action tag `supabase/setup-cli@v3.2.0` is the action version. The script's `--db-url` option is deprecated in CLI v3 and removed in v4; do not upgrade the CLI until the script/tests/runbook are ported and verified on isolated QA.
- Do not dispatch the backup workflow or restore into any target without the separate owner-approved procedure. No database export, workflow run, secret change, migration, restore or deploy occurred in this audit.

---

## Storage/media hand-off — 2026-12-14

- Read `docs/STORAGE_AND_MEDIA_ARCHITECTURE.md` before changing any upload, media URL, deletion, image transformation, CSP or cache path.
- Media classes traced: public business media (`business_media.storage_path` plus logo/cover mirrors), public profile avatars (`profiles.avatar_url`), comment images (`business_comments.image_urls`), private order attachments (`order_requests.attachments` plus signed URL/HMAC proof), and transient transcription payloads.
- Open lifecycle findings: avatar replacement orphan; avatar DELETE order can leave a broken DB pointer; business media replacement/removal has no provider-object retirement; comment uploads can be abandoned and soft-deleted comments retain URLs; order proof failure can leave an object orphan.
- `deleteImage()` URL parsing needs configured-cloud/resource binding and stricter URL normalization. Treat as defensive hardening with exploitability unproven, not as a confirmed compromise.
- Cloudinary replacement remains P0 and provider selection is unapproved. Do not create buckets, copy objects, change secrets or delete old assets. Vercel body-size blocker remains open.
- No code, tests, database, provider, CI, build or deployment side effects in this docs-only audit.
---

## Developer continuity baseline — 2026-12-14

- Start new maintainers at DEVELOPER_HANDBOOK.md and PROJECT_CONTINUITY.md; AGENTS.md and docs/README.md are being linked to them.
- Migration ledger DATABASE_MIGRATION_LEDGER.md records 111 files in docs/migrations and 26 in web/supabase/migrations; CI explicitly lists 42 and QA runbook lists 11 ordered boundary migrations. Do not infer a full fresh baseline or applied state from Git.
- Current remote encrypted backup design excludes Auth users and Storage objects/configuration; no verified restore drill is recorded. Full continuity remains open.
- Personal owner email/WhatsApp removed from current public docs; no Git history rewrite was performed. Do not add credentials or recovery data to Git.

---

## Commercial host and upload compatibility — 2026-12-13

- Vercel Hobby is a non-commercial plan under current Terms/Fair Use. EAH's planned ads/packages make it unapproved for public commercial production without written Vercel confirmation. No automatic Pro upgrade. Netlify Free officially permits commercial use within 300 monthly credits/no auto-recharge; inspect current balance before public launch.
- Vercel request body cap 4.5 MB conflicts with source upload contracts: orders 5 MiB +256 KiB; comments 5 MiB/5.2 MiB; merchant/admin business images 5 MiB +512 KiB; transcription 10 MiB/11 MiB. Consider signed direct upload to an owner-approved S3-compatible storage provider or approved compression policy; preserve HMAC proof and authenticated delivery. No code changes/tests yet.
- 20 MiB Beta requires 4 GB Performance memory; Hobby 2 GB, so not a Hobby workaround.
- `middleware.ts` remains Edge and no `proxy.ts`; don't port mechanically. `.env.example` has stale Netlify URL; correct in an app commit. See new P1/P2/P3 error-register entries.

---


## Hosting runbook and QA-origin correction — 2026-12-13

- `docs/operations/HOSTING_POLICY.md` is now the current hosting authority; the Sep 24 `docs/MIGRATION_GUIDE.md` is marked historical/non-operational. Ignore its old auto-deploy and Preview-on-every-push directions.
- `docs/SECRETS_MANAGEMENT.md` now points Netlify runtime variables to private `main` branch-deploy, not stale `netlify-qa`.
- QA fixtures for ordinary buyer/merchant preview remain pinned to the Netlify hostname. Vercel Preview should not expose them until isolated QA project and credentials exist. Check `NEXT_PUBLIC_SITE_URL` target/value securely before an approved Vercel deploy.
- These are documentation-only updates; no app build/deploy, secret, DNS or database change.
## Vercel migration preflight — 2026-12-13

- **Current reviewed baseline:** `main` was `ece4c0afa509ca48d0918916495083400a23c8ad` before this docs update; latest application code SHA `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526`.
- **Owner-supplied pause:** Hobby pause is scheduled to end 15 Dec 2026 at 00:00 Cairo time after Fluid Active CPU fair-use pause.
- **Separate deployment-rate incident:** the project previously hit Hobby deployment quota after ~100 branch previews plus ~20 `main` pushes, and received 402 `api-deployments-free-per-day` on 3 Nov. Do not treat this as the cause of the present CPU pause; both controls remain relevant. Recheck status and Usage only; this is not deployment permission.
- **Vercel safety:** `web/vercel.json` disables Git deployment and GitHub hook deployment. Keep these disabled. Latest inspected deployment is from 14 Nov 2026; no new deployment has been created.
- **Preview blocker:** Vercel variable inventory (35 metadata records, no values decrypted) shows `SUPABASE_SERVICE_ROLE_KEY` targeted to Production, Preview and Development. Verify target scopes and isolate QA before any Preview; no independent QA Supabase is currently confirmed.
- **CPU risk:** global order housekeeping executes from buyer, seller and admin page rendering; this may add function CPU but has not been proven to cause the account pause. Preserve behavior until a safe tested replacement exists.
- **Cron:** seven daily definitions; review-reminder has three separate daily schedules (10/15/20 UTC). No confirmed Hobby schedule violation; leave unchanged.
- **CI:** runs on source SHA `63b5ca5` succeeded: Quality Gate `49039658651`, Public UI Smoke `49039658636`, CodeQL `49039658644`, Invariants `49039658659`, Context Map `49039658614`. RLS/pgTAP database work was skipped because isolated QA is absent, not passed.
- **Netlify:** owner-provided private `main` branch deploy succeeded (Build ID `6b1dbd9292c0f358d66a3b11`, Deploy ID `6b1dbd9292c0f358d66a3b13`); browser/runtime/visual QA is still open.
- **Unverified Vercel dashboard items:** Root Directory (`web/` expected), Ignored Build Step, Node/build settings and deployment protection must be manually confirmed before any approved deployment.
- **No deployment or DB mutation occurred in this preflight.** No Vercel/Netlify build, manual workflow, secrets change, migration, fixture or Auth/Storage mutation.

---

---

## Phone lookup privacy remediation — latest

- Latest source SHA: `5377f3e2a0cb8f157d96366ad8891e037e32bfc4`.
- The public phone-search API previously called the legacy service-role-only SECURITY DEFINER RPC through a public route after Turnstile, bypassing user privacy preferences. Direct anon/authenticated DB EXECUTE grants were false; the exposure was the server proxy using service role.
- Fixed: require a verified non-anonymous Supabase user session, derive searcher ID from that session, call only the privacy-aware `search_customer_by_phone(text, uuid)` RPC, validate/allowlist output, return generic anonymous/trust-only representations, omit premium/phone/role/profile ID/bio/trust details and set private no-store headers.
- Added 8 API tests across authentication, session-derived user identity, field allowlist, privacy modes, missing privacy mode, rate limits and errors. The first test run had one test helper error (RPC result `error` payload mistaken for transport error); corrected in `5377f3e`.
- Quality Gate [49036164878](https://github.com/NExB7R/EAH/actions/runs/49036164878) **PASS — 135 files / 749 tests**, Playwright [49036164841](https://github.com/NExB7R/EAH/actions/runs/49036164841) **PASS — 23 tests**, CodeQL [49036164935](https://github.com/NExB7R/EAH/actions/runs/49036164935), Invariants [49036164843](https://github.com/NExB7R/EAH/actions/runs/49036164843), Context Map [49036164880](https://github.com/NExB7R/EAH/actions/runs/49036164880) all PASS.
- Legacy `public.find_by_phone(text)` remains in DB, direct EXECUTE only postgres/service_role. App no longer calls it. Retire through staged migration only after a separate QA DB confirms there are no remaining consumers. No SQL or primary DB writes happened.
- RLS/pgTAP remains SKIPPED/BLOCKED without isolated DB; do not count the guard-only job as a database test PASS.

---

## Supabase security advisory — private phone-search key table

- Supabase inventory flags private.phone_search_hmac_keys because RLS is disabled. A read-only ACL check found no direct SELECT/INSERT/UPDATE privilege for anon, authenticated or service_role; only postgres owns the table. Schema USAGE does not grant table access.
- The only application SECURITY DEFINER function referencing it is public.search_customer_by_phone(text, uuid), with fixed search_path and EXECUTE for service_role only. Its Server Action first validates the active user session, rejects anonymous users and passes the session-derived user ID.
- Direct API-role exposure was not proven, but the RLS-disabled advisor remains open. No RLS SQL, grants, policies, migrations or key access was changed. Review owner/BYPASSRLS semantics before making a policy decision.

---

## Latest public UI and quality verification — 2026-12-13

- Latest verified application SHA: f1e02f2e6a0b57ca841aaaf613299ce47819abcf.
- Public UI Smoke [run 49033566237](https://github.com/NExB7R/EAH/actions/runs/49033566237) **PASS — 23 passed in 2.2m**. GitHub-hosted Chrome; Supabase URL points to closed local port http://127.0.0.1:9 and keys are placeholders. Coverage: Home, About/Privacy/Terms/Palestine pages, presentation, cookies, FAQ, help, roadmap, trust, phone-search, contact, advertise, pricing, explore, featured, offers, nearby, new, trends, PWA manifest and responsive widths 320–1280px.
- Fixed two product defects surfaced by the expanded test: presentation now uses semantic main; phone-search now passes SearchIcon to SecondaryHero so its heading renders.
- Quality Gate [run 49033566313](https://github.com/NExB7R/EAH/actions/runs/49033566313), CodeQL [49033566302](https://github.com/NExB7R/EAH/actions/runs/49033566302), Invariants [49033566281](https://github.com/NExB7R/EAH/actions/runs/49033566281) and Context Map [49033566253](https://github.com/NExB7R/EAH/actions/runs/49033566253) all **PASS**. Quality Gate: 133 files / 736 Vitest tests; TypeScript, ESLint (0 errors/28 warnings), changed-file Prettier, Stylelint, Webpack Build, QA fixture safety, production npm audit (0 vulnerabilities), Knip and jscpd.
- **Database still blocked:** RLS job skips Supabase CLI/Postgres/pgTAP, migrations, RLS regression tests and comprehensive audit because no dedicated QA database exists. SKIPPED/BLOCKED, not PASS. No DB/Auth/Storage write or fixture seed/cleanup occurred on primary EAH.
- The expanded run before semantic fixes [49033099005](https://github.com/NExB7R/EAH/actions/runs/49033099005) had 21 passes and 2 failures; both failures exposed the two product defects fixed above. The final 23/23 run passed.
- No local setup required from the owner, no Docker/CLI on the owner's device, no paid Supabase branch/project, and no Production deployment.
- **Still open:** true authenticated role/ownership checks, DB/RLS/pgTAP, business create/link/publish/search journey, order lifecycle, uploads, advertiser/admin authenticated flows, private Netlify browser/visual QA, manifest 401 headers and Service Worker offline/push behavior.

---

## Public UI and CI verification hand-off — 2026-12-13

- Latest EAH source SHA: `2d1b1e43a40b669a2e2f04b2b3b2a80523c656cb`.
- Public UI Smoke run [49032478836](https://github.com/NExB7R/EAH/actions/runs/49032478836) **PASS — 7 passed in 40.8s**. It runs on GitHub-hosted runner without database credentials: closed loopback Supabase URL `http://127.0.0.1:9`, dummy keys. It covers Home with data-unavailable fallback, About, Privacy, Terms, Palestine support page, PWA manifest and responsive widths 320–1280px.
- Quality Gate [49032480573](https://github.com/NExB7R/EAH/actions/runs/49032480573), CodeQL [49032478739](https://github.com/NExB7R/EAH/actions/runs/49032478739), Invariants [49032478922](https://github.com/NExB7R/EAH/actions/runs/49032478922) and Context Map [49032478741](https://github.com/NExB7R/EAH/actions/runs/49032478741) all **PASS**. Quality Gate: 133 test files / 736 Vitest tests; TypeScript, ESLint (0 errors / 28 warnings), changed-file Prettier, Stylelint, Webpack, QA fixture safety, production npm audit (0 vulnerabilities), Knip and jscpd.
- **Database remains blocked:** the RLS job deliberately skipped Supabase CLI, PostgreSQL, pgTAP, migrations, RLS regression tests and comprehensive RLS audit because there is no approved QA database. This is SKIPPED/BLOCKED, not PASS. No write, migration, Auth/Storage change or fixture seed/cleanup was run on primary EAH.
- First Playwright run [49032042783](https://github.com/NExB7R/EAH/actions/runs/49032042783) failed because of test harness assumptions; the selectors/navigation were corrected in `2d1b1e4`, then the second run passed 7/7. The initial report was uploaded as artifact `16641397382`.
- No user's device setup, Docker install, paid Supabase branch/project, public production deployment, Netlify/Vercel setting change, or real-data mutation.
- **Still open:** real Auth/RLS role isolation and ownership boundaries, activity create/link/publish/search, orders, uploads, advertiser/admin paths, true database-backed journeys, browser/visual QA of private Netlify preview, manifest response headers/401 and active Service Worker. Do not infer their success from public no-DB smoke.
- Next: continue source-level review and expand no-DB UI coverage where safe; keep DB/runtime role tests explicitly unverified and do not switch to primary database as a QA target.

---

## Latest Netlify deployment and runtime hand-off — 2026-12-13

- Successful private branch deployment recorded by owner: `main` / `branch-deploy`, Build ID `6b1dbd9292c0f358d66a3b11`, Deploy ID `6b1dbd9292c0f358d66a3b13`. `next build --webpack` compiled on Next.js `16.5.0`; Netlify reported Site is live. Secret scan: 4,099 files, no secrets. The supplied log does not include a source SHA.
- Build warnings reviewed: keep `middleware.ts` for now. Next.js 16 Proxy defaults to Node.js; Netlify documents Middleware execution through Edge Functions. Do not run the middleware-to-proxy codemod until adapter runtime, nonce CSP, Supabase cookie refresh and route guards pass a dedicated private QA test.
- Serwist has auto-register disabled, but `SwRegister` is mounted by root layout and manually registers `/sw.js` with `updateViaCache: 'none'`. Still validate active/controlling worker, offline fallback and Web Push in the browser.
- Netlify plugin `5.16.10` is one patch behind `5.16.11`; non-blocking and deferred to a separate tested dependency update.
- **Next:** user-browser QA: confirm page load with Site Protection, inspect `/manifest.webmanifest` Network response (status, response headers, request ID), check `navigator.serviceWorker.controller`, then home/explore/business detail and admin/merchant flows. Keep Production locked.

---
## Latest implementation and CI hand-off — 2026-12-12

- **Source fix:** commit `59c4b09ba50c6e9e844ff1182a3c19f9be8fc879` updates `getCategoryComparison()` to verify the target business using the signed-in session/RLS first, then load only public peer aggregate fields server-side. No owner/private peer fields are exposed.
- **Tests:** commit `3706bb2c` added the category-comparison regression suite and retained the pre-existing `hasPublishedMenu` test; commit `8702044` added the no-eligible-peers case and corrected the skip-marker process/documentation.
- **CI final on application SHA `8702044a9f22c718c85bd8375f1c7f70214cc384`:** Quality Gate `49028981604`, CodeQL `49028981525`, Invariants `49028981566` and Context Map `49028981625` all **PASS**. Quality Gate passed TypeScript, ESLint, changed-file and full-baseline Prettier, Stylelint, Webpack, QA fixture safety, Unit Tests, production npm audit, Knip and jscpd.
- **Database tests:** the RLS job skipped Supabase CLI, PostgreSQL, pgTAP, migration application, RLS regression and comprehensive audit because a dedicated QA Supabase project is not configured. SKIPPED is not PASS. The primary EAH database remains forbidden as a QA target; no DB write/migration took place.
- **Netlify:** owner-supplied log confirms a successful `main` **Branch Deploy**: Build ID `6b1dbd9292c0f358d66a3b11`, Deploy ID `6b1dbd9292c0f358d66a3b13`; Next.js `16.5.0` built successfully, 4,099 files scanned with no secrets, and Netlify reported `Site is live`. The log does not include the source commit SHA; do not assume one. This is `branch-deploy`, not Production. Browser/runtime/visual QA is still open.
- **Vercel:** combined GitHub status reports an account-level deployment block. This is separate from passed source quality checks and does not determine Netlify state.
- **Next:** verify new Netlify branch deploy status, then browser/runtime/visual QA (home, explore, business detail, images, search, seller/admin flows) and investigate manifest 401 with actual response headers/Request ID. Do not expose preview or publish Production.

---

## Current QA safety override — 2026-12-11 (supersedes older same-project notes)

- The primary EAH Supabase project is categorically forbidden as a QA target. The old `same-project-prelaunch` exception and its confirmation/backup environment flags are disabled in code.
- Seeder, fixture cleanup, Playwright E2E, migrations, Registry DDL and pgTAP must use a dedicated non-production Supabase project with its own Project Ref, URL and keys.
- No dedicated QA project is currently verified. Therefore no QA DB writes, migrations, seeds, cleanup or pgTAP execution are authorized or reported as passed.
- Earlier owner-approved database changes applied the public search and child-resource boundaries to the primary EAH project. Current read-only verification confirms `search_businesses` excludes `demo-*`, `qa-test-*` and `eah-qa-test-*`, and an `anon` RPC check returned zero historical fixtures. However, a direct column-scoped query against `public.businesses` returned all 50 published `qa-test-*` rows for both `anon` and an authenticated non-owner because `businesses_public_select` still includes both roles and column-level SELECT grants exist. Corrective migration `20261211120000_restrict_direct_business_reads_to_public_anon.sql` now stages an anon-only policy with all three prefix exclusions; the 7-assertion role-boundary test and 2 direct-read assertions in the 95-assertion fixture test are wired to CI. The migration is not applied to the primary project, so this remains a confirmed P1 live exposure pending isolated QA and separately approved remediation. The live `start_chat`, `request_promo_post` and `reply_to_review` paths also need staged hardening. The primary EAH project remains forbidden as a QA target.
- Live read-only catalog review found `business_branches.branches_public_read` and `business_locations.bl_read_public` still relied on `is_published` without the shared non-QA parent helper. Both tables currently contain zero rows, so no branch/location exposure was confirmed. Git-only migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` applies the shared helper, narrows the branch owner/admin `ALL` policy to `authenticated`, and preserves owner/admin access; `branch-location-qa-visibility.test.sql` covers 12 assertions. The CI migration chain includes helper-defining migration `20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql`. Runtime pgTAP remains blocked by the lack of isolated QA.
- The public Netlify preview remains private and does not provide database isolation. No hosting setting or deployment is changed by this update.

## Current source/database audit — 2026-12-11

- Latest code verification: commit `f47a617a84954b416b6237a00ba11ab593bc1af3`; Quality Gate `48861982533`, CodeQL `48861982620`, Invariants `48861982448` and Context Map `48861982637` all completed successfully. Quality Gate passed TypeScript, ESLint, Prettier for changed files, Stylelint, Webpack build, QA fixture safety tests, unit tests, production npm audit, Knip and jscpd. The `rls-tests` job skipped CLI/Postgres/pgTAP, migrations, DB tests and comprehensive RLS audit because no dedicated QA database is configured; no SQL was executed.
- Live read-only catalog review found missing SELECT grants on `badge_catalog` and `standing_events`. A source fix now guards standing-history reads with `createAdminServiceClient()`. Git-only migrations/tests staged in this review cover: server-only reads for badges/standing history (14 assertions), three FK indexes (3), chat/partner transitions (behavior + row-lock assertions), direct business parent isolation (7 plus 2 fixture assertions), and branch/location parent visibility (12). The CI chain also includes the private parent-helper migration before dependent child-policy migrations. None of these staged changes has been applied to the primary EAH database or run on an isolated QA DB.
- Current data snapshot: 50 published `qa-test-*` business fixtures, 10 related published offers, one `super_admin` role and no merchant/customer accounts or fixture Registry. Anonymous public-search RPC returned zero fixture rows in a read-only role check. `business_branches`, `business_locations` and `merchant_order_settings` currently have zero rows. Their current policy catalog has no broad `merchant_order_settings` read policy; the remaining parent-read and child-policy corrections are staged in Git only. Historical fixture rows remain untouched.
- Live Advisor snapshot: 114 multiple-permissive-policy findings; 3 foreign-key indexes missing; 70 unused-index findings; leaked-password protection disabled. A Git-only migration/test now stages additive indexes for the three known FK columns; live Advisor findings remain until isolated QA and separately approved application. Do not batch-drop policies/indexes or change Auth settings without per-object regression review.
- Latest code/migration/workflow SHA `f47a617a` passed all available code gates. Later updates were documentation-only. The `rls-tests` job remains BLOCKED/SKIPPED; no database write, deployment, hosting change, Auth/Storage change or secret access occurred.
- Next: complete the remaining RPC/table caller review, obtain a dedicated non-production QA project, run the newly wired migration/pgTAP suite, then seed and test role isolation and the full create/link/publish/search/chat journey. Visual QA follows only after database gates pass and must use the private preview or local browser without changing hosting visibility.



# EAH — Handoff

## Current hosting and documentation hand-off — 2026-12-12

- **Latest remote main:** documentation-only follow-up commits exist after `78477ad5`. The owner last confirmed the local tree clean at `78477ad5`; fetch and fast-forward to the current `origin/main` before further local edits.
- **Netlify:** first `main` Branch Deploy is Ready on commit `3fa073cc`, Deploy ID `6b1c8b2532dcd33497230163`; Initializing, Building, Deploying, Cleanup and Post-processing all completed. Secret scan reported no exposed secrets.
- **Root cause of earlier cancellations:** `netlify.toml` uses `base = "web"`; commit `7705cf64` changed only `docs/NEW_SESSION_BRIEF.md`. Netlify correctly skipped the build because there was no content change in `web/`. This was not a Next.js compile failure.
- **Temporary override lifecycle:** `ignore = "false"` existed only under `[context.branch-deploy]` in `3fa073cc` to validate the first private branch deploy; it was removed in `78477ad5`. Normal change detection is restored. Production and Deploy Preview skip guards remain intact. No Production deploy occurred.
- **Next verification:** perform browser/runtime and visual QA on the private branch deploy (home, explore, business detail, images, search, admin and merchant routes). Check auth, uploads and the outstanding manifest 401 using actual Network response headers/Request ID. Do not weaken Site Protection.
- **Database boundary:** no dedicated non-production Supabase QA project is verified. RLS/pgTAP/migration tests remain skipped/blocked; do not use the primary EAH database for QA or apply the staged migrations.
- **CI on code/config SHA `78477ad5`:** Quality Gate `48900725566`, CodeQL `48900725547`, Invariants `48900725588` and Context Map `48900725598` all passed. The RLS job skipped database setup, migrations, pgTAP and RLS tests because isolated QA is absent; **SKIPPED is not PASS**. The follow-up commits after `78477ad5` change documentation only, so no application rebuild is expected.
- **Permanent logging rule:** significant incidents, root causes, attempted workarounds and prevention rules are now required project documentation, without a separate owner prompt. See `AGENTS.md`, `docs/DEVELOPMENT_GUIDE.md`, `docs/ERROR_REGISTER.md` (`HOST-NETLIFY-NO-BASE-CHANGE-01`) and `docs/DEVLOG.md` (EAH-014).

---


## Latest order-settings privacy review — 2026-12-09

- Read-only catalog inspection found `mos_select_authenticated` on `merchant_order_settings` with `SELECT TO authenticated USING (true)`. The table currently has zero rows, but if populated this policy exposes seller operational settings, missed-order counters and suspension details to every signed-in account.
- Reviewed callsites: seller settings pages verify the current owner; admin pages require admin; public availability and order submission use server-only service clients. No buyer browser caller needs the broad policy.
- The staged `2026-12-02-public-child-qa-boundary.sql` now drops `mos_select_authenticated` and keeps `mos_select_own`; the pgTAP boundary suite now plans 88 assertions (97 total with 9 can-interact assertions).
- This SQL is Git-only and **not applied** to EAH. pgTAP is absent and no isolated QA database/verified backup is available. Do not run it on the live database.


## Follow-up verified handoff — 2026-12-09

- The latest full code quality cycle passed on `49b6507b4e9fff33664266357f36e04a29d7b7c6`: Quality Gate 48389096118, CodeQL 48389095688, Invariants 48389095717, Context Map 48389096090. Vitest 589/589 (102 files); production npm audit 0 vulnerabilities; Knip/jscpd passed.
- The RLS job completed by skipping Supabase CLI, pgTAP, migrations and DB tests because no isolated database is configured; **database checks remain unverified**.
- EAH ads table has no browser-role privileges. App reads/writes were moved to guarded server-only clients with merchant/admin/ownership checks; no GRANT or DB change was made.
- Ads history failures no longer show false empty states; seller request submission is disabled until history loads; paused ad reschedule/resume now validates dates and uses compare-and-set.
- No Netlify/Vercel dashboard change, preview deploy, Production deploy, database mutation or secret change. Netlify preview visual QA is still pending.

See `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md` for the full audit and outstanding P1 issues.

---


## Current handoff — 2026-12-09 (supersedes older status blocks)

- Current source of truth: `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`. It records live, read-only Supabase findings, hosting controls, actual CI state and the required next steps.
- The owner confirmed the local `main` tree was clean at `0d606fc7`; this session subsequently added SQL hardening/test commits and updated the session brief. Pull current `origin/main` before any local edit or push.
- Baseline `0d606fc` passed Quality Gate, CodeQL, Invariants and Context Map. Follow-up SQL source/test commits must be checked on their own SHA; pgTAP remains unexecuted because there is no dedicated QA database and the live DB lacks pgTAP.
- Read-only live checks verified EAH-003 through EAH-008 outcomes. Do not describe the older pending statements below as current.
- A confirmed public database boundary issue remains: `search_businesses` returns the 50 historical QA activities, and the 10 published offers are attached to them. Parent/child public-boundary migrations remain unapplied.
- Cross-account standing lookup and over-broad execution on sensitive maintenance/health RPCs also remain open until the reviewed migration chain is tested on an approved target.
- No Supabase writes, migrations, data/Storage/Auth changes, hosting settings changes, or deployments were performed in this handoff.

---

## أحدث تسليم — الموردون، الخرائط، AI والجودة — 2026-12-05

- آخر SHA للكود اجتاز Quality Gate وCodeQL وInvariants وContext Map هو `c4b0472af2b20b3c63bef75f9573846e248e8131`: Quality Gate [47561974006](https://github.com/NExB7R/EAH/actions/runs/47561974006)، CodeQL [47561974080](https://github.com/NExB7R/EAH/actions/runs/47561974080)، Invariants [47561974001](https://github.com/NExB7R/EAH/actions/runs/47561974001)، وContext Map [47561974072](https://github.com/NExB7R/EAH/actions/runs/47561974072) نجحت. الـmain الأحدث `a449f91b2004285399b9cbc18fa5a4db720a85de` يحتوي تعديلًا لاحقًا لتقليل حقول بحث الهاتف؛ Quality Gate [47562232713](https://github.com/NExB7R/EAH/actions/runs/47562232713) وCodeQL [47562232739](https://github.com/NExB7R/EAH/actions/runs/47562232739) كانا قيد التشغيل عند آخر مراجعة، وInvariants [47562232743](https://github.com/NExB7R/EAH/actions/runs/47562232743) وContext Map [47562232728](https://github.com/NExB7R/EAH/actions/runs/47562232728) كانا queued. لا تنسب نتائج SHA سابق إلى الأحدث.
- وظيفة rls-tests في CI ما زالت تتخطى CLI وpgTAP وmigrations وRLS audit عند غياب SUPABASE_DB_URL المستهدف؛ هذا التخطي ليس نجاحًا لاختبارات قاعدة البيانات. تم إلغاء خطة same-project-prelaunch في 2026-12-11؛ كل اختبارات وكتابات قاعدة البيانات تتطلب مشروع QA منفصلًا كما هو موضح في أحدث قسم أعلى هذا الملف.
- تحديثات سياسة الموردين والصفحة العامة والخصوصية بعد ذلك موجودة على main؛ تحقق دائمًا من طرف الفرع وأحدث CI قبل اعتماد أي تغيير.
- الكود يسمح فقط بمزودي AI مباشرين (Groq أو Cerebras)؛ Gemini وOpenRouter ومضيف OpenRouter في CSP محذوفون. خرائط الأنشطة تُبنى من الإحداثيات عبر OpenStreetMap؛ لا Google Maps URL نشط في التطبيق.
- جرد Vercel project-level في 2026-12-05 وجد `OPENROUTER_API_KEY` في Production/Preview/Development، ولم يجد `GROQ_API_KEY` أو `CEREBRAS_API_KEY` أو `GEMINI_API_KEY`. هذا لا يشمل متغيرات الفريق المشتركة أو ملفات المالك المحلية أو GitHub Actions secrets؛ لا نجزم بحالة runtime قبل مراجعتها. لم نقرأ أي قيم سرية.
- إجراء المالك: حذف `OPENROUTER_API_KEY` من Vercel Production وPreview وDevelopment وإلغاء المفتاح لدى OpenRouter. لتشغيل AI لاحقًا، افحص مفاتيح Groq/Cerebras المشتركة؛ إن لم يوجد مفتاح مباشر، اعتمد موردًا بعد مراجعة شروطه وأضف مفتاحه بنفسك دون مشاركته في الشات.
- صفحة `/support-palestine` تعرض Cloudinary وGitHub/Microsoft وVercel وGoogle وChrome/FCM وOpenStreetMap وغيرهم، مع سبب الاستخدام والتصنيف والخطة البديلة. Google AI والخرائط التجارية أزيلتا من المسارات النشطة؛ Chrome Web Push ما زال يمر عبر FCM. OSMF والـtiles/CDN مراجعتها مفتوحة.
- Cloudinary يحتاج نقل الصور؛ GitHub/Microsoft يحتاج قرار رخصة وCI بديل؛ Vercel يحتاج قرار استضافة واختبارًا خارجها؛ Chrome Push/FCM قرار منتج لم يُحسم؛ OSM tile/CDN ما زال يحتاج مراجعة.
- لم يحدث Deploy أو تعديل على Supabase أو Storage أو migrations أو بيانات الإنتاج أو الأسرار. موانع الإطلاق ما زالت تشمل QA DB/RLS وE2E والفحص البصري ومراجعة الاعتمادات.

---

## سجل تاريخي ملغى: قرار اختبار ما قبل الإطلاق على Supabase الحالي — 2026-12-05

> **للتوثيق التاريخي فقط — لا تُنفّذ خطوات هذا القسم.** أُلغي قرار same-project-prelaunch في 2026-12-11. قاعدة EAH الأساسية ممنوعة كهدف QA؛ لا Seed أو Cleanup أو E2E أو Migration أو Registry أو pgTAP عليها. القاعدة الحالية تتطلب مشروع Supabase غير إنتاجي مستقلًا، ولا يوجد مشروع QA متصل حاليًا.

- EAH لم تدخل السوق بعد؛ استخدام مشروع Supabase الحالي للاختبار المحدود قرار متعمد لتجنب مشروع أو فرع مدفوع، وليس ادعاءً بوجود بيئة Production عامة.
- Project Ref الحالي: `npmpiivmdksdirrumbmt`. هناك مشروع واحد فقط متصل.
- تم تجهيز مسار `same-project-prelaunch` بحارس يطلب Project Ref مطابقًا، وعبارة تأكيد صريحة، وملف Backup محلي حديثًا (7 أيام كحد أقصى) بصلاحيات خاصة وبصمات SHA-256 متطابقة.
- تمت إضافة `web/scripts/backup-prelaunch.mjs` وأمر `npm run qa:backup:prelaunch`. Backup يشمل roles/schema/app data ولا يشمل Supabase-managed Auth/Storage؛ لا تعتبره نسخة PITR أو استعادة كاملة.
- سجل Fixtures في `docs/qa/fixture-registry.sql` لم يُثبت على EAH بعد. **يجب إنشاء Backup أولًا ثم تثبيت الملف والتحقق من الجدولين وRLS وservice_role grants.**
- Seeder بعد التعديل ينشئ ثلاثة حسابات QA فقط (مشتري وبايعين). يطلب هاتف الأدمن المحلي ويتحقق من وجود `super_admin` واحد، ثم يطابق الهاتف مع Profile وAuth و`is_phone_registered`. يستخدمه كفاعل دون إنشاء أو تعديل أو إعادة تعيين كلمة مروره أو دوره أو إدخاله في ملف بيانات الاعتماد.
- جميع الأنشطة التجريبية، المنشورة والمسودات، تستخدم `eah-qa-test-<batch>-*` ولا تظهر خارج خادم development المحلي مع `DEMO_BYPASS_QA_FILTER=true`. لا يوجد استثناء `eah-e2e-public` على EAH.
- يسجل Seeder آثار الـtriggers التي تم جردها: إشعارات الترحيب لحسابات QA، اشتراكات المالك، `customer_order_stats`، و`order_counters` مع سياسة إبقاء رقم الطلب مستهلكًا وعدم إنقاص العداد مطلقًا. سجلات إعلانات QA كلها غير نشطة، ولا يُرسل إشعار إلى صندوق الأدمن الحقيقي. كل ذلك ينتظر اختبارًا حيًا بعد تثبيت Registry.
- لم تُكتب أو تُحذف أو تُعدّل أي بيانات أو schema أو RLS في Supabase خلال هذه الدفعة؛ Backup لم يُنفّذ بعد لأن Connection String لا يُشارك في الشات. لم يحدث أي Deploy إلى Vercel.
- فشل سابق في TypeScript لاستيراد qa-fixture-policy.mjs عولج بإضافة web/scripts/qa-fixture-policy.d.mts، وفشل QA safety بسبب نقص استيراد QA_PUBLIC_CHILD_VISIBILITY_SCOPES أُصلح واختبر. اجتازت Quality Gate 47561193796 على SHA c352774a جميع بوابات الكود و53 اختبار QA safety. اجتاز Workflow 47561193792 تدقيق npm الكامل، والتثبيت والبناء والاختبارات بعد تحديث web/package-lock.json فقط في commit f3d8cb849c38e744a95bde3af797eb6f74b9940e. على SHA 1a99e4e اجتازت Quality Gate 47561537254 وCodeQL 47561537285 وInvariants 47561537249. ثم اجتاز تعديل Offline على SHA 9b79f33 Quality Gate وCodeQL وInvariants وContext Map بالأرقام المذكورة أعلاه.
- المرجع التشغيلي للأوامر والمتغيرات هو `docs/qa/README.md`، وحالة البيئة والبوابات في `docs/TEST_ENVIRONMENT.md`.


---

## حاجز RPC العام قبل أول Seed — 2026-12-05

- القراءة الحية لتعريف `public.search_businesses` في EAH أثبتت أن RPC كانت تبحث في كل الأنشطة المنشورة دون استثناء `qa-test-*` أو `eah-qa-test-*`. فلاتر Next.js لا تمنع الاستدعاء المباشر لهذه RPC.
- لا تُنشأ أنشطة QA منشورة قبل تطبيق أربع migrations بالترتيب: `2026-11-20-can-interact-scope-authenticated-user.sql`، ثم `2026-12-02-public-business-qa-boundary.sql`، ثم `2026-12-02-public-child-qa-boundary.sql`، ثم `2026-12-02-public-search-definer-hardening.sql`.
- Migration البحث صُححت لتستخدم في `reply_to_review` عمودي `notifications.notification_type/deep_link` وقيمة `review_reply`؛ اختبار pgTAP يراجع هذه الأعمدة.
- اختبارات pgTAP تحتوي 9 assertions في `can-interact-scope.test.sql` لحصر standing في الحساب نفسه، و85 assertion في `public-qa-fixture-boundary.test.sql` لحماية البادئتين والموارد وRPC؛ الإجمالي 94 assertion. لا تطبق Registry ولا Seed قبل نجاح الاختبارين.
- Seeder preflight يستخدم publishable/anon key للقراءة فقط، ويتطلب أن يعيد `is_public_non_qa_business` false لعينة منشورة تاريخية، وألا تظهر العينة في REST أو `search_businesses`، وألا تظهر عروضها المنشورة أو مواردها العامة التابعة. أي فشل يوقفه قبل تسجيل batch أو إنشاء حسابات.
- آخر SHA كودي لاختبارات ما قبل الإطلاق هو `c54e9f059bc16af80f18cac1b19df4050a32bdc5`. Quality Gate run [47559213387](https://github.com/NExB7R/EAH/actions/runs/47559213387) نجح: TypeScript وESLint وPrettier (ملفات التغيير وخط الأساس) وStylelint وWebpack Build وQA fixture safety tests وUnit Tests وnpm audit الإنتاجي وKnip وjscpd. CodeQL [47559213394](https://github.com/NExB7R/EAH/actions/runs/47559213394) وInvariants [47559213405](https://github.com/NExB7R/EAH/actions/runs/47559213405) وContext Map [47559213399](https://github.com/NExB7R/EAH/actions/runs/47559213399) نجحت. تحديثات Main بعد هذا SHA توثيقية فقط. وظيفة `rls-tests` في تشغيل Quality نفسه تخطت إعداد Supabase CLI وpgTAP وتطبيق migrations واختبارات RLS وRLS Audit لعدم وجود قاعدة QA مستقلة؛ هذا **ليس** اجتيازًا لـRLS أو pgTAP. اختبار SQL `public-qa-fixture-boundary.test.sql` لم يُنفذ على EAH بعد.
- لم تُطبق أي migration أو Registry أو بيانات Seed على قاعدة EAH حتى الآن. يلزم Backup خاص أولًا.

---

## الحالة الحالية المؤكدة — 2026-12-02

> هذا القسم هو المرجع التشغيلي الأحدث. الأقسام التاريخية أدناه لا تتغلب على القواعد والحقائق هنا.

### حالة المنتج والعمل
- EAH **قبل الإطلاق** ولم تدخل السوق بعد. لا يوجد تشغيل تجاري عام ولا عملاء أو باعة فعليون يعتمدون على المنصة. لا تصفها بأنها أُطلقت.
- التطوير البرمجي على `main` مباشرة. لا تنشئ فروع عمل أو PRs روتينية أو مشاريع/فروع Supabase مدفوعة. PR #59 أُدمج وأُغلق؛ لا تواصل العمل على فرعه.
- المسميات الظاهرة المعتمدة: الأدمن، البايع، المشتري. مفاتيح الأدوار ثابتة: `super_admin`, `merchant`, `customer`. الزائر حالة وصول فقط.
- حافظ على الفصل بين دور الحساب وملكية النشاط وحالته والنشر والاشتراك والتحقق وتفعيل الطلبات. يستطيع الأدمن إنشاء نشاط بلا مالك، وربط مستخدم موجود اختياري.
- لا تحذف بيانات QA الحالية تلقائيًا؛ بقاء المنتج قبل الإطلاق لا يعني أن أي سجل أو ملف تخزين يمكن حذفه بلا مراجعة.

### Git والحالة البرمجية
- آخر دمج لميزة استبعاد بيانات QA: PR #59، commit `68676ed7714dcf19943022d022b5aff14b6c819c`. استمر العمل بعد ذلك مباشرة على `main` فقط.
- أحدث SHA في `main` عند تحديث هذا القسم: `8fdb22b19f9fe47927f06a99bb8940a9ad003b23`. آخر SHA اكتملت عليه Quality Gate وCodeQL وInvariants هو `a85ba92464745cfe85f5741bd279875491f70180`؛ فحوص SHA الحالي قيد التشغيل.
- شمل الدمج استبعاد البادئتين `qa-test-*` و`eah-qa-test-*` من مسارات الاكتشاف العام والاقتراحات والتفاصيل والعروض وSitemap وإحصائيات العرض وأدوات AI، مع اختبارات وحدة.
- قُسّمت migrations الخاصة بحدود البيانات العامة وتشديد SECURITY DEFINER إلى ثلاثة ملفات مراجعة:
  - `docs/migrations/2026-12-02-public-business-qa-boundary.sql`
  - `docs/migrations/2026-12-02-public-child-qa-boundary.sql`
  - `docs/migrations/2026-12-02-public-search-definer-hardening.sql`
- حُذف `trust-bar` وملف CSS المرتبط به بعد التأكد من عدم وجود callsites.
- على SHA `a85ba92464745cfe85f5741bd279875491f70180`: Quality Gate run `46880219693` ✅، CodeQL run `46880219520` ✅، وInvariants run `46880219512` ✅. شملت Quality Gate فحوص TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack build وVitest وnpm audit للإنتاج وKnip وjscpd.
- على SHA `4dcde077d899907fa98de3245e850a06ffa88f11` بدأت Quality Gate وCodeQL بعد تحديث اختبار pgTAP؛ وعلى SHA `a85ba92464745cfe85f5741bd279875491f70180` بدأت CodeQL وInvariants بعد تحديث سلسلة RLS. أعد التحقق من كل run على الـSHA نفسه قبل اعتمادها.
- وظيفة `rls-tests` انتهت بنجاح تشغيليًا **لأنها تخطّت** خطوات Supabase/pgTAP عند غياب `SUPABASE_DB_URL`؛ لم تُطبق migrations ولم تُشغّل اختبارات قاعدة البيانات. هذا ليس نجاح RLS.
- سلسلة RLS في Quality workflow تشمل `2026-11-06-standing-system.sql` و`2026-11-06-autopilot-v2-severity.sql` و`2026-11-06-registered-interaction-rpc-hardening.sql` قبل migrations 2026-12، لتجهيز دوال standing والتفاعل القديمة التي يجري اختبار حمايتها.

### Supabase وبيانات ما قبل الإطلاق
- مشروع Supabase المتصل الوحيد: `EAH`، Project Ref `npmpiivmdksdirrumbmt`. هو قاعدة العمل الأساسية رغم أن اسمه/إعداده التقني Production؛ **حالة المنتج التسويقية ما زالت قبل الإطلاق**.
- قراءة 2026-12-02 أظهرت 50 نشاطًا كلها `qa-test-*` و10 عروض مرتبطة بها، وصف مستخدم واحد بدور `super_admin`. لا توجد قاعدة QA منفصلة.
- لا تنشئ بيئة QA مدفوعة ولا تتحمل رسوم فرع Supabase. إذا تعذر تشغيل اختبار DB معزول، اذكره بوضوح على أنه غير منفذ، واعمل فحوصًا ساكنة/قراءة فقط دون اختلاق نجاح.
- migrations حدود النشاط الأب والموارد التابعة وRPC البحث موجودة في Git فقط ولم تُطبق على قاعدة Supabase. اختبار `public-qa-fixture-boundary.test.sql` يخطط لـ85 assertion (20 results_eq، 25 is، 40 ok)، واختبار `can-interact-scope.test.sql` يخطط لـ9 assertions؛ الإجمالي 94. لم تُنفذ اختبارات SQL على EAH بعد. أضيفت حواجز في hardening لـ`start_chat`, `request_promo_post`, `reply_to_review` ودوال العد/الميزات العامة. لم تُحذف أو تُعدّل أنشطة أو مستخدمين أو عروض، ولم تُجرَ عمليات تنظيف أو تعديل Storage.
- Supabase Advisor read-only بتاريخ 2026-12-03: 14 anon و69 authenticated SECURITY DEFINER warnings، 5 mutable search_path، Leaked Password Protection disabled، وPerformance findings (149 multiple permissive policies + 4 auth initplans). القراءة المباشرة أكدت أن `can_interact(uuid)` تكشف بيانات standing لحساب آخر، و`expire_standings()` و`check_trigger_status()` لديهما EXECUTE واسع. Migrations hardening موجودة في Git فقط؛ لم تُطبق على EAH.
- فحص الإنتاج أكد أن `can_interact(uuid)` ما زالت تسمح حاليًا لـPUBLIC/anon/authenticated بفحص UUID مستخدم آخر وإرجاع standing/reason/expiry؛ Migration `2026-11-20-can-interact-scope-authenticated-user.sql` موجودة في سلسلة QA فقط ولم تُطبق على EAH. اعتبر هذا التسريب قائمًا حتى تطبيق واختبار الإصلاح على قاعدة معتمدة.
- إجراء `manageStandingAction` في التطبيق أصبح محميًا بـ`requireAdmin()`، والتحقق من المدخلات والهدف؛ وMigration 2026-12-02 تعيد تعريف `admin_manage_standing()` لتمنع تعديل المستدعي أو أي حساب أدمن من داخل قاعدة البيانات أيضًا. ما زالت غير مطبقة.
- Migration `2026-12-02-public-search-definer-hardening.sql` تضيف حدود QA إلى `start_chat`, `request_promo_post`, `reply_to_review`، وتحمي دوال عدد المتابعين وفحص الميزات، وتثبت search_path وتقيد EXECUTE للدوال الذاتية الحساسة. اختبار pgTAP يتحقق أيضًا أن anon لا يستطيع تنفيذ chat/promo/review-reply RPC.
- مخزن `business-media` عام وفيه كائنات قديمة غير مرتبطة حاليًا بسجلات `business_media`; راجع مسار الرفع/العرض قبل تغيير سياسة Storage أو حذف كائنات.

### النشر والجودة
- لا تنشر إلى Vercel ولا تغيّر إعداداته حتى انتهاء الإيقاف الموثق في 2026-12-15 وإعادة التحقق من حالة الحساب.
- لا تخلط نجاح GitHub CI باختبارات قاعدة البيانات أو الفحص البصري. لا تقول إن واجهة تعمل بصريًا دون screenshot، ولا تقول إن رحلة النشاط اكتملت دون E2E فعلي.
- عند كل تحديث: اربط نتيجة CI بالـSHA نفسه، وميّز بين passed / skipped / unverified، وحدّث سجل التقدم والأخطاء.

## الحالة التشغيلية المعتمدة — 2026-11-21

> هذا القسم هو المصدر الحالي للتسليم. السجلات التي تليه تاريخية؛ لا تعتمد أي SHA أو حالة اختبار أو قرار قديم دون مطابقته مع الأدلة الحديثة أدناه.

### قواعد ثابتة

- التطوير على `main` فقط. لا تنشئ فروع اختبار أو فروع عمل غير ضرورية، ولا تدمج Dependabot PR تلقائيًا.
- أدوار المنصة ثلاثة فقط: الأدمن (`super_admin`)، البايع (`merchant`)، والمشتري (`customer`). الزائر حالة وصول، وليس دورًا. جميع النصوص الظاهرة تستخدم «الأدمن/البايع/المشتري» مع بقاء المفاتيح التقنية.
- يستطيع الأدمن إنشاء نشاط دون مالك؛ ربط حساب موجود اختياري ولا يتطلب رقم هاتف المالك الشخصي.
- نشاط الأدمن يبدأ مسودة ولا يظهر في البحث أو الصفحة العامة قبل النشر الصريح.
- لا تُجرِ أي كتابة أو seed أو migration أو رفع أو حذف على مشروع EAH الأساسي لأغراض QA. كل Fixtures وE2E وpgTAP وعمليات الترحيل والتنظيف يجب أن تستهدف مشروع Supabase غير إنتاجي مستقلًا بمفاتيح وProject Ref منفصلين. استثناء same-project-prelaunch ملغى، وكل خطواته القديمة أدناه تاريخية فقط.
- لا تنفّذ نشرًا أو تغييرات إعدادات Vercel قبل 2026-12-15 وإعادة التحقق. الحالة الأخيرة هي `Account is blocked`؛ هذا حظر حساب خارجي وليس فشل Build.
- لا تعِد كتابة Git history ولا تستخدم force-push لإزالة بيانات اعتماد قديمة دون قرار وخطة استرداد مستقلين.

### أحدث SHA والعمل البرمجي

- آخر SHA على `main`: `91cd994c2bcb2289f56f75b1ba8d752950f0acb4`.
- تغييرات النصوص الظاهرة التي تمت في هذه الدفعة: صفحة من نحن `a51b476`، FAQ `ebd7d0c`، الشروط `3b67c44`، الفوتر `ee78416`، شريط الثقة `73fa76f`، تصدير الطلبات `479127d`، إعداد الطلبات `ef54fc4`، فلتر الأنشطة `0f2630b`، وبطاقة مصدر النشاط `91cd994`.
- هذه التغييرات خاصة بالمسميات الظاهرة فقط، ولم تغيّر قيم `customer/merchant/super_admin`، أو صلاحيات الأدوار، أو منطق الملكية والنشر والطلبات.
- تغييرات سابقة على معالج إنشاء النشاط ولوحة ربط المالك موجودة في `60f1d78` و`3890e8a` و`7897c97` و`3323667`.

### نتائج الجودة المثبتة وحدودها

- أحدث Quality job مكتمل ومتحقق منه على SHA `0f2630b1e106320b4e7ce758f23e6a6ab89ce1f1` هو run `44845473525`. انتهى Quality job بالنجاح: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest وnpm audit للإنتاج عند high وKnip وjscpd.
- في التشغيل نفسه: Vitest اجتاز 37 ملف اختبار و234 اختبارًا. فحص npm كان `--omit=dev --audit-level=high` فقط؛ لا يعني خلو تبعيات التطوير أو advisories الأقل من high.
- فحص Prettier الشامل في التشغيل `44845253748` أبلغ عن **171 ملفًا** غير منسق، والعداد المصحح في Workflow سجّل العدد نفسه. هذا دين تنسيق تاريخي معلن؛ فحص الملفات المتغيرة ما زال حاجبًا ونجاحه لا يعني أن جميع الملفات القديمة نظيفة.
- التشغيل `44845473525` ككل انتهى بالفشل لأن وظيفة `rls-tests` توقفت عند شرط `SUPABASE_DB_URL` الفارغ. لم يبدأ Supabase CLI أو pgTAP أو تطبيق migrations أو RLS audit؛ هذا ليس فشل اختبار RLS، فالاختبار لم يُنفّذ.
- **مهم:** آخر commit `91cd994` لا توجد له بعد Check Runs من GitHub Actions. ظهرت أربع Check Suites لتكاملات Supabase/Claude/Vercel/Sentry بحالة queued فقط؛ لا تعتبر هذا دليلًا على اجتياز Quality Gate. يجب انتظار تشغيل مرتبط بالـSHA نفسه قبل اعتماد تعديل بطاقة النشاط.
- محاولات تحديث عداد Prettier السابقة التي أفسدت YAML تم إصلاحها بإعادة بناء Workflow من نسخة سليمة، ثم تصحيح عداد ANSI. لا ترجع إلى commits المحاولة الفاشلة `14fe9d8` و`4db2d7a` و`2553d68` و`14fe9d8` كنسخة Workflow مرجعية.
- Dependabot PR `#42` لتحديث `supabase/setup-cli` من 3.0.1 إلى 3.2.0 لم يُدمج؛ راجع diff وCI قبل قرار منفصل.

### Supabase وVercel والأمان

- لا توجد قاعدة اختبار مستقلة. مشروع Supabase الوحيد الظاهر في الاتصال هو EAH الإنتاجي؛ لذلك لا تشغّل DB/E2E التي تكتب بيانات، ولا seeder أو cleanup.
- `web/scripts/seed-qa-accounts.mjs` استُبدل بملف fail-closed لا ينفّذ أي اتصال أو كتابة، وأزيل أمر `qa:seed:accounts` من `package.json`. أوامر `test:e2e` و`test:e2e:ui` حُذفت محليًا، وWorkflow الـE2E يوقف التنفيذ قبل Checkout دون تحميل أي مفاتيح. لا تعِد هذه المسارات إلا بقرار مالك ومسار بديل لا ينشئ بيانات اصطناعية.
- المستودع Public. أزيلت بيانات اعتماد الاختبار الثابتة من النسخ الحالية، لكن Git history لم يُمحَ. تعامل مع كلمات المرور القديمة كأنها مكشوفة، وعلى المالك مراجعة الحسابات المرتبطة وتدوير/تعطيل بياناتها بعد تقييم الأثر.
- لم تُكتب أو تُحذف أي بيانات Supabase، ولم تُنفّذ migrations، ولم يحدث نشر أو تغيير Vercel في هذه الدفعة.

### الأعمال المفتوحة

1. تحقق من وجود Quality Gate run على SHA `91cd994`. لا تتابع تعديلات UI جديدة قبل معرفة نتيجة الفحص، أو سبب عدم إطلاقه.
2. أكمل تحديث أسماء الأدوار في `users-list.tsx` و`user-detail-actions.tsx` ورسائل Server Actions وreviews وorder modal، ملفًا واحدًا لكل patch. حافظ على role keys كما هي.
3. ملفات مثل `help/page.tsx` و`roadmap/page.tsx` و`menu-drawer.tsx` و`about/presentation/presentation-client.tsx` و`api/admin/export/route.ts` وملفات admin المحددة ضمن خط أساس Prettier؛ لا تغيّرها قبل أن يمر فحص التنسيق للملف المتغير.
4. خفّض دين Prettier الشامل من 171 ملفًا حتى الصفر على دفعات صغيرة؛ لا تُعطّل الفحص ولا تخفِ النتائج.
5. لا تنفذ أي Seed أو Cleanup أو E2E أو Migration أو Registry أو pgTAP على قاعدة EAH الأساسية. لا توجد QA مستقلة مؤكدة؛ تبقى هذه الاختبارات BLOCKED حتى اعتماد مشروع QA غير إنتاجي منفصل وتشغيل بواباته.
6. استكمل E2E على QA: إنشاء نشاط بلا مالك وبمالك اختياري، الصور والـrollback، المسودة والنشر، البحث والصفحة العامة وتجربة الهاتف.
7. راجع الأسرار التاريخية مع مالك المشروع. أعد تقييم Vercel بعد 2026-12-15 ولا تنشر قبل إغلاق بوابات الجودة والاختبار.

### بداية أي جلسة تالية

1. اقرأ AGENTS.md وCONSTITUTION.md وHANDOFF.md وQUALITY_GATES.md.
2. تحقق من آخر SHA على main وسجل commits والـworkflow runs الفعلية.
3. راجع الملفات المتأثرة كاملة وسياق callsites والاختبارات قبل كتابة الكود.
4. لا تنفذ أي كتابة أو اختبار قاعدة بيانات على EAH الأساسية؛ استخدم مشروع QA منفصلًا بعد موافقته واجتياز Backup/RLS/pgTAP. لا تنشر على أي مزود دون طلب صريح من المالك.
5. نفّذ الفحوص على SHA المراد اعتماده وسجل النتائج الحقيقية.
6. حدّث PROGRESS.md وERROR_REGISTER.md عند تغييرات الحالة.

---

> **⚠️ حالة حرجة (2026-11-15):** Vercel Paused حتى 15 ديسمبر (Free Tier CPU).
> **التطوير الآن:** العمل مباشرة على `main`، مع فحوص GitHub CI. **قبل الإطلاق:** راجع حالة Vercel والموارد بعد 2026-12-15؛ لا تنشر قبل التأكد من عودة الحساب.
> اقرأ `docs/DEV_WORKFLOW.md` قبل أي شيء.

---

1. واحدة واحدة — مراجعة كل خطوة
2. صفر تجاهل لأي مشكلة
3. Mobile-First (320-375px)
4. 2026/2027 — أحدث حلول
5. main فقط، مفيش فروع
6. قابلية التطوير

### التصميم
- عربي RTL كامل، Dark theme فقط
- الأدوار: الأدمن / البايع / المشتري
- التصنيفات: مطاعم/صيدليات/توصيل/أخرى

### الأمان
- phone/whatsapp ممنوع is_public=true
- Reveal flow فقط
- Secrets في Vercel env فقط
- 2FA إجباري
- Rotation كل 90 يوم

### الموارد
- Vercel Free: 100GB/6000 min
- لا push عشوائي
- لا npm install محلي
- Live edits عبر Vercel

### ما تم إزالته
- زر المشاركة من الفوتر
- رقم الإصدار
- كارت إيميل الدعم
- hexiel
- Demo data قبل الإطلاق

## 🏗️ Stack

| الطبقة | التقنية |
|---|---|
| Framework | Next.js 16.3 + React 19 |
| Styling | CSS Modules + Design Tokens |
| Backend | Supabase (Postgres+RLS) |
| Images | Cloudinary |
| Hosting | Vercel |
| Push | VAPID |

## 📁 Structure

- docs/ — Documentation
- web/app/ — Pages + API
- web/components/ — Components
- web/lib/ — Data + Utils
- web/supabase/tests/ — RLS tests
- AGENTS.md (root) — AI rules

## 📚 Critical Files

- docs/CONSTITUTION.md — الدستور
- docs/BRAIN.md — Quick understanding
- docs/HANDOFF.md — هذا الملف
- docs/TEST_ENVIRONMENT.md — Test accounts
- docs/LAUNCH_CHECKLIST.md — Pre-launch
- docs/LAUNCH_DAY_RUNBOOK.md — Day-of
- docs/DESIGN_TOKENS.md — Tokens
- docs/ERROR_REGISTER.md — Errors
- docs/LESSONS.md — Lessons
- docs/PROGRESS.md — Progress

## ✅ Done

### Security
- 16/16 verification passed
- Standing System (Cockpit+Autopilot+can_interact)
- Contact privacy (CHECK+trigger)
- RLS 15/15
- find_by_phone locked

### Monitoring
- /admin/health: 13 checks + 3 auto-fixes
- Launch Readiness (gauge)
- Verify Launch (16 via UI)
- API endpoint

### Design
- 39 design tokens
- 138 module.css converted
- EmptyState (4 variants × 28 pages)
- Trust Bar
- Error boundaries
- Unified Header
- Sidebars removed

### Systems
- Business Completeness (15 criteria)
- Completeness Panel + Badge
- Branch auto-create
- SEO (metadata+JSON-LD)

### Testing
- 273 tests passing

### Documentation
- 15+ MD files comprehensive

## ⏳ Not Completed

### Before Launch (T-7)
- [ ] cleanup.sql (remove demo)
- [ ] 3+ real businesses (≥85%)
- [ ] 2+ real merchants
- [ ] 1+ real offer
- [ ] Domain purchase+link
- [ ] Secrets rotation
- [ ] Facebook + WhatsApp

### After Launch
- [ ] Key rotation 90d
- [ ] 10 user interviews
- [ ] Expansion to other cities

## 🔑 Test Accounts

لا تُخزَّن كلمات مرور أو بيانات دخول اختبار داخل المستودع. تُدار حسابات QA في مدير أسرار بيئة الاختبار المعزولة فقط، ولا يُعاد استخدام بيانات اعتماد الإنتاج.

## 🚀 Workflow

### Start new chat with:
اقرأ docs/HANDOFF.md + CONSTITUTION + AGENTS.md + آخر PROGRESS

### Before any change:
cd ~/EAH && git status && git pull origin main && git log -5

### During work:
- العمل على `main` مباشرة وفق الحالة التشغيلية المعتمدة أعلاه
- خطوة واحدة في كل مرة ومراجعة diff بعد كل تغيير
- لا كتابة على Supabase الإنتاجي
- اختبارات DB على QA معزولة فقط
- لا تفترض أن push سيؤدي إلى نشر Vercel أثناء فترة الإيقاف

### After commit:
- تحقق من SHA وحالة GitHub Actions على نفس commit
- لا تطلب نشر Vercel أو تغيّر إعداداته قبل انتهاء الإيقاف ومراجعة الجودة

## ⚠️ Warnings

### ❌ لا تفعل
- git push --force
- تعديل migrations قديمة
- حذف .env.local بدون backup
- npm install كامل
- npm run build محليًا
- push عشوائي

### 🟡 احترس
- Next.js 16 features جديدة
- React 19 compat
- Supabase RLS على أي جدول جديد
- Vercel builds cost (1-2 min each)

### 🟢 آمن
- components جديدة
- pages جديدة (مع loading/error)
- migrations جديدة
- tests جديدة
- UI improvements (بـ tokens)

## 📊 Launch Criteria

| المعيار | الهدف | الحالي |
|---|---|---|
| Verify Launch | 16/16 | ✅ |
| Readiness | ≥90% | ~78% |
| Real Businesses | ≥3 | ❌ 0 |
| Demo Data | 0 | ❌ 3 |
| Tests | 273/273 | ✅ |
| RLS | 15/15 | ✅ |
| Secrets Rotated | 90d | ❌ |
| Domain | Ready | ❌ |

## 🎯 Priorities (Next Sessions)

### Session 1
1. اقرأ HANDOFF+CONSTITUTION+PROGRESS
2. جهّز بيئة QA معزولة ومعتمدة قبل أي بيانات اختبار
3. اختبر إنشاء نشاط تجريبي بلا مالك ومع مالك اختياري
4. اختبر logo+cover+hours ثم النشر والبحث والصفحة العامة على QA فقط

### Session 2
1. أضف 2-3 أنشطة
2. تحقق من Badges في /admin/businesses
3. جرب كشف رقم كعميل

### Session 3
1. cleanup.sql (مسح demo)
2. تحقق من Readiness ≥90%
3. Secrets rotation
4. Domain setup

### Session 4 — Launch Day
اتبع docs/LAUNCH_DAY_RUNBOOK.md

## 🛠️ URLs

- Vercel: vercel.com/dashboard
- Supabase: supabase.com/dashboard/project/npmpiivmdksdirrumbmt
- GitHub: github.com/NExB7R/EAH
- Cloudinary: cloudinary.com/console

## 🎁 النجاح vs الفشل

### ✅ ينجح
1. اقرأ قبل ما تكتب
2. اختبر قبل push
3. سجّل كل درس
4. git status clean
5. commits صغيرة

### ❌ يفشل
1. التخمين
2. تجاهل warnings
3. تعديل بدون قراءة
4. commits كبيرة
5. push بدون اختبار

---

**✅ جاهز — ابدأ الشات الجديد بـ:**
اقرأ docs/HANDOFF.md + CONSTITUTION + AGENTS.md

---

## 🚨 قواعد تقنية صارمة

### ⛔ Hard NOs

| ممنوع | السبب |
|---|---|
| `npm run build` محليًا | SIGILL على الجهاز |
| `npm test` (كامل) | بطيء. استخدم `npx vitest run <file>` |
| `nano` | بيعلق الترمنال |
| heredoc > 50 سطر | بيتقطع. قسّم أجزاء |
| خطوط Poppins/Inter/Roboto | خطوط EAH: Tajawal + Cairo |
| `git push --force` | يمسح شغل |
| تعديل migrations قديمة | اعمل جديدة |

### 🔒 RPCs محمية (service_role فقط)

- `get_multi_account_ips`: REVOKED من PUBLIC + anon + authenticated
- `find_by_phone`: REVOKED من anon/authenticated (service بعد rate-limit)
- `is_phone_registered`: service_role فقط
- `can_interact`: authenticated (للتحقق من standing)
- `check_trigger_status`: يستهلكه فحص الصحة عبر `service_role` من الخادم؛ PR #59 يقترح إلغاء EXECUTE من anon/authenticated بعد اختبار QA (لم يطبق بعد)

### 🎨 قواعد التصميم

- خطوط: Tajawal + Cairo + Great Vibes فقط
- Dark theme فقط، لا light mode
- RTL كامل: `dir="rtl"` على html
- Design tokens: `var(--purple-2-20)` بدل rgba يدوي
- Mobile-first: ابدأ من 320px

### 🗄️ قواعد Database

- RLS إجباري على أي جدول جديد
- service_role في Server Actions فقط
- Demo/QA fixtures تبدأ بـ `demo-` أو `qa-test-` أو البادئة التاريخية `eah-qa-test-`؛ هذه العلامات ليست تصريحًا بالحذف
- CHECK constraints للحقول الحساسة
- Triggers لازم تتحقق من أعمدة الجدول

### ⚙️ Vercel

- كل push = 1-2 build min
- `npm ci` على Vercel يحتاج package-lock متزامن
- Build fail = rollback فوري
- Env vars في Dashboard فقط

### 🧪 Testing

- `npx vitest run <file>` فقط
- RLS tests في web/supabase/tests/
- E2E في web/e2e/ (Playwright على CI)

### 📝 التوثيق

- كل درس → docs/LESSONS.md
- كل خطأ → docs/ERROR_REGISTER.md
- كل تغيير → docs/PROGRESS.md
- كل قرار → docs/CONSTITUTION.md

### 2. افحص الحالة

cd ~/EAH
git status
git log -5
cd web
npx tsc --noEmit
cd ~/EAH

### 3. الأولوية الحالية
المالك يضيف أول نشاط حقيقي من /admin/businesses/new

### 4. دورك
- تابع خطوة بخطوة
- ساعد في logo/cover/hours
- تحقق من النسبة بعد كل خطوة
- سجّل المشاكل في ERROR_REGISTER

**✅ جاهز — ابدأ الشات الجديد بـ "اقرأ docs/HANDOFF.md"**

## Vercel guard and workflow audit — 2026-12-13

- web/vercel.json locks were added 5 Dec, but the last Vercel Deployment is 14 Nov. The guard is not yet empirically verified. Dashboard Root Directory and Git auto-deploy switch remain unknown; verify Root Directory=web/ and auto-deploy/Deploy Hooks disabled before any post-unpause push/event. No test Deploy.
- Current main contains 7 daily Cron definitions including admin-health added 5 Dec; last deployment predates that Cron. Verify actual dashboard Cron list before approved Production rollout.
- Dependabot Monday 03:00 and CodeQL Monday 06:00 are scheduled; E2E, backup and dependency-remediation are manual-only. No manual workflow run. main is unprotected; no branch protection change made.


### QA database target guard — 19 December 2026

- New source: `web/scripts/verify-qa-db-target.mjs`; tests: `web/scripts/verify-qa-db-target.test.mjs`.
- The guard checks direct and Session Pooler connection identities against `EAH_QA_ALLOWED_PROJECT_REF`, rejects production and mismatched hosts, and does not log secrets.
- Eight no-network cases are part of the Quality Gate; no DB connection is opened by these unit tests.
- Commits: validator `904df56e100ee810e58741af1b5be774469a599a`, tests `a67d44359bfeb3bfe132b3d785368be67f200b2b`, workflow `c762802b6fb083cb069e482a9d089924f515eb24`.


## Handoff update — 19 December 2026

### Verified code-quality status

The Quality Gate completed successfully on source SHA `c762802b6fb083cb069e482a9d089924f515eb24` (run [50418148538](https://github.com/NExB7R/EAH/actions/runs/50418148538)). Current main after documentation-only follow-ups: `2f42aff43463e032b9b57719fe55807d1811ea99`.

- Build (webpack), TypeScript, ESLint (0 errors / 33 warnings), changed-file Prettier, Stylelint, fixture safety tests, DB-target validator tests, and all 859 unit tests across 147 files passed.
- npm audit reports 0 vulnerabilities across the full dependency tree and 0 production vulnerabilities; the dry-run proposed no dependency changes.
- Knip completed successfully. jscpd found 115 clone regions and 1,797 duplicated lines (1.90%). Whole-repository Prettier remains legacy debt in 435 files; changed-file formatting passes. These are explicit maintenance items, not hidden passes.
- CodeQL and Invariants passed on the same tested source SHA ([CodeQL](https://github.com/NExB7R/EAH/actions/runs/50418148494), [Invariants](https://github.com/NExB7R/EAH/actions/runs/50418148509)).

### Still blocking release

- RLS/pgTAP is **NOT RUN / NOT VERIFIED**. The QA schema is empty and a verified QA backup/restore drill plus a canonical clean-install schema baseline are still missing. Keep `EAH_RLS_TESTS_ENABLED` disabled until all those conditions are satisfied.
- Production contains unresolved privacy/write-boundary findings documented in the QA bootstrap report. Do not apply migrations to production without completed QA evidence and separate owner approval.
- Owner restriction: do not create any synthetic/disposable Supabase Auth accounts, test activities, fixture batches, or run account-creating Seeder/E2E flows. The top-level restriction in `docs/qa/README.md` supersedes older procedural sections. Use read-only checks and transaction-local JWT/pgTAP assertions with rollback only once the QA database is ready.
- No Vercel/Netlify deployment was created. Resolve commercial-plan eligibility and project settings before hosting changes.

## SQL migration inventory — 19 December 2026

A fresh complete recursive tree scan found 141 SQL migration-path files (111 in `docs/migrations/`, 30 in `web/supabase/migrations/`) and 34 SQL test files. The CI hardening allowlist has 46 files and is not a clean-install manifest.

Do not replay `docs/migrations/` wholesale: it mixes historical manual/data operations, fixed UUID writes, and guarded destructive DDL. The timestamped Supabase migrations also assume the pre-existing EAH schema and legacy objects. There is still no verified empty-database bootstrap. No database SQL was run during this inventory.

## Repository visibility security blocker — 19 December 2026

A fresh GitHub repository API read confirms `NExB7R/EAH` currently has `private: false` (public). This audit did not change repository visibility. The available GitHub connector in this session exposes repository reads and content changes, but no repository-settings/visibility mutation operation. Treat the public visibility as an explicit owner decision still requiring review: move to a private repository through GitHub Settings if the source, operational security notes, or staged vulnerability findings should not be public. Do not assume that the presence of `.env.example` alone proves secrets are absent; perform a dedicated secret-scanning review and rotate any credential ever committed to public history.

## Owner test-data lock and final CI — 19 December 2026

- Current `main`: `aa3ad6b6a4071510fe26f7f8e8a74123f3eb39a2` (docs-only follow-up). Latest code-bearing SHA tested: `6c7ffe85a51bcfc1d0db3503763d6e62315f3800`.
- Quality Gate [50420544570](https://github.com/NExB7R/EAH/actions/runs/50420544570), CodeQL [50420544600](https://github.com/NExB7R/EAH/actions/runs/50420544600), Invariants [50420544521](https://github.com/NExB7R/EAH/actions/runs/50420544521), and Context Map [50420544533](https://github.com/NExB7R/EAH/actions/runs/50420544533) completed successfully on the tested code SHA.
- Results: webpack build passed; QA policy tests **55/55**; QA DB project guard **8/8**; Vitest **859/859** across 147 files; full and production npm audit reported zero vulnerabilities; Knip and jscpd passed.
- Owner prohibition is enforced in code: the account seeder and fixture-cleanup entrypoints are fail-closed stubs; `qa:seed:accounts`, `qa:fixtures`, `test:e2e`, and `test:e2e:ui` npm scripts are removed. Manual E2E workflow is a stop-only job with no Checkout, Supabase secrets, or bypass variables.
- Twelve historical SQL seed/cleanup/registry files under `docs/seeds/` and `docs/qa/` contain only a `DO ... RAISE EXCEPTION` block; original content is retained only in Git history. QA tests verify that these 12 files contain no DML/DDL writes.
- RLS/pgTAP is **NOT RUN / NOT VERIFIED**; QA backup/restore and canonical clean-install schema baseline are absent. Do not run migrations or DB changes until those prerequisites and separate approval exist.
- No fake Auth users, activities, fixtures, SQL execution, production changes, or hosting deployments were made. Repository visibility remains Public; owner review and a full Git-history secret scan remain required.

## Final verified checkpoint — 19 December 2026 (source SHA 1d4dde4)

- Current verified source SHA: `1d4dde4b4fb88c185e0b36d81e1c6b25c49e4213`.
- Quality Gate [50426413456](https://github.com/NExB7R/EAH/actions/runs/50426413456): **SUCCESS**. Webpack Build, TypeScript, ESLint, changed-file Prettier, Stylelint, QA safety, DB target guard, Unit Tests, production npm audit, Knip, jscpd, and final report all passed.
- Test counts: QA safety **60/60**; QA database-target guard **8/8**; Vitest **859/859 across 147 files**. Full and production npm audits: **0 vulnerabilities**.
- Other checks on the same SHA: CodeQL [50426413420](https://github.com/NExB7R/EAH/actions/runs/50426413420) **SUCCESS**; Invariants [50426413401](https://github.com/NExB7R/EAH/actions/runs/50426413401) **SUCCESS**; full Git-history secret scan [50426413441](https://github.com/NExB7R/EAH/actions/runs/50426413441) **SUCCESS**; public no-database UI Smoke [50426413465](https://github.com/NExB7R/EAH/actions/runs/50426413465) **SUCCESS**.
- Gitleaks scanned **4,650 commits / 13.29 MB** and reported **no leaks found**. Four exact historical 2FA unit-test fingerprints are allowlisted in `.gitleaksignore`; current tests generate keys in memory and tests enforce the four-entry, no-wildcard scope.
- Maintenance debt is explicit: ESLint **0 errors / 33 warnings**; repository-wide Prettier baseline **437 legacy files** (informational; changed-file Prettier passes); jscpd **115 clones / 1,797 duplicated lines (1.90%)**. The new public Smoke Playwright config is formatted and not part of the baseline debt.
- Owner policy remains enforced: no synthetic Auth users, activities, offers, fixture batches, Seeder, Cleanup, or account-based E2E. Local E2E commands are removed, the full Playwright config is fail-closed, and public Smoke runs only against a closed local Supabase port with placeholder keys. Twelve historical SQL seed/cleanup/registry files now raise an exception only; tests verify they contain no DML/DDL.
- Database security remains **NOT RUN / NOT VERIFIED**. The isolated QA project is still not initialized with an approved schema baseline and has no verified Backup/Restore exercise. Production privacy/write-boundary findings have not been remediated; no database changes were made.
- Repository visibility remains Public (`private: false`); owner review in GitHub Settings is still required. No Vercel/Netlify deployment was created.
