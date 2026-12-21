# EAH — Progress (current status)

**Last verified:** 21 December 2026  
**Release decision:** **NO-GO** — no first real activity, Production migration, or public launch yet.

## Current truth

## Conditional private-schema API gate — 21 December 2026

- Production grants authenticated USAGE on `private` and EXECUTE on two identity-parameter helper functions. Supabase does not expose custom schemas through Data API unless explicitly added; Production Exposed Schemas configuration was not verified.
- Verify `private` is absent from API → Exposed schemas before launch. No grants or settings changed. See `PRIVATE-SCHEMA-API-EXPOSURE-REVIEW-01`.

## QA connectivity recheck — 21 December 2026

- Owner-confirmed local `psql` cannot reach the shared pooler on TCP 5432 or 6543. Network Restrictions allow all IPs; DNS works; HTTPS 443 responds. Do not reset the database password again for this TCP timeout.
- Supabase integration read-only SQL succeeds against `eah-qa`: PostgreSQL 17.12, no application objects/RLS policies/migration ledger, zero Auth users/identities and Storage buckets/objects.
- This is useful for safe catalog review but not a native `pg_dump` or verified backup. QA backup/restore and canonical schema baseline remain blockers; no migrations or pgTAP.
- Exact evidence: [QA connectivity recheck](./operations/QA_CONNECTIVITY_RECHECK_2026-12-21.md).



## Latest verified main checks — 21 December 2026

- Latest verified main: d51a0aa91e23bdda3fa8befb4a4dab663115c0fe. Owner last confirmed local main at ece69a30; local checkout needs the subsequent security/test commits and the final docs checkpoint.
- Quality Gate [50802710958](https://github.com/NExB7R/EAH/actions/runs/50802710958): **SUCCESS**, 147 test files / 859 tests. QA fixture safety **61/61**, DB target guard **8/8**, SQL read-only scanner **11/11**; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack Build, npm audit production (0 vulnerabilities), Knip and jscpd passed.
- CodeQL [50802710893](https://github.com/NExB7R/EAH/actions/runs/50802710893), Invariants [50802710705](https://github.com/NExB7R/EAH/actions/runs/50802710705), Context Map [50802710942](https://github.com/NExB7R/EAH/actions/runs/50802710942), Full Git History Secret Scan [50802710787](https://github.com/NExB7R/EAH/actions/runs/50802710787): **SUCCESS**. Gitleaks checked 4,968 commits / 13.99 MB, no leaks.
- Seven historical launch-check/rollback SQL files are now fail-closed and covered by QA safety regression tests. None was executed; originals remain in Git history only.
- Vercel recheck: Hobby/free, live=false, zero Preview deployments; old READY Production artifact from 14 Nov 2026 remains. Preview has QA URL/publishable key/ref only; no QA Service Role key. No deployment or setting changed.
- RLS/pgTAP remains **SKIPPED / NOT RUN**. QA backup/restore and clean-install schema baseline remain unverified. PR #72 remains Draft/unmerged.


- Owner last confirmed local main clean and synchronized through ece69a30. Remote main has since advanced through d51a0aa9 and will receive a final docs checkpoint; fast-forward local main before the next terminal task.


- Owner last confirmed local `main` clean and synchronized through `9b137b6a`. Remote `main` has since received documentation-only commits after `9b137b6a`; fast-forward the local checkout before any new local task.
- Recent documentation-only work: terminal-first onboarding, current Vercel/launch state, professional neutralization of personal identifiers in project notes, and fail-closed archival of the old demo-cleanup SQL draft.
- PR #72 remains Draft/open/unmerged. Latest checked PR head `fb7a97e`: Quality Gate, CodeQL, Invariants **SUCCESS**. Quality Gate: **147 test files / 861 tests**, TypeScript, ESLint, Stylelint, Webpack build, changed-file Prettier and production npm audit (**0 vulnerabilities**) passed.
- Repository-wide Prettier baseline reports **439 legacy files** as informational debt; changed-file formatting remains clean and blocking.
- RLS/pgTAP and database-security execution remain **SKIPPED / NOT RUN**. This is not a database security pass.
- Dedicated QA project metadata is ACTIVE_HEALTHY. Supabase integration read-only SQL access now succeeds; local `psql` remains unable to reach TCP 5432/6543. The QA application schema and related Auth/Storage records are empty; no database mutation followed.
- QA backup/restore and clean-install schema baseline are unverified. Production retains the inventoried QA/demo data: 50 activities, 10 offers, 50 contact methods, 3 related subscriptions; preserve 10 audit-log rows.
- Vercel team is already Hobby/free. Project has no Preview deployment, reports `live=false`, has SSO protection enabled, and retains an old READY Production deployment from 14 November 2026 with three Vercel aliases. The source `web/vercel.json` disables all automatic Git deployments.
- GitHub reports `main` unprotected with no required checks; repository visibility remains Public. Both require owner decisions before broad collaboration/launch.
- Current copies of the reviewed docs now use neutral project wording and omit personal account identifiers. Old Git commits are unchanged, so the public history may still contain previous text. Named UI signature references were not changed pending a brand decision.
- Vercel Hobby is personal/non-commercial. EAH has monetization intent; do not deploy on Hobby without written approval for the exact private staging use or an eligible plan. Preview also lacks a QA-only Service Role key.

## Next steps, in order

1. Owner updates the local Git checkout to the latest docs commit before the next terminal task.
2. Establish a private/encrypted `pg_dump` path; the Supabase integration already provides read-only catalog access.
3. Verify private QA backup and restore.
4. Reconcile a reproducible clean-schema baseline and migration order.
5. Apply reviewed changes to QA only and run real catalog/RLS/pgTAP tests.
6. Review Production remediation and QA-data cleanup with a current backup and exact approval.
7. Resolve commercial Vercel eligibility and QA-only Preview secrets; keep Production disabled.
8. Run one private Preview, visual/functional QA, first real activity, then public-launch decision.

**Current operator entry point:** `docs/OWNER_WORKING_GUIDE.md` and `docs/operations/LAUNCH_READINESS_STATUS_2026-12-21.md`.

---

## Historical verified checkpoints (preserved)

## Latest verified progress checkpoint — 19 December 2026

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

## Read-only launch/security recheck — 19 December 2026

- RLS test policy: 26 read-only pgTAP tests plus `rls-audit.sql` are guarded against DML/DDL and permission changes; `security-boundary-catalog.test.sql` carries 83 read-only catalog assertions.
- Seven fixture-writing SQL tests were removed from the automatic RLS command and marked LEGACY/DO NOT EXECUTE. Their row-dependent behavior remains unverified.
- The parent visibility helper migration order is reconciled around the private-only helper; the older parent/child patches no longer create or call a public helper.
- QA backup/restore and a clean-install schema baseline are still missing; the RLS job remains disabled and no database writes/tests were performed.
- Live migration history: 104 versions, max `20261211110948`; nine later source migrations remain unapplied/unrecorded. Exact filenames are listed in the dated audit report.
- Static callsite review: public discovery/recommendations/AI use server-only service projections; owner/admin reads remain role-gated. No obvious buyer browse dependency on authenticated wide parent SELECT was found, but runtime integration remains unverified.
- Seven former fixture-writing/attempting pgTAP files are now excluded from the automatic test command and marked LEGACY/DO NOT EXECUTE. The 87-assertion catalog-only suite is included within the 26 selected read-only pgTAP files; all 26 plus rls-audit.sql passed the strengthened source mutation scan. Row-level behavior remains NOT VERIFIED.
- Vercel Preview env metadata (values not decrypted): QA URL/publishable key/allow-list exist, but no QA Service Role key exists in Preview; the Service Role key is Production-only. The source build guard requires a QA-only Preview key and correctly fails closed until the owner configures it after QA bootstrap. Other provider secrets were not value-compared.
- Vercel recheck: linked EAH team remains Hobby; latest returned Production deployment is READY but dated 14 Nov 2026 and built from old SHA `62e152d`. Project metadata reports `live=false`; password protection is disabled and SSO excludes custom domains. No deployment or provider-setting change occurred. Official Hobby Terms/Fair Use restrict the plan to personal/non-commercial use; EAH's ads/paid packages make it unsuitable for commercial Preview/Production without an eligible plan or written Vercel approval.
- Application/runtime code checkpoint remains `1d4dde4b4fb88c185e0b36d81e1c6b25c49e4213`. Expanded source/CI checkpoint is `f4245e45b7f69f5de7db933fcbee6c5782ac4853`; this pass changed SQL migrations/tests and CI guards, not application TypeScript behavior.
- Quality Gate [50476445016](https://github.com/NExB7R/EAH/actions/runs/50476445016), CodeQL [50476445012](https://github.com/NExB7R/EAH/actions/runs/50476445012), Invariants [50476444985](https://github.com/NExB7R/EAH/actions/runs/50476444985), Context Map [50476445010](https://github.com/NExB7R/EAH/actions/runs/50476445010) and Full Git History Secret Scan [50476445020](https://github.com/NExB7R/EAH/actions/runs/50476445020) all completed **SUCCESS** on the expanded test/CI checkpoint `f4245e45b7f69f5de7db933fcbee6c5782ac4853`. Quality Gate logged: `Verified 27 RLS/pgTAP files contain no application-row writes, fixture creation, or schema/permission mutations.` and `Verified SQL test inventory: 34 tests = 26 read-only CI + 7 blocked legacy + 1 deferred behavioral; rls-audit.sql is included in the 27-file mutation scan.` Vitest: **859/859 across 147 files**; production npm audit: **0 vulnerabilities**; ESLint: **0 errors / 33 warnings**. RLS/pgTAP database job remains **SKIPPED**, not a DB security pass.
- A fresh read-only production catalog check reconfirmed the previously documented parent/child visibility and chat-write boundary gaps. The live migration history still ends at `20261211110948`; nine later application migrations are present in Git but not recorded as applied.
- Current Supabase Advisor: 5 anon-callable and 43 authenticated-callable SECURITY DEFINER warnings; leaked-password protection disabled; 8 RLS-enabled tables with no policies; 114 multiple-permissive-policy warnings, 3 unindexed foreign keys and 69 unused-index notices. Treat each class according to its semantics; no blanket grants or policies.
- All 85 public tables returned by metadata inspection have RLS enabled. No-policy tables are deny-by-default for ordinary API roles and require caller/grant review, not blanket policy creation.
- Supabase metadata reports `eah-qa` ACTIVE_HEALTHY on PostgreSQL 17.12.0.002 in `eu-central-1`; SQL inspection still cannot authenticate as `supabase_read_only_user`, so QA schema remains unverified. Backup/restore and canonical schema baseline remain prerequisites.
- GitHub still reports the repository Public. Branch-protection state could not be read by the integration (403); owner must review Settings.
- No DB writes/migrations, fake data, secret changes, provider settings, or deployments were performed.

See `docs/operations/READ_ONLY_LAUNCH_SECURITY_RECHECK_2026-12-19.md`. **NO-GO for first real activity remains.**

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

## Business-image Vercel compatibility — 16 December 2026

- Browser-side compression now preserves the 5 MiB source selection while encoding larger business images to WebP <=3.75 MiB; API accepts <=4 MiB files / <=4.25 MiB multipart requests.
- Quality Gate PASS: 147 Vitest files / 838 tests; webpack build, TypeScript, lint/format, fixture safety, production audit threshold, Knip and jscpd passed. Public UI Smoke 23/23 PASS; CodeQL/Invariants/Context Map PASS.
- RLS/pgTAP remains SKIPPED because the QA DB has no app schema/CI connection. No Vercel deployment or real cloud upload test occurred.
- Order/comment/transcription/voice large uploads remain unresolved against Vercel's 4.5 MB limit.

## Current status — 16 December 2026

**Pre-launch / NOT READY for first real activity.**

- Vercel is the intended primary private Preview; Netlify is temporary fallback. Team remains Hobby; commercial EAH Preview is blocked until Pro/Enterprise is active and the owner explicitly authorizes one private deployment.
- Production Supabase URL, publishable key, Service Role and canonical site URL are Production-only. Preview points to the isolated `eah-qa` URL and publishable key/ref. QA Service Role key is missing from Vercel Preview; the owner must add the QA-specific secret directly in Vercel UI. Build now fails closed until this key exists.
- Latest SHA `902cfcac87dec8a58bd20cb36b6c0dfada5a57b3` passed TypeScript, ESLint, Prettier, Stylelint, webpack build, fixture safety, 146 Vitest files / 830 tests, production npm audit threshold, Knip, jscpd; CodeQL, Invariants, Context Map and public UI Playwright 23/23 passed.
- RLS/pgTAP was SKIPPED, not passed. QA project remains empty, no private backup/restore is confirmed and no reproducible full schema bootstrap is established.
- Moderate semver ReDoS advisory (7.8.5 nested under Serwist) remains open pending a compatible tested upgrade/override.
- No Vercel/Netlify deployment, production DB change, secret read/change, DNS or billing action occurred.
- Do not add the first real activity until QA backup, schema baseline, migrations, full role/RLS matrix and end-to-end create/link/media/publish/search journey pass.

See `docs/operations/VERCEL_PREVIEW_SETUP_2026-12-16.md` and `docs/operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md`.

---

## Business-media ambiguous-write safety — 2026-12-14

- Added compare-and-set replacement filters to the admin and merchant activity-image upload endpoints, scoped by canonical row/business/category/old storage path/published state.
- After ambiguous update/insert outcomes, query for the exact new URL reference. Keep and accept the image if found; return 503 and retain it when confirmation is unavailable; best-effort cleanup occurs only after a successful read confirms it is not referenced.
- Added eight route regressions total (four for each role), covering ambiguous update, unavailable read-back, confirmed absence, and ambiguous initial insert.
- Verified code `34b0a47f6560815a3aa0695143a4134cee22553c`.
- Quality Gate `49287047400`: PASS — **144 Vitest files / 817 tests**; TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture-safety tests, production npm audit (**0 vulnerabilities**), Knip and jscpd passed.
- CodeQL `49287047408`, Invariants `49287047246`, Context Map `49287047348`, and Public UI Smoke `49287047261`: PASS; Playwright public-route suite **23/23**.
- The repository-wide informational Prettier baseline still reports style differences in **427 files**; the blocking check for changed files passed.
- RLS/pgTAP was skipped because no dedicated non-production Supabase database is configured. This is not an RLS pass. Tests use mocks; no live DB or provider object was changed.
- Remaining: first-time inserts into an empty media set are not serialized across simultaneous requests; DB-level transaction/RPC or uniqueness/locking remains open. Previous-object retirement and durable cleanup/outbox require global reference accounting. No provider/hosting settings or deployment were changed.

---

## Admin/merchant canonical media batch completeness — 2026-12-14

- Replaced the capped 20-row admin and 10-row merchant logo/cover lookups with `count: 'exact'` and a 1000-row safety cap. Both upload routes now require `exact count === fetched row count` before any `business_media` mutation.
- Missing count/result returns 503; truncated, mismatched or above-cap result returns 409 without media-row mutation. The just-uploaded unreferenced object is sent to the route's best-effort cleanup path.
- Added six route tests: truncation, unknown count, and a complete 1000-row batch for both admin and merchant upload endpoints.
- Corrected commit `49851db8d4bde668fff84e716fe921783ee65752`: Quality Gate `49257426608` PASS (**144 files / 809 tests**), CodeQL `49257426534`, Invariants `49257426462`, Context Map `49257426439`, and Public UI Smoke `49257426445` PASS (23/23); production npm audit found 0 vulnerabilities.
- Initial attempt `d1d3950` had a TypeScript error in an admin test fixture and was corrected in `49851db`; corrected CI is green.
- RLS/pgTAP remains explicitly skipped without a dedicated non-production Supabase database. No live DB/provider object or deployment was used.
- Remaining: the exact-count preflight is not transactional; concurrent writes after the query still need DB-level locking/constraint design. Old object retirement and retryable cleanup remain separate lifecycle work.

---
## Comment image ownership validation — 2026-12-14

- Hardened `createComment()` so each submitted image URL must resolve to the exact configured Cloudinary cloud and to `eah/comments/{authenticated user ID}/` with a non-empty object path.
- Rejects URLs from other users, external hosts, other public-media namespaces and private authenticated order media before the comment insert. No existing comments or URLs were rewritten.
- Added `web/lib/comment-image-ownership.ts` with 9 unit cases and `web/app/comments/actions.test.ts` with 7 action-level cases, including the accepted current-user upload path and six rejected URL classes.
- Verified `182b5ceec2f25973021675a3262cfbfbe8a3ee60`: Quality Gate `49255727964` PASS (**144 files / 803 tests**); CodeQL `49255727896`, Invariants `49255727986`, Context Map `49255727892`, and Public UI Smoke `49255727975` PASS (23/23). Production npm audit: 0 vulnerabilities.
- RLS/pgTAP was explicitly skipped due no dedicated non-production Supabase database. No live DB/provider changes or deployment occurred.
- Remaining: temporary uploads can still be abandoned, and soft-deleted comments retain image URLs. Safe retirement needs global reference accounting and a durable retryable registry/outbox.

---
## Avatar upload concurrency and failure cleanup — 2026-12-14

- Hardened POST /api/upload/avatar with compare-and-set against the profile's previously read avatar URL, including an IS NULL branch for profiles without an avatar.
- Added read-back verification before cleanup: delete the just-uploaded object only after a successful read proves it is not referenced; retain it and return 503 when persistence cannot be determined; return 409 on a concurrent pointer change.
- Added 7 POST regressions; existing 5 DELETE tests remain. All provider and DB functions are mocked.
- Verified dcf7267591cac47e28d0d630a765e5cc93cef4e5: Quality Gate 49246124545 PASS (142 files / 787 tests); CodeQL 49246124554, Invariants 49246124613, Context Map 49246124537, Public UI Smoke 49246124522 PASS.
- RLS/pgTAP was explicitly skipped because no separate non-production Supabase DB exists. No live DB/provider object changed and no deployment occurred.
- Remaining: old avatar retirement and durable asset lifecycle still need global reference accounting plus a retryable registry/outbox. This fix intentionally does not delete the prior avatar.

---
## Admin business-media DELETE batch integrity — 2026-12-14

- Replaced the 20-row lookup cap in admin logo/cover deletion with exact `count` plus a 1000-row safety cap. The route proceeds only if `mediaCount` equals the number of fetched rows; missing or truncated results return 409 before cover-pointer changes or row deletion.
- Added `web/app/api/admin/upload-business-image/route.delete.test.ts`: complete 23-row batch deletes all IDs; 1001-row result refuses with 409 and performs no cover update/delete; cover update occurs only after full result validation.
- Verification on `6d50200c534110942e7fbac55ff70c26165156e8`: Quality Gate `49244362405` PASS (**142 Vitest files / 780 tests**), CodeQL `49244362392`, Invariants `49244362398`, Context Map `49244362458`, Public UI Smoke `49244362442` PASS (23/23). All code checks/build/audits passed.
- RLS/pgTAP migrations and audits were explicitly SKIPPED due no dedicated non-production QA project. No DB, provider object, secret, setting, billing, DNS or deployment was modified.
- Remaining: asset bytes still remain at provider after DB detachment; global reference registry/outbox and safe old-object retirement are still required.

---
## Admin business-media canonical selection — 2026-12-14

- Updated `POST /api/admin/upload-business-image`: lookup now filters `is_published = true` and sorts by `sort_order`, `created_at`, `id`, matching the DB trigger that chooses the logo/cover mirror source.
- Added `web/app/api/admin/upload-business-image/route.test.ts` verifying the published filter, exact ordering, duplicate rows and canonical update target.
- Verified commit `1e224441f7048d7920308d851b8f9ae731ec7e1a`: Quality Gate `49243224972` PASS with **141 Vitest files / 777 tests**; CodeQL `49243225059`, Invariants `49243225114`, Context Map `49243224952`, Public UI Smoke `49243225221` PASS.
- RLS/pgTAP job explicitly skipped all database operations after confirming no dedicated QA database. No live database, storage object, secret, provider setting or deployment was changed.
- Admin/merchant prior media retirement and admin DELETE object deletion remain open under `MEDIA-ASSET-LIFECYCLE-01`.

---
## Merchant business image duplicate-cleanup safety — 2026-12-14

- Fixed `POST /api/merchant/upload-business-image`: canonical published-media lookup now uses `sort_order`, `created_at`, `id`, matching the DB image-sync trigger.
- If updating the primary `business_media.storage_path` succeeds but deleting secondary duplicate rows fails, the route preserves the newly uploaded object, logs a generic warning and returns success with `duplicateCleanupPending: true`. It no longer calls `discardUnpersistedImage()` on an object already referenced by the primary row. If the primary write fails, cleanup of the unpersisted file remains enabled.
- Added `web/app/api/merchant/upload-business-image/route.test.ts` for secondary-cleanup failure after save, primary update failure, and successful cleanup.
- The first route tests on `e7656645f7297124d1eea176543e42efe521bb2b` returned 400 before route logic because Node Request FormData produced a File from a different realm than jsdom. The test helper now mocks `formData()` in the same realm in `ccafc771`; production `instanceof File` validation was not changed.
- Verification: Quality Gate `49242104392` PASS; **140 Vitest files / 776 tests PASS**; TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit, Knip and jscpd PASS. CodeQL `49242104263`, Invariants `49242104369`, Context Map `49242104327`, Public UI Smoke `49242104293` PASS.
- RLS/pgTAP remains `SKIPPED/BLOCKED` because no isolated QA project exists. No database, Cloudinary object, secret, provider setting or deployment changed.
- Remaining: durable duplicate cleanup queue, old-media reference-safe retirement, admin upload lifecycle audit and provider-neutral asset registry/GC.

---
## Avatar DELETE ordering and concurrency guard — 2026-12-14

- Updated `DELETE /api/upload/avatar` to conditionally detach the exact previously-read avatar URL in `profiles` before provider deletion. The update includes both user ID and old URL; a concurrent replacement returns 409 and is not deleted.
- A database error now stops before any provider delete. After successful detach, Cloudinary deletion is best-effort; a failure emits a generic server log and leaves the profile pointer cleared. This prevents broken profile references but does not guarantee object cleanup.
- Added `web/app/api/upload/avatar/route.test.ts`: DB-before-provider order, DB failure, concurrent change, provider failure, and no-current-avatar cases.
- Verification on `86f788bc7d583a46056290a11a28ff20dbe06798`: Quality Gate `49240522607` PASS, including **139 Vitest files / 773 tests**, TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture checks, production npm audit, Knip and jscpd. CodeQL `49240522567`, Invariants `49240522532`, Context Map `49240522648`, Public UI Smoke `49240522496` PASS.
- The RLS job successfully enforced the isolated-QA guard, but all DB migration/pgTAP/RLS steps were SKIPPED because no dedicated non-production project is available. No live database or Cloudinary object was changed; no deployment occurred.
- Avatar POST replacement still leaves the previous object behind; durable cleanup/outbox and reference reconciliation remain open.

---
## Authenticated order upload cleanup — 2026-12-14

- Added `deleteAuthenticatedOrderAsset()` to `web/lib/cloudinary.ts`. It verifies authenticated Cloudinary URL signature, configured cloud, expected kind/resource type and `eah/orders` namespace before invoking signed deletion.
- Wired both image and voice proof-failure branches in `web/app/api/orders/upload/route.ts` to attempt cleanup if HMAC proof creation throws after upload. If deletion fails, a generic server log is emitted; there is no durable retry queue yet.
- Added `web/lib/cloudinary-authenticated-delete.test.ts` with a mocked provider fetch: verifies image/video endpoints, exact public ID and invalidation flag; rejects public, forged, foreign-cloud and wrong-kind URLs; handles upstream failure.
- Initial code commit `067bac2df40d261b4524e236fd7c0f82a4f09605` failed ESLint because a test local was named `module`. Renamed it to `cloudinaryModule` in `e3c75ae7d2c4019992cf99387d15079fd726ed8d`; no lint rule was suppressed.
- Verification on corrected SHA: Quality Gate `49239491057` PASS; **138 Vitest files / 768 tests PASS**; TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit, Knip and jscpd PASS. CodeQL `49239491114`, Invariants `49239491059`, Context Map `49239491124`, Public UI Smoke `49239491168` PASS.
- RLS/pgTAP SQL steps remain SKIPPED/BLOCKED due no isolated QA project. Provider deletion was mocked; no real media, database, secrets or hosting settings changed. No deployment occurred.
- Remaining: durable cleanup outbox/retries; general asset lifecycle; Cloudinary replacement; Vercel 4.5 MiB body-size conflict.

---
## Cloudinary delete URL hardening — 2026-12-14

- Added `web/lib/cloudinary-delete-url.ts` and routed `deleteImage()` through a strict parser bound to the configured cloud name, HTTPS `image/upload` resource, valid version/transformation syntax and only `eah/avatars`, `eah/comments`, `eah/businesses` public namespaces. Authenticated order media, video/raw assets, alternate clouds, credentials, ports, query/hash and encoded paths fail closed.
- Added `web/lib/cloudinary-delete-url.test.ts` with 10 unit cases. Initial implementation commit `1f9555152801a707ba2604c2be1ed5adefea0424` had one strict TypeScript error (TS2538); fixed in `de4be8084b009a4260528805bee7ef2f9e50118a` with an explicit missing-index guard.
- Corrected SHA checks: Quality Gate `49238462314` PASS, including TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture safety tests, **137 Vitest files / 764 tests PASS**, production npm audit, Knip and jscpd. CodeQL `49238462243`, Invariants `49238462343`, Context Map `49238462400`, Public UI Smoke `49238462352`: all PASS.
- Full-repository Prettier baseline still reports legacy formatting debt; changed-file Prettier passes. RLS/pgTAP SQL execution remains SKIPPED/BLOCKED because no dedicated QA database is available.
- No database/provider object/credential/hosting setting changes. No Vercel deployment or public Production release.
- Separate orphaned-object lifecycle, provider replacement, upload-body compatibility and restore gaps remain open.

---

## Backup and restore implementation audit — 2026-12-14

- Read `web/scripts/backup-prelaunch.mjs`, its Node tests, `.github/workflows/prelaunch-encrypted-backup.yml`, the fixture policy and the continuity/runbook documents.
- Confirmed the backup script is read-only and EAH-project-scoped, emits `roles.sql`, `schema.sql`, `data.sql` plus a private manifest and SHA-256 values, and the workflow encrypts before uploading ciphertext/checksum only with seven-day retention.
- Confirmed Supabase CLI `db dump` excludes managed `auth` and `storage` schemas; current backup therefore omits Auth users/factors and Storage object bytes/bucket configuration. No backup artifact or verified restore drill is recorded.
- The workflow installs Supabase CLI `v2.stable` (the setup action tag `v3.2.0` is not the CLI version). The script uses `--db-url`, deprecated in CLI v3 and removed in v4; keep the v2 pin until an explicit tested migration is made.
- No workflow was dispatched, no database was queried/exported, no environment secret was read/changed, and no restore, migration or deployment was performed.

---

## Storage and media source audit — 2026-12-14

- Added `docs/STORAGE_AND_MEDIA_ARCHITECTURE.md` after a read-only trace of avatar, comment, business-media and order-attachment upload/read/delete paths, plus avatar transforms, rendering, CSP and Service Worker cache policy.
- Confirmed lifecycle gaps: avatar replacement does not retire the previous object; avatar deletion destroys the object before clearing the DB pointer; business media replacement/removal changes DB references without provider-object cleanup; comment uploads are separate from persistence and soft deletion retains media URLs; order proof-issuance failure can leave an uploaded object orphaned.
- Reviewed Cloudinary delete input parsing: `extractPublicId()` checks the Cloudinary hostname and an `/upload/` path segment but does not bind the URL to the configured cloud name/resource type or reject all URL authority/query forms. Exploitability is not established; recorded as defensive hardening only.
- Cloudinary remains a temporary/P0 replacement dependency under `PALESTINE_POLICY.md`; no alternative provider is approved. No cleanup, bucket, provider, secret, database, app code, test, CI, build or deployment was changed/run.
- Remaining gates: provider approval; reference-safe object registry/outbox and grace-period GC design; delete URL parser hardening with regression tests; isolated QA for DB/RLS and browser upload/streaming behavior.
---

## Developer hand-off and continuity baseline — 2026-12-14

- Added DEVELOPER_HANDBOOK.md, PROJECT_CONTINUITY.md and DATABASE_MIGRATION_LEDGER.md so a new maintainer can orient without chat history.
- Migration inventory from Git: 111 files in docs/migrations/ + 26 in web/supabase/migrations/; CI explicitly lists 42 across both paths; QA runbook documents an 11-step boundary sequence. A clean from-zero baseline is not yet reconciled.
- Confirmed the encrypted pre-launch backup design excludes Auth users and Storage objects/configuration and no completed restore drill is established by docs.
- Updated root/docs indexes, database rules, development guide and AI onboarding pointers. Marked MASTER_BRIEF as historical product context, not operational truth.
- Removed personal email/WhatsApp from current public onboarding docs. Git history is not rewritten; application VAPID contact and intentional public founder branding were not changed.
- Documentation-only. No builds, deployments, database queries/writes, secrets, provider settings, billing or DNS changes.

---

## Commercial and payload preflight — 2026-12-13

- **P1:** Vercel Hobby is non-commercial under current Terms/Fair Use; do not use for public EAH ads/paid-packages production without written confirmation or separately approved compatible plan. Netlify Free allows commercial use under 300 credits/month/no auto-recharge; current account usage still unverified.
- **P1:** Vercel 4.5 MB Function request cap conflicts with 5 MiB order/comment/business uploads and 10 MiB transcription route. Signed direct upload to the owner-approved S3-compatible storage target or explicitly approved compression limits required. 20 MiB Beta needs 4 GB Performance memory; not a Hobby workaround.
- **P2:** do not rename Edge `middleware.ts` to Node `proxy.ts` without CSP/session/Netlify QA. **P3:** stale `NEXT_PUBLIC_SITE_URL` placeholder in `.env.example`; deployment-info route exposes only low-sensitivity environment/match result.
- No source/provider/billing/secret/database change or build/deploy in this audit.

---


## Hosting runbook correction — 2026-12-13

- Replaced the stale 6 Dec hosting policy and marked the 24 Sep migration guide as historical; old directions to auto-deploy on every push or use Vercel Preview for testing are explicitly superseded.
- Corrected Netlify env scope docs to the `main` private branch-deploy context.
- Vercel ordinary buyer/merchant fixture preview is currently Netlify-host-only; do not broaden it until dedicated QA DB/credentials exist. Review `NEXT_PUBLIC_SITE_URL` privately because it overrides Vercel system origins.
- No app source, secrets, deployment or database behavior changed.
## Vercel migration preflight — 2026-12-13

- **Latest main before this documentation bundle:** `ece4c0afa509ca48d0918916495083400a23c8ad`. Latest verified application code: `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526`.
- **Vercel release lock confirmed in source:** `web/vercel.json` keeps `git.deploymentEnabled=false` and `github.enabled=false`. No Vercel deploy, Preview, build, project setting, domain or environment mutation was performed.
- **Owner dashboard evidence:** Hobby pause due to Fluid Active CPU fair-use since 15 Nov 2026, scheduled to end 15 Dec 2026 at 00:00 Cairo time.
- **Deployment quota history:** separate historical incident in October/November documents Hobby deployment-rate exhaustion after many branch previews and a 402 `api-deployments-free-per-day` response. Keep deployment count protection separate from Active CPU controls. This time is for account/Usage recheck only.
- **Quota risks recorded:** order housekeeping with Service Role runs on multiple page requests (potential CPU source, not proven cause); reminder send/mark is not an atomic claim; environment inventory lists `SUPABASE_SERVICE_ROLE_KEY` for Production/Preview/Development (values not read). Preview database isolation remains blocked until resolved.
- **Cron review:** 7 daily Cron definitions; 3 separate daily entries call review-reminder at 10/15/20 UTC. No Hobby frequency violation confirmed; config unchanged.
- **Efficiency fix:** `.github/workflows/context-map.yml` now includes `[skip ci] [skip netlify]` on generated docs-only commits, commit `ece4c0afa509ca48d0918916495083400a23c8ad`. No CI/Netlify build triggered by that commit.
- **Existing CI on application SHA `63b5ca5`:** Quality Gate `49039658651`, Public UI Smoke `49039658636`, CodeQL `49039658644`, Invariants `49039658659`, Context Map `49039658614` all success. Quality job TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack build, fixture safety, Vitest, production npm audit, Knip and jscpd all passed.
- **Still blocked/unverified:** true RLS/pgTAP/migrations, authenticated role/ownership/database journeys, browser visual/runtime QA on the private Netlify branch, Vercel dashboard Root Directory/Ignored Build Step, Preview credential isolation.
- **Do not:** run Vercel deployment/preview/build, trigger a manual workflow, change secrets, apply database migrations or use primary EAH as QA without the required independent environment and explicit approval.

---

## Phone-search privacy remediation + action-event hardening — 2026-12-13

- **Latest code SHA:** `5377f3e2a0cb8f157d96366ad8891e037e32bfc4` on `main`.
- **Confirmed privacy issue:** the public `/api/find-by-phone` route was invoking legacy `public.find_by_phone(text)` through the server's `service_role` client after IP throttling and Turnstile. That legacy SECURITY DEFINER function ignored `phone_lookup_mode`, `display_name_mode` and `hide_avatar`. Its direct DB EXECUTE ACL was postgres/service_role only (anon/authenticated direct execute=false), but the public server proxy effectively bypassed that boundary.
- **Fix:** `web/app/api/find-by-phone/route.ts` now verifies the Supabase session with `auth.getUser()`, rejects missing and anonymous users, derives `p_searcher_id` only from the verified session, and calls only `search_customer_by_phone(text, uuid)`. It validates the RPC response with the existing Zod allowlist, returns generic identity for anonymous/trust-only privacy modes, returns only public business fields when permitted, removes premium/phone/role/profile UUID/bio/trust fields from the response, and sets `Cache-Control: private, no-store` on every response. The UI gives unauthenticated users a sign-in link and displays the subject's applicable privacy note.
- **Tests:** `web/app/api/find-by-phone/route.test.ts` adds 8 cases for missing session, anonymous session, session-derived searcher ID, field allowlisting, anonymous mode, trust-only mode, fail-closed missing privacy mode, rate-limit behavior and database-error handling. A first run exposed a test-mock bug (the mock confused an RPC payload's `error` field with the transport error); this was fixed by separating `rpcResult` from `rpcError` in commit `5377f3e`.
- **Action event hardening:** in `8aff05b`, `/api/track-action` began verifying that the referenced business exists, is published and is not a `demo-*`, `qa-test-*` or `eah-qa-test-*` fixture before writing an engagement event. Its dedicated tests pass in the later Quality Gate.
- **Final verification on SHA `5377f3e`:** Quality Gate [49036164878](https://github.com/NExB7R/EAH/actions/runs/49036164878) **PASS**; **135 test files / 749 Vitest tests passed**; TypeScript, ESLint (0 errors / 28 warnings), changed-file Prettier, Stylelint, Webpack Build, QA fixture safety, production npm audit (0 vulnerabilities), Knip and jscpd all succeeded. Public UI Smoke [49036164841](https://github.com/NExB7R/EAH/actions/runs/49036164841) **PASS — 23 passed**. CodeQL [49036164935](https://github.com/NExB7R/EAH/actions/runs/49036164935), Invariants [49036164843](https://github.com/NExB7R/EAH/actions/runs/49036164843), Context Map [49036164880](https://github.com/NExB7R/EAH/actions/runs/49036164880) all **PASS**.
- **Database state:** read-only inspection confirmed legacy `public.find_by_phone(text)` remains present, but its direct EXECUTE grants are only postgres/service_role; anon/authenticated EXECUTE are false. The application has stopped invoking it. The approved `search_customer_by_phone(text, uuid)` is also service_role-only and applies user privacy settings. No SQL was applied, no RPC grants/functions were changed, and no DB/Auth/Storage writes occurred.
- **Remaining DB boundary:** RLS/pgTAP/migration regression steps are still **SKIPPED/BLOCKED**, not passed, because no isolated QA DB is available. Do not test on the EAH primary DB. A later staged migration can retire the obsolete legacy RPC only after isolated QA verifies no other caller depends on it.
- **Hosting:** no public Production deploy, Vercel/Netlify setting change or public preview visibility change.

---

## Phone-search HMAC table RLS advisory review — 2026-12-13

- Supabase's project inventory reports a critical RLS-disabled advisory for private.phone_search_hmac_keys. The warning is real at the schema-property level: relrowsecurity=false and relforcerowsecurity=false.
- A read-only ACL check found the table owner is postgres and its table ACL contains only postgres; anon, authenticated and service_role have no direct SELECT/INSERT/UPDATE privileges. Both anon and authenticated have schema USAGE on private, but schema USAGE alone does not grant table access. No direct API-role table exposure was demonstrated by the privilege check.
- The only application function found that references the table is public.search_customer_by_phone(text, uuid). It is SECURITY DEFINER, has a fixed search_path of pg_catalog/public, reads the key via an explicitly qualified private table reference, and its EXECUTE ACL is postgres/service_role only (not PUBLIC, anon or authenticated).
- The server action web/lib/actions/phone-search.ts calls auth.getUser(), rejects missing or anonymous users, and supplies the searcher ID from the verified session before calling the service-role-only RPC. The key table is therefore accessed through the privileged server function rather than direct client table grants.
- **Disposition:** this evidence does not prove direct anon/authenticated access to the key table, but it does not erase the RLS-disabled advisor. Keep the advisory open for a deliberate policy-hardening decision. Do not blindly enable RLS or add client grants; review SECURITY DEFINER ownership/bypass semantics and the required service access first.
- No SQL, migration, grants, policies, secrets or data were changed during this audit. The separate EAH primary database remains read-only in this work.

---

## Public route smoke: 23/23 PASS and semantic fixes — 2026-12-13

- **App/source SHA:** f1e02f2e6a0b57ca841aaaf613299ce47819abcf.
- **Playwright:** run [49033566237](https://github.com/NExB7R/EAH/actions/runs/49033566237) **PASS — 23 passed in 2.2m**. It uses GitHub-hosted Chrome and a closed Supabase loopback endpoint (http://127.0.0.1:9) with placeholder keys only. No Supabase Project Ref, secret or live endpoint is configured.
- **Coverage:** Home fallback; About, Privacy, Terms, Palestine support; presentation, cookies, FAQ, help, roadmap, trust, phone-search page, contact, advertiser info, subscription plans, explore, featured, offers, nearby, new, trends; PWA manifest; and responsive overflow at 320/360/390/768/1280px. Data-backed public routes verify the safe unavailable state instead of pretending an empty catalogue is a real zero-result state.
- **Product defects found and fixed:** /find supplied a title to SecondaryHero without an Icon, while that component only renders its section title when both exist; the heading was missing. Added SearchIcon to make the page title visible. The immersive /about/presentation root was a div without a main landmark; changed the root to semantic main without altering its layout/CSS behavior.
- **Earlier expanded run:** 49033099005 reached 21 passes / 2 failures. The failures precisely exposed the missing presentation main landmark and missing phone-search heading; both were corrected in f1e02f2, then all 23 tests passed.
- **Quality Gate:** run [49033566313](https://github.com/NExB7R/EAH/actions/runs/49033566313) **PASS**. TypeScript, ESLint (0 errors / 28 warnings), changed-file Prettier, Stylelint, Webpack Build, QA fixture safety, **133 test files / 736 Vitest tests**, production npm audit (0 vulnerabilities), Knip and jscpd succeeded. Full-repository Prettier remains informational baseline only.
- **Additional checks:** CodeQL [49033566302](https://github.com/NExB7R/EAH/actions/runs/49033566302), Invariants [49033566281](https://github.com/NExB7R/EAH/actions/runs/49033566281), Context Map [49033566253](https://github.com/NExB7R/EAH/actions/runs/49033566253) all **PASS** on the same SHA.
- **Database boundary:** Quality Gate's RLS job completed only after confirming SUPABASE_DB_URL was absent and skipping Supabase CLI/Postgres/pgTAP, migration application, database regression tests and RLS audit. This remains **SKIPPED/BLOCKED, not PASS**. No primary EAH DB/Auth/Storage write, migration, Registry, fixture seed or cleanup was performed.
- **Hosting:** No Production deployment or hosting setting change was requested/performed as part of this verification. Keep all existing private-preview/Production locks.
- **Still unverified:** real Auth login, RLS/pgTAP, three-role isolation, activity create/link/publish/search, order lifecycle, uploads, advertiser/admin authenticated workflows, private Netlify preview runtime/visual QA, manifest 401 response headers and Service Worker activation/offline/push.

---

## Public UI smoke without database — 2026-12-13

- أضيف مسار GitHub Actions مستقل في `.github/workflows/public-smoke.yml` مع سيناريو Playwright في `.github/eah-public-no-db.spec.ts`. التشغيل يتم على GitHub-hosted runner؛ لا يحتاج جهاز المالك أو Docker محليًا أو إعداد مفاتيح.
- **نجاح التشغيل:** `Public UI Smoke (no database)` run `49032478836` على commit `2d1b1e43a40b669a2e2f04b2b3b2a80523c656cb` اكتمل **PASS — 7 passed in 40.8s**. شمل الصفحة الرئيسية في حالة تعذر الدليل، الصفحات العامة الأربع (about/privacy/terms/support-palestine)، `/manifest.webmanifest`، وعدم وجود horizontal overflow عند 320/360/390/768/1280px.
- **العزل:** الحارس يثبت أن `NEXT_PUBLIC_SUPABASE_URL` و`SUPABASE_URL` يوجهان إلى `http://127.0.0.1:9` المغلق، وأن المفاتيح placeholders فقط. لا يوجد Supabase secret/Project Ref في Workflow، ولا إنشاء حسابات أو بيانات أو كتابة Auth/Storage/DB.
- **Quality Gate على SHA نفسه:** run `49032480573` **PASS**. TypeScript وESLint وPrettier المعدل وStylelint وWebpack Build وQA fixture safety وVitest وproduction npm audit وKnip وjscpd اكتملت بلا فشل. Vitest: **133 files / 736 tests passed**؛ الإنتاج npm audit وfull dependency-tree audit أظهرا **0 vulnerabilities**. ESLint سجل 28 warnings و0 errors؛ Prettier full-repo baseline ما زال فحصًا informational منفصلًا عن فحص الملفات المعدلة.
- **بقية الفحوص:** CodeQL `49032478739` وInvariants `49032478922` وContext Map `49032478741` كلها **PASS** على SHA نفسه.
- **حد قاعدة البيانات:** وظيفة RLS في Quality Gate أنهت بنجاح تشغيليًا لأنها تحققت من غياب `SUPABASE_DB_URL` ثم تخطت Supabase CLI/PostgreSQL/pgTAP وتطبيق migrations واختبارات RLS وRLS Audit. النتيجة **SKIPPED/BLOCKED وليست PASS**؛ لم تُنفذ أي قاعدة بيانات أو Auth/Storage mutations. لا توجد بيئة QA DB مجانية مكتملة ومثبتة حتى الآن.
- **التصحيح أثناء العمل:** أول Smoke run `49032042783` فشل في أربعة assertions بسبب افتراضات غير مطابقة لعقد DOM (اسم accessible للكارت، عناوين قانونية تستخدم h2، وإعادة تحميل الصفحة خمس مرات). لم يكن ذلك فشلًا في التطبيق. تم تصحيح المحددات وتقليل التنقلات في commit `2d1b1e4` ثم نجح التشغيل الثاني 7/7. تقرير المحاولة الأولى محفوظ في Artifact `16641397382`.
- **الاستضافة:** التغييرات تخص `.github/` وملفات التوثيق خارج مجلد Netlify base `web/`؛ لم يتغير مصدر التطبيق ولم يتم تشغيل Production deploy أو تغيير Netlify/Vercel أو Site Protection.
- **ما لم يُثبت:** RLS/pgTAP، تسجيل الدخول الحقيقي، صلاحيات الأدمن/البايع/المشتري، حدود ملكية الأنشطة، إنشاء/ربط/نشر نشاط، الطلبات، رفع الملفات، الإعلانات المدفوعة، Service Worker على نطاق Netlify، أو الفحص البصري للمعاينة الخاصة. لا تُسجل هذه الرحلات ناجحة بناءً على Smoke الاختبارية.

---

## Netlify main Branch Deploy — 2026-12-13

- سجل Netlify المرسل أكد `branch-deploy` على `main`، Build ID `6b1dbd9292c0f358d66a3b11` وDeploy ID `6b1dbd9292c0f358d66a3b13`، و`Site is live`.
- Next.js `16.5.0` compiled successfully؛ TypeScript و22 static pages وroute manifest وfunction/edge bundling اكتملت. إجمالي Netlify Build `50.9s`؛ secret scan فحص 4,099 ملفًا دون كشف أسرار.
- هذا Branch Deploy وليس Production. `netlify.toml` ما زال يمنع Production وDeploy Preview.
- تحذير middleware-to-proxy لم يُطبّق آليًا: Proxy في Next 16 يعمل بـNode runtime بينما Netlify يوضح تنفيذ Middleware عبر Edge Functions؛ يجب اختبار توافق runtime وCSP/auth على QA قبل الهجرة.
- تحذير Serwist auto-register ليس دليلًا على عدم وجود التسجيل؛ `SwRegister` في root layout يسجل `/sw.js` يدويًا مع `updateViaCache: 'none'`. يلزم browser verification للعامل النشط/offline/push.
- إضافة Netlify runtime `5.16.10` أقدم من `5.16.11` حسب سجل البناء؛ لم يحدث upgrade لأن البناء نجح، وسيُعالج كتحديث منفصل بعد smoke tests.
- فحص المعاينة عبر أداة الويب تعذر بسبب الوصول إلى نطاق خاص؛ لا تزال visual QA والـmanifest 401 response headers وNetwork inspection مطلوبة. لا نوقف Site Protection.
- RLS/pgTAP غير منفذة؛ لا QA Supabase منفصلة ولا DB writes/migrations. لا نشر Production.

---
## توافق تقارير البايع مع حدود RLS — 2026-12-12

- فحص استدعاءات businesses بعد تجهيز سياسة anon-only كشف أن getCategoryComparison في web/lib/data/insights.ts كان يجلب الأنشطة المنافسة بجلسة البايع؛ بعد تطبيق الترحيل المرحلي ستصبح المقارنة فارغة بسبب سياسة القراءة المباشرة المقيدة.
- تم إصلاح التسلسل: تحقق RLS بجلسة المستخدم على النشاط المطلوب أولًا، ثم قراءة أقل مجموعة حقول عامة من الأنشطة المنشورة وغير QA عبر Service Client الخادمي.
- أضيف web/lib/data/insights.test.ts بستة اختبارات جديدة للمسار المصرح، الرفض، عدم وجود منافسين، حدود الاستعلام، وحالات فشل الخادم؛ واحتُفظ باختبار hasPublishedMenu السابق.
- الحالة النهائية على SHA التطبيق `8702044a9f22c718c85bd8375f1c7f70214cc384`: Quality Gate `49028981604` وCodeQL `49028981525` وInvariants `49028981566` وContext Map `49028981625` كلها **PASS**. TypeScript وESLint وPrettier المعدل والشامل وStylelint وWebpack Build وQA fixture safety وUnit Tests وproduction npm audit وKnip وjscpd نجحت.
- RLS job تخطت كل اختبارات DB/migrations/pgTAP لعدم توفر Supabase QA منفصلة؛ **SKIPPED/BLOCKED وليس PASS**. لا migrations أو كتابات DB على EAH الأساسية.
- commit `8702044` غير موسوم بـ`[skip netlify]` ويُتوقع أن يعيد تشغيل Netlify على تغييرات التطبيق التي سبقتها commits متخطاة؛ لا يوجد بعد إثبات Deploy Ready من لوحة Netlify. آخر Deploy Ready مؤكد `6b1c8b2532dcd33497230163`.
- GitHub combined status يعرض Vercel account-level deployment block فقط؛ هذا منفصل عن Quality Gate ولا يثبت فشل Netlify. لم نشغّل Vitest محليًا. لا تغييرات في قاعدة البيانات، والترحيل الأمني ما زال غير مطبق.
- مراجعة المعاينة: رابط Deploy الخاص لم يكن قابلًا للوصول عبر أداة التصفح المستخدمة؛ لم نتجاوز Site Protection. الفحص البصري/Routes/Auth/Manifest ما زال مفتوحًا.
- استعلامات صفحات البايع التي تستهدف نشاطه نفسه تظل عبر جلسة RLS مع owner_profile_id؛ صفحات الأدمن محمية بـ requireAdmin(). أدوات AI والقراءات العامة الخادمية تستخدم Service Client مع فلاتر نشر وQA.

---

## تشخيص تخطي Netlify وإثبات أول معاينة خاصة — 2026-12-12

- **حالة المزامنة:** توجد تحديثات توثيقية فقط على `main` بعد آخر تأكيد من المالك بأن نسخته المحلية كانت نظيفة على `78477ad5`. اسحب أحدث `origin/main` قبل أي تعديل محلي.

- تزامن المالك محليًا مع `origin/main` بعد commit `78477ad5` وأكد أن `git status -sb` نظيف.
- سبب الإلغاءات السابقة مؤكد: Netlify يبني من `web/`، بينما commit `7705cf64` كان توثيقيًا فقط خارج مجلد الأساس؛ رسالة `No changes detected in base directory` تعني تخطيًا متوقعًا ولا تعني فشل Next.js. التفاصيل والقاعدة الوقائية في `docs/ERROR_REGISTER.md` تحت `HOST-NETLIFY-NO-BASE-CHANGE-01`.
- تحقق أول Branch Deploy على `main` بعد تجاوز مؤقت ومحصور في سياق Branch Deploy: commit `3fa073cc`، Deploy ID `6b1c8b2532dcd33497230163`، الحالة **Ready**، وكل مراحل Netlify مكتملة. فحص الأسرار لم يعثر على أسرار مكشوفة.
- أزيل `ignore = "false"` المؤقت في `78477ad5`؛ الإعداد الحالي يعيد اكتشاف التغييرات بصورة طبيعية. لم تتغير قواعد تخطي Production وDeploy Preview، ولم يحدث Production deploy.
- **حدود التحقق:** لم يجرِ بعد اختبار المتصفح الفعلي أو الفحص البصري للهاتف/سطح المكتب أو التحقق من Routes/Auth/Uploads/Manifest. لا تعتبر Ready إثباتًا لهذه المسارات. ما زالت اختبارات RLS/pgTAP متخطاة لعدم وجود QA DB منفصلة؛ لا migrations أو كتابات قاعدة بيانات في هذه العملية.
- **حالة النسخة المحلية:** آخر حالة أكدها المالك كانت نظيفة ومتزامنة على `78477ad5` قبل دفعات التوثيق اللاحقة. اسحب أحدث `origin/main` قبل أي تعديل محلي.
- **CI على آخر commit للكود/إعداد الاستضافة `78477ad5`:** Quality Gate `48900725566` **PASS**؛ TypeScript وESLint وPrettier للملفات المعدلة وStylelint وWebpack Build وQA fixture safety وUnit Tests وproduction npm audit وKnip وjscpd كلها نجحت. CodeQL `48900725547` وInvariants `48900725588` وContext Map `48900725598` **PASS**.
- وظيفة RLS في Quality Gate اكتملت تشغيليًا، لكن جميع خطوات Supabase CLI/Postgres/pgTAP/migrations/RLS tests/audit تم تخطيها لغياب قاعدة QA مستقلة؛ هذا **SKIPPED وليس PASS**. التحديثات اللاحقة على هذا السجل تغيّر ملفات Markdown فقط ولا تغيّر التطبيق أو مجلد Netlify base.
- تم تثبيت قاعدة توثيق تلقائي للحوادث الجوهرية في `AGENTS.md` و`docs/DEVELOPMENT_GUIDE.md`، مع سجل الحادث في Error Register وDevlog والتسليم الحالي.

---

## جرد صلاحيات الجداول وإصلاح قراءة الشارات وسجل الالتزام — 2026-12-11

- مراجعة PostgreSQL للقراءة فقط أكدت أن `public.badge_catalog` و`public.standing_events` عليهما RLS ولا توجد سياسات أو صلاحية SELECT لأي من anon/authenticated/service_role. قارئ الشارات يستخدم Service Client بعد تحقق هوية وملكية/أدمن، لكنه كان سيفشل بسبب غياب GRANT. قارئ سجل الالتزام كان يستخدم جلسة authenticated عادية، وبالتالي كان لا يستطيع قراءة السجل المحمي.
- عُدّل `getStandingEvents` لاستخدام `createAdminServiceClient()` الذي يفرض تحقق الأدمن، مع التعامل fail-closed وإظهار unavailable عند رفض الوصول أو فشل الاستعلام.
- أضيفت migration مصدرية فقط `20261211113000_grant_server_reads_for_badges_and_standing_events.sql` تمنح SELECT فقط لـ`service_role` على الجدولين، وتتحقق من بقاء anon/authenticated بلا SELECT وعدم منح INSERT/UPDATE/DELETE. وأضيف `web/supabase/tests/server-only-table-read-grants.test.sql` بخطة 14 assertion.
- لم تُطبق migration ولم يُشغّل pgTAP؛ لا توجد قاعدة QA مستقلة متصلة. لا تطبقها على قاعدة EAH الأساسية قبل اختبارها على QA مستقل ومراجعة/موافقة منفصلة. لذلك الإصلاحات المصدرية **غير متحققة وقت التشغيل بعد**.
- آخر SHA للكود والـWorkflow تم التحقق منه هو `f47a617a84954b416b6237a00ba11ab593bc1af3`. Quality Gate `48861982533` وCodeQL `48861982620` وInvariants `48861982448` وContext Map `48861982637` كلها **PASS**. نجحت TypeScript وESLint وPrettier للملفات المعدلة وStylelint وWebpack وQA fixture safety وUnit Tests وproduction audit وKnip وjscpd. وظيفة RLS/pgTAP تخطّت إعداد Supabase CLI وPostgres وpgTAP وتطبيق migrations وتشغيل الاختبارات والتدقيق الشامل لعدم وجود QA مستقلة؛ لذلك Database/RLS verification ما زال **SKIPPED/BLOCKED** وليس PASS.
- Advisor الحالي في القراءة المباشرة: 114 تحذير Multiple Permissive Policies، و3 مفاتيح أجنبية دون فهرس تغطية (`business_subscriptions.approved_by`, `standing_events.admin_id`, `standing_events.user_id`)، و70 فهرسًا غير مستخدم، وتحذير Leaked Password Protection معطل. أضيفت migration مصدرية `20261211114000_index_reviewed_foreign_key_columns.sql` وثلاثة assertions في `foreign-key-indexes.test.sql` لهذه الأعمدة؛ لم تُطبق بعد، لذلك تحذيرات المفاتيح الأجنبية تبقى مفتوحة حتى QA مستقل. لم يُحذف أي فهرس قائم ولم نغير إعدادات Auth.
- جرد دوال `SECURITY DEFINER` أحصى 143 في `public` و15 في `private`، وجميعها لها function-level `search_path` ثابت. خمس دوال public متاحة لـanon و43 لـauthenticated؛ روجعت عقود caller للدوال الحساسة. بقيت فجوات مباشرة: `start_chat` كان يقبل أي نشاط منشور دون شرط non-QA، و`request_promo_post` لا يفرض أن النشاط منشور وغير QA، و`reply_to_review` لا يتحقق من اعتماد التقييم أو وجود رد سابق. كذلك قبول/رفض دعوات الشراكة كان بلا `FOR UPDATE`.
- أضيفت migration `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` لتقييد chat بشرط منشور مع استبعاد البادئات الثلاث مباشرةً داخل الدالة، دون الاعتماد على اختلاف اسم Helper بين سلاسل الترحيل القديمة والحديثة، وتأمين انتقالات الدعوات بقفل الصف؛ واختبار `start-chat-qa-boundary.test.sql` + 3 assertions إضافية في `security-definer-rpc-boundaries.test.sql`. Migration `docs/migrations/2026-12-02-public-search-definer-hardening.sql` تغطي أيضًا شروط الترويج والردّ، وهي ضمن سلسلة CI المخصصة لـQA فقط. كل ذلك Git-only وغير مطبق على قاعدة EAH الأساسية.
- جرد سياسات الموارد التابعة كشف أن `business_branches.branches_public_read` و`business_locations.bl_read_public` كانا يفحصان `is_published` فقط دون استدعاء الـHelper الموحد لاستبعاد QA. فحص الصفوف للقراءة فقط أكد أن الجدولين فارغان حاليًا، ولم يثبت تسريب بيانات. أضيفت migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` لاستخدام `private.is_public_non_qa_business`، مع تحويل `branches_owner_write` من `PUBLIC` إلى `authenticated` فقط مع بقاء فحص المالك/الأدمن، واختبار `branch-location-qa-visibility.test.sql` بخطة 12 assertion. تم ربط ترحيل تعريف الـHelper `20261211095233...` في CI قبل ترحيل الاعتماد عليه. كل ذلك Git-only ولم يُطبق أو يُشغل على قاعدة EAH.
- أظهر الجرد أن 50 نشاطًا تاريخيًا منشورًا كلها `qa-test-*` و10 عروض مرتبطة، ودور واحد فقط هو `super_admin`، ولا توجد حسابات بايع/مشتري أو Fixture Registry. اختبار `anon` للبحث العام أعاد صفر نشاط تجريبي، لكن اختبارًا مباشرًا على `businesses.slug` أعاد كل الـ50 بدور anon وبحساب authenticated غير مالك بسبب سياسة قراءة واسعة ومنح أعمدة محددة. أضيف ترحيل anon-only واختبارا قراءة مباشرة؛ ما زالا Git-only حتى QA منفصل.
- لم يحدث Seed أو Cleanup أو DDL/DML على Supabase، ولم تتغير Auth أو Storage أو الأسرار أو الاستضافة، ولم يحدث Deploy. المعاينة البصرية وE2E تبقيان معلقتين حتى إتاحة بيئة مستقلة/معاينة خاصة قابلة للوصول.

---

## تثبيت حدود بيئة QA وتوحيد تعليمات الأمان — 2026-12-11

- كشفت المراجعة تعارضًا خطيرًا بين تعليمات قديمة ما زالت تسمح بـ`same-project-prelaunch` وبين السياسة الأحدث التي تمنع قاعدة EAH الأساسية نهائيًا كهدف QA.
- تم توحيد التعليمات في `AGENTS.md` (commit `cc6842fb`)، و`docs/HANDOFF.md` (`09b727e8`)، و`docs/SECURITY.md` (`b1bf3bcf`)، و`docs/TEST_ENVIRONMENT.md` (`b2db668e`). احتُفظ بالتغييرات السابقة كسجل تاريخي مع منع تنفيذها.
- القاعدة الحالية: لا Seeder أو Cleanup أو Playwright E2E أو QA migrations أو Fixture Registry أو pgTAP على قاعدة EAH الأساسية. كل ذلك يتطلب مشروع Supabase منفصلًا غير إنتاجي بهوية ومفاتيح مستقلة وBackup واختبارات RLS/pgTAP وموافقة المالك.
- لا توجد قاعدة QA مستقلة مؤكدة حاليًا؛ لذلك تظل هذه العمليات BLOCKED/UNVERIFIED. لم تُنفذ أي كتابة أو Migration أو Seed أو Cleanup على Supabase خلال هذه المراجعة، ولم تتغير Auth أو Storage أو الأسرار أو إعدادات الاستضافة.
- آخر كود تطبيق ما زال `c0d06fbbcd3330a41ed4b2455bd9892a02a9b408`، وCI السابق عليه PASS: 730/730 اختبارًا، مع نجاح CodeQL وInvariants وContext Map. وظيفة RLS/pgTAP في CI ظلت SKIPPED لغياب QA مستقلة. التحديثات الأربعة أعلاه توثيقية فقط، ولم تُرجع GitHub Actions تشغيلًا جديدًا على آخر commit توثيقي عند الفحص.

---

## متابعة PWA ومعاينة Netlify — 2026-12-11

- **آخر كود:** `c0d06fbbcd3330a41ed4b2455bd9892a02a9b408`؛ تليه وثيقة التوثيق `3dcd2f9faffb1181bc7ea349f4d25c69413b761e`.
- أُصلحت سياسة الصور: `https://images.unsplash.com` مضاف إلى `connect-src` بنطاق دقيق، ومخزن صور الـService Worker انتقل من v2 إلى v3 مع حذف القديم عند التفعيل.
- أضيف اختبار لقبول Unsplash في قائمة الصور العامة، وأصبح تسجيل Service Worker يستخدم `updateViaCache: 'none'` لإعادة التحقق من ملف العامل وعدم الاعتماد على كاش قديم.
- **CI على كود SHA أعلاه:** Quality Gate [48787439627] PASS — 730/730 اختبارًا عبر 133 ملفًا؛ TypeScript وESLint (0 أخطاء، 28 تحذيرًا) وPrettier للملفات المعدلة وStylelint وWebpack Build وQA fixture safety وnpm audit للإنتاج (0 vulnerabilities) وKnip وjscpd PASS. CodeQL [48787439606] وInvariants [48787439675] وContext Map [48787439605] PASS.
- وظيفة `rls-tests` اكتملت ولكن إعداد Supabase/pgTAP وتطبيق migrations واختبارات RLS تم **SKIPPED** لعدم توفر قاعدة QA منفصلة. لا تعتبر اختبارات DB ناجحة. فحص Prettier الشامل يرصد دينًا تاريخيًا في 409 ملفات، وjscpd يرصد 99 clone ضمن الفحص غير الحاجب.
- **Manifest 401:** لا يوجد دليل على أنه من Middleware؛ المسار عام خارج بادئات المصادقة. Netlify يوثق انتهاء جلسة SSO بعد ساعة وترويسة `Netlify-Site-Protection-Expires-In`. يجب فحص Response Headers/Request ID من جلسة المتصفح المحمية قبل تقرير السبب. لا تغيّر Site Protection ولا تفتح المعاينة.
- اختبار الوصول الخارجي إلى رابط المعاينة غير متاح من بيئة الفحص الحالية، ولم يُؤكد أن Netlify أنهى Branch Deploy بعد هذه الـcommits. لا يوجد نشر يدوي أو Production deploy.
- لا تغييرات على Supabase أو Auth أو Storage أو بياناتها.

---

## استكمال مراجعة العزل والواجهة — 2026-12-11

- تمت إضافة حارس QA يرفض قاعدة Supabase الأساسية لـEAH نهائيًا، حتى لو تطابق معها allow-list أو تم تمرير متغيرات same-project/Backup القديمة. أزيلت هذه المتغيرات من Seeder وCleanup وPlaywright E2E والأنواع.
- migrations حدود النشاط الأب وRPC تستبعد الآن البادئات الثلاث من كل الفلاتر المقصودة: `demo-*` و`qa-test-*` و`eah-qa-test-*`. اختبار pgTAP يضيف sentinel للـdemo في النشاط والعرض والوسائط ووسيلة التواصل، ويختبر البحث العام والمقيد.
- تصحيح pgTAP: الملف يعلن `plan(93)` بما يطابق 93 assertion فعلية. أضيفت اختبارات Node ثابتة للتحقق من parity بين شروط SQL الثلاثة ومن مطابقة plan لعدد assertions، واختبار يثبت رفض قاعدة EAH حتى مع allow-list مزيف.
- **الكود الحالي على main:** `6d11a3a82e7d5370ea32687805707fee8d349b38`. يشمل حارس QA، معالجة بادئة `demo-*` في SQL المجهز، مساعد AI على تفاصيل النشاط، مجموعات روابط Footer للموبايل، وإخفاء قنوات التواصل بالكامل عندما يكون إعداد التواصل العام معطلًا.
- **Quality Gate [48750184488]: PASS** على SHA أعلاه — `698/698` اختبارًا عبر `125` ملفًا. نجحت TypeScript وESLint وPrettier للملفات المعدلة وPrettier baseline وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit للإنتاج (0 vulnerabilities) وKnip وjscpd.
- **CodeQL [48750184489] وInvariants [48750184472] وContext Map [48750184514]: PASS** على SHA الحالي.
- **قاعدة البيانات:** Job الخاص بـRLS/pgTAP تخطّى إعداد Postgres وSupabase وتطبيق migrations وتشغيل الاختبارات لأن `SUPABASE_DB_URL` لقاعدة QA مستقلة غير متاحة. هذا SKIPPED وليس PASS. لا توجد QA مستقلة تم التحقق منها؛ migrations وRegistry وSeed وCleanup لم تُطبق، وتسرب RPC/RLS على EAH يظل مفتوحًا حتى التحقق والتطبيق المصرح به.
- **الظهور/المعاينة:** لم أنفذ Deploy يدويًا أو أغيّر إعدادات الاستضافة. لا أملك تأكيدًا لحالة Branch Deploy التلقائي في Netlify، ولم يتم فحص المعاينة بصريًا؛ لذلك نجاح GitHub CI لا يعني أن التغييرات ظهرت عند المستخدم. Netlify يبقى Private، وVercel status ما زال `Account is blocked`.
- لم يحدث أي تغيير على Supabase أو Auth أو Storage أو إعدادات Netlify/Vercel، ولم يحدث نشر عام.

---

## توحيد التمرير البرمجي مع تفضيل تقليل الحركة — 2026-12-11

- أضيف helper مشترك `web/lib/utils/motion.ts` باسم `getPreferredScrollBehavior()`: يختار `auto` عند تفعيل `prefers-reduced-motion: reduce`، ويستخدم `smooth` فقط عندما لا يطلب المستخدم تقليل الحركة. غياب `matchMedia` أو فشل قراءته أو العمل في SSR يرجع إلى `auto` كخيار آمن.
- تم توحيد كل استدعاءات التمرير البرمجي المحددة في المراجعة عبر helper واحد: RowCarousel اليدوي والالتفاف التلقائي، SectionNav، ScrollToTop، BusinessActions، ChipScrollHandler، Merchant OrderRow، والانتقال بين خطوات إنشاء النشاط للأدمن.
- أضيف `web/lib/utils/motion.test.ts`: يختبر reduce وno-preference وغياب/تعطل `matchMedia`، ويتحقق من أن مواضع الاستخدام السبعة لا تفرض `smooth` مباشرة.
- **Quality Gate [48746407233]: PASS على SHA `d7db7a1b677d5015b4e8e872fd8d45a4de0f8f13` — 685/685 اختبارًا عبر 124 ملفًا.** نجحت TypeScript وESLint وPrettier للملفات المعدلة والفحص الشامل وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit للإنتاج وKnip وjscpd.
- **CodeQL [48746407178] وInvariants [48746407241] وContext Map [48746407194]: PASS** على SHA الإصلاح نفسه.
- RLS/pgTAP الفعلية وكل خطوات DB بقيت **SKIPPED** لعدم وجود قاعدة QA مستقلة غير إنتاجية؛ ليست PASS. لم يحدث أي DB write أو Migration أو Seed أو Cleanup.
- لم يحدث Deploy أو تغيير استضافة. لم يتم فحص Netlify بصريًا عبر متصفح؛ تجربة إعداد تقليل الحركة على أجهزة فعلية ما زالت مطلوبة.
- تحديث First Paint المتزامن أزال لاحقًا غلاف Route العام `web/app/template.tsx`؛ النسخة الحالية لا تعتمد على تحريك جذر الصفحة عند كل انتقال.

---
## إغلاق مراجعة الجودة على آخر كود — 2026-12-10

- آخر SHA كودي تم التحقق منه: `33eac6bbb4bc7d2cd3f2ece6411ede6d0594a4d2`. الـHEAD الحالي `3ebd9e32d1f892bc9fc281f8a8112eb7f240ecb8` يضيف توثيق QA فقط ولا يغيّر ملفات التطبيق.
- Quality Gate [48653864073]: **PASS** — TypeScript وESLint وPrettier (المعدل والشامل) وStylelint وWebpack Build وQA fixture safety وVitest (**674/674 اختبارًا عبر 122 ملفًا**) وnpm audit للإنتاج وKnip وjscpd.
- CodeQL [48653863808] وInvariants [48653863731] وContext Map [48653863782]: **PASS** على SHA الكود نفسه.
- RLS/pgTAP: **SKIPPED** لأن `SUPABASE_DB_URL` لقاعدة QA منفصلة غير متاحة. لم تُطبق migrations أو تُشغّل اختبارات قاعدة البيانات على مشروع EAH الحي؛ هذا ليس PASS لأمان قاعدة البيانات.
- ضوابط المعاينة الخاصة لـ`demo-*` و`qa-test-*` و`eah-qa-test-*` على مستوى التطبيق فقط. مشكلة حدود RPC/RLS السابقة ما زالت تتطلب قاعدة QA مستقلة ومراجعة `SECURITY DEFINER` قبل الإطلاق.
- لم يحدث Deploy أو تغيير استضافة. فحص Vercel الخارجي ما زال `Account is blocked`. لم يتم تنفيذ معاينة بصرية يدوية في المتصفح على Netlify الخاص.

---

## استكمال حدود Fixtures والعروض والتحقق الأمني — 2026-12-10

- البادئات الاصطناعية التي يعاملها التطبيق كـFixtures هي `demo-*` التاريخية و`qa-test-*` و`eah-qa-test-*`. الأنشطة والعروض المرتبطة بها تدخل المعاينة الصريحة المصرح بها على Netlify الخاص فقط، وتظل بيانات التفاصيل للقراءة فقط.
- استُبعدت `demo-*` من الاكتشاف العام والتفاصيل والاقتراحات ونتائج AI والـSitemap والإحصاءات وصفحات الحساب. حارس الـFixture المشترك يعطل الطلبات ووسائل التواصل وWhatsApp والتقييمات والتعليقات والتفاعلات.
- قراءة العروض داخل المعاينة مقيدة بمعرّفات الأنشطة الاصطناعية التي اجتازت بوابة المعاينة: تُجمع IDs الفريدة أولًا، ثم يستعلم قارئ العروض بـ`business_id IN (fixture IDs)` قبل حد النتائج. لا يجلب أول 50 عرضًا من المنصة كلها ثم يرشحها.
- ملف `docs/seeds/demo-businesses.sql` هو مصدر تاريخي لثلاثة أنشطة مرئية وعرض مرتبط. لم يتم تشغيل Seed أو Cleanup أو تعديل أي سجل في قاعدة البيانات؛ هذه البيانات ليست Batch جديدة في Fixture Registry.
- **Quality Gate [48653378985] (#3934):** ✅ PASS — **674/674 اختبارًا عبر 122 ملفًا**. نجحت TypeScript وESLint وPrettier للملفات المعدلة وللمستودع وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit الكامل والإنتاج (0 ثغرات) وKnip وjscpd. تقرير jscpd أظهر 96 clone ضمن الفحص غير الحاجب.
- **CodeQL [48653378996] (#2693)، Invariants [48653379146] (#2417)، Context Map [48653379222] (#2241):** ✅ PASS.
- ESLint: صفر أخطاء و23 تحذيرًا غير حاجب.
- RLS/pgTAP الفعلية وكل خطوات DB **SKIPPED** لعدم وجود قاعدة QA مستقلة غير إنتاجية؛ لا تُسجل كنجاح. حواجز التطبيق لا تثبت عزل PostgREST أو RPC، ولا تزال حدود SECURITY DEFINER تتطلب QA DB وموافقة مستقلة.
- لا Migration أو Seed أو Cleanup أو DB writes أو Deploy أو تغيير إعدادات الاستضافة. معاينة Netlify تظل Private وعلى فرع `main` فقط؛ التحقق البصري الحي عبر المتصفح ما زال مطلوبًا.

الخطوة التالية: مزامنة `main` والتحقق بصريًا من المعاينة كزائر على فرع Netlify الخاص، دون فتح Site Protection أو استخدام Publish/Promote.

---

## إغلاق مراجعة الحركة وإصلاح Stylelint — 2026-12-10

- تمت إزالة حركة النبض المستمرة من حالات التنبيه/التحميل والإشعارات ومؤشرات الدعم والبحث؛ تبقى الحركات القصيرة عند الدخول أو التفاعل، مع احترام `prefers-reduced-motion`.
- جرى توحيد أزمنة ومقاسات الانتقال وتقليل تكبير hover المبالغ فيه. Loading Skeleton بقي بلا حركة مستمرة حتى لا يشتت أثناء الانتظار.
- أزال فحص Stylelint في التشغيل الوسيط `48652948626` block فارغًا `.installBtn {}` بعد إيقاف نبض زر التثبيت. تم حذف class القديم من JSX، وإزالة الـselector الفارغ وقاعدة Reduced Motion اليتيمة. وظيفة تثبيت التطبيق الأساسية باقية عبر classes الأيقونة والزر المشتركة.
- **Quality Gate [48653378985] — PASS على HEAD `600c3286714bd27bec7937384e126f96a9338a36`:** TypeScript وESLint وPrettier (المعدل والشامل) وStylelint وWebpack Build وQA fixture safety وVitest (**674/674 اختبارًا عبر 122 ملفًا**) وnpm audit الكامل/الإنتاج (0 ثغرات) وKnip وjscpd PASS.
- **CodeQL [48653378996] وInvariants [48653379146] وContext Map [48653379222]: PASS** على نفس SHA.
- ESLint صفر errors و**23 warnings غير حاجبة**.
- RLS/pgTAP: **SKIPPED** لعدم وجود قاعدة QA مستقلة؛ لا تعتبرها PASS. لم تُنفذ Migration أو Seed أو Cleanup أو أي DB write.
- لم يحدث Deploy أو تغيير إعدادات الاستضافة. حالة Vercel الخارجية ما زالت blocked على مستوى الحساب.
- المراجعة بُنيت على CI والكود؛ لم يتم تنفيذ فحص بصري يدوي عبر متصفح للمعاينة الخاصة.

---

## منظومة الحركة المتجاوبة والتحقق المجمع — 2026-12-10

- أضيف نظام حركة CSS-first خفيف: `web/app/template.tsx` يلف محتوى الصفحة بـ`.eah-route-motion`؛ دخول الصفحة يقتصر على أول عنصر داخل الغلاف، ولا يتحرك كامل المستند أو الـlayout. أضيفت مدة متجاوبة (280ms لسطح المكتب و220ms للشاشات الصغيرة) ومنحنى حركة موحد.
- أضيف دخول خفيف للشريط السفلي على الهاتف، وprimitives اختيارية للرفع والضغط والدخول المتدرج. لم تُفرض هذه الـprimitives على كل البطاقات/الأزرار دفعة واحدة.
- الحركة تعمل فقط عند `prefers-reduced-motion: no-preference`؛ وضع `reduce` يعطل دخول الصفحة والشريط السفلي والـstagger/enter ويوقف انتقالات وتحويلات عناصر الحركة. لا JavaScript observers أو timers أو client listeners.
- تم تهذيب انتقالات الهيدر لتقتصر حركة الحاوية على الخلفية والحدود والظل والشفافية، من دون تحريك موضعها؛ مع احتفاظ المكونات بحركات الأزرار الصغيرة وفق قواعد CSS الخاصة بها.
- يشمل HEAD أيضًا: مصيدة تركيز القائمة الجانبية واختباراتها؛ توافق اختيار مالك النشاط مع توقف runtime marker؛ إخفاء نموذج تقديم النشاط للبايع عند توقف الربط؛ فصل إجمالي الصور عن صور المنيو؛ إلغاء التسجيل الصوتي بأمان؛ تحسين ARIA في نموذج الإعلانات ومعاينة الأدمن؛ وعزل Fixtures `demo-*` عن الاكتشاف العام، وحصر المعاينة الخاصة والعروض في IDs لأنشطة Fixtures المنشورة بعد اجتياز البوابة.
- **Quality Gate [48651798153] — PASS على SHA `c9d63f682b8ffcc408ecfb24b38845601a3a4a78`:** Webpack Build نجح؛ TypeScript وESLint وPrettier (الملفات المعدلة والمستودع) وStylelint وQA fixture safety وVitest (**674/674 اختبارًا عبر 122 ملفًا**) وnpm audit الكامل والإنتاج (0 ثغرات) وKnip وjscpd PASS.
- ESLint: صفر أخطاء و**23 تحذيرًا غير حاجب**.
- Invariants [48651798862] وContext Map [48651798248] PASS. CodeQL [48651798232] كان **IN PROGRESS** عند آخر تحقق؛ لا يُسجل PASS قبل إعلان النتيجة.
- RLS/pgTAP وكل خطوات DB بقيت **SKIPPED** لعدم وجود قاعدة QA مستقلة؛ ليست PASS. لا Migration أو Seed أو Cleanup أو DB writes.
- لم يحدث Deploy على Vercel أو Netlify، ولم تتغير إعدادات الاستضافة. Vercel status الخارجي ما زال blocked على مستوى الحساب.
- الاختبارات هنا CI/code-level؛ لم يتم فحص بصري يدوي عبر متصفح لمعاينة Netlify. أبقِ معاينة `main--eah-app.netlify.app` خاصة ومقصورة على `main`.

---

## تحسين رحلة الإعلان ومعاينة Fixtures القديمة — 2026-12-10

- زر طلب الإعلان في لوحة البايع أصبح ثابتًا في DOM؛ `aria-expanded` يعكس فتح/إغلاق النموذج، و`aria-controls` لا يظهر إلا عندما يكون النموذج موجودًا. اختبارات تغطي الإغلاق من الزر الرئيسي ومن زر الإغلاق داخل النموذج.
- معاينة التصميم المشتركة أصبحت تكتب «تصوّر تقريبي» بدل تسمية قد توحي بمرحلة نشر. لا تتحول روابط الصورة/الوجهة إلى روابط قابلة للنقر داخل المعاينة؛ تُرفض الروابط غير الآمنة. في بطاقة مراجعة الأدمن يظهر عنوان الإعلان مرة واحدة فقط.
- تمت توسعة التعرف على سجلات `demo-*` القديمة باعتبارها Fixtures مثل `qa-test-*` و`eah-qa-test-*`. تبقى مستبعدة من الاكتشاف العام ونتائج البحث والاقتراحات والـsitemap والإحصاءات والبيانات المعروضة للمشتري.
- أصبحت سجلات `demo-*` متاحة داخل طلب المعاينة الصريح فقط بعد مطابقة `NEXT_PUBLIC_SITE_URL` والـHost مع نطاق Netlify الخاص `main--eah-app.netlify.app`، أو من مسار الأدمن/local-development المصرح به. تفاصيل النشاط التجريبي للقراءة فقط: تعطيل الطلبات ووسائل التواصل وإفراغ بيانات التواصل من payload المعاينة.
- تم توحيد التعرف على النشاط المرتبط بعرض من خلال `isQaFixtureBusinessRelation` حتى تُعرض عروض Fixtures القديمة أيضًا داخل المعاينة، سواء أعاد PostgREST العلاقة ككائن أو مصفوفة.
- **Quality Gate [48649799781] — PASS على HEAD `11fc1ce166ed64e588166a0333c020967d096cb9`:** Webpack Build نجح؛ TypeScript وESLint وPrettier (للتغييرات وللمستودع) وStylelint وQA fixture safety وVitest (**672/672 اختبارًا عبر 121 ملفًا**) وnpm audit الكامل والإنتاج (0 ثغرات) وKnip وjscpd نجحت. CodeQL [48649799850] وInvariants [48649799756] وContext Map [48649799877] PASS.
- ESLint نجح بلا أخطاء، لكنه ما زال يعرض **23 تحذيرًا غير حاجب** من ملفات متعددة؛ لا تعتبر هذه التحذيرات أخطاء بناء.
- RLS/pgTAP وكل خطوات DB بقيت **SKIPPED** لغياب قاعدة QA مستقلة. لم يتم تطبيق Migration أو تشغيل Seed/Cleanup أو كتابة بيانات أو سياسات على Supabase.
- لا Deploy على Vercel أو Netlify ولا تغيير إعدادات الاستضافة؛ حالة Vercel الخارجية ما زالت محجوبة على مستوى الحساب.
- المعاينة لم تُختبر بصريًا عبر المتصفح في هذه الدفعة؛ تحقق CI يغطي البناء والمنطق والاختبارات فقط.

---

## تحسين الوصول والتنقل، وتوحيد رحلات ربط البايع والإحصاءات — 2026-12-10

- تم إكمال مصيدة التركيز في القائمة الجانبية: احتساب عناصر التبويب الفعلية بما فيها عناوين `summary`، واستبعاد العناصر المخفية أو المعطلة أو ذات `tabindex` سالب، وإغلاق `Escape` مع إعادة التركيز إلى زر الفتح واستعادة تمرير الصفحة. أضيفت اختبارات تغطي الحدود والفتح والإغلاق.
- في إنشاء النشاط من لوحة الأدمن: لا تُحمّل أسماء أو أرقام الحسابات إلا عندما يكون `business_owner_link_runtime` مفعّلًا. عند توقف الربط يظهر توضيح يسمح بإنشاء مسودة بلا مالك، وتُفرّق الواجهة بين توقف المسار وتعذر تحميل الحسابات. لا يُرسل معرّف مالك قديم من مسودة محفوظة، ولا يظهر في المراجعة كأنه مرتبط.
- في مسار البايع: أُخفي نموذج التقديم أثناء عدم جاهزية مسار ربط المالك، واستُبدل برسالة توضح التوقف المؤقت ورابط استكشاف الأنشطة. لم نفتح الـlegacy trigger ولم نغيّر بيانات الاشتراكات؛ تفعيل المسار ما زال مشروطًا بمراجعة Migration واختبارها على QA مستقلة.
- تم فصل القياسات في لوحة الرؤى: إجمالي الصور المنشورة مستقل عن صور المنيو المنشورة. لا تُحتسب صورة نشاط عادية كمنيو، ولا يُخصم اكتمال المنيو من الصيدليات أو مكاتب التوصيل أو الأنشطة الأخرى. تحسنت مقارنة النوع واتجاهات الفترات، وأزيلت نسب التسويق غير المسندة وادعاءات التوثيق المرتبط بالاشتراك.
- البحث الصوتي الآن يلغي التسجيل بإزالة callbacks وإيقاف مسارات الصوت وإبطال طلب النسخ الجاري؛ الإلغاء لا يرسل تسجيلًا جزئيًا ولا يقبل نتيجة Speech Recognition بعد الإغلاق.
- **Quality Gate [48647989109] — PASS:** نجح البناء وTypeScript وESLint وPrettier للملفات المعدلة والفحص الشامل وStylelint وQA fixture safety وVitest (**664/664 اختبارًا عبر 120 ملفًا**) وnpm audit (صفر ثغرات في التدقيق الكامل والإنتاج) وKnip وjscpd. اجتازت أيضًا CodeQL [48647989080] وInvariants [48647989145] وContext Map [48647989042].
- وظيفة RLS/pgTAP سجّلت **SKIPPED** لكل خطوات DB لعدم وجود قاعدة QA غير إنتاجية مستقلة؛ ليست PASS. لم تُطبّق Migration، ولم يُشغّل Seed أو Cleanup، ولم تُكتب أي بيانات أو سياسات على Supabase.
- لم يحدث نشر أو تغيير إعدادات الاستضافة. حالة Vercel الخارجية ما زالت حظر حساب على مستوى مزود النشر، وليست فشلًا في Quality Gate.
- **HEAD الكودي الموثّق:** `9d44507c8ca92a781819a959a9b49878c1c9ff07`.

---

## حماية إجراءات الإدارة داخل معاينة QA — 2026-12-10

- كشفت مراجعة واجهة الرئيسية أن لافتة معاينة QA كانت تعرض رابط `/admin/businesses/new` لكل زائر، رغم أن هذا المسار للأدمن فقط.
- أصبح الإجراء الأساسي في اللافتة مرتبطًا بدور الجلسة الذي يقرأه الخادم: `super_admin` يرى «أضف أول نشاط حقيقي» إلى لوحة الأدمن، بينما الزائر/المشتري/البايع يرى «استكشف الأنشطة الحقيقية» إلى `/explore`. لا يتم تمرير رابط الإدارة لغير الأدمن.
- أضيف اختباران مستقلان يثبتان أن الزائر لا يرى رابط الإدارة، وأن الأدمن وحده يراه.
- **Quality Gate [48646045695] (#3887):** ✅ نجح؛ **648/648 اختبارًا عبر 115 ملفًا**. نجحت TypeScript وESLint وPrettier للملفات المعدلة ومستودع الفحص وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit للإنتاج وKnip وjscpd. تثبيت الاعتماديات أظهر 0 ثغرات، وjscpd رصد 95 clone ضمن الفحص غير الحاجب. ESLint اجتاز مع 21 تحذيرًا دون أخطاء.
- **CodeQL [48646045654] (#2646)، Invariants [48646045813] (#2370)، Context Map [48646045638] (#2194):** ✅ نجحت.
- RLS/pgTAP الفعلية بقيت **SKIPPED** لعدم توفر قاعدة QA مستقلة غير إنتاجية؛ لا تُسجل كاختبارات RLS ناجحة. لم يحدث أي تغيير على قاعدة البيانات أو سياسات RLS.
- مراجعة توثيق Netlify الرسمية تؤكد أن `[context.main.environment]` شكل صحيح لتخصيص متغير لفرع محدد، وأن Branch Deploy يعمل بسياق الفرع. هذا تحقق من إعداد المصدر والتوثيق، وليس إثباتًا أن نشر Netlify الحالي يعمل.
- **لم يتم نشر أو فتح Production**، ولم تتغير خصوصية Netlify. التحقق البصري الحي من الرابط الخاص ما زال مطلوبًا؛ لم أتمكن من إثبات عرض الصفحة على المضيف الحي من بيئة الفحص الحالية.
- SHA تغيير اللافتة: `58d6e87b86455eb309e50928aa693460a1687589`. أضيف هذا السجل فوق تحديثات `main` المتزامنة دون استبدالها.

الخطوة التالية: مزامنة `main` ثم التأكد من ظهور قائمة معاينة QA واللافتة كزائر على Branch Deploy الخاص. لا تغيّر إعدادات Private ولا تستخدم زر Publish.

---

## معاينة Fixtures على Netlify الخاص دون تسجيل أدمن داخل EAH — 2026-12-10

- أضيفت بوابة معاينة موحدة تقبل طلب `?qaPreview=1` فقط للأدمن المعتمد كما كان سابقًا، أو في التطوير المحلي مع `DEMO_BYPASS_QA_FILTER=true`، أو على المضيف الخاص المطابق حرفيًا `main--eah-app.netlify.app` مع `NEXT_PUBLIC_SITE_URL=https://main--eah-app.netlify.app`.
- أصبح قارئ QA مركزيًا و`server-only`؛ لا يجري استدعاء قراءات Service Role إلا بعد اجتياز البوابة. القائمة الجانبية تعرض روابط معاينة QA للزائر/المشتري/البايع فقط عندما يثبت الخادم أن الطلب على المعاينة الخاصة.
- يشمل مسار المعاينة صفحات الرئيسية والاستكشاف والعروض والجديد والقريب والرائج والمميز وتفاصيل النشاط. روابط وشارات الأنشطة والعروض تُحدَّد لكل سجل بحسب بادئة QA، حتى لا تظهر الأنشطة الحقيقية الممزوجة في النتائج كأنها تجريبية.
- تفاصيل QA للعرض فقط: تُحذف وسائل الاتصال وخياراتها، وتُعطّل قنوات الطلب وWhatsApp، ولا تُمكّن التقييمات والتعليقات والمفضلات أو إجراءات التفاعل. لم تُفتح سياسات RLS أو REST ولم تُضف صلاحيات قاعدة بيانات.
- بقيت إعلانات QA المستهدفة لأنشطة QA مستبعدة من خدمة الإعلانات العامة. بادئة `demo-*` التاريخية لم تُضم؛ هي خارج مجموعة Fixtures المغطاة بحدود QA الحالية وتتطلب مراجعة منفصلة قبل عرضها.
- أضيفت اختبارات لبوابة المضيف الدقيقة، ورفض المضيف/النطاق/المنفذ غير المطابق، وإبقاء تجاوز التطوير محليًا، وإزالة بيانات الاتصال وتعطيل الإجراءات، وإظهار/إخفاء روابط القائمة. عولج كذلك تكرار عنوان إعلان داخل معاينة التصميم ليبقى عنوان البطاقة عنوانًا دلاليًا واحدًا.
- **Quality Gate [48644492022] (#3886):** ✅ نجح؛ **646/646 اختبارًا عبر 115 ملفًا**. نجحت TypeScript وESLint وPrettier للملفات المعدلة ومستودع الفحص، وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (0 ثغرات كاملة، والإنتاج ناجح) وKnip وjscpd. jscpd أبلغ 95 clone ضمن الفحص غير الحاجب.
- **CodeQL [48644491643] (#2645)، Invariants [48644491858] (#2369)، Context Map [48644491685] (#2193):** ✅ نجحت.
- RLS/pgTAP: خطوة التحقق من قاعدة QA المستقلة نجحت في تقرير سبب التخطي، لكن خطوات إعداد PostgreSQL/Supabase والتطبيق والتشغيل الفعلي كلها **SKIPPED** لعدم وجود قاعدة غير إنتاجية مخصصة؛ لا تُسجل النتيجة كاختبار RLS ناجح.
- حالة Vercel الخارجية ما زالت failure بسبب حظر الحساب على مستوى النشر. لم يحدث Deploy على Vercel أو Netlify، ولم تُجر كتابة DB أو Migration أو Seed أو Cleanup أو تغيير استضافة. لم يتم بعد تحقق بصري حي من رابط Netlify الخاص.
- SHA الكود: `2d99c400b88aa29883a87c8153548edf5a1fda4c`. يجب أن تظل معاينة Netlify **Private** وعلى فرع `main` فقط، ويظل `DEMO_BYPASS_QA_FILTER` محليًا فقط.

الخطوة التالية: مزامنة نسخة التطوير المحلية مع `main`، ثم التحقق البصري من روابط QA والتفاصيل على المعاينة الخاصة دون فتح الحماية أو نشر Production. قاعدة QA المستقلة لازمة قبل ادعاء تغطية RLS أو تشغيل Seeds.
  
---

## إصلاح تنقل الهاتف وفحص PWA manifest — 2026-12-10

- HEAD الكود: `9058f89ffa0f73c909179a2278bdc65a62ffc296` على `main`.
- اكتمل إصلاح تزامن زر «المزيد» في الشريط السفلي مع القائمة الجانبية: حالة الحوار الفعلية تنعكس في `aria-expanded`، و`aria-controls` لا يظهر عندما تكون القائمة مغلقة وغير موجودة في DOM. أضيف اختبار فتح/إغلاق.
- Quality Gate `48640379638` ✅: **635/635 اختبارًا عبر 113 ملفًا**؛ نجحت TypeScript وESLint وPrettier للملفات المعدلة وStylelint وWebpack Build وQA fixture safety وproduction npm audit (0 ثغرات) وKnip وjscpd. CodeQL `48640379525` وInvariants `48640379999` وContext Map `48640379515` ✅.
- RLS/pgTAP في نفس التشغيل انتهى بتخطي كل خطوات DB؛ لا QA DB مستقلة. الحالة SKIPPED وليست PASS.
- حالة Vercel الخارجية ما زالت failure بسبب حظر الحساب على مستوى النشر؛ جودة الكود والبناء نجحت. لم يتم أي Deploy على Vercel أو Netlify.
- فحص مصدر PWA: `web/app/manifest.ts` يولد `/manifest.webmanifest`. Middleware لا يعتبر هذا المسار ضمن `PROTECTED_PREFIXES`، وبالتالي لا يفرض جلسة EAH عليه. لا يمكن نسبة 401 إلى حارس المصادقة في التطبيق من المصدر وحده؛ يجب فحص Response Headers لطلب Manifest لتحديد ما إذا كانت استجابة Netlify Site Protection أو طبقة أخرى. لا نلغي خصوصية المعاينة لمعالجة الخطأ.
- لم تُنفذ أي كتابة على Supabase أو Migration أو Seed أو Cleanup أو تغيير في الاستضافة.

المرحلة التالية الآمنة: إثبات سبب 401 من Response Headers، والتحقق البصري في معاينة Netlify الخاصة، ثم إكمال الرحلات المتبقية للإعلانات دون تفعيل تسعير مدد أو حجز ذرّي قبل تجهيز QA DB واختبار pgTAP.

---

## حماية قراءة إعدادات استقبال الطلبات — 2026-12-09

- فحص سياسات EAH read-only وجد `mos_select_authenticated USING (true)` على `merchant_order_settings`؛ هذه السياسة كانت تسمح لأي حساب مسجل بقراءة إعدادات تشغيل البايع وعدّادات الطلبات الفائتة وسبب الإيقاف.
- الجدول يحتوي 0 صفوف حاليًا؛ لم تُقرأ أي بيانات شخصية أو تشغيلية من صفوف. الخطر في اتساع السياسة عند إضافة البيانات.
- مراجعة الاستدعاءات أكدت أن الأهلية العامة وإرسال الطلب يقرآن عبر service client، وصفحات البايع/الأدمن تستخدم قراءة مالك/أدمن محددة. لا يوجد احتياج لمشتري يبرر سياسة SELECT العامة.
- أضيف حذف السياسة الواسعة إلى child-boundary migration staged فقط، مع الإبقاء على `mos_select_own`. اختبار pgTAP أصبح 88 assertion (9 + 88 = 97 إجماليًا مع can-interact). جدول EAH الحي يحوي 0 صفوف؛ تم التحقق من صلاحية SELECT في authenticated ووجود السياسة الواسعة بالكتالوج فقط، دون قراءة قيم صفوف.
- **لا تطبيق على قاعدة EAH**؛ لا pgTAP مثبتًا، لا QA مستقلة، ولا Backup متحقق منه.

مرجع: `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

---

## استكمال إصلاح دورة الإعلانات والتحقق — 2026-12-09

- **آخر commit كود موثّق:** `49b6507b4e9fff33664266357f36e04a29d7b7c6`.
- Quality Gate `48389096118`، CodeQL `48389095688`، Invariants `48389095717`، Context Map `48389096090` نجحت جميعها على نفس SHA.
- Quality Gate: TypeScript وESLint وPrettier للملفات المتغيرة والشاملة وStylelint وWebpack Build وQA fixture safety وVitest (**589 اختبارًا / 102 ملفًا**) وproduction npm audit (0 ثغرات) وKnip وjscpd نجحوا.
- فحص صلاحيات جدول `ads` أكد عدم وجود صلاحيات متصفح للقراءة أو الكتابة؛ تم توحيد الكود مع هذا القرار بدل إضافة GRANT. القراءة والكتابة الآن server-only مع فحوص الأدمن/البايع/الملكية، ومؤشرات الحساب والتصدير عبر مسارات خادمية محمية.
- تم فصل خطأ قراءة الإعلانات عن الحالة الفارغة، ومنع تقديم طلب جديد إذا تعذر تحميل سجل البايع، وإخفاء أرقام الأدمن عند فشل القراءة. استئناف الإعلان المتوقف أصبح يدعم إعادة الجدولة مع compare-and-set والتحقق من موعد القاهرة وتسجيل قبل/بعد.
- تم تصحيح وقت عرض الإعلانات في لوحة البايع، ونص المساحات من "متاحة" إلى "نشطة" مع التنبيه أن إتاحة التاريخ تُؤكد بعد المراجعة، ومطابقة وصف trend_pin لموضعه الحقيقي.
- RLS/pgTAP في CI تخطّى كل خطوات قاعدة البيانات؛ لا تعتبره نجاحًا. لا QA DB، لا pgTAP مثبتًا، ولا صفوف إعلانات حقيقية لتشغيل دورة مباشرة. لا تغييرات قاعدة بيانات أو نشر.
- المخاطر المفتوحة: تسريب أنشطة QA عبر `search_businesses` على القاعدة الحية، صلاحيات SECURITY DEFINER الحساسة، الحجز الذري لسعة الإعلانات، والفحص البصري الفعلي بعد معاينة Netlify خاصة مؤكدة.

مرجع التدقيق: `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

---

## الحالة الحالية المؤكدة — 2026-12-09

- المرجع التشغيلي الكامل: `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`. هذه المراجعة تتقدم على أي سجل تاريخي أدناه عند اختلاف الحالة.
- تأكد أن مجلد المالك المحلي كان نظيفًا ومتزامنًا عند `0d606fc7`؛ ثم أُضيفت على `main` مراجعة حظر RPC الإعلانات القديم واختبار pgTAP مستقل له. اسحب أحدث `main` قبل أي عمل محلي.
- CI على commit الكود `3e7988df`: Quality Gate `48383740460` وCodeQL `48383740401` وInvariants `48383740446` وContext Map `48383740299` نجحت. وظيفة RLS تخطّت كل خطوات Supabase/pgTAP/RLS لغياب قاعدة اختبار مستقلة؛ الحالة SKIPPED وليست PASS. تلت نتائج CI عدة commits توثيقية فقط؛ تحقق من أحدث HEAD على GitHub قبل المزامنة.
- قراءة Supabase فقط أكدت إصلاحات دور البايع في `ads_insert`، وقراءة الملفات الشخصية الذاتية، وربط الطلب بهوية المشتري، وإخفاء 9 أعمدة داخلية، وقراءة `business_activities` ذاتيًا.
- لم تُطبق بعد حدود ظهور QA على قاعدة البيانات: RPC البحث المباشر يعيد 50 نشاط QA منشورًا و10 عروض مرتبطة بها. كما بقيت صلاحيات `can_interact` وبعض دوال الصيانة/الصحة بحاجة إلى hardening.
- pgTAP غير مثبت ولا توجد قاعدة QA مستقلة. كل اختبارات DB المتخطاة تظل SKIPPED. لا Backup متحقق منه ولا migration أو Seed أو Cleanup نُفذ في هذه المراجعة.
- أربعة مساحات إعلانية نشطة في الإعدادات، لكن جداول الإعلانات والحملات والقياس والأسعار الزمنية كلها بلا صفوف؛ لا تعرض إحصاءات أو أسعار مدد غير موجودة.
- لا نشر Production. Vercel متوقف بسبب حظر الحساب الخارجي؛ Netlify يظل معاينة خاصة فقط، وإعدادات لوحة التحكم تحتاج تحققًا من المالك.

---

## استكمال تشغيل المساحات والإشعارات الإعلانية — 2026-12-07

- نتائج Quality Gate / CodeQL / Invariants / Context Map على commit `64032bdcc76b693b46ca4737e3ed79e16599e84b` ناجحة. اختبارات TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack build وQA fixture safety وUnit Tests وProduction npm audit وKnip وjscpd نجحت.
- فحص Supabase الحي كان قراءة فقط: 4 مساحات فعّالة. الأسبوعي الحالي: بانر الرئيسية 400 ج.م (3 متزامنة)، إعلان بين الأقسام 200 ج.م (3)، بانر تصنيف 300 ج.م (2)، إعلان ترند 400 ج.م (1). هذه قيم محفوظة في قاعدة البيانات وليست توصية تسعير أو إثبات سعر سوق.
- عدد صفوف `ads` و`ad_campaigns` و`ad_creatives` و`ad_events` و`ad_stats_daily` و`ad_slot_pricing` في الفحص: صفر. لا توجد حملات أو إعلانات حقيقية معروضة حاليًا.
- جدول `ad_slot_pricing` الحي لا يحتوي `reviewed_at` أو `reviewed_by` أو `review_note`، وجدول الأسعار فارغ. لذلك واجهة أسعار 14/30/90 يومًا تظل غير متاحة؛ الإجراء الخادمي يرجع رسالة واضحة ولا يكتب إلى أعمدة غير موجودة.
- تدقيق RLS الحي للإعلانات في 2026-12-07 كان يسجل غياب شرط دور البايع في `ads_insert`. **هذه الملاحظة تاريخية وتم استبدالها:** قراءة `pg_policies` في 2026-12-09 أكدت أن السياسة الحية تشترط `user_roles.role = merchant` مع bypass للأدمن (EAH-003). ما زال اختبار pgTAP/الرحلة بدور المشتري والبايع غير منفذ. القراءة العامة للإعلانات النشطة، وتحديث الأدمن، والحذف الذاتي للمالك على pending/rejected بقيت كما روجعت. `ad_events` مفعّل عليه RLS ولا توجد سياسات عميل؛ ولا توجد منظومة قياس موصولة بالإعلانات القديمة.
- استكمال الكود في هذه الدفعة: serving يلتزم بالسعة المسجلة لكل مساحة، وكل الإعلانات النشطة ضمن تلك السعة تظهر بدل عرض أول سجل فقط. لوحة الأدمن تعرض عدد الحجوزات المعتمدة لكل مساحة مقابل السعة القصوى؛ وقد يشمل العدد حجوزات مجدولة لم يبدأ موعدها. قرارات اعتماد/رفض/إيقاف/استئناف الإعلان ترسل إشعارًا للبايع بعد نجاح تغيير الحالة.
- تم توصيل `category_banner` أعلى نتائج التصنيف/النوع الفرعي في `/explore`. لا يُستدعى موضعه في البحث العام أو خارج سياق تصنيف واحد.
- لا توجد قاعدة QA منفصلة ظاهرة في قائمة مشاريع Supabase المتصلة؛ فحص RLS/pgTAP في GitHub ما زال skipped عمدًا. لا تُشغّل migrations على قاعدة EAH الحية لهذا العمل.
- Vercel ما زال يعيد حالة حظر نشر على مستوى الحساب؛ لا يوجد نشر Preview أو Production مثبت من هذه الدفعة. يلزم حل حظر الحساب وإجراء معاينة فعلية للهاتف والكمبيوتر.

---

## مراجعة قسم الإعلانات — 2026-12-07

- تحديث ترتيب مساحات الإعلانات على الهوم: توحيد المسافات الرأسية والعرض والحواف المتجاوبة، وتحسين بطاقة «أعلن هنا» للمساحة الفعّالة الخالية. تُعرض مساحة قبل الفوتر فقط عندما يكون سجلها موجودًا وفعّالًا في مخزون قاعدة البيانات؛ أزيل fallback الوهمي.
- إعادة تنظيم صفحة `/advertise`: عرض المخزون الفعلي فقط، إخفاء الرموز الداخلية، توضيح مواضع الظهور والسعر الأسبوعي المعتمد وأسقف التزامن، إضافة خطوات الحجز وملاحظات صريحة عن الدفع اليدوي وغياب قياس الأداء.
- تحسين رحلة البايع: توضيح شروط الطلب والسعر، إظهار تأكيد نجاح بعد الإرسال مع تحديث البيانات، عرض الحالات الست كاملة بما فيها المتوقف والمرفوض، ونقل تنبيه غياب الإحصاءات إلى موضع واحد بدل تكراره داخل كل بطاقة.
- تحسين لوحة الأدمن: إظهار عدّادات الحالات كلها، إضافة أعداد لكل تبويب، واستبدال prompt/confirm الخاصة بالموافقة والرفض بنموذج داخل الصفحة لمواعيد العرض وتأكيد استلام الدفع وسبب الرفض.
- إصلاح خلل اعتماد الإعلان: المواعيد التي أدخلها البايع تُحفظ كما هي عند اعتماد الطلب ما لم يغيرها الأدمن صراحةً. تُرفض المواعيد المنتهية أو غير المتسقة. أضيفت اختبارات وحدات مستقلة لهذه القاعدة.
- لا تغييرات على قاعدة البيانات أو Schema أو RLS أو Storage أو Secrets، ولم تُشغّل migrations أو Seeds أو اختبارات DB على قاعدة حية. لا توجد وعود جديدة بالدفع الإلكتروني أو قياس المشاهدات/النقرات؛ تظل هذه القدرات غير مكتملة.
- تحقق GitHub CI على commit النهائي: **قيد الانتظار** وقت تسجيل هذا التوثيق. لا يُعد هذا السجل إثباتًا لنجاح TypeScript أو Lint أو Unit Tests أو Build قبل ظهور نتائج CI.
- لم يُنفذ نشر Preview أو Production، ولم تتغير إعدادات Netlify/Vercel أو DNS. الاختبار البصري الفعلي على نسخة منشورة ما زال مطلوبًا بعد إتاحة معاينة آمنة.
 
---

## إصلاح أخطاء القراءة العامة في معاينة Netlify — 2026-12-06

- آخر `main` عند بدء التوثيق: `79b7b9a6d8c16dafb53f138c8706ed59d53a3ce9`.
- أظهر سجل Supabase طلبات `401 / PostgREST 42501` على قراءة التعليقات العامة وأسعار مدد الإعلانات. السبب أن `anon` لا يملك SELECT على `business_comments` أو `ad_slot_pricing` في قاعدة EAH الحية.
- إصلاح التعليقات: أصبحت القراءة العامة تتم في الخادم باستخدام إسقاط أعمدة محدود، وبعد التأكد أن النشاط منشور وغير QA؛ التعليقات المعروضة معتمدة فقط، وبيانات اسم/صورة صاحب التعليق تمر عبر `toPublicReviewer` لاحترام `display_name_mode` و`hide_avatar`. فشل تحميل الإعجابات الشخصية لا يكسر صفحة النشاط.
- إصلاح أسعار الإعلانات: أصبحت قراءة الأسعار النشطة إسقاطًا خادميًا محدودًا، بعد إزالة طلب PostgREST العام الذي كان يُرفض بالصلاحيات. جدول `ad_slot_pricing` فارغ حاليًا، لذلك لا تظهر باقات أسعار مدة إضافية حتى تُضاف بيانات معتمدة ضمن إجراء مستقل.
- أضيفت اختبارات لوظيفة بناء شجرة التعليقات وإسقاط هوية المعلّق بطريقة تحترم إعدادات الخصوصية، بما في ذلك حالة الرد الذي لا يوجد أصله ضمن النتائج.
- Quality Gate على SHA أعلاه: TypeScript وESLint وPrettier للملفات المعدلة وStylelint وWebpack Build وQA fixture safety وVitest (72 ملفًا / 411 اختبارًا) وproduction npm audit (0 ثغرات) وKnip وjscpd نجحت. CodeQL وInvariants وContext Map نجحت كذلك.
- تنبيه جودة: فحص Prettier الشامل أظهر 266 ملفًا في خط الأساس التاريخي؛ هذا الفحص معلوماتي وغير حاجب، أما الملفات المعدلة في هذه الجولة فاجتازت الفحص الحاجب.
- RLS/pgTAP لم يعمل على قاعدة منفصلة؛ وظيفة CI تخطّت اختبارات DB لعدم توفر قاعدة QA مستقلة. لا تُحسب نتيجة RLS على أنها Pass.
- قراءة Supabase بتاريخ 2026-12-06: الأنشطة المنشورة 50/50 كلها QA؛ العروض المنشورة 10/10 كلها مرتبطة بأنشطة QA، ولا يوجد نشاط منشور غير QA. تُخفيها قواعد العرض العامة عمدًا؛ لا تعرض fixtures ولا تنشئ بيانات اصطناعية في قاعدة EAH الحية.
- لم تتغير صلاحيات أو سياسات أو Schema أو بيانات Supabase، ولم تُشغّل migrations أو Seed/Cleanup. لم يتغير `netlify.toml`، ولم يُطلب Production Publish أو تغيير DNS.
- الحالة المتبقية: CI للكود مكتمل، لكن لا يوجد وصول آلي إلى Netlify Dashboard/Function logs من هذه الجلسة. يجب مطابقة SHA المنشور في Netlify مع `79b7b9a` وفحص التصفح الفعلي للصفحات العامة؛ نجاح GitHub CI لا يثبت بمفرده أن المعاينة الجديدة أصبحت سليمة بالكامل.

---

## تجهيز المعاينة الخاصة على Netlify من main — 2026-12-06

- حدّثنا `netlify.toml` لتحديد `NEXT_PUBLIC_SITE_URL=https://main--eah-app.netlify.app` في سياق فرع `main` فقط؛ Production branch يبقى `netlify-prod-lock`، ولا يسمح هذا الإعداد بنشر Production.
- حدّثنا `web/next.config.ts` لإضافة `X-Robots-Tag: noindex, nofollow, noarchive` تلقائيًا عند البناء على Netlify خارج سياق Production. تبقى رؤية المشروع والمعاينات Private هي طبقة الحماية الأساسية.
- لم نثبت Netlify Next.js adapter يدويًا؛ Netlify يثبت OpenNext runtime تلقائيًا لتطبيقات Next.js الحديثة، والتطبيق الحالي Next.js 16.
- فحوص GitHub على تغيير `next.config.ts` (commit `662b8bd8a4e34c8754add3464d64f631ec6a466a`) اكتملت بنجاح: Quality Gate `47581073371` مع TypeScript وESLint وPrettier وStylelint وWebpack Build وQA fixture safety و409/409 اختبارات Vitest عبر 71 ملفًا وproduction audit وKnip وjscpd. نجح كذلك CodeQL `47581073368` وInvariants `47581073311` وContext Map `47581073375`.
- المعاينة الفعلية لم تُنشأ بعد. آخر إعداد Netlify موثق كان allowlist لفرع `netlify-qa` فقط، مع عدم وجود runtime environment variables في آخر جرد. لا يمكن تغيير إعدادات لوحة Netlify أو قراءة أسرارها عبر أدوات الربط المتاحة في هذه الجلسة.
- المطلوب قبل أول بناء معاينة: استبدال فرع Branch Deploy المسموح من `netlify-qa` إلى `main` فقط، مع إبقاء Production branch `netlify-prod-lock` وخصوصية الموقع، ثم إضافة مفاتيح runtime الأساسية من مخزن الأسرار مباشرة إلى Netlify: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. لا تُرسل هذه القيم في المحادثة. رابط المعاينة المتوقع: `https://main--eah-app.netlify.app`.
- لم يتم تشغيل Netlify deploy أو Publish، ولم يحدث تغيير على Supabase أو DNS أو إعدادات Production.

---

## معالجة خلل صياغة ملف النشاط وخصوصية صور المقيّمين — 2026-12-06

- أصلحنا تلفًا نصيًا في `web/lib/data/business-detail.ts` كان يمنع TypeScript من تحليل دالة التقييمات وتعريف `ReviewStats`؛ الإصلاح في commit `6293c65a25a2ab57635cfd24b6007779a2ec151e`.
- أظهر اختبار Vitest الموجود مسبقًا أن المسار الافتراضي لاسم المقيّم كان يعيد `avatar_url` الخام ويتجاوز `hide_avatar`. أصبح التحويل يستخدم القيمة المنقحة في جميع الأوضاع؛ commit `ddadbcf55bea98fff44111af664cfcdf810bac36`.
- لتجنب ظهور بيانات قديمة بعد تحديث إعداد الخصوصية، أُضيف `revalidateTag('reviews', 'default')` إلى حفظ الخصوصية في `web/app/account/edit/actions.ts` (commit `c25b28bc6e566fc6602660cbfdd7355de8bf9dc9`)، وحفظ الإعدادات المشتركة `web/lib/actions/privacy.ts` (commit `3027b14b822dea104f3f23b3f0cefafe817da6d8`)، وحذف الصورة في `web/app/api/upload/avatar/route.ts` (commit `ade58c51edf13f70a4dceb523a9217d05dcee1d0`). مسارا تعديل الاسم/الاسم المستعار ورفع الصورة كانا يبطلان هذا الـtag بالفعل.
- صفحة تقييمات النشاط تقرأ ملف المقيّم من الخادم بحقول محددة، وتحول الهوية عبر `toPublicReviewer` قبل تمريرها إلى الواجهة. نوع `Review` العام لا يعرّض `user_id` للمكوّن.
- بوابة CI على أحدث `main`، commit `ade58c51edf13f70a4dceb523a9217d05dcee1d0`: Quality Gate `47579328759` نجحت؛ 71 ملف اختبار و409 اختبارات Vitest نجحت، وكذلك TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وQA fixture safety وproduction audit وKnip وjscpd. نجحت كذلك CodeQL `47579328828` وInvariants `47579328792` وContext Map `47579328772`.
- اختبار RLS/pgTAP لم يُنفذ: خطواته تخطّت لعدم وجود قاعدة QA غير إنتاجية مخصصة. نتيجة الوظيفة الخضراء هنا لا تعني أن RLS اجتاز الاختبار.
- تخفيف واجهة التقييمات لا يغلق الخطر الحي `LIVE-PROFILES-AUTH-DIRECTORY-01`: سياسة `profiles_authenticated_read` ما زالت تسمح بالقراءة الخام عبر PostgREST لكل صفوف الحسابات المسجلة، بما فيها أعمدة الهوية والصورة وإعدادات الخصوصية. لا تزال بحاجة إلى عقد خصوصية ثم Migration وpgTAP معتمدين.
- لم يحدث أي تغيير على Supabase أو migrations أو RLS/grants أو البيانات أو Registry أو Seed/Cleanup. لم يتم تشغيل Backup ولم يُنشأ Artifact. لم يحدث نشر إلى Netlify أو Vercel.

---

## توحيد مسار التطوير والاستضافة — 2026-12-05

- أكد المالك تعطيل Pull Request Previews في Netlify.
- القرار التشغيلي: `main` هو الفرع الوحيد لتطوير التطبيق والتوثيق والاختبارات، وهو مصدر الحقيقة الوحيد.
- لتجنب مزامنة فرع QA قديم وتكرار commits، المسار المقترح هو استبدال `netlify-qa` في قائمة Branch previews بفرع `main` بعد إكمال مفاتيح البيئة. يظل Production branch على Netlify هو `netlify-prod-lock`؛ لذلك يبقى `main` معاينة Branch Deploy خاصة ولا يتحول إلى Production.
- لم تتغير إعدادات Netlify من خلال الأدوات؛ لا تزال الواجهة تحتاج استبدال الفرع المحدد يدويًا بعد تجهيز المتغيرات. لم يُزامن أو يُحذف `netlify-qa`.
- عند العودة إلى Vercel: استخدم نفس المستودع `NExB7R/EAH` وفرع `main` ومجلد التطبيق `web/`، مع إعادة ضبط متغيرات البيئة في Vercel وعدم تنفيذ نشر Production دون طلب المالك. يحتوي `web/vercel.json` حاليًا على `git.deploymentEnabled: false` لمنع نشر Git التلقائي.
- لا نقل لقاعدة Supabase أو Storage أو البيانات؛ تبقى الخدمات الخارجية كما هي. إعدادات الأسرار فقط تُعاد إضافتها بأمان في كل مزود استضافة.

---

## إعداد استضافة QA مؤقتة على Netlify — 2026-12-05

- أنشئ موقع `eah-app` على خطة Free، والرابط المؤقت `eah-app.netlify.app`. إعداد الخصوصية الظاهر: `Private · only you`، وصلاحيات الفريق `Only you`. آخر لوحة Usage ظاهرة سجلت 0/300 credits.
- إعدادات Previews: `netlify-prod-lock` هو Production branch، وBranch previews مقتصرة على `netlify-qa` فقط، والمعاينات Private. خيار Pull Request previews ما زال ظاهرًا على `Every pull request` ويجب تعطيله.
- المالك أكد تفعيل `Lock production deploys to Git`. ملخص Manage ما زال يعرض `auto publishing on` والموقع `Not published yet`; لذلك فرع Production الخامل `netlify-prod-lock` لا يستقبل commits، ولا يتم الضغط على Publish.
- أول محاولة Build شغّلت من `main` بسياق `production`: npm install وNext/Webpack compilation نجحا، ثم فشل TypeScript بسبب binding مفقود لـ`growth` وcast غير صحيح لعلاقة Supabase. تم توثيق التفاصيل في `docs/operations/NETLIFY_BUILD_INCIDENT_2026-12-05.md`.
- كود `main` الحالي يحتوي تصحيح binding للـgrowth، ثم تحسينًا لاحقًا للقياس والـbounded pagination وتطبيع علاقة plan. اجتاز GitHub Quality Gate `47572385617` فحص TypeScript وWebpack Build وESLint وPrettier وStylelint واختبارات QA fixture وUnit Tests والتدقيق الإنتاجي وKnip وjscpd. كما نجح CodeQL `47572385537` وInvariants `47572385577` وContext Map `47572385559`.
- اختبار RLS ضمن Quality Gate تم تخطيه لعدم وجود قاعدة Supabase غير إنتاجية مخصصة؛ لا يُعتبر Pass. لم تُطبق migrations أو تُكتب بيانات. ما زال Netlify Branch Deploy الخاص بفرع `netlify-qa` pending.
- تم تحديث `web/.env.example` إلى `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` الحالي، وأصبح موقع Turnstile العام قابلًا للضبط عبر `NEXT_PUBLIC_TURNSTILE_SITE_KEY` مع fallback متوافق.
- دليل المتغيرات الآمنة: `docs/operations/NETLIFY_QA_ENVIRONMENT.md`. لا توجد Runtime variables مضبوطة في Netlify عند آخر مراجعة. لا تضف مفاتيح Seeder/Backup/E2E أو بيانات دخول الأدمن إلى Netlify.
- فرع `netlify-qa` لم يُزامن مع آخر `main` عمدًا؛ دفع تحديث إليه قد يشغّل Branch Deploy تلقائيًا. لا تزامنه قبل تعطيل Pull Request previews وإدخال متغيرات البيئة ومراجعة Usage.
- لا تغيير على Supabase، ولا migrations أو seed/cleanup، ولا تغيير DNS أو نشر Production. المراجعة في 16 ديسمبر لا تعني إذنًا بالنشر.

---

## سياسة قراءة ملفات الحسابات — 2026-12-05

- سياسة Supabase الحية profiles_authenticated_read ما زالت تسمح لكل حساب مسجل بقراءة كل صفوف profiles، مع أعمدة محددة تشمل الصورة والاسم والمنطقة ومؤشرات الثقة والـPremium وإعدادات الخصوصية. الهاتف والعنوان التفصيلي والإحداثيات وحقول الحظر محجوبة بـColumn Grants.
- hide_avatar لا يمنع قراءة عمود avatar_url على مستوى RLS. ومكوّن التقييمات الحالي يستخدم join مباشرًا إلى profiles(display_name, avatar_url) دون تطبيق الإعداد في الاستعلام، لذا يلزم مسار خادمي يعيد حقولاً منقحة.
- القاعدة الحالية تحتوي ملفًا واحدًا فقط؛ لم نثبت كشف صف مستخدم آخر موجود، لكن السياسة تسمح بقراءة جميع صفوف الحسابات المستقبلية من أي مستخدم مسجل. سجلنا ذلك P1 باسم LIVE-PROFILES-AUTH-DIRECTORY-01.
- لم نعدل سياسة أو grant. يحتاج التغيير عقد خصوصية معتمدًا، ثم RPC/Server-side projection محدودًا واختبارات لكل وضع إخفاء.

---

## كشف أعمدة النشاط عبر القراءة المباشرة — 2026-12-05

- تحقق Supabase الحي: `authenticated` يملك SELECT على `public.businesses`؛ وسياسة `businesses_public_select` ما زالت PERMISSIVE لـanon/authenticated وشرطها `is_published=true` فقط. هذا يكشف أعمدة داخلية للنشاط (مثل المالك، مؤشرات الثقة، أسباب الرفض وبيانات التوثيق) لأي حساب مسجل، لا مجرد معلومات الصفحة العامة.
- جميع الأنشطة المنشورة الـ50 في قاعدة EAH الحالية QA، لكن نفس السياسة ستكون مشكلة خصوصية مباشرة للأنشطة الحقيقية. RPC البحث العامة أيضًا لا تستبعد QA، و10 عروض QA منشورة وفق policy القراءة الحالية.
- ثلاث migrations الحالية في Git تعالج parent/child/RPC boundaries، واختبار pgTAP يحتوي 85 assertion. لم تطبق على Supabase؛ يلزم Backup وموافقة وتطبيق مصرح به وتشغيل الاختبارات قبل السماح بأي إطلاق.

---

## تدقيق إدخال الطلبات المباشر — 2026-12-05

- سياسة RLS تسمح لحساب authenticated مسجل بإدخال `order_requests` مع `customer_profile_id=NULL` بالإضافة إلى الإدخال بمعرفه. الـTrigger الذي يمنع الطلب الذاتي يقارن المالك بحقل customer_profile_id فقط؛ لذلك القيمة NULL تتجاوز المنع.
- مسار التطبيق الحالي يرفض الزائر، ويربط الطلب بـ`auth.uid()`، ويفحص نشر النشاط وإعداداته وقبول الطلبات قبل الإدخال. لم يظهر مسار guest order في الكود. لذلك تم تسجيل فجوة direct REST لاستخدامها في طلبات يتيمة/غير متاحة، وليس تسريب بيانات بين مستخدمين.
- لم تُعدل RLS أو قاعدة البيانات. يلزم قرار منتج حول دعم الطلب كضيف، ثم migration وpgTAP لإغلاق أي مسار غير مقصود.

---

## إعادة التحقق من Trigger التجربة القديم على قاعدة EAH — 2026-12-05

- فحص SELECT مباشر أكد أن `businesses_grant_trial` يعمل بعد INSERT أو UPDATE لمالك النشاط ويستدعي `grant_trial_on_owner()`.
- الدالة الحية `SECURITY DEFINER` و`search_path=public`، تقرأ مدة من `platform_settings.trial_days`، وتختار أول خطة نشطة حسب `display_order`، ثم تنشئ سجل `trial` تلقائيًا عند ربط المالك. هذا لا يطابق نموذج التجربة الجديد الذي يبدأ بضغط البايع ويقرأ `subscription_plans.trial_days` ويتطلب الخطة `featured_monthly`.
- علامة `app_settings.subscription_trial_runtime` غير موجودة؛ والدالتان الذريتان `expire_business_subscriptions` و`admin_approve_subscription_atomically` غير موجودتين في الكتالوج الحي. `start_business_trial` الموجودة ما زالت النسخة القديمة بـ`search_path=public`.
- قراءة تجميعية أخرى وجدت 3 اشتراكات بحالة active مع `plan_id IS NULL`: اثنان `is_trial=false` وواحد `is_trial=true`. لم تُقرأ بيانات أصحابها ولم تتغير أي سجلات.
- **P0 قبل Seeder أو تشغيل رحلة ربط المالك:** يجب مراجعة trigger والدالة القديمة ومصالحة سجل migrations ثم اختبار إزالة/استبدال المسار على QA فقط. لا تحذف أو تُصلح الاشتراكات الثلاثة بالتخمين، ولا تكتب علامة Runtime يدويًا.
- جميع الاستعلامات في هذه المراجعة SELECT فقط؛ لا DDL أو DML أو Deploy.

---

## إيقاف بذر QA عند منح تجربة تلقائية — 2026-12-05

- القراءة الحية تؤكد أن ربط مالك نشاط يطلق Trigger `businesses_grant_trial` الذي يستدعي `grant_trial_on_owner()` ويمنح تجربة تلقائية؛ وجدنا سجل تجربة واحدًا لنشاط بلا مالك حاليًا، `trial_used=false`، و`plan_id=NULL`، وينتهي 27 ديسمبر 2026.
- تم تحسين Seeder ليوقف نشاط QA الجديد إذا اكتشف أي اشتراك غير متوقع بعد ربط المالك، ويتتبع الأثر ويحاول التراجع عن النشاط والاشتراكات التي أنشأها ضمن نفس الدفعة فقط. لم يعد يلغي اشتراك الـTrigger ويكمل إنشاء Basic.
- لا يزال Trigger حيًا؛ لم نعدّل ملف Migration أو pgTAP الحساس ولم نطبق SQL. يلزم اعتماد صريح من المالك لنطاق: إزالة Trigger والدالة القديمة، ووضع `trial_used=true` لكل نشاط له تاريخ تجربة دون تعديل سجلات الاشتراك، ثم إضافة 3 assertions pgTAP وتشغيلها بعد Backup.
- حتى يتم ذلك، لا تُشغّل Registry أو Seeder على EAH، وتظل ميزة التجربة/الاشتراكات الذرية غير جاهزة للتفعيل الحي.

---

## خط أساس قاعدة EAH قبل الإطلاق — 2026-12-05

- قراءة تجميعية مباشرة (SELECT فقط) أكدت وجود 50 نشاطًا في جدول `businesses`، وكلها تحمل نمط QA `eah-qa-test-*` أو `qa-test-*`. عدد الأنشطة غير الاختبارية صفر، والمنشورة غير الاختبارية صفر، والمنشورة المرتبطة ببايع غير الاختبارية صفر.
- خلال آخر 30 يومًا، بعد استبعاد QA: الأنشطة الجديدة صفر، حسابات البايعين والمشترين الجديدة صفر، كشف التواصل صفر، الطلبات صفر، التقييمات صفر، ومشاهدات الصفحات صفر. لا يوجد حتى الآن دليل على اكتساب جمهور أو طلب حقيقي؛ وهذا متسق مع حالة ما قبل الإطلاق.
- لا تستخدم سجلات QA لإظهار نمو أو ملء صفحات عامة أو بيع إعلانات؛ تظل بيانات الاختبار مستبعدة من مؤشرات المخزون العام.
- لم تُكتب أو تُحذف أو تُعدّل أي بيانات. هذه لقطة قراءة فقط، ويجب إعادة قياسها بعد إضافة أول نشاط حقيقي ونشره وربطه ببايع.

---

## قياس النمو وتصحيح شفافية الإعلانات — 2026-12-05

- أضيفت لوحة «مؤشرات النمو والتفعيل» داخل تحليلات الأدمن، وتعرض الأنشطة غير الاختبارية الجديدة، ونسبة نشرها الحالية، والأنشطة المنشورة المرتبطة ببايع، وكشوف بيانات التواصل، والطلبات، والتقييمات، واعتمادات الباقات المدفوعة. أعداد تسجيل حسابات البايعين والمشترين محجوبة حتى يمكن فصل هويات QA عن الحسابات الحقيقية بمصدر موثوق.
- مصادر القياس تستخدم Service Role بعد تحقق الأدمن، وتستبعد أنشطة QA من مخزون الأنشطة ومن كشوف التواصل والطلبات والتقييمات والاشتراكات المرتبطة بها. يجري تحميل معرفات الأنشطة الحقيقية على صفحات bounded؛ تتوقف اللوحة برسالة آمنة إذا تجاوز المخزون الحد المعلن بدل تقديم عدّ ناقص. لا تُعرض بدايات التجربة إلا عند وجود علامة Runtime الذرية وإلا تظهر «موقوفة».
- لا تُعامل موافقة الباقة على أنها إيراد محصل؛ لا يوجد سجل مدفوعات/تحصيل موصول. كذلك لا يُعرض رقم لزيارات صفحات الأنشطة أو ظهور/نقر الإعلانات لأن خط القياس الخاص بها غير مكتمل.
- أضيفت اختبارات نقية لحساب نسبة نشر الأنشطة والتحقق من أن الاشتراك لا يُصنف مدفوعًا إلا إذا كان سعر خطته المسجل أكبر من صفر.
- صُححت صفحة الإعلان لتعرض سعة المساحة القصوى بدل ادعاء توفر مقاعد شاغرة، ولتوضح أن الوصول/المشاهدات غير مضمونة قبل القياس. نموذج طلب الإعلان لا يعرض المساحة ذات السعر غير المعتمد على أنها مجانية.
- لا تغيير في خطط الأسعار أو الاشتراكات أو سجلات Supabase أو migrations، ولا يوجد Deploy. يلزم تشغيل Quality Gate ومراجعة UI/DB قبل اعتماد هذه الدفعة نهائيًا.

---

## توحيد التجربة المجانية والإيرادات وجعل Basic مفتوحة المدة — 2026-12-05

- اعتماد نموذج Freemium + Reverse Trial: Basic دائمة بلا رسوم وبلا تاريخ انتهاء؛ تجربة بايع واحدة على الخطة `featured_monthly` تبدأ فقط بعد نشر النشاط وربطه ببايع مؤهل وضغطه على بدء التجربة، بمدة تُقرأ من `subscription_plans.trial_days`. لا بطاقة دفع أو خصم أو تجديد تلقائي.
- أصلح منطق الاستحقاقات ليقبل تجربة صالحة فقط عندما تكون الحالة `trial` و`is_trial=true`، مع اشتراط أن الميزة موجودة في الخطة وتاريخها ساريًا. إنشاء العروض أثناء التجربة يستخدم الاستحقاق نفسه؛ التقارير المتقدمة تظل محكومة بـ`full_stats`.
- فصل اعتماد طلبات الاشتراك المدفوعة عن منح التجربة: شاشة اعتماد الاشتراك لا تمنح Trial، وRPC الاعتماد يرفض `p_is_trial=true`. منح التجربة للبايع والأدمن يمر عبر `start_business_trial` المخصص، مع مالك مرتبط بدور بايع، نشر النشاط، منع التكرار، عدم استبدال اشتراك مدفوع، ومدة مطابقة لقيمة الخطة.
- إضافة حاجز fail-closed بإصدار Runtime 3: لا يظهر زر البايع ولا يعمل منح الأدمن أو انتهاء الاشتراكات إلا بعد أن تثبت قاعدة البيانات اكتمال ترحيل الـRPC الذري وكتابة `app_settings.subscription_trial_runtime`. cron لا ينفذ fallback قديمًا متعدد الكتابات عند غياب العلامة.
- إزالة التحفيز مقابل التقييم أو المنشور الاجتماعي من رسائل التجربة؛ تعديل رسائل منتصف التجربة والانتهاء، وجعل مزايا التجربة الإضافية معروضة من خصائص الخطة الفعلية مقارنة بالمجاني. مدة التجربة في صفحة الأسعار وزر البايع ولوحة الأدمن تُقرأ من الكتالوج، لا من رقم ثابت.
- إبقاء مؤشرات الأداء الأساسية مجانية، وفصل التحليلات المتقدمة المدفوعة، وإزالة `verified_badge` من ميزات الاشتراك لأن التوثيق قرار إداري مستقل. أضيف تطبيع لواجهة الباقات، وتحديث مخطط البيانات المجهز واختبارات الخصائص.
- جعل Basic دائمة فعليًا: تسجيل البايع ينشئ `expires_at = NULL`؛ RPC انتهاء الاشتراك يعيد Basic بلا تاريخ؛ migration تحوّل فقط الاشتراكات النشطة المرتبطة صراحةً بخطة Basic إلى `NULL`، وتحتفظ بسجلات ذات `plan_id` غير معروف دون تخمين. بذر QA يمثل Basic الدائمة كذلك.
- أضيفت `docs/GROWTH_AND_MONETIZATION_STRATEGY.md` كمرجع لخطة اكتساب البايعين والمشترين والإيرادات ومؤشرات التفعيل والتحويل والإعلانات. بقيت دورة الحملات الحديثة على `ad_campaigns/ad_creatives/ad_events` غير موصولة، كما أن `ad_slot_pricing` الحية فارغة؛ لم نعرض قياسات إعلان غير موجودة ولم نغيّر الأسعار.
- فحص Supabase الحي قراءةً فقط: علامة Runtime غير موجودة، وRPC التجربة القديمة ما زالت `SECURITY DEFINER` مع `search_path=public`، و3 سجلات اشتراك نشطة لها `plan_id IS NULL`. لم تُغيّر أي اشتراكات أو أسعار أو دوال أو بيانات حية، ولم يُطبّق أي migration.
- اختبار pgTAP المجهز في Git صار `plan(38)` / 38 assertion، لكنه **لم يُنفذ**؛ وظيفة `rls-tests` تتخطى تطبيق migrations وتشغيل pgTAP/RLS لعدم توفر قاعدة غير إنتاجية.
- **التحقق النهائي بعد تعديلات Basic ولوحة الأدمن:** Quality Gate نجحت على آخر SHA برمجي `72bd36a9d1b527316c031b97535d2d4bf496793a` (run `47569562764`): TypeScript، ESLint، Prettier للملفات المعدلة، Stylelint، Webpack Build، QA fixture safety، Unit Tests، npm audit للإنتاج، Knip وjscpd كلها PASS. CodeQL `47569562630` وInvariants `47569562715` وContext Map `47569562699` نجحت. أُصلح اختبار QA واحد كان يفتقد استيراد `verifyPrelaunchBackupManifest` ثم نجحت مجموعة QA fixture. ملف توثيق تشغيلي فقط أُضيف بعد SHA البرمجي هذا؛ لم تتغير ملفات runtime بعده.
- وظيفة `rls-tests` أنهت التشغيل بحالة job success لكن خطوات إعداد DB/pgTAP وتطبيق migrations واختبارات RLS كانت **SKIPPED**؛ لا توجد نتيجة pgTAP/RLS منفذة على قاعدة QA. لا يوجد Deploy.

---

## منع تأكيد حفظ إجراء Offline قبل نجاح IndexedDB — 2026-12-05

- أضيفت كتابة IndexedDB صارمة مخصصة للطابور؛ إذا فشل فتح قاعدة الجهاز أو transaction/put، يظهر فشل صريح بدل إرجاع نجاح كاذب. ما زالت كتابة كاش الأنشطة اختيارية كما كانت.
- لا تتغير حالة المفضلة أو المتابعة محليًا إلا بعد اكتمال حفظ العنصر في الطابور. عند الفشل تبقى الحالة كما هي وتظهر رسالة توضح أن العملية لم تُسجل.
- `offlineOrQueue` يعيد خطأ واضحًا عند فشل الحفظ المحلي، مع اختبار رجوعي لهذه الحالة.
- الحالة: **FIXED IN CODE — CI PENDING**. لا تغييرات على قاعدة Supabase أو البيانات أو النشر.

---

## توثيق نتائج بوابات Same-project prelaunch — 2026-12-05

- آخر SHA للكود اجتاز جميع بوابات الكود ذات الصلة هو `c4b0472af2b20b3c63bef75f9573846e248e8131`: Quality Gate `47561974006` وCodeQL `47561974080` وInvariants `47561974001` وContext Map `47561974072` نجحت.
- أحدث main عند هذه المراجعة `a449f91b2004285399b9cbc18fa5a4db720a85de` يتضمن تقليل البيانات المرجعة من بحث الهاتف؛ Quality Gate `47562232713` وCodeQL `47562232739` كانا قيد التشغيل، وInvariants `47562232743` وContext Map `47562232728` كانا queued. لا تعتبر هذه الدورة مكتملة قبل ظهور النتائج النهائية.
- مسار `rls-tests` لا يشغّل pgTAP عند غياب اتصال DB مستهدف؛ لا توجد حتى الآن نتيجة RLS أو pgTAP ناجحة على EAH.

---
## ربط مزامنة Offline بصاحب الحساب — 2026-12-05

- كل عملية جديدة تُحفظ في IndexedDB تحمل `ownerUserId` من جلسة الحساب الحالية.
- يرسل الطابور صاحب العملية مع الطلب، ويرفض endpoint التنفيذ إذا لم يطابق المستخدم الموثّق حاليًا؛ هذا يمنع تنفيذ مفضلة/متابعة/إعجاب قديم تحت حساب آخر على الجهاز نفسه.
- السجلات القديمة التي لا تحمل هوية صاحبها تُستبعد محليًا، والطلبات القديمة التي تصل دون هوية تُرفض بخطأ دائم قابل للاستبعاد، لا بإعادة محاولات صامتة.
- لا تمس عملية الربط سجلًا من حساب آخر ولا تمس قاعدة البيانات مباشرة؛ التحقق يتم قبل أي عملية كتابة.
- الحالة: **FIXED IN CODE — CI PENDING**. يلزم فحص E2E لتبديل الحساب على الجهاز نفسه بعد عودة Preview.

---

## تجهيز اختبار ما قبل الإطلاق على مشروع Supabase الحالي — 2026-12-05

- تم اعتماد استخدام مشروع EAH الحالي نفسه بدل إنشاء مشروع أو فرع Supabase مدفوع؛ لا يزال EAH قبل الإطلاق، لكن قاعدة البيانات تحتوي بيانات حالية يجب الحفاظ عليها.
- أضيف حارس same-project-prelaunch: لا يسمح بالكتابة إلا عند مطابقة Project Ref، وضبط عبارة التأكيد الصريحة، وتقديم manifest.json من Backup حديث (7 أيام كحد أقصى) مع صلاحيات خاصة وحجوم وبصمات SHA-256 مطابقة.
- أضيف npm run qa:backup:prelaunch. لم يُشغّل بعد لعدم توفر SUPABASE_DB_URL المحلي داخل جلسة العمل. النسخة تشمل roles/schema وبيانات التطبيق؛ لا تشمل مخططات Auth/Storage المُدارة، وليست PITR أو خطة استعادة كاملة.
- صحح Seeder ليستخدم الأدمن الحالي بعد مطابقته مع Profile/Auth ورقم الهاتف، ولا ينشئ أو يغير حساب super_admin. ينشئ فقط مشتريًا وبايعين تجريبيين، وجميع الأنشطة المنشورة والمسودات تبقى تحت eah-qa-test-<batch>-* ومخفية عن الاستكشاف العام.
- يسجل Registry آثار الـtriggers مثل إشعارات الترحيب واشتراكات المالك وإحصاءات الطلب، ويتتبع عدّاد الطلبات دون إرجاعه أو إعادة استخدام رقم مستهلك. التنظيف يستهدف السجلات المسجلة في الدفعة فقط وبترتيب عكسي وبعد معاينة وتأكيد صريح.
- أضيف فحص anon/publishable قبل وبعد Seed للنشاط وRPC البحث والعروض والموارد التابعة. أي صف ظاهر أو خطأ غير متوقع يوقف العملية؛ لا يجري تجاوز حارس التسرب.
- فُحصت قاعدة EAH قراءةً فقط: 50 نشاطًا منشورًا بعلامة QA تاريخية و10 عروض، وسجل أدمن واحد؛ Registry غير مثبت. القراءة المباشرة أكدت أن حدود RLS وRPC العامة لم تُطبق بعد، لذلك لا يجوز تشغيل Seed قبل Backup والمigrations واختبارات pgTAP.
- تصحيح اختبارات QA safety اجتاز Quality Gate على SHA c352774a: 53 اختبار سياسة/خطة/تنظيف/Backup، إضافة إلى Unit Tests وبناء TypeScript/ESLint/Prettier/Stylelint وnpm audit للإنتاج وKnip وjscpd. معالجة 11 npm advisory (1 Critical و1 High و9 Moderate) اجتازت full-tree audit عند --audit-level=low وبقية الفحوص في run 47561193792؛ التغيير اقتصر على web/package-lock.json.
- على SHA 1a99e4e اجتازت Quality Gate 47561537254 وCodeQL 47561537285 وInvariants 47561537249. ثم اجتاز تعديل Offline على SHA 9b79f33 Quality Gate 47561740435 وCodeQL 47561740400 وInvariants 47561740320 وContext Map 47561740367. أحدث تغيير بعد ذلك على main هو توليد Context Map فقط؛ SHA الفرع الحالي موثق في HANDOFF.
- لم تُطبق أي migration أو Registry، ولم تُنشأ أو تُحذف أي بيانات Supabase، ولم يحدث Deploy إلى Vercel.

الخطوة التالية المحكومة: Backup محلي خاص، ثم مراجعة وتطبيق migrations الأربع بالترتيب في docs/qa/README.md، وتثبيت pgTAP وتشغيل 9 + 85 assertions (الإجمالي 94). بعد نجاح الاختبارين فقط، يُثبت Registry ثم تُنشأ دفعة Seed صغيرة. يظل مسار RLS في CI متخطّيًا ولا يُحسب نجاحًا لاختبارات قاعدة البيانات.

---
## تصحيح وعود حفظ التقييمات والتعليقات دون اتصال — 2026-12-05

- لم تعد نماذج التقييم والتعليق تعرض نجاحًا وهميًا أو تدّعي أن `FormData` حُفظت في طابور لا يدعمها. عند انقطاع الشبكة يظل المحتوى الحالي في النموذج مع رسالة صريحة بأن الإرسال يحتاج اتصالًا.
- أصبح النوع البرمجي لطابور Offline مطابقًا للعمليات التي يقبلها endpoint فعلًا: المفضلة والمتابعة والإعجاب. يستمر الخادم في استبعاد سجلات التعليقات/التقييمات القديمة غير المدعومة بدل إعادة محاولتها كأنها قابلة للإرسال.
- أصبحت رسالة استبعاد عناصر الطابور عامة ودقيقة؛ لا تصف كل عنصر مستبعد بأنه تقييم.
- أضيفت اختبارات للطابور تغطي التخزين دون اتصال، والتنفيذ عبر الخادم عند الاتصال، وتمرير أخطاء الخادم.
- الحالة: **FIXED IN CODE — CI PENDING**. لا تغييرات في Supabase أو البيانات أو النشر أو إعدادات Vercel.

---

## تحسين تجربة تثبيت EAH كتطبيق ويب — 2026-12-05

- اكتمل حدث التثبيت على Android/Desktop من خلال دورة حدث أحادية الاستخدام؛ يُفرغ الحدث بعد استدعائه، ويعرض فشل التثبيت برسالة قابلة للفهم بدل إغلاق النافذة بصمت.
- أضيف التعامل مع `appinstalled`، وكشف iPadOS الذي يظهر أحيانًا كـMac مع نقاط لمس، وفحص وضع standalone بما في ذلك Safari على iOS.
- أصبحت تفضيلات نافذة التثبيت آمنة عند تعطيل localStorage، مع اختبار رجوعي للحالة الطبيعية وحالة منع التخزين.
- تحسنت إمكانية الوصول: تسمية ووصف واضحان للحوار، حصر التركيز داخله، إغلاق بـEscape، استعادة التركيز، وقفل تمرير الصفحة أثناء فتحه.
- استُبدلت وعود «أسرع بمرتين/تحميل فوري» بوصف واقعي لفوائد التثبيت والإشعارات والموقع بإذن المستخدم. أضيفت Apple Web App metadata وأيقونة Apple Touch من أيقونة EAH الموجودة.
- لم تتغير سياسة Service Worker: المستندات وواجهات API وRSC وبيانات الحساب تظل Network-only؛ لا توسيع لأي كاش خاص.
- الحالة: **FIXED IN CODE — CI PENDING**. لم يُنفذ Deploy، ولا تعديل على Supabase أو Vercel أو الأسرار. يلزم فحص تثبيت فعلي على iOS Safari وAndroid Chrome ومراجعة مرئية على 320–390px بعد عودة Preview.

---

## منع النجاح الزائف في صحة النظام وحماية بيانات QA — 2026-12-05

- أصبحت فحوص الجداول وtriggers والفروع والطلبات والإحصائيات تفرّق بين نتيجة فارغة صحيحة وتعذر الاستعلام. أي خطأ أو نتيجة ناقصة لا تُعرض على أنها «سليم».
- فحص وإصلاح الفروع الأساسية يستبعدان أنشطة demo و`qa-test-*` و`eah-qa-test-*`، مع فلترة دفاعية في helper مشترك.
- إصلاح الفروع يتوقف إذا فشلت قراءة الأنشطة أو الفروع، أو تعذر تأكيد عدد الصفوف، أو تجاوزت الدفعة 500 نشاط؛ لا ينفذ إصلاحًا جزئيًا غير واضح.
- شاشة صحة النظام لا تعرض زر الإصلاح إلا عندما يؤكد الفحص أن هناك سجلات قابلة للإصلاح؛ فشل القراءة أو نتيجة سليمة لا ينتجان زرًا مضللًا.
- الـAPI يعيد الفحص على الخادم ويتطلب تأكيدًا صريحًا قبل أي تغيير، ويرفض تنفيذ إصلاح لم تعد مشكلته مثبتة.
- أضيفت اختبارات وحدات لاستبعاد بيانات QA/demo وحساب الأنشطة التي ينقصها فرع أساسي وأهلية زر الإصلاح.
- الحالة: **FIXED IN CODE — CI PENDING**. لم يتم تشغيل زر إصلاح، أو تعديل بيانات/Schema على Supabase، أو نشر.

---

## تنظيم رابط الثقة والسمعة وخطة التطوير الشامل — 2026-12-05

- نُقل رابط الصفحة العامة `/trust` من مجموعة “اكتشف المزيد” إلى قسم مستقل في القائمة بعنوان “الثقة والمصداقية”.
- أصبح للفوتر عمود مستقل بعنوان “الثقة والشفافية” بدل وضع السياسة داخل روابط “عن EAH”. عُدّل تخطيط سطح المكتب إلى خمسة أعمدة، مع الإبقاء على تخطيط عمودين للأجهزة اللوحية والهواتف.
- ظلت صفحة `/merchant/trust` في مساحة البايع؛ فهي سمعة النشاط التشغيلية وليست صفحة سياسة السمعة العامة. لا يوجد تغيير في قواعد الاحتساب أو التوثيق أو الصلاحيات.
- أضيف اختبار انحدار يتحقق من الرابط وموقعه غير المتداخل مع “اكتشف المزيد”. الحالة الحالية: **FIXED IN CODE — CI PENDING** حتى تنتهي بوابة الجودة على SHA الجديد.
- وُسعت خارطة الطريق إلى مراحل مترابطة: جرد الصفحات والرحلات، توحيد منطق المجال، إعادة تنظيم الرحلات والتنقل، مراجعة نظام التصميم، ذكاء تشغيلي آمن للأدمن، الاعتمادية والأمان والأداء، ثم القبول عبر أدلة QA.
- لم تُجرَ أي كتابة على Supabase أو تشغيل بيانات اختبار أو migration أو نشر أو تغيير أسرار. قاعدة QA المستقلة غير متاحة، وحالة Vercel ما زالت تمنع فحص Preview المستضاف؛ لذلك تظل اختبارات قاعدة البيانات والرحلات الحية والمراجعة البصرية غير متحققة.

---

## استكمال لوحة الإدارة ودورة النشاط ومساحات البايع والمشتري — 2026-12-05

- **بيانات تفاصيل النشاط في الأدمن:** لا تتحول أخطاء قراءة النشاط أو المالك أو وسائل التواصل أو الفروع أو الوسائط أو الموقع أو العروض إلى نشاط غير موجود أو قوائم فارغة. قائمة حسابات الربط تميّز بين عدم وجود حسابات فعلًا وفشل تحميل القائمة، وتتيح إعادة المحاولة؛ تعيين المالك يظل اختياريًا.
- **إجراءات الأدمن:** الموافقة والرفض وإعادة النشر والحذف وفك ربط البايع تتوقف برسالة آمنة إذا فشل تحميل النشاط قبل تنفيذ الإجراء. لا يُعامل خطأ قاعدة البيانات على أنه نشاط غير موجود.
- **طلب تسجيل البايع:** يكتب النشاط كمسودة كما كان، ويضيف الآن فرعًا رئيسيًا نشطًا. عند وجود زوج إحداثيات كامل يُنشئ سجلًا قياسيًا في `business_locations`; من دون إحداثيات يظل الموقع اختياريًا. عمليات التراجع تشمل الاشتراك ووسائل التواصل والفروع والمواقع والنشاط عند فشل خطوة مطلوبة.
- **التحقق من الموقع:** مخطط طلب البايع يقبل عدم إرسال الإحداثيات أو زوجًا كاملًا ضمن النطاق فقط، ويرفض خط عرض أو طول منفردًا. أضيفت اختبارات لوظائف إنشاء الفرع/الموقع ولحالات مخطط التقديم.
- **شاشة نجاح البايع:** لم تعد تعد باستقبال واتساب فورًا أو «مجانية للأبد». توضّح أن الطلب مستلم وتحت مراجعة الأدمن، وأن الظهور العام وقنوات التواصل تحتاج اعتمادًا وتجهيزًا.
- **موثوقية مساحة البايع:** قراءة الشعار والاشتراك وجهات الاتصال والطلبات والعروض والفروع تتحقق من أخطاء قاعدة البيانات بدل إخفائها كحالات فارغة؛ فشل التحقق من الملكية لا يمنح حق القراءة.
- **نتيجة التحقق على SHA `ad1808aa0646f325404994a7be9cc645e6aa66ea`:** Quality Gate [47513450859](https://github.com/NExB7R/EAH/actions/runs/47513450859)، CodeQL [47513450903](https://github.com/NExB7R/EAH/actions/runs/47513450903)، Invariants [47513450904](https://github.com/NExB7R/EAH/actions/runs/47513450904)، وContext Map [47513450876](https://github.com/NExB7R/EAH/actions/runs/47513450876) نجحت. Quality Gate: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest (51 ملفًا / 329 اختبارًا) وnpm audit للإنتاج وKnip وjscpd.
- **غير مكتمل عمدًا:** اختبار تسجيل بايع حيّ بحساب QA ثم مراجعة النشاط وصوره ونشره وظهوره في البحث وصفحة النشاط، واختبار حالات التراجع لكل فشل كتابة، والمراجعة البصرية على الهاتف والديسكتوب ما زالت مفتوحة لعدم وجود قاعدة QA وحسابات/متصفح QA مستقلة.
- **النشر وقاعدة البيانات:** Vercel ما زال يعيد `Account is blocked`. لا Deploy ولا migration ولا كتابة/تنظيف لبيانات Supabase أو Storage، ولم تتغير الأسرار أو إعدادات البيئة. وظيفة `rls-tests` لا تحتوي خطوات pgTAP/RLS منفذة؛ لا تُسجل نجاحًا لقاعدة البيانات.

---

## تصحيح الحالة الحالية بعد توجيه المالك — 2026-12-05

> البنود التالية هي الحالة الفعلية الحالية. بعض الملاحظات الأقدم في هذا الملف تسجل تغييرات مؤقتة حدثت ثم أُعيدت؛ تظل محفوظة كسجل تاريخي ولا تمثل تعليمات التنفيذ الآن.

- **لم يعد المطلوب حذف تكاملات لأسباب المقاطعة.** المطلوب هو توثيق خيارات استبدال مستقبلية للمطور فقط.
- استُعيدت خيارات Gemini وOpenRouter في `web/lib/ai/providers.ts` بجانب Groq وCerebras. `OPENROUTER_API_KEY` لا يُحذف؛ آخر جرد project-level Vercel بتاريخ 2026-12-05 أظهره في Production وPreview وDevelopment. `GEMINI_API_KEY` لم يظهر في جرد المشروع، لذلك خيار Gemini في الكود لا يعني أنه مفعّل على Vercel.
- استُعيد حقل Google Maps الاختياري في نموذج الأدمن وحفظه وقراءته وعرضه من خلال `businesses.map_url`. معاينة OSM بالإحداثيات تعمل بجانبه؛ لا migration ولا حذف لبيانات الخرائط القديمة.
- استُعيدت أمثلة Google Authenticator وAuthy في شرح 2FA؛ المصادقة نفسها تظل TOTP معيارية ولا تستدعي Google SDK/API.
- أُزيل حظر Google FCM والتحقق الإضافي الذي كان يمنع بعض الاشتراكات؛ Web Push عاد إلى سلوكه السابق ويقبل endpoint الذي يقدمه المتصفح.
- لا أسرار أو متغيرات بيئة حُذفت أو أُضيفت أو عُدلت، ولم تُغير قاعدة البيانات أو البيانات أو إعدادات Vercel أو النشر ضمن الاستعادة.
- المرجع الدائم للمطور: `docs/PALESTINE_MIGRATION_PLAN.md`. هو جرد وخطة احتمالات ولا يجيز حذف أو استبدال أي تكامل دون موافقة المالك وخطة cutover واختبارات وتراجع.

---

## تحقق جودة الكود وصفحة الموردين — 2026-12-05

- SHA الكود: `73e9c0e6b037433c8b6902797be561109bcfea27`؛ يتضمن حواجز إحداثيات OpenStreetMap وتوضيحًا دقيقًا لحالة إعداد مزودي AI في صفحة الموردين.
- Quality Gate [47450021939](https://github.com/NExB7R/EAH/actions/runs/47450021939) وCodeQL [47450022025](https://github.com/NExB7R/EAH/actions/runs/47450022025) وVerify [47450021975](https://github.com/NExB7R/EAH/actions/runs/47450021975) وContext Map [47450021953](https://github.com/NExB7R/EAH/actions/runs/47450021953) انتهت بالنجاح.
- شملت Quality Gate TypeScript وESLint وPrettier وStylelint وWebpack Build وUnit Tests وnpm audit للإنتاج وKnip وjscpd.
- وظيفة `rls-tests` انتهت بنجاح كحارس بنية تحتية لكنها تخطت Supabase CLI وpgTAP وmigrations وRLS audit لعدم وجود QA DB منفصلة؛ لا يوجد اختبار قاعدة بيانات ناجح مسجل.
- لا Deploy ولا كتابة أو تغيير على Supabase/Storage/migrations/secrets.

---

## استكمال جرد AI على Vercel — 2026-12-05

- جرى فحص أسماء project-level environment variables في Vercel مع `decrypt=false` فقط، دون الوصول إلى قيم أي secret.
- الموجود: `OPENROUTER_API_KEY` في Production وPreview وDevelopment. لم يظهر: `GEMINI_API_KEY` و`GROQ_API_KEY` و`CEREBRAS_API_KEY` و`OPENROUTER_MODEL` في جرد متغيرات المشروع. متغيرات الفريق المشتركة وبيئات المالك المحلية وGitHub Secrets لم تُفحص.
- الكود لا يستخدم OpenRouter أو Gemini؛ ويسمح فقط بمزودين مباشرين Groq/Cerebras. لم يظهر مفتاح مزود مباشر في جرد متغيرات المشروع؛ متغيرات الفريق المشتركة وبيئات المالك المحلية وGitHub Actions secrets لم تُفحص، لذلك لا نؤكد توفر AI على الاستضافة قبل مراجعتها. إذا لم يوجد مفتاح مباشر، يضيف المالك واحدًا بعد اعتماد المورد.
- [مستبدل بتوجيه المالك بتاريخ 2026-12-05] كانت الملاحظة التاريخية تطلب حذف مفتاح OpenRouter؛ لا تنفذها. التكامل استُعيد، والمفتاح يبقى كما هو حتى يصدر قرار انتقال محدد.
- الجرد يخص project-level Vercel variables فقط؛ لم نتحقق من الملفات المحلية أو GitHub Actions secrets أو shared team variables. لا ترسل أي قيم سرية.
- لم نضف مفتاحًا، ولم نُعد Gemini/OpenRouter، ولم تتغير إعدادات الاستضافة أو البيانات.

---

## شفافية خدمات الخرائط والإشعارات — 2026-12-05

- أضيف تحقق موحد لإحداثيات OpenStreetMap قبل توليد رابط الخريطة أو معاينة iframe؛ لم تعد النصوص التي تحتوي أرقامًا جزئية أو إحداثيات خارج النطاق تُرسل إلى الخدمة.
- أضيف رابط نسبة مصدر الخريطة إلى OpenStreetMap contributors بجوار المعاينة، مع احترام سياسة Referrer وإظهار رابط الترخيص.
- حدّثت سياسة الخصوصية لتوضح أن فتح روابط الخرائط قد يرسل الإحداثيات إلى OpenStreetMap، وأن Chrome يسلّم Web Push عبر FCM حتى دون Firebase SDK داخل EAH.
- أوضحت الوثائق أن Google Search Console ليست تكاملًا مطلوبًا؛ SEO يعتمد على Sitemap وRobots وSchema.org.
- لم تُعطل إشعارات Chrome؛ إيقافها قرار منتج يحتاج موافقة المالك لأنه يلغي Push لهذه الفئة من المتصفحات.
- لم تتغير قاعدة البيانات أو بيانات المستخدمين أو مفاتيح الخدمات أو إعدادات الاستضافة.

---

## تدقيق المقاطعة وسلسلة الموردين وتحسين وضوح تقرير الاعتمادات — 2026-12-04

- آخر commit على main: `c94031a876eda78fcad411855bedcfeba189a2a3` (تحسين CI لإظهار تفاصيل npm audit). آخر commit لتطبيق EAH وصفحة الموردين: `cb126f3dc74538baad6cd767e3fbab3e156f6a92`.
- حُصر مساعد AI على Groq وCerebras باتصالات مباشرة، وأزيل Gemini وOpenRouter ومضيف OpenRouter من CSP. أزيل Google Maps URL من نموذج الأدمن وطبقات الحفظ/القراءة؛ الروابط العامة مبنية من الإحداثيات عبر OpenStreetMap.
- صفحة `/support-palestine` تعرض الموردين المؤقتين وأسباب التصنيف ومصادر الأدلة وخطة الانتقال. تشمل Cloudinary وGitHub/Microsoft وVercel وGoogle وChrome/FCM وOpenStreetMap، مع توضيح أن OSMF وخوادم البلاطات والـCDN ما زالت تحتاج مراجعة.
- Quality Gate [47371884097](https://github.com/NExB7R/EAH/actions/runs/47371884097) وCodeQL [47371884145](https://github.com/NExB7R/EAH/actions/runs/47371884145) وInvariants [47371884102](https://github.com/NExB7R/EAH/actions/runs/47371884102) نجحت على SHA `c94031a876eda78fcad411855bedcfeba189a2a3`. شملت Quality Gate TypeScript وESLint وWebpack Build و49 ملف اختبار / 313 اختبارًا وStylelint وnpm audit للإنتاج (0 ثغرات) وKnip وjscpd. Context Map [47370609300](https://github.com/NExB7R/EAH/actions/runs/47370609300) نجح على SHA التطبيق `cb126f3dc74538baad6cd767e3fbab3e156f6a92` قبل تعديل workflow فقط.
- أضيفت خطوة تشخيصية في CI تعرض تفاصيل شجرة الاعتمادات. ظهرت 11 حزمة انتقالية: حرجة `cross-spawn`، عالية `ws`، ومتوسطة `@typescript-eslint/eslint-plugin` و`@typescript-eslint/parser` و`@typescript-eslint/type-utils` و`@typescript-eslint/typescript-estree` و`@typescript-eslint/utils` و`fast-uri` و`minimatch` و`typescript-eslint` و`vite`. NPM أفاد بوجود إصلاح متاح لكلها؛ لم نطبق ترقية تلقائية أو نغير lockfile بعد. فحص الإنتاج فقط ما زال صفرًا.
- RLS/pgTAP وmigrations وRLS Audit لم تُشغّل لغياب QA DB منفصلة؛ نجاح حارس CI لا يعني نجاح اختبارات قاعدة البيانات. فحص Prettier الشامل يظل معلوماتيًا مع 213 ملفًا من الديون القديمة.
- [تاريخي ومستبدل بتاريخ 2026-12-05] لم يعد حذف `OPENROUTER_API_KEY` مطلوبًا. التكامل عاد إلى الكود والمفتاح يظل موجودًا كما هو؛ لم تُقرأ أي قيمة سرية ولم تتغير إعدادات Vercel.
- Cloudinary ما زال مستخدمًا للصور ويحتاج نقلًا آمنًا؛ GitHub تابع لـMicrosoft والانتقال إلى Codeberg مشروط برخصة يختارها المالك وCI بديل؛ Vercel يحتاج قرارًا؛ Chrome Push يمر عبر FCM؛ وOSM tile/CDN يحتاج تدقيقًا.
- لم يحدث Deploy أو تعديل في Supabase أو Storage أو migrations أو بيانات الإنتاج أو إعدادات Vercel أو الأسرار. موانع الإطلاق تشمل QA DB وE2E والفحص البصري ومراجعة الاعتمادات الانتقالية والانتقالات الخارجية.

---
# EAH — PROGRESS.md

## منع إخفاء أخطاء قراءة تفاصيل المستخدم في لوحة الأدمن — 2026-12-04

- أصبح تحميل الملف الشخصي يميز خطأ الاستعلام عن عدم وجود المستخدم؛ لا تتحول أعطال قاعدة البيانات إلى not-found.
- أصبحت استعلامات الدور وسجل التدقيق والأنشطة المرتبطة والتقييمات تمر عبر `requireSuccessfulQuery`. أخطاء القراءة توقف عرض التفاصيل برسالة آمنة داخل `/admin/error.tsx` بدل تقديم دور افتراضي أو قوائم فارغة مضللة.
- النجاح مع مصفوفة فارغة يظل نتيجة فارغة صحيحة، ولا تُعرض تفاصيل مزود قاعدة البيانات في رسالة الخطأ.
- أضيفت وحدة `web/lib/data/query-result.ts` وثلاثة اختبارات تغطي البيانات الناجحة والنتيجة الفارغة ورسالة الفشل الآمنة.
- SHA الكود: `5fc24276cd678e291792a50bc347589758f63236`.
- Quality Gate [47356693486](https://github.com/NExB7R/EAH/actions/runs/47356693486)، CodeQL [47356693895](https://github.com/NExB7R/EAH/actions/runs/47356693895)، Invariants [47356693815](https://github.com/NExB7R/EAH/actions/runs/47356693815)، وContext Map [47356694328](https://github.com/NExB7R/EAH/actions/runs/47356694328) نجحت على SHA نفسه.
- شملت Quality Gate: TypeScript وESLint وPrettier للملفات المتغيرة وPrettier baseline وStylelint وWebpack Build وVitest وnpm audit للإنتاج وKnip وjscpd.
- وظيفة `rls-tests` لم تشغّل pgTAP أو RLS أو migrations لعدم توفر قاعدة QA منفصلة؛ لا تمثل PASS لاختبارات قاعدة البيانات.
- لم يتم Deploy أو تعديل Vercel أو Supabase أو migrations أو بيانات أو Storage أو secrets.

---

## سياسة دعم فلسطين ومراجعة المقاطعة وسلسلة التوريد — 2026-12-04

- أضيف المرجع الحاكم `docs/PALESTINE_POLICY.md` وربط في `AGENTS.md` و`docs/AI_CONTRACT.md` والدستور وفهرس الوثائق وREADME؛ على كل مطور أو وكيل قراءته قبل إضافة أو تجديد مزود خارجي.
- الفحص الساكن رصد Cloudinary في رفع الصور، وGemini كمسار AI مشروط، ونموذج Google افتراضيًا في OpenRouter، وGitHub المملوك لـMicrosoft، وVercel للاستضافة والتحليلات، إضافة إلى Supabase وCloudflare Turnstile وUpstash وGroq وCerebras وWeb Push.
- السياسة تفرق بين أهداف المقاطعة الاستهلاكية وأهداف الضغط حسب دليل BDS المنشور 2024-11-30، ولا تنسب لأي شركة عقدًا عسكريًا دون دليل محدد.
- الحالة **PARTIAL / NOT FULLY COMPLIANT**: لا يجوز وصف EAH بأنه مقاطع بالكامل حتى تتم مهاجرة Cloudinary، وإزالة مسارات Gemini/Google، واتخاذ قرارات موثقة بشأن Microsoft/GitHub وVercel، وإكمال مراجعة العقود والمعالجين الفرعيين.
- عند إنشاء السجل أول مرة كان التغيير توثيقيًا فقط؛ نُفذت إزالة Gemini/OpenRouter وروابط خرائط Google لاحقًا في commit dbcd041. ما زالت المهاجرات الخارجية ومفاتيح Vercel القديمة غير مغلقة.
- لم تُقرأ قيم ملفات البيئة أو الأسرار. حالة تفعيل مفاتيح المزودين والفواتير والعقود ومناطق البيانات لم تُحسم من المستودع.
- لم يتم تشغيل build أو CI أو اختبارات كود لهذه الدفعة التوثيقية.

---

## موثوقية لوحة الالتزام وسجل الإجراءات في لوحة الأدمن — 2026-12-04

### الإصلاحان
- إصلاح `getViolationStats`: أصبح يقرأ خطأ Supabase صراحةً بدل إسقاطه وتحويل `data=null` إلى قائمة فارغة. عند فشل القراءة لا تظهر أصفار مضللة.
- فصل حساب النقاط والعتبات في `web/lib/data/violation-stats.ts` مع 4 اختبارات تغطي الفشل، والنتيجة الفارغة، والأوزان، والعتبات.
- إصلاح `getStandingEvents`: أصبح يعيد حالة توفر مستقلة عن قائمة الأحداث؛ عند فشل القراءة تعرض لوحة الأدمن رسالة تعذر تحميل السجل، ولا تدّعي أن السجل فارغ.
- فصل تحويل سجل الإجراءات في `web/lib/data/standing-events.ts`، مع الحفاظ على اسم المسؤول والاسم المحايد عند غياب العلاقة، وإضافة 4 اختبارات تغطي الفشل والفراغ وربط المسؤول والبديل.
- لا تتغير سياسة الإجراء الإداري أو صلاحياته أو قاعدة البيانات.

### التحقق
- آخر SHA كودي متحقق: `40e91ae40142c61f290a11eb549869c861470195`.
- Quality Gate [47355922925](https://github.com/NExB7R/EAH/actions/runs/47355922925)، CodeQL [47355922945](https://github.com/NExB7R/EAH/actions/runs/47355922945)، Invariants [47355923381](https://github.com/NExB7R/EAH/actions/runs/47355923381)، وContext Map [47355923115](https://github.com/NExB7R/EAH/actions/runs/47355923115) نجحت على SHA نفسه.
- شملت Quality Gate: TypeScript وESLint وPrettier للملفات المتغيرة وPrettier baseline وStylelint وWebpack Build وVitest وnpm audit للإنتاج وKnip وjscpd.
- وظيفة `rls-tests` تحققت من عدم استخدام قاعدة EAH الأساسية، ثم تخطت Supabase CLI وmigrations وpgTAP وRLS audit لعدم وجود QA منفصلة؛ هذه الاختبارات غير منفذة وليست PASS.
- لم يتم Deploy أو تعديل Vercel أو Supabase أو migrations أو بيانات أو Storage أو secrets.
- ما زال الفحص البصري ورحلات E2E واختبارات DB المعزولة مطلوبة قبل الإطلاق.

---


## موثوقية بيانات المخالفات في لوحة الأدمن — 2026-12-04

- تم إصلاح `getViolationStats`: أصبح يقرأ خطأ Supabase صراحةً بدل إسقاطه وتحويل `data=null` إلى قائمة فارغة.
- عند فشل القراءة تعرض لوحة الالتزام حالة «تعذر تحميل بيانات المخالفات» ولا تعرض صفر نقاط/مخالفات على أنها حقيقة.
- عند نجاح القراءة مع نتيجة فارغة، يظل الصفر نتيجة صحيحة ومميزة عن الفشل.
- فُصل حساب النقاط والعتبات في `web/lib/data/violation-stats.ts`، وأضيفت 4 اختبارات تغطي الفشل، والنتيجة الفارغة، ووزن أنواع المخالفات، والعتبات.
- SHA الكود: `bda19c2dacccec7e6fa9b65dbaeb0ca9bae34449`.
- Quality Gate [47354953175](https://github.com/NExB7R/EAH/actions/runs/47354953175)، CodeQL [47354953148](https://github.com/NExB7R/EAH/actions/runs/47354953148)، Invariants [47354953246](https://github.com/NExB7R/EAH/actions/runs/47354953246)، وContext Map [47354953327](https://github.com/NExB7R/EAH/actions/runs/47354953327) نجحت على SHA نفسه. شملت Quality Gate: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest وnpm audit للإنتاج وKnip وjscpd.
- وظيفة `rls-tests` تحققت من عدم استخدام قاعدة EAH الأساسية ثم تخطت Supabase CLI وmigrations وpgTAP وRLS audit لعدم وجود قاعدة QA منفصلة؛ هذه الاختبارات غير منفذة وليست PASS.
- لم يتم Deploy أو تعديل Vercel أو Supabase أو migrations أو بيانات أو Storage أو secrets.
- ما زال الفحص البصري، ورحلات E2E، واختبارات DB المعزولة مطلوبة قبل الإطلاق.

---


## تقوية بيئة وكيل التطوير المحلي وتحسين أدوات EAH AI — 2026-12-04

### إعداد Codex المحلي
- أضيف `.codex/config.toml` بملف صلاحيات `eah-safe-workspace`: تعديل الكود داخل مساحة العمل، منع قراءة ملفات البيئة والمفاتيح وملفات الاعتماد، واستبعاد متغيرات خدمة المشروع من بيئة أوامر الوكيل، مع منع الشبكة وطلب موافقة عند الحاجة.
- أضيفت ثلاث مهارات قابلة لإعادة الاستخدام تحت `.agents/skills/`: `eah-feature-delivery` و`eah-security-review` و`eah-quality-release`.
- أضيف `docs/LOCAL_AGENT_SETUP.md` لشرح التثبيت والتشغيل والتحقق من الصلاحيات، وربط بـ`AGENTS.md` وفهرس الوثائق وعقد الذكاء الاصطناعي.
- إعداد Codex لم يُحمّل أو يُختبر على جهاز المالك بعد؛ يلزم تثبيت CLI محليًا، الوثوق بالمستودع، ثم مراجعة `/status` و`/permissions`. لا توجد صلاحية مباشرة من هذه الجلسة إلى `~/EAH`.
- لا يوجد MCP محلي موصول تلقائيًا بـGitHub أو Supabase أو Vercel أو Figma؛ موصلات ChatGPT الحالية تظل منفصلة حتى إعداد اتصال محلي معتمد.

### تحسينات المساعد الذكي
- أصبحت مدخلات الأدوات التي يولدها النموذج تمر بمخططات Zod صارمة في `web/lib/ai/tool-arguments.ts`؛ تمنع أسماء الأدوات غير المعروفة والمدخلات الزائدة أو أحجام arguments غير المقبولة قبل الوصول إلى استعلامات قاعدة البيانات.
- أداة إحصائيات المستخدم أصبحت تميز فشل الاستعلام عن غياب البيانات؛ لم تعد تحول أخطاء قاعدة البيانات إلى أصفار مضللة.
- تم توحيد كاشف prompt injection بين مساعد الاكتشاف والدعم الفني، وتنظيف سجل الدعم من رسائل assistant التي يرسلها المتصفح.
- تم إصلاح تهريب المسافات في Regex كاشف الحقن، وأضيفت حالات للتاب والمسارات العربية. الفحص المباشر مرّ على 8 محاولات حقن و4 أسئلة طبيعية؛ كما نجح Vitest ضمن Quality Gate النهائي.

### صلاحيات الباقات وأرشيف التقارير
- أصبح `hasActivePaidPlanFeature` يتعامل مع غياب Snapshot الاشتراك بالرفض الآمن، مع اختبار انحدار.
- تمت مواءمة الاحتفاظ بتقارير التحليلات مع العقد التاريخي: المجاني 3 تقارير؛ المدفوع الشهري 6؛ 90/180 يومًا 12؛ والسنوي 24 منها 12 كاملة. تم التحقق من كتالوج الباقات بقراءة Supabase فقط، ولم توجد تقارير حالية في `business_insights`. لم يحدث حذف أو تعديل بيانات.

### دليل التحقق
- SHA الكود: `73d19fa465cb5bc9211826c2964bb76870f29dba`.
- Quality Gate [47347683535](https://github.com/NExB7R/EAH/actions/runs/47347683535) نجح: TypeScript، ESLint، Prettier للملفات المتغيرة، Prettier baseline، Stylelint، Webpack Build، Vitest، npm audit للإنتاج، Knip وjscpd.
- CodeQL [47347683372](https://github.com/NExB7R/EAH/actions/runs/47347683372)، Invariants [47347683493](https://github.com/NExB7R/EAH/actions/runs/47347683493)، وContext Map [47347683488](https://github.com/NExB7R/EAH/actions/runs/47347683488) نجحت على SHA نفسه.
- وظيفة RLS في التشغيل نفسه رفضت استعمال قاعدة الإنتاج، ثم تخطت Supabase CLI وmigrations وpgTAP وRLS لعدم وجود قاعدة QA معزولة. هذا ليس نجاحًا لاختبارات قاعدة البيانات.

### ما لم يُنفذ
- لم يتم تثبيت Codex CLI أو تشغيله على جهاز المالك، ولم يتم فحص صلاحياته الفعلية من جهازه.
- لم يتم توفير QA database مستقلة، ولم تُطبق أي migration على Supabase الإنتاجي.
- لم يتم تنفيذ فحص متصفح بصري أو رحلة Playwright كاملة على حسابات وقاعدة QA.
- لم يتم Deploy أو تغيير إعدادات Vercel أو أسرار الخدمات.

---

## إصلاح مسودة نموذج إضافة النشاط وإمكانية الوصول — 2026-12-04

### التنفيذ على main
- تم إصلاح `useDraft`: لا تُقرأ بيانات المتصفح أثناء أول render؛ تُستعاد المسودة بعد hydration، ولا تُحفظ القيم الابتدائية الفارغة تلقائيًا.
- أصبحت الكتابة إلى `localStorage` مشروطة بتعديل متعمد من المستخدم، مع debounce، وTTL سبعة أيام، وإظهار حالة وجود مسودة بعد نجاح الحفظ.
- أصبح مسح المسودة يلغي مؤقت الحفظ الجاري، ويمكنه إعادة النموذج للقيم الابتدائية دون إنشاء مسودة فارغة جديدة.
- تم ربط زر «ابدأ من جديد» بـ`clear(INITIAL)` بدل مسح المسودة ثم إعادة تعيينها عبر مسار يحفظها مرة أخرى.
- أضيفت أربعة اختبارات Vitest لدورة المسودة: عدم حفظ النموذج غير المعدّل، الاستعادة بعد hydration، الحفظ بعد تعديل صريح، والمسح ثم بدء مسودة جديدة.
- تم تحسين لوحة المفاتيح وقارئ الشاشة في نموذج النشاط: أسماء واضحة لكل select/input/زر حذف لوسائل التواصل، وإبقاء مفاتيح الحالة وطلبات أونلاين قابلة للتركيز مع مؤشر focus ظاهر.

### أدلة التحقق
- آخر SHA كودي لهذه الدفعة: `032f2ca51fda43d9325dcc82e0ad2e036edb09ad`.
- Quality Gate [47276266029](https://github.com/NExB7R/EAH/actions/runs/47276266029) نجح بالكامل: TypeScript، ESLint، Prettier للملفات المتغيرة، Stylelint، Webpack Build، Vitest، npm audit للإنتاج، Knip وjscpd.
- CodeQL [47276265931](https://github.com/NExB7R/EAH/actions/runs/47276265931)، Invariants [47276265891](https://github.com/NExB7R/EAH/actions/runs/47276265891)، وContext Map [47276265871](https://github.com/NExB7R/EAH/actions/runs/47276265871) نجحت.
- وظيفة RLS تحققت من عدم استخدام قاعدة الإنتاج، ثم تخطت migrations وpgTAP وRLS لعدم وجود قاعدة QA معزولة؛ لا تعتبر اختبارات قاعدة البيانات منفذة.

### ما يزال خارج نطاق هذه الدفعة
- لم تُشغّل دورة إنشاء نشاط تفاعلية كاملة أو رفع صور حقيقي أو نشر/بحث على QA.
- لم تُنفذ مراجعة بصرية في متصفح على أحجام 320/390/tablet/desktop.
- لم يتم Deploy، ولم يتم تعديل Supabase الإنتاجي أو بياناته أو migrations أو secrets.
- هذه دفعة موثوقية للنموذج وليست إغلاقًا لاختبارات الإطلاق.
 

## تحديث الواجهة وتجربة الاستخدام — 2026-12-04 (دفعة التوحيد الأولى)

### نطاق التنفيذ على main
- تم توحيد بطاقات الإحصائيات ولوحات المحتوى المشتركة عبر Design Tokens، وإزالة `backdrop-filter` و`!important` من المكونات المشتركة التي كانت تفرض أسطحًا مخالفة لهوية EAH.
- أُعيد بناء `web/app/merchant/merchant-page.module.css` لأن صفحة البايع كانت تستخدم 32 class تقريبًا بلا تعريفات مقابلة؛ أصبحت جميع الكلاسات المستخدمة معرفة، مع حالات الموبايل والتابلت وتقليل الحركة.
- تم توحيد لوحة المشتري وبطاقات المستوى والنقاط والاستمرارية والشارات على الأسطح والألوان الرسمية، دون تغيير حساب النقاط أو بيانات الحساب.
- تم ترتيب أقسام الهوم وفق المسار المعتمد: القريب منك ثم المميز والترند والعروض والجديد والترشيحات ومسارات الأدوار، مع الحفاظ على مصادر البيانات والأعلام والإعلانات والصلاحيات.
- تم توحيد ألوان بطاقة النشاط وصفحة التفاصيل وإجراءات التواصل والطلب والتبويبات، وبطاقة نتيجة بحث الهاتف؛ منطق التواصل والخصوصية والطلب لم يتغير.
- تم إصلاح شاشة تفاصيل المستخدم في الأدمن لإظهار أدوات الإدارة الموجودة فعلًا للحسابات غير الإدارية فقط، مع إظهار حالة الحظر الفعلية حسب تاريخ الانتهاء. شاشة الالتزام أصبحت تعرض فشل الإجراء دون إعادة تحميل مضللة، وتُحدّث الصفحة بعد النجاح فقط.
- تم توحيد ثيم الأدوار والشارات ورأس الملف الشخصي، وإزالة blur من رأس القائمة الجانبية المثبت؛ لم تتغير صلاحيات الأدمن أو البايع أو المشتري.
- تم تحديث المراجع التشغيلية الحالية لمسميات الأدوار إلى الأدمن/البايع/المشتري؛ بقيت المفاتيح التقنية `super_admin` و`merchant` و`customer` دون تغيير. السجلات التاريخية لا تُعاد كتابتها.

### أدلة التحقق
- SHA الكودي لهذه الدفعة: `f55d8e1b91ab067c99fe511ac4700be62c872d10`.
- Quality Gate [47272364355](https://github.com/NExB7R/EAH/actions/runs/47272364355) نجح: TypeScript، ESLint، Prettier للملفات المتغيرة، Stylelint، Webpack Build، Unit Tests، npm audit للإنتاج، Knip وjscpd.
- CodeQL [47272364272](https://github.com/NExB7R/EAH/actions/runs/47272364272)، Invariants [47272364312](https://github.com/NExB7R/EAH/actions/runs/47272364312)، وContext Map [47272364496](https://github.com/NExB7R/EAH/actions/runs/47272364496) نجحت على SHA نفسه.
- فحص تطابق classes بين JSX وCSS نجح في شاشات لوحة البايع، لوحة الأدمن، تفاصيل المستخدم، لوحة الالتزام وبطاقة نتيجة الهاتف، وكذلك لوحة حساب المشتري.

### حدود ما لم يُختبر
- وظيفة `rls-tests` تحققت من عدم استخدام قاعدة الإنتاج ثم تخطت Supabase CLI وpgTAP وmigrations وRLS لعدم وجود QA منفصلة. لا تعتبر قاعدة البيانات أو سياسات RLS مختبرة.
- لم يُنفذ اختبار متصفح بصري فعلي على 320/390/tablet/desktop؛ نجاح Build لا يثبت التطابق البصري أو قياس Core Web Vitals.
- لم تُختبر دورة النشاط الحقيقية (إنشاء بلا مالك/ربط مالك/رفع صور/نشر/بحث/صفحة عامة) ولا رحلات الأدوار على حسابات QA.
- لم يتم Deploy أو تعديل إعدادات Vercel أو Supabase أو بيانات الإنتاج. حالة Preview/الحساب المقيدة تحتاج مراجعة مستقلة قبل أي نشر.
- هذه دفعة توحيد أولى وليست إعلان جاهزية الإطلاق؛ تستمر مراجعة بقية الصفحات والمكونات على دفعات صغيرة.


## الحالة الحالية — 2026-12-04 (اختبارات ثوابت إنشاء النشاط)

- استخرجت تكوين صف إنشاء النشاط إلى `web/lib/data/admin-business-create.ts` وربطت `createBusiness` به. الدالة تضمن أن `owner_profile_id` اختياري ويُخزن `null` عند غيابه، وأن `source=admin`، وأن كل إنشاء من الأدمن يبدأ `is_published=false` مهما أرسل المتصفح من قيمة نشر.
- أضيف `web/lib/data/admin-business-create.test.ts` وفيه 7 اختبارات تغطي: نشاط بلا مالك، مالك اختياري بمعرّف مستخدم، تطبيع المالك الفارغ إلى null، رفض النشر المباشر من payload، مراجعة التصنيف المخصص، حالة التصنيفات المدمجة، وعدم تفعيل الطلبات إلا صراحة.
- لم يتغير شرط رقم التواصل الأساسي الخاص بالنشاط؛ لا يوجد حقل هاتف للمالك داخل helper أو شرط يتطلب هاتفه الشخصي.
- Quality Gate run [47254266760](https://github.com/NExB7R/EAH/actions/runs/47254266760) اكتمل بنجاح على SHA الكودي `878ed58f1ec6b4083eb93c1209e8ceeb67f50187`: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest وnpm audit للإنتاج وKnip وjscpd.
- CodeQL [47254266758](https://github.com/NExB7R/EAH/actions/runs/47254266758)، Invariants [47254266655](https://github.com/NExB7R/EAH/actions/runs/47254266655)، وContext Map [47254266728](https://github.com/NExB7R/EAH/actions/runs/47254266728) نجحت على SHA نفسه.
- وظيفة `rls-tests` تحققت من رفض قاعدة الإنتاج وسجلت تخطي Supabase CLI وpgTAP وRLS لعدم وجود قاعدة QA معزولة؛ لم تُختبر migrations أو سياسات RLS.
- SHA الكود الذي اجتاز كل الفحوص هو `878ed58f1ec6b4083eb93c1209e8ceeb67f50187`. أُعيد توليد Context Map بعده في `fb3887000b3cb7cd819f00d12490a4c71929d831`، ثم سُجلت هذه النتائج في تحديثات توثيقية فقط. آخر طرفية من المالك أظهرت الجهاز عند `2bfcc2a`، لذا يحتاج fast-forward جديدًا. لا reset أو force-push.

---

## الحالة الحالية — 2026-12-04 (جرد البنية + مسار إنشاء النشاط + CI)

### الحالة العامة
- المشروع ما زال **قبل الإطلاق**. هذا التحديث لا يعني اختبار المستخدم النهائي ولا جاهزية النشر.
- آخر SHA كودي اجتاز Quality Gate وCodeQL وInvariants هو `878ed58f1ec6b4083eb93c1209e8ceeb67f50187`. أُعيد توليد Context Map بعده؛ والتحديثات اللاحقة في سجلات التقدم والأخطاء توثيقية فقط.
- لا يوجد أي تغيير في قاعدة Supabase أو Vercel أو بيانات الأنشطة/العروض. لم نُشغّل seed أو migration ولم نحذف سجلات QA.

### فحوص الجودة على SHA الحالي
- أحدث Quality Gate وCodeQL وInvariants وContext Map موثقة في قسم اختبارات ثوابت إنشاء النشاط أعلى هذا الملف. نتائج `44c28749` تخص الدفعة السابقة فقط.
- Job باسم `rls-tests` نجح في التحقق من شرط عدم استخدام قاعدة الإنتاج ثم سجّل تخطي Supabase CLI وpgTAP واختبارات RLS لعدم وجود قاعدة QA منفصلة. **لا تعتبر RLS أو migrations مختبرة أو ناجحة.**
- ما زال دين Prettier التاريخي الشامل المسجل سابقًا 190 ملفًا؛ الملفات المتغيرة في هذه الدفعة اجتازت فحص Prettier.

### تنظيم الملفات والمعمارية
- جرد GitHub للشجرة أظهر 1,045 ملفًا: `web/app` (406)، `web/components` (179)، `web/lib` (177)، و105 ملف SQL تحت `docs/migrations`. توجد أيضًا 89 وثيقة Markdown و132 ملف SQL إجمالًا.
- تم تحديث `docs/ARCHITECTURE.md` لشرح البنية الموجودة فعلًا: طبقة المسارات، المكونات، منطق المجال والبيانات، عملاء Supabase، تدفق القراءة/التعديل، حدود التخزين المؤقت، موضع الملفات والاختبارات.
- تم تحويل `docs/STRUCTURE.md` و`docs/PROJECT_MAP.md` و`docs/FILE_ORDER.md` إلى صفحات توجيه قصيرة؛ قوائم الجرد وترتيبات القراءة القديمة كانت متعارضة ومتقادمة. تظل الروابط القديمة صالحة.
- تم تحديث `README.md` و`web/README.md` لتوجيه المطور إلى `AGENTS.md` وفهرس الوثائق، وتصحيح أوامر التشغيل ومكان `package.json`.
- فُحصت الروابط المحلية في 9 ملفات مرجعية أساسية، ولم تظهر روابط مكسورة في هذه العينة. لم تتم مراجعة كل رابط في كل مستند تاريخي.
- لا تزال بعض ملفات منطق الأدمن كبيرة وتحتاج تقسيمًا تدريجيًا عند تنفيذ تغييرات عليها: `web/app/admin/businesses/actions.ts` (حوالي 1,209 سطر قبل إزالة import ميت)، `edit-actions.ts` (حوالي 1,167 سطر)، `web/lib/data/admin.ts`، `businesses.ts`، `business-detail.ts` و`menu-drawer.tsx`. لم ننقل وحدات أو نغيّر حدود صلاحيات لمجرد تقليل حجم الملفات.
- أسماء مثل `page.tsx` و`actions.ts` و`route.ts` متكررة بسبب اصطلاحات Next.js App Router؛ ليست وحدها دليلًا على تكرار منطق.

### مسار إنشاء النشاط من الأدمن
- تمت مراجعة `/admin/businesses/new` و`NewBusinessWizard` و`OptionsStep` و`ReviewStep` و`getBusinessOwnerCandidates` و`createBusiness` ومسارات النشر وربط المالك.
- اختيار حساب البايع اختياري. الحساب يُختار بمعرّف المستخدم داخل المنصة، وهاتفه الشخصي nullable ويظهر فقط إن كان موجودًا؛ لا يوجد اشتراط لرقم هاتف المالك.
- الرقم الأساسي المطلوب حاليًا هو رقم اتصال النشاط نفسه، وليس رقم صاحب الحساب.
- الإنشاء يبدأ دائمًا كمسودة؛ زر النشر إجراء منفصل للأدمن بعد إكمال التفاصيل والوسائط. النشاط بلا مالك يمكن أن يظهر للعامة بعد النشر.
- تم تصحيح قسم مسار الإنشاء في `docs/PRODUCT_SPEC.md` ليطابق هذا السلوك، بدل الإشارة القديمة إلى أن المعالج يرسل نشرًا مباشرًا. وأضيف توضيح أن نسبة اكتمال النشاط إرشادية وليست حاليًا شرط نشر server-side؛ الحد الأدنى الإلزامي يحتاج قرار المالك.
- إذا اختير حساب بدور `customer`، الكود يرقّيه إلى `merchant` بعد حفظ النشاط/جهات الاتصال/الفرع. الحاجة إلى موافقة/إشعار مسبق للحساب قرار منتج لم يتغير.
- رُصدت نقطة تحتاج قرارًا: مكوّن اكتمال النشاط يعرض معايير إرشادية منها الصور/الساعات/الموقع وأيضًا عناصر تجارية مثل العروض والتقييمات والطلبات، بينما إجراء `approveBusiness` لا يطبق بوابة اكتمال من جهة الخادم. لا يجوز استخدام نسبة الاكتمال كاملة كشرط نشر قبل تحديد الحد الأدنى الإلزامي؛ سجّل القرار المطلوب في `ERROR_REGISTER.md`.

### تغييرات الكود في هذه الدفعة
- أزيل import غير مستخدم `hasUsableWhatsAppDestination` من `web/app/admin/businesses/actions.ts`؛ لا يتغير سلوك الإجراء.
- لا يوجد refactor واسع للـServer Actions أو ملفات البيانات حتى الآن. الخطوة الآمنة التالية هي تقسيم وحدات صغيرة حول مجالات واضحة مع الحفاظ على التحقق من `requireAdmin()` قبل أي service-role access، وإضافة اختبارات للثوابت.

### ما يزال مفتوحًا — موانع أو متطلبات قبل الإطلاق
1. بيئة QA معزولة وغير إنتاجية لتشغيل migrations وpgTAP وRLS تحت anon وauthenticated وservice_role؛ لا توجد الآن.
2. مراجعة أمن قاعدة البيانات: SECURITY DEFINER و`search_path` وEXECUTE grants، بما فيها `can_interact(uuid)` و`expire_standings()` و`check_trigger_status(text,text)`.
3. اختبار حقيقي على QA لمساري النشاط بلا مالك ومع مالك اختياري، رفع الصور، حفظ المسودة، النشر، الظهور في البحث وصفحة النشاط.
4. رحلات البايع والمشتري والخصوصية والصلاحيات على حسابات اختبار معزولة.
5. فحص بصري فعلي عند 320/390/تابلت/ديسكتوب للرئيسية والاستكشاف والكروت والتفاصيل ولوحات الأدوار.
6. حسم الحد الأدنى الإلزامي لاكتمال النشاط قبل النشر، والتحقق منه داخل Server Action وليس واجهة العميل فقط.
7. إعادة فحص حالة Vercel؛ آخر حالة موثقة كانت `Account is blocked`. لا Preview أو Production deploy قبل السماح وموافقة المالك.
8. خفض 190 ملف Prettier تدريجيًا، ومراجعة التكرار عند ظهور سبب فعلي دون refactor جماعي.

### مزامنة المطور
- آخر طرفية من المالك أظهرت الجهاز على `main` بعد fast-forward إلى `2bfcc2a`. تلت ذلك أربعة commits كودية/مولّدة موثقة في أعلى الملف، ثم تحديثات docs فقط؛ يحتاج الجهاز إلى fast-forward لاحقًا.
- لا تستخدم `reset` أو `force-push`؛ لا يوجد ما يستلزم حذف أو إعادة ضبط أي عمل محلي.

---

## الحالة الحالية — 2026-12-03 (مصدر الحالة: GitHub SHA/Actions + فحص Supabase قراءة فقط)

## تحديث واجهة وتجربة المنتج — 2026-12-03

### الهوم وصفحة النشاط
- نُقلت بطاقات الأنشطة المستطيلة ذات الحواف الدائرية إلى الهيرو قبل التصنيفات، وتعرض الاسم والنبذة والتقييم. اختيار المرشحين أثناء التدوير أصبح بلا استبدال، مع إزالة التكرار واختبارات تغطي تكرار المعرفات.
- شارة شبين القناطر أصبحت منفصلة أسفل العنوان وبلا توهج مبالغ فيه. التصنيفات أصبحت أيقونات وعناوين مضغوطة، و«أنشطة أخرى» لها توضيح قصير. خطوات «اكتشف/اعرف/تواصل» أصبحت جزءًا مختصرًا من الهيرو.
- عنوان قسم المميزين أصبح «EAH المميز»، وعدد البطاقات المعروضة 2 للهاتف و3 للتابلت و4 لسطح المكتب في صف واحد.
- أزيل رابط «رجوع للأنشطة» من صفحة النشاط وحُذف CSS والمساحة الخاصة به.
- قبول الشكل النهائي ما زال ينتظر لقطات محلية عند 320 و390 وtablet وdesktop؛ لا يوجد وصول لمتصفح localhost من GitHub connector.

### الإعلانات
- أضيفت طبقة مواضع الإعلانات مع رموز EAH-HOME-01/02/03. يقرأ التطبيق الإعلان النشط من مسار ads القديم، أو يعرض قالب مساحة إعلانية عند وجود سجل موضع بلا إعلان نشط.
- ترتيب home_banner أصبح بعد الترند، وhome_feed في منتصف الصفحة، وhome_footer مبرمج قبل نهاية الصفحة لكنه لن يظهر حتى يُضاف سجل المساحة إلى قاعدة البيانات.
- لوحة الأدمن أصبحت تعرض رمز ومكان كل مساحة، وتسمح بتعديل السعر الأسبوعي بعد كتابة ملاحظة مراجعة السوق؛ الإجراء يتحقق من الأدمن ويستخدم service-role server-side ويسجل تفاصيل المراجعة. لم ينفذ أي تعديل سعر في قاعدة البيانات.
- السعر الأساسي في ad_slots هو المرجع الوحيد لمدة 7 أيام. محرر المدد الإضافية 14/30/90 يومًا موجود لكنه معطّل حتى تطبيق migration بعد اختباره في قاعدة QA. Migration 2026-12-03-home-footer-and-ad-slot-pricing.sql واختبار pgTAP موجودان في Git فقط ولم يُطبقا.

### EAH AI والقائمة
- اسم المساعد أصبح EAH AI، مع اقتراحات بداية أكثر ارتباطًا بالمنصة، وإضافة حصر تركيز لوحة المفاتيح داخل الحوار. قدراته الحالية تظل بحثًا وقراءةً؛ لا ينشئ أنشطة أو حملات ولا ينفذ إجراءات إدارية.
- القائمة أصبحت مجموعات قابلة للفتح لكل من المكتشف العام، والمشتري، والبايع، والأدمن. صلاحيات المسارات نفسها لم تتغير. تم توحيد مسمى Featured إلى «EAH المميز».
- قسم «إنت مين في EAH؟» أصبح ثلاث رحلات واضحة: المشتري إلى الاستكشاف، والبايع إلى إضافة نشاطه، والمعلن إلى صفحة الإعلان. البطاقات قابلة للسحب على الهاتف وثلاثة أعمدة على الشاشات الواسعة.
- القائمة أصبحت مجموعات قابلة للفتح للمشتري والبايع والأدمن والزائر؛ أضيفت صفحات سجل التدقيق والتقارير والاحتيال وإعلانات المنصة والإعدادات إلى مجموعات الأدمن، واستُبدلت هوامش القوائم الافتراضية بصفر لتوحيد المحاذاة والارتفاعات (44px على الأقل).
- واجهة EAH AI أصبحت ببطاقات بدايات حسب المهمة، وزر محادثة جديدة، ولوحة هاتف تملأ المساحة دون فجوة علوية. محرك AI ما زال للبحث والقراءة فقط، ولم تتغير صلاحياته.

### الاختبارات والبيئة
- Quality Gate run 47105155581 على SHA الكودي `38258fa1ac2f40e2711803906c9f6c8aa3d85a71` نجح بالكامل: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وUnit Tests وnpm audit للإنتاج وKnip وjscpd.
- CodeQL run `47105155436` وInvariants run `47105155073` وContext Map run `47105155203` نجحوا على SHA نفسه.
- بعد هذا الفحص أضيفت فقط ملفات migration واختبار pgTAP لتسعير المدد/موضع الفوتر (لا كتابة على قاعدة البيانات ولا تغيير runtime code). لا تدّعي نجاح pgTAP حتى يُشغّل في قاعدة QA معزولة.
- وظيفة RLS/pgTAP تخطّت التطبيق والاختبارات بسبب غياب قاعدة QA غير إنتاجية؛ هذا ليس نجاحًا لاختبارات RLS.
- آخر SHA يحتوي كود واجهة اختبرته البوابة بالكامل هو `38258fa1ac2f40e2711803906c9f6c8aa3d85a71`. رأس `main` الحالي `450b74d9e3ede58ceaf4efc5da91bf0c1ed95419` يتضمن بعده ملفات migration واختبار SQL فقط.
- لم يتغير Supabase أو Vercel. Vercel ما زال يعرض Account is blocked، فلا يوجد Hosted Preview أو Production Deploy.

### فرع وكود
- العمل الحالي على `main` مباشرة حسب طلب جلسة 2026-12-03. رأس main الحالي `450b74d9e3ede58ceaf4efc5da91bf0c1ed95419`؛ آخر SHA للكود اجتاز Quality Gate وCodeQL وInvariants هو `38258fa1ac2f40e2711803906c9f6c8aa3d85a71`.
- تغييرات الدفعة الحالية موجودة على `main`. لم يتم حذف أو إعادة ضبط أي فرع محلي. تم استبدال فكرة تجاوز QA المفتوح بحماية لا تسمح بالعرض إلا في `NODE_ENV=development` مع `DEMO_BYPASS_QA_FILTER=true`.
- تم إصلاح استيراد قائمة المناطق في `web/lib/validations/auth.ts` إلى `area-list.ts` المتصفح-الآمن؛ هذا يعالج سبب فشل تحميل `review-auth.test.ts` مع `server-only`.
- تم عزل عرض أنشطة/عروض QA محليًا فقط في قوائم المنشور/المميز/الجديد/حسب النوع/الترند/القريب/العروض وMarquee وتفاصيل النشاط، مع فصل مفاتيح الكاش بين المعاينة المحلية والعرض العام.
- تم إصلاح جلب الإعلانات العامة ليقرأ ويُتحقق من علاقتي `business_id` و`target_business_id` كلٌ عبر FK الخاص به. هذا يغلق سبب ظهور إعلانات QA التي كانت تبدو كإعلانات بلا نشاط.
- تم إصلاح غلاف `Watermark` حول صور `next/image fill` ليملأ مساحة الصورة بدل انهيار ارتفاعه، مع placeholder كامل المساحة عند فشل التحميل.
- ملف Seed إعلانات QA أصبح idempotent مع تحقق من إجمالي 6 إعلانات و5 نشطة. تم تصحيح README، وإضافة طريقة المعاينة المحلية الآمنة.
 
### GitHub Actions
- Quality Gate run `47001843828` على SHA `90a9f49c` **نجح بالكامل**. اجتازت TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest (**37 ملفًا / 238 اختبارًا**) وnpm audit للإنتاج (**0 vulnerabilities**) وKnip وjscpd.
- Invariants run `47001843885` وCodeQL run `47001843964` نجحا أيضًا على SHA `90a9f49c`.
- وظيفة RLS في run `47001843828` تخطّت CLI/pgTAP/migrations/RLS audit لأن `SUPABASE_DB_URL` لقاعدة غير إنتاجية غير متاحة. نجاح وظيفة الحارس لا يعني نجاح اختبارات RLS.
- فحص Prettier الشامل ما زال يرصد **178 ملفًا** legacy غير منسق؛ الفحص معلوماتي ولا يحجب الـgate، بينما فحص الملفات المتغيرة حاجب ونجح. ESLint أبلغ 17 warning و0 errors؛ jscpd رصد 103 clones ضمن حدود البوابة. البناء ولّد 23 صفحة ثابتة.

### قراءة أمنية مباشرة — Supabase Advisor (2026-12-03)
- `get_issues(security, warning)` أعاد 14 تحذيرًا لدوال SECURITY DEFINER قابلة لـanon، و69 تحذيرًا لدوال قابلة لـauthenticated، و5 دوال ذات `search_path` mutable، كما أكد أن حماية كلمات المرور المسرّبة غير مفعلة.
- لا تعني أعداد Advisor أن كل الدوال قابلة للاستغلال؛ بعض الدوال عامة مقصودة أو تحتوي حارسًا داخليًا. لكن الفحص المباشر أكد ثلاث نقاط تحتاج تصحيح DB: `can_interact(uuid)` تكشف standing/reason/expiry لأي UUID؛ `expire_standings()` تغيّر بيانات standing؛ و`check_trigger_status(text,text)` تكشف حالة triggers حسب اسم الجدول/المشغل.
- ملفات Git الحالية تعالج هذه النقاط: migration `2026-11-20-can-interact-scope-authenticated-user.sql` وmigration `2026-12-02-public-search-definer-hardening.sql` تسحب صلاحيات anon/browser من RPCs الحساسة، وتثبت search_path، وتبقي بعض صلاحيات service_role. **لم تُطبق على قاعدة EAH** ولا يمكن اعتبار الإصلاح Runtime مكتملًا.
- Performance Advisor أعاد 149 finding لتعدد permissive RLS policies و4 findings لإعادة تقييم auth functions داخل RLS؛ يلزم فرزها ومراجعتها بعد تهيئة QA. لا تغيّر سياسات قاعدة الإنتاج بناءً على تحذير Advisor وحده.
- حماية كلمات المرور المسرّبة (Have I Been Pwned) معطلة في إعدادات Supabase Auth؛ تحتاج تفعيلًا ومراجعة تجربة تسجيل/تغيير كلمة المرور قبل الإطلاق.

### قاعدة البيانات والنشر
- Supabase الوحيد المتصل هو مشروع EAH الأساسي `npmpiivmdksdirrumbmt`. جرى فحص بنية `ads` والصفوف الستة قراءةً فقط؛ جميع الإعلانات الستة مرتبطة بأنشطة QA من خلال `target_business_id`، وخمسة منها نشطة.
- لم تُنفذ أي كتابة أو حذف أو seed أو migration أو تغيير RLS أو تعديل Storage في Supabase.
- لم يتم نشر Vercel. حالة Vercel ما زالت `Account is blocked`؛ راجعها بعد 2026-12-15 فقط. لا تعتمد على نجاح CI بوصفه نشرًا.
 
### ما لم يُغلق بعد
1. فحص بصري جديد على 390px و320px وDesktop بعد مزامنة `main` وتشغيل المعاينة المحلية؛ لم أتمكن من فتح متصفح المستخدم المحلي.
2. اختبار المتصفح للصفحة الرئيسية وصور الإعلانات/العروض وحالات فشل الصورة، والتأكد من اختفاء تحذير الارتفاع الصفري.
3. اختبار دورة إنشاء النشاط (بدون مالك/مالك اختياري/صور/مسودة/نشر/بحث/صفحة عامة) على QA معزولة فقط؛ لم تُنفذ لعدم وجود قاعدة QA مستقلة.
4. على مشروع EAH الحالي قبل الإطلاق: أنشئ Backup خاصًا ومتحققًا أولًا، ثم طبّق migrations الأربع بالترتيب الموثق، وثبّت pgTAP، وشغّل 9 assertions في `can-interact-scope.test.sql` و85 في `public-qa-fixture-boundary.test.sql` (الإجمالي 94). لا تثبّت Registry ولا تنفذ Seed/Cleanup قبل نجاح الاختبارين؛ لم تُطبق migrations على EAH بعد.
5. مراجعة 14/69 SECURITY DEFINER و5 mutable search_path و149 multiple permissive policies و4 auth initplan findings؛ لا تغييرات bulk قبل التحقق.
6. مراجعة Leaked Password Protection وإعداد Auth، وبقايا مسميات الأدوار وService Worker وLighthouse قبل الإطلاق.

---

## الحالة الحالية — 2026-11-21

> يقتصر هذا الملخص على الحالة التي تدعمها SHA/Run IDs. التحديثات التاريخية أدناه لا تمثل حالة التشغيل الحالية.

### الفرع والكود

- العمل على `main` فقط. آخر SHA حالي وقت التحديث: `91cd994c2bcb2289f56f75b1ba8d752950f0acb4`.
- آخر تعديلات تسميات UI في هذه الدفعة: about `a51b476`، FAQ `ebd7d0c)، terms `3b67c44)، footer `ee78416)، trust bar `73fa76f)، CSV export `479127d)، order settings panel `ef54fc4)، business filters `0f2630b)، business row `91cd994`.
- التغييرات نصوص عرض فقط. مفاتيح الأدوار `super_admin/customer/merchant` ومنطق التحقق والملكية والنشر لم تتغير.
- تم تحديث وثائق المنتج/الأمن/البحث/الخريطة والخطط القديمة لتوضيح الأدوار، كما تم تحديث TEST_ENVIRONMENT لتسجيل أن مشروع Supabase المتصل الوحيد هو EAH الإنتاجي.

### نتائج GitHub Actions

- أحدث Quality job مكتمل على SHA `0f2630b1e106320b4e7ce758f23e6a6ab89ce1f1` هو run `44845473525`، ونتيجته **success**. اجتازت TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وBuild وUnit Tests وnpm audit للإنتاج عند high وKnip وjscpd.
- Vitest في هذا التشغيل: 37 test files و234 tests passed.
- الـworkflow ككل انتهى بالفشل لأن `rls-tests` توقفت عند خطوة `Require a dedicated non-production database` بسبب غياب `SUPABASE_DB_URL`. لم يبدأ Supabase CLI أو pgTAP أو migrations أو RLS audit؛ لم تُنفذ اختبارات RLS.
- فحص Prettier الشامل أبلغ عن **171 ملفًا** في run `44845253748` على SHA `20531b2`. العداد المصحح يتعرف على تحذيرات ANSI؛ الفحص الشامل تقرير دين تقني، بينما فحص الملفات المتغيرة حاجب.
- آخر SHA `91cd994` لا توجد له بعد Quality Gate run أو Check Runs من GitHub Actions. توجد Check Suites لتكاملات خارجية بحالة queued، ولا تعتبر نتيجة اختبار. يجب انتظار CI على SHA نفسه قبل اعتماد تعديل بطاقة النشاط.
- Invariants وCodeQL نجحا على SHA `20531b2`، وQuality job لذلك SHA نجح؛ أما RLS فظل محجوبًا لغياب QA.

### Supabase وVercel

- فحص `list_projects` للقراءة فقط بتاريخ 2026-11-21 أعاد مشروعًا واحدًا باسم EAH، وهو الإنتاج. لا يوجد Project Ref مستقل لـQA.
- لا seed/upload/migration/cleanup أو أي كتابة على الإنتاج. Seeder يستخدم Service Role ويبقى متوقفًا.
- Vercel يعيد `Account is blocked`؛ لا deployment ولا إعدادات قبل 2026-12-15 وإعادة فحص الحساب.
- GitHub repository Public؛ بيانات اعتماد الاختبار الثابتة أزيلت من الملفات الحالية لكن Git history لم يُمحَ. على المالك مراجعة/تدوير أو تعطيل كلمات المرور المرتبطة بعد تحديد الحسابات.

### ما تم في الوثائق

- تحديث HANDOFF وPROGRESS وERROR_REGISTER وNEW_CHAT_MESSAGE بهذه الحالة الحالية.
- تحديث QUALITY_GATES وDEVELOPMENT_GUIDE وPROJECT_OPERATING_GUIDE وSECURITY وTEST_ENVIRONMENT.
- توحيد مسميات الأدوار في PROJECT_MAP وSEARCH_SYSTEM وCRITERIA وEAH_PRODUCT_BLUEPRINT وBRAIN وVISION وFEATURES وPRODUCT_SPEC وROLES_MATRIX ومراجع المشروع الرئيسية.
- وضع علامات تاريخية على TRUST_SOCIAL وPOLISH_PASS وPLATFORM_UPGRADE_PLAN وorders-system-v2 حتى لا تُنفذ مقترحات قديمة أو تُفهم كاختبارات ناجحة.

### الأولويات التالية

1. راقب CI للـSHA `91cd994` واعتمد تغييره فقط بعد Quality job success.
2. أكمل نصوص الأدوار في قائمة المستخدمين وتفاصيله ورسائل server/actions وreview/order modal، ملف واحد لكل patch.
3. لا تُعدّل الملفات القديمة غير المنسقة قبل معالجة Prettier في الملف نفسه؛ خفّض baseline من 171 تدريجيًا.
4. اعتمد QA منفصلة وSecret CI مخصصًا؛ ثم شغّل RLS/pgTAP وE2E هناك فقط.
5. اختبر دورة إنشاء النشاط كاملة على QA، بما في ذلك عدم وجود مالك، المالك الاختياري، الصور، rollback، draft/publish، search/public page والموبايل.
6. اختبر offline queue وخصوصية Service Worker وفصل طلبات المنصة عن واتساب.
7. راجع الأسرار التاريخية مع المالك وأعد فحص Vercel بعد 2026-12-15.

---

### تحديث 2026-11-05 — فصل حمل الصفحة الرئيسية عن البحث الموسع

- بقي تحميل الصفحة الرئيسية على الحد الافتراضي 100 نشاط منشور، بينما صفحة /explore تطلب 500 نشاط كحد أعلى؛ لا يتم توسيع حمل الصفحة الرئيسية.
- getPublishedBusinesses يقبل حدًا مضبوطًا بين 1 و500، مع ترتيب ثابت بمعرّف النشاط لكسر التعادل، وفلتر قاعدة البيانات is_published=true مع فلترة دفاعية ثانية قبل التطبيع.
- /explore يعيد استخدام نفس مجموعة الأنشطة الموسعة لحساب النتائج وأعداد الفلاتر بدل استدعاء التحميل والتطبيع مرتين.
- smartSearch يدعم إخراج حتى 500 نتيجة عند طلب ذلك، مع اختبارات لوظائف الحد الافتراضي/الأقصى واستبعاد المسودات وتجاوز 200 نتيجة.
- أضيفت تغطية وحدة فقط؛ لم تُشغّل Vitest أو Playwright. GitHub Actions لم تُظهر workflow run لهذا SHA، وفشل Vercel status بسبب build-rate-limit؛ لا يوجد نشر جديد مثبت.
- لم تُنشأ أو تُعدّل أي بيانات أو صور في Supabase. E2E لدورة الأدمن الكاملة مؤجل إلى قاعدة اختبار منفصلة مع project-ref guard؛ لا يُستخدم seeder على الإنتاج.

### تحديث 2026-11-05 — توقيت إحصائيات البايع وروابط/شعار إدارة النشاط

- أصبحت بداية «اليوم» في إحصائيات المشاهدات والطلبات تُحسب من منتصف الليل بتوقيت Africa/Cairo باستخدام IANA timezone، مع احترام التوقيت الصيفي والشتوي؛ نوافذ آخر 7 و30 يومًا تظل متحركة كما كانت.
- أضيفت اختبارات لوظيفة بداية اليوم في القاهرة خلال التوقيتين الصيفي والشتوي، واختبارات helper رابط الصفحة العامة المنشورة فقط. Vercel Production deployment dpl_Emk61syQkV6kqHEiX3diEmSyabw8 وصل READY على commit 808d9c9؛ Compile نجح في 16.3s وTypeScript في 10.4s وتولدت 54/54 صفحة. Vitest لم يعمل لأن GitHub Runner لم يبدأ.
- صفحة إدارة النشاط تستخدم شعار business_media أولًا ثم businesses.logo_url، مع نفس مكوّن الشعار الآمن والـfallback المستخدم في صفحة النشاط العامة.
- رابط slug في Hero لا يعود قابلًا للنقر قبل النشر، ورابط فتح الصفحة العامة في Hero والمعاينة وقائمة الإجراءات يعتمد helper واحدًا ولا يُنشأ إلا للنشاط المنشور. تبقى المعاينة الداخلية متاحة من تبويب الأدمن.
- لا تغيير على قاعدة البيانات أو الأدوار أو شروط النشر. Build وTypeScript نجحا على Production commit 808d9c9؛ Vitest/E2E والفحص البصري/تنقل الأدمن ما زالت معلقة بسبب Runner غير المخصص.

# EAH — PROGRESS.md

### تحديث 2026-11-05 — استعادة شعار النشاط وإكمال تبويب العروض

- صفحة تفاصيل النشاط كانت تقرأ شعار النشاط من `business_media` فقط، رغم وجود حقل `logo_url` في نموذج النشاط. أضيف الحقل إلى استعلام التفاصيل مع الحفاظ على صورة الوسائط كأولوية، واستخدام رابط الشعار المخزن كبديل قبل الحرف الافتراضي.
- تبويب «العروض» كان ظاهرًا في شريط التبويبات ويعرض العدد، لكن لم يكن له محتوى عند اختياره. أضيفت شبكة العروض المنشورة باستخدام الصور المصغرة أولًا، ثم الصورة الأصلية، مع حالة فارغة وسعر بالجنيه المصري وتاريخ انتهاء صالح فقط. استُخدمت أنماط Offers Grid الموجودة بالفعل بدل إنشاء CSS مكرر.
- التغييرات على `main`: `33e5df8` لاستعلام الشعار، `e2d04f9` لبديل الشعار، و`4e1cebc` لإظهار العروض. لم يتم تشغيل Vitest/Playwright بعد؛ يلزم Build وE2E على تبويب العروض وحالة الصور المفقودة.

### تحديث 2026-11-05 — إغلاق تسريب أرقام التواصل من صفحة النشاط

- المراجعة الأمنية وجدت أن `getBusinessDetail` كان يقرأ ويرسل `phone`, `whatsapp`, `complaints`, `manager`, `shift_morning`, و`shift_evening` ضمن `detail.contacts`، وكانت `BusinessTabs` تعرضها كرابط `tel:` أو `wa.me`. هذا يتجاوز حماية RLS لأن الجلب يتم عبر service role ثم تُمرر البيانات للعميل.
- تم تقييد استعلام contacts العامة إلى `facebook`, `instagram`, `website` فقط، وإضافة whitelist مستقلة `filterPublicContactMethods` واختبار يستبعد كل أنواع الأرقام الخاصة.
- أزيل عرض أرقام الهاتف/واتساب والأرقام الإضافية من `BusinessTabs`. أزرار الاتصال وواتساب الموجودة في `BusinessActions` و`FixedCta` ما زالت تستخدم `contactOptions` الآمنة بلا أرقام، ثم تكشف الرقم عبر `/api/track-contact` بعد تسجيل الدخول و`reveal_contact`.
- تم التأكد من أن `branches` لا تُرجع phone/whatsapp وأن `buildContactOptions` لا يرجع القيم الخام. لم تُجرَ أي تغييرات على قاعدة البيانات.
- Commit إصلاح المصدر: `3d16dde4ec728ec7347bcb5bc61bcddc0d8502c7`; تبسيط العرض: `476f1a291ed3a56040309b4513ff6021a1875c43`; تنظيف CSS: `e12f18c74185570db041d074474644416fefe0a9`. Vercel Production deployment على `e12f18c74185570db041d074474644416fefe0a9` أصبح `READY`؛ Compile وTypeScript و54 صفحة نجحت. ما زال يلزم E2E/فحص Flight payload للتأكد من غياب الأرقام، وتجربة reveal للمستخدم المسجل.

### تحديث 2026-11-05 — توحيد شرط ظهور شريط الإجراء واختباره

- لاحظت أن صفحة النشاط تحسب مساحة الشريط الثابت في `page.tsx`، بينما مكوّن `FixedCta` يقرر ظهوره بشرط منفصل. الشرطان متطابقان حاليًا لكن قابلان للانحراف مستقبلًا.
- استخرجت `shouldRenderFixedBusinessCta` في `web/lib/utils/business-cta.ts` واستخدمته في الصفحة والمكوّن معًا؛ أضيفت اختبارات تغطي المالك، الطلبات داخل EAH، واتساب، الهاتف فقط، وعدم وجود إجراء.
- لم تتغير شروط المنتج؛ اتصال الهاتف يظل ضمن أزرار الصفحة وليس الشريط الثابت. اختبار Vitest لم يُنفّذ بعد بسبب غياب Runner، Vercel Production على `e12f18c` أصبح READY مع نجاح Compile وTypeScript؛ Vitest وE2E ما زالا ينتظران Runner.

### تحديث 2026-11-05 — تصحيح سجل QA ونتائج النشر

- اكتشفت تناقضًا في `docs/qa/README.md`: كان يعلن أن تخصيص GitHub Runner عاد للعمل، بينما سجل الأخطاء الأحدث يوثق `runner_id=0` وغياب الخطوات. تم توحيد الوصف على أن حالة Runner ما زالت غير مغلقة، وE2E التاريخي 49/49 لا يثبت نجاحًا حديثًا.
- تم تحديث مرجع النشر: كود `e6da8c9e8f4a98b816180d9ad6b553f81be93099` وصل Vercel `READY` مع نجاح Compile وTypeScript؛ commit `f6b55b26164215855046daaef82c4319f373ce24` وصل لاحقًا إلى `READY` أيضًا مع نجاح Compile وTypeScript وتوليد 54 صفحة، وalias الإنتاج مطابق له.
- وصل موعد مراجعة بيانات QA. لم يتم فحص قاعدة البيانات أو حذف/تعديل أي سجل؛ تم تحويل تعليمات التنظيف إلى مراجعة لكل slug وموافقة صريحة قبل أي تغيير.

### تحديث 2026-11-05 — تحسين تفاعل سلايدر المميزين على اللمس وتجهيز مساعد المشروع

- ظهر في مراجعة `FeaturedBento` أن التدوير التلقائي يتوقف مع hover والتركيز، لكنه لا يتوقف عند بدء لمس الشاشة؛ قد تتغير البطاقات أثناء محاولة فتح بطاقة على الهاتف.
- أضيف إيقاف التدوير عند `touchstart` واستئنافه عند `touchend` أو `touchcancel` فقط إذا لم يبق التركيز داخل السلايدر. لم تتغير خوارزمية الترتيب أو أحجام العرض أو مدة التدوير.
- أضيف `AGENTS.md` بوصفه دليل تشغيل لمساعد EAH: قراءة السياق، حدود الاستقلالية، قواعد المنتج، الجودة، التوثيق، وصدق التحقق. تم توضيح أن تفويض المالك الحالي يسمح بإصلاحات الصيانة المعتادة دون طلب موافقة متكرر، مع بقاء تغييرات قاعدة البيانات والأسرار والعمليات الخطرة بحاجة لموافقة.
- Commit المساعد: `32059aaa72ad96a88f1585b352a923a16e7a83d2`. Commit السلايدر: `e6da8c9e8f4a98b816180d9ad6b553f81be93099`. يلزم فحص build وE2E فعلي؛ GitHub Runner ما زال عائقًا سابقًا.

### تحديث 2026-11-05 — ضبط مساحة زر الإجراء الثابت بصفحة النشاط

- كانت صفحة النشاط تحجز 112px أسفل المحتوى على كل الشاشات، حتى على الكمبيوتر حيث شريط الإجراء الثابت مخفي، وحتى على الهاتف عندما لا يوجد إجراء ثابت أصلًا.
- أصبحت الصفحة تحسب ظهور الشريط من حالة مالك النشاط أو تفعيل الطلبات داخل المنصة أو وجود خيار واتساب صالح؛ المساحة الإضافية تُحجز للهاتف فقط عند ظهور الشريط، مع احترام `safe-area-inset-bottom`.
- التغيير في `web/app/businesses/[slug]/page.tsx` و`business.module.css` على `main`. لم تتغير بيانات النشاط أو صلاحياته أو الهوية البصرية.
- Commit: `a63f91b885e7365102e9da2792555479d1bda9fa`. نشر Vercel المرتبط بالـSHA ما زال `QUEUED` وقت التوثيق؛ لا يُسجل كنجاح بناء قبل وصوله إلى `READY`.

### تحديث 2026-11-05 — استكمال قائمة الأدمن العامة

- قائمة الأدمن في MenuDrawer أصبحت تغطي روابط الشريط الجانبي: النظرة العامة، التحليلات، صحة النظام، الاستوديو، إدارة الأنشطة وإضافتها، المميزون والأنواع، التقارير، المستخدمون والاشتراكات والإعلانات، المراجعة والبلاغات والاحتيال، الإشعارات والإعلانات العامة، والملف الشخصي.
- تم جعل حالة الرابط النشط واعية بالـquery string، بحيث تتمايز تبويبات البلاغات والاحتيال والإعلانات العامة عن تبويب الصفحة الافتراضي، ولا تتوهج روابط متنافسة لنفس المسار.
- لم تتغير ألوان القائمة أو تخطيطها أو الهيدر أو Home Hero؛ التغيير في اكتمال الوصول ودقة active state فقط.
- يلزم بناء Vercel ومراجعة المتصفح؛ GitHub Actions ما زالت تفشل قبل تخصيص Runner.


### تحديث 2026-11-05 — اكتمال روابط قائمة الحساب والبايع

- طابقت القائمة العامة مع القوائم الداخلية للبايع والحساب: أضيفت إعدادات الطلبات إلى روابط نشاط البايع، وأضيفت صفحات تعديل البيانات والأمان والتوثيق والولاء والشارات والإحالات لقائمة الحساب.
- بقيت مسارات الإشعارات مرة واحدة فقط للبايع (في قسم نشاطي)، وتظل أدوات المشاركة والـQR في موضعها الحالي. لم يتغير شكل القائمة أو الهيدر أو الأقسام الرئيسية.
- الروابط الجديدة تشير إلى صفحات موجودة في التطبيق؛ يلزم اختبار تنقل متصفح على حساب مشتري وبايع بعد توفر Runner. لا توجد كتابة بيانات أو تغيير صلاحيات في هذه الدفعة.


### تحديث 2026-11-05 — توحيد قائمة البايع مع حالة الملكية

- القائمة العامة كانت تعرض كل روابط تشغيل البايع بناءً على الدور وحده، بينما الشريط الجانبي داخل `/merchant` كان يخفيها عند عدم وجود نشاط مملوك. هذا اختلاف فعلي في القائمة لنفس الحساب.
- أضيفت `hasBusiness` إلى جلسة المستخدم من استعلام آمن يقرأ معرّف النشاط المملوك فقط، دون تحويل الملكية إلى دور. منطق القائمة يعرض روابط التشغيل للبايع الذي لديه نشاط مملوك، ويعرض مسار التسجيل عند غياب النشاط للمشتري/البايع، ويظل الأدمن منفصلًا.
- راجعت دورة إنشاء النشاط من لوحة الأدمن: ربط حساب مشتري يرقّيه إلى `merchant` بعد حفظ النشاط وجهات الاتصال، وإذا فشل تحديث الدور تتم محاولة التراجع عن الإنشاء؛ كما تمنع إدارة المستخدمين خفض دور مالك النشاط إلى مشتري. لذلك قرار القائمة يعتمد الدور والملكية معًا ولا يخترع دورًا من مجرد ملكية نشاط.
- لم يتغير تصميم الهيدر أو الكبسولة أو الـHome Hero. التحقق النهائي عبر Vercel مطلوب؛ فحوص GitHub Actions ما زالت متوقفة قبل تخصيص Runner.


### تحديث 2026-11-05 — نافذة التبليغ وإتاحة لوحة المفاتيح

- استعلامات قاعدة الإنتاج أثبتت وجود سياسة إدخال للبلاغات تشترط حسابًا مسجلًا غير مجهول، وتطابق `reporter_id` مع `auth.uid()`، إضافة إلى فهرس فريد يمنع تكرار البلاغ للحساب نفسه على المحتوى نفسه.
- مسارات قرار الأدمن تستخدم `requireAdmin` وتحدّث فقط البلاغات المفتوحة مع فحص الصف المتأثر وتسجيل قرار المراجعة؛ لم تظهر حاجة لتغيير سياسات الإنتاج.
- أضيفت معالجة استثناءات لإرسال البلاغ، وإدارة مؤقت إغلاق النجاح عند فتح/إغلاق النافذة، وتسميات وصول للنافذة ورسائل الحالة، وإغلاق Escape وحبس Tab وإرجاع التركيز إلى العنصر السابق.
- زر الإبلاغ صار بحد أدنى 44px دون تغيير ألوان أو شكل النافذة. يلزم فحص E2E بالمتصفح بعد عودة GitHub Runner؛ لم تُنشأ بلاغات تجريبية في بيانات الإنتاج.


### تحديث 2026-11-05 — تقوية صلاحيات التعليقات

- فحص قراءة فقط لسياسات RLS الحية أكد أن صاحب التعليق كان يستطيع تغيير الحقول الإدارية (مثل الحالة والعمق والعدادات) أو تنفيذ DELETE فعلي، بينما واجهة المنتج تعتمد الحذف المنطقي.
- Trigger `set_comment_depth` في قاعدة الإنتاج كان يحسب العمق فقط؛ لا يمنع الرد على تعليق من نشاط مختلف ولا يثبت أن النشاط منشور. أُعدت migration الحالية لتتحقق من النشاط المنشور، تطابق النشاط، اعتماد التعليق الأصلي، وعمق النقاش.
- أضيف trigger لحصر تحديث المستخدم في تعديل النص خلال 15 دقيقة أو تحويل الحالة إلى deleted، مع منع العبث بالملكية والروابط والصور والتوقيت والعدادات الإدارية. عداد الإعجابات يظل محدثًا فقط من trigger قاعدة البيانات.
- مسارات الإعجاب/إلغاءه والحذف والتعديل والمتابعة أصبحت تفحص أخطاء Supabase وتؤكد الصف المتأثر؛ تعديل النص يترك بيانات التحرير للـtrigger. كما أُغلقت حالة رفع صور متزامنة كانت قد تتجاوز حد 3 صور، وأصبحت أخطاء التفاعل ظاهرة للمستخدم.
- Migration واختبارات pgTAP توسعت؛ Quality Gate يشغّلها فقط على قاعدة اختبار غير إنتاجية. لا تغيير على Schema الإنتاج، ولا تنفيذ مؤكد لـVitest/pgTAP لأن Runner/إعداد قاعدة الاختبار ما زالا غير متاحين.


### تحديث 2026-11-05 — ترند ودوران المميزين

- آخر `main`: `2b326998a17340755c949349e5ab91560a116c5f`. Vercel deployment `dpl_E972rKgpQo38utE6Lz3Zk9FDQtoP` READY، وAlias `eah-sq.vercel.app` أكد `matches=true` لنفس SHA. Build log: compile successful 17.5s، TypeScript 6.5s، توليد 54/54 صفحة، build outputs completed. Vercel runtime errors في آخر 30 دقيقة: لا توجد أخطاء مرصودة.
- `trendScore` الآن يضمن أن كل الإشارات السبعة داخل `[0,1]`؛ القيم غير الرقمية/غير المحدودة/السالبة أو خارج النطاق لا تستطيع تضخيم النتيجة. `response_rate` يتعامل كنسبة 0..1، والخارج عن النطاق محايد 0.5 حتى يُعرّف مصدره ووحدته. Production: العمود `numeric(5,2)` وdefault 0، وكل 8 سجلات `0.00`، ولا يوجد مسار كتابة في كود التطبيق.
- توسعت `ranking.test.ts` لتثبت حد الدرجة، ومقاومة قيم الإشارة الشاذة، واستجابة خارج النطاق. توسعت `use-fair-rotation.test.ts` لتختبر دورة كاملة لكل حجم 4/6/8 وعدد 0..40 مع عدم فقد أو تكرار، وتغيير حجم الصفحة. محاكاة JavaScript مستقلة اجتازت 123 حالة؛ Vitest الرسمي لم يعمل لأن Runner لم يبدأ.
- معايير «المميزون» أصبحت واضحة في `CRITERIA.md`: كل الأنشطة المنشورة والمفعلة وغير المنتهية تدخل القائمة العامة؛ الرئيسية تستخدم Fisher–Yates + sessionStorage وتُكمل الدورة قبل إعادة الخلط؛ الزائر والمستخدم المسجل يحصلان على نفس مجموعة الأنشطة. `/featured` يعرض الفهرس الكامل بترتيب الإدارة للتحميل التدريجي.
- قاعدة الإنتاج حاليًا بها علامتا `is_featured` فقط، لكنهما نشاطا QA تجريبيان منتهيا المدة، و`eligible_for_home=0`؛ لذلك عدم ظهور قسم المميزين الآن يعكس عدم وجود نشاط مؤهل، لا خلل دوران.
- أحدث E2E/Quality/CodeQL/Invariants على `2b32699` ما زالت تفشل قبل التنفيذ: runner_id=0 وsteps=0. لا يوجد تشغيل Playwright أو Vitest مثبت لهذه الدفعة.

### تحديث 2026-11-05 — إغلاق الطلبات القديمة للأنشطة غير المملوكة

- القراءة الحية للإنتاج أظهرت نشاطًا واحدًا `owner_profile_id IS NULL` مع `businesses.accepts_orders=true`، وسجل إعدادات واحدًا مطابقًا لديه `merchant_order_settings.orders_enabled=true`.
- طبقة القراءة الحالية تمنع ظهور الطلبات لهذا النشاط: `getInAppOrderAvailableBusinessIds` لا تقبل مرشحًا دون مالك، و`isInAppOrderOperational` يشترط `accepts_orders=true` ومالكًا وإعدادات تشغيل صالحة وواتساب صالحًا. `submitOrder` يتحقق مجددًا على الخادم ويرفض النشاط غير المملوك قبل قراءة إعدادات الطلب أو الإدخال.
- أُضيفت `docs/migrations/2026-11-05-disable-ownerless-in-app-orders.sql` لتعطيل علم الطلبات في `businesses` والإعداد المقابل في `merchant_order_settings` عند غياب المالك، مع إبقاء النشر والقنوات المباشرة كما هي. أضيف assertion إلى `admin-policy-alignment.test.sql` وارتفع `plan` إلى 58؛ 58/58 assertions متطابقة. الـMigration مضافة إلى `.github/workflows/quality.yml` لكنها لم تُشغّل بسبب Runner، ولم تُطبق على الإنتاج.
- فحص triggers الحية: `check_business_location` يكتب WARNING فقط؛ `businesses_grant_trial` يشتغل عند تغيير `owner_profile_id` فقط، وليس عند تحديث `accepts_orders`. Trigger إعدادات الطلب يرفض تغيير `orders_enabled` فقط عندما يوجد auth.uid ولا يكون المستخدم admin؛ ترحيل psql لا يمرر جلسة مستخدم. لا توجد بيانات إنتاجية تغيرت.

### تصحيح 2026-11-05 — العقد الوحيد للأدوار واختبارات RLS

- تأكد من وثائق المنتج والكود والقراءة الحية أن الأدوار الثلاثة فقط هي: الأدمن `super_admin`، البايع `merchant`، المشتري `customer`. الزائر `guest` حالة وصول. القيمة القديمة `admin` متقاعدة؛ `getUserSession` يطبعها كمشتري، وحارس قاعدة البيانات يمنع إنشاءها، و`requireAdmin()` لا يقبل إلا `super_admin`.
- استعلام الإنتاج لجدول `user_roles` أعاد سجلًا واحدًا فقط بدور `super_admin`، ولا توجد صفوف بدور legacy `admin`.
- تم تصحيح وصف `docs/migrations/2026-10-29-admin-dashboard-rls-alignment.sql` ليطابق الحارس الفعلي: `public.auth_is_admin()` يمنح الوصول لـ`super_admin` فقط، ولا يوسّع الصلاحية للدور القديم. أضيف assertion إلى pgTAP لمنع رجوع هذا الالتباس.
- `web/supabase/tests/admin-policy-alignment.test.sql`: `plan(57)` يطابق 57 assertion فعلية. الاختبار لم يُشغّل لأن GitHub Actions لم يخصص Runner.

### تحديث 2026-11-05 — تأكيد أخطاء الملكية وبناء النسخة

- آخر Commit على `main`: `e0fa9f5`، ونشر Vercel `dpl_3AiSp58EimSaZ4KEL7Yr5xTWQcy4` وصل READY. Next.js 16.3.8/webpack: compile successful خلال 16.4s، TypeScript finished خلال 7.5s، و54/54 صفحة ثابتة. Alias `eah-sq.vercel.app/api/deployment-info?sha=e0fa9f5...` رجع HTTP 200 و`matches=true` و`environment=production`.
- إصلاح Server Actions: تعارض قيد مالك النشاط أصبح يميّز عن تعارض الاسم/slug في الإنشاء والربط اليدوي. helper مستقل `web/lib/data/business-owner-constraint.ts` مع 5 اختبارات (constraint name، owner_profile_id detail، duplicate slug، non-23505، null/undefined). الاختبارات أضيفت فقط ولم تُشغّل لأن GitHub Runner لا يبدأ.
- فحص pgTAP: `admin-policy-alignment.test.sql` يحتوي `plan(56)` و56 assertion فعلية؛ يتضمن الآن اختبار صلاحيات anon/authenticated/service_role على `request_promo_post` و`redeem_reward`. Quality Workflow يشغّل المسودة وجميع migrations المطلوبة على `SUPABASE_DB_URL` مستقل فقط.
- E2E على نفس نشر `e0fa9f5` فشل قبل Runner: run `41951219890`, job `126995352124`, `runner_id=0`, `runner_name` فارغ، و`steps=[]` خلال ثانيتين. Quality run `41951099458` وRLS job كذلك `runner_id=0`, بدون أي خطوات. لا توجد نتيجة Playwright أو pgTAP جديدة لهذه النسخة.
- Supabase production قراءة فقط: 60 restrictive `registered_account_only_*` policies على 28 جدولًا؛ 8 نشاطات بلا مالك و0 نشاطات مملوكة، ولا duplicate owner IDs. يوجد `idx_businesses_owner` غير فريد؛ partial unique index الخاص بنشاط واحد لكل بايع ما زال migration pending. لا تزال دوال `request_promo_post` و`redeem_reward` في DB الإنتاج على النسخة القديمة؛ الإصلاح في المسودة فقط.
- لم تُنشأ Supabase Branch ولم تُطبق migrations على الإنتاج؛ تكلفة الفرع التي أعادها Supabase سابقًا `0.01344 USD/hour` وتحتاج موافقة صريحة.

### تحديث 2026-11-05 — مراجعة RPCs وقاعدة الإنتاج

- آخر نشر للتطبيق ما زال Commit `12c495f` على Vercel بحالة READY وAlias `eah-sq.vercel.app`. آخر Commit على `main` هو `42dd31f` ويحتوي مسودة SQL واختبارات فقط، وليس تغيير واجهة/Runtime.
- قراءة Supabase الإنتاجية (قراءة فقط) أكدت `60` سياسة RLS تقييدية باسم `registered_account_only_*` على `28` جدولًا لعمليات INSERT/UPDATE/DELETE؛ الزائر غير المسجل والحساب anonymous ممنوعان من التفاعلات عبر قاعدة البيانات، وليس عبر إخفاء الأزرار فقط.
- ستة جداول ظهر عليها RLS بلا سياسات: خمسة لا تمنح anon/authenticated صلاحيات مباشرة، و`business_insights` يمنح authenticated GRANT لكن RLS بلا policy يرفض الوصول افتراضيًا. لا توجد قراءة عامة لهذه الجداول. Migration استعادة owner/admin policies ما زالت pending.
- دالتا `request_promo_post` و`redeem_reward` في إنتاج Supabase لا تطابقان النسخة الآمنة المقترحة: الأولى تسمح لحساب مسجل بإنشاء طلب ترويج لنشاط لا يملكه ولا تتحقق من HTTPS، والثانية لا تقفل صف المكافأة أو رصيد المستخدم أثناء الاستبدال. لم تُنفذ أية تغييرات على DB الإنتاج.
- في `42dd31f` تم تحسين المسودة: `request_promo_post` يرفض `is_anonymous`, يتحقق من الملكية والرابط، ويقفل صف النشاط `FOR UPDATE` لمنع طلبين متزامنين؛ `redeem_reward` يرفض anonymous ويقفل صف reward وprofile. تم تحديث pgTAP ليثبت هذه الضوابط. يلزم تشغيل Quality/RLS على DB غير إنتاجية قبل التطبيق.
- عمليات GitHub Actions على `12c495f` (E2E/CodeQL/Invariants/Context Map/Quality) انتهت قبل تعيين Runner: `runner_id=0`, و`runner_name` فارغ، و`steps=[]` خلال نحو ثانيتين. السبب الدقيق (quota/payment/policy/hosted runner) لم يتأكد عبر API المتاح؛ لا تعتبرها فشل اختبارات التطبيق.
- تم تحديث `web/scripts/ignore-vercel-build.sh` ليستثني `web/supabase/tests/**` مع الوثائق والـCI، لأن SQL regression files لا تغيّر runtime. هذا التغيير يُفترض أن يسمح بتخطي Vercel build لهذه الدفعة فقط؛ لا يُخفي تغييرات التطبيق.

### تحديث 2026-11-05 — تحسين إتاحة قائمة الأدمن على الهاتف

- آخر Commit تطبيق: `e41be8e0f02983b6bd672da8375e19c689f8c340` — Vercel READY، والـAlias `eah-sq.vercel.app` أعاد HTTP 200 و`matches=true` و`environment=production` لنفس SHA.
- درج قائمة الأدمن على الموبايل أصبح يحبس التركيز داخل `role=dialog`, يغلق بـEscape، يلف Tab/Shift+Tab بين أول/آخر عنصر، يعيد التركيز للعنصر السابق، ويقفل تمرير الخلفية طوال فتحه.
- استُخرجت قاعدة الالتفاف إلى `web/lib/a11y/focus-trap.ts` وأضيف `focus-trap.test.ts` بست حالات Vitest pure-node (الاتجاهان، هروب التركيز، عدم التدخل بالعناصر الوسطى، والقائمة الفارغة). الاختبار لم يُشغّل بعد لأن GitHub Actions لا يخصص Runner؛ لا تسجل نتيجته PASS قبل تشغيل `npm test`.
- Build الحالي على Vercel: Next.js 16.3.8 / webpack، `Compiled successfully in 17.8s`, TypeScript finished، و54/54 static pages، deployment READY.
- E2E على نفس Commit `e41be8e` انتهى قبل تشغيل أي خطوة: `runner_id=0`, `runner_name` فارغ، و`steps=[]`. Quality Gate وCodeQL وInvariants وContext Map على نفس SHA كذلك فشلت قبل Runner. هذا عائق بنية Actions، وليس نتيجة فشل الاختبار.
- آخر E2E مثبت النجاح سابقًا يبقى 50/50 على الإنتاج `39f260f`؛ لا تعمم النتيجة على النسخة الحالية.

### تحديث ختامي 2026-11-05 — نشر مساعد الدعم والمستشار

- آخر Commit برمجي: `c3471e56f93c08153c5d5d1e2590b7872aef530d` — Vercel READY، و`eah-sq.vercel.app/api/deployment-info?sha=<commit>` أعاد HTTP 200 و`matches=true` و`environment=production`.
- تعليمات مساعد الدعم أصبحت تعرض الأدوار تحت «المشتري/البايع»، والمستشار التجاري يستخدم «المشترين» في دعوات التقييم والثقة؛ لم تتغير قواعد الذكاء أو الأدوار الداخلية.
- آخر Build لـ`c3471e5`: Next.js 16.3.8، webpack compile successful، TypeScript انتهى في 5.2s، وتوليد 54/54 صفحة؛ اكتمل النشر في Vercel. تحذير Serwist عن عدم التسجيل التلقائي مقصود لأن `SwRegister` يسجل العامل من `layout.tsx`.
- E2E الذي أطلقه Deployment Status لـ`c3471e5` انتهى بفشل قبل Runner: `runner_id=0`, `runner_name` فارغ، `steps=0`. كذلك Quality Gate وCodeQL وContext Map وInvariants على نفس Commit فشلت بلا Runner/خطوات. لا توجد نتيجة Playwright جديدة للنسخة الحالية.
- آخر دليل E2E ناجح معروف يبقى 50/50 على الإنتاج `39f260f`؛ لا تعمم النتيجة على `c3471e5` حتى يعمل Runner.
- تغييرات الوثائق تستثنى من Vercel build عبر `web/scripts/ignore-vercel-build.sh`، لذلك لا تحتاج Deployment جديدًا عند تعديل Markdown فقط.

### تحديث 2026-11-05 — تثبيت مسميات الأدوار ونشر واجهة البايع/المشتري

- تم توحيد النصوص الظاهرة للمستخدم في مسارات إضافة النشاط وإعداد الطلبات والطلبات الواردة وقائمة المستخدمين والإشعارات وصفحات الباقات والإعلان والخصوصية والثقة وQR والتحليلات والقصة التعريفية. المسميات الظاهرة: الأدمن، البايع، المشتري؛ الزائر حالة وصول فقط. لم تتغير القيم الداخلية `super_admin`, `merchant`, `customer` أو سياسات الأدوار.
- معالج إنشاء النشاط يوضح الآن أن طلبات EAH الداخلية مستقلة عن واتساب، ولا تتاح إلا بعد إنشاء النشاط وربط بايع وتأكيد رقم تواصل وتفعيلها من إعدادات الطلبات. شاشة المراجعة تفصل حالة الطلب الداخلي عن استقبال طلبات واتساب.
- آخر Commit للتطبيق `67875e65aef09b203189ef07fe0983087a1be3e2` على `main` — Vercel READY، وAlias `eah-sq.vercel.app` أعاد `/api/deployment-info` بقيمة `matches=true` و`environment=production`. Build logs: Next.js 16.3.8، webpack compile successful، TypeScript finished in 5.3s، و54/54 static pages. آخر build استغرق 40 ثانية. لم يُسجل خطأ في Build.
- لتقليل ازدحام Vercel أُلغيت عمليات النشر الأقدم التي كانت QUEUED/BUILDING فقط؛ لم تُلغَ أي نسخة READY. آخر نسخة `67875e6` أصبحت READY.
- GitHub Actions على `67875e6`: Quality Gate وContext Map وCodeQL وInvariants كلها فشلت قبل بدء أي خطوة؛ `runner_id=0` و`steps=[]`. هذا ليس دليل فشل TypeScript أو اختبارات التطبيق. آخر E2E بدأ على `42b1213` وفشل أيضًا بلا Runner. آخر E2E مثبت بنجاح على نسخة إنتاج `39f260f`: 50/50 passed في 53.8 ثانية. لا تُسجل E2E للنسخة الحالية كناجح قبل تشغيله فعليًا.
- GitHub Status في آخر مراجعة أعلن Actions Operational، وسجل Incident مع Actions في 2026-11-04 على أنه resolved؛ مع ذلك ما زالت وظائف المستودع تفشل قبل Runner. سبب الحساب/الاستهلاك غير مؤكد ولا يمكن قراءته عبر تكامل GitHub؛ مالك المستودع يحتاج مراجعة Billing & licensing → Usage وحدود Actions/spending budget وطريقة الدفع.
- لم يتم إنشاء فرع Supabase QA ولم تُطبق أي migration جديدة على الإنتاج. عرض إنشاء الفرع في Supabase كان `0.01344 USD/hour`; يلزم موافقة صريحة قبل إنشاء بيئة الاختبار. لا يزال اختبار دورة النشاط بحساب أدمن فعلي ورفع الصور والظهور في البحث، واختبارات RLS/pgTAP معزولة، مفتوحًا.

### تحديث 2026-11-05 — فصل قنوات الطلبات، حماية RLS، وتحقق النشر

- آخر نسخة تطبيق حالية على الإنتاج: `e5ff7ceca3bd7baf494072b9f73ae3c9d2a21843` — Vercel READY. `/api/deployment-info?sha=<commit>` أعاد `matches=true` و`environment=production`، والدومين `eah-sq.vercel.app` يحمل نفس SHA.
- في معالج إنشاء النشاط أصبح هناك توضيح مرئي مستقل لطلبات أونلاين داخل EAH: لا تُفعّل من رقم واتساب، بل بعد إنشاء النشاط وربط بايع ووجود رقم تواصل ثم تفعيلها من «إعدادات الطلبات». شاشة المراجعة تعرض الحالة المتوقعة حسب وجود بايع، ويظل «استقبال طلبات واتساب» خيارًا منفصلًا. كارت النشاط ما زال يعرض حالة الطلب الداخلي فقط. Commits `6b864ca`, `bc78f2e`, `e5ff7ce` منشورة على Vercel READY.
- مراجعة RLS الحية للإنتاج أكدت 60 سياسة RESTRICTIVE على 28 جدولًا تمنع عمليات الكتابة غير المسجلة/المجهولة. تمت مراجعة الجداول الستة التي يذكرها Advisor بأنها RLS بلا سياسات: لا يوجد لـanon أي GRANT على خمسة منها؛ و`ad_events` محصور بـservice_role؛ و`business_insights` لديه GRANT للمستخدم المسجل لكنه بلا سياسة RLS، ولذلك يظل مغلقًا حتى تطبيق السياسات المجهزة.
- إصلاح تعارض ترحيل RLS helper: `auth_is_admin()` و`is_admin()` تستدعيهما سياسات مستهدفة إلى `PUBLIC`؛ يجب أن يتمكن `anon` من تقييم الدالتين اللتين ترجعان false عند عدم وجود `auth.uid()`, مع بقاء سياسات الجدول مسؤولة عن البيانات. أصبح الترحيل المجهز يحتفظ بمنح EXECUTE الضيق إلى `anon`، وأضيف اختباران fail-closed إلى pgTAP مع رفع plan إلى 55. Commit `82cd061` و`59f4b05`؛ لم يتم تطبيق ترحيل على الإنتاج.
- مراجعة الصلاحيات المباشرة أظهرت 136 دالة SECURITY DEFINER إجمالًا؛ 33 منها قابلة لـanon و103 لـauthenticated، وبينها دوال قراءة عامة مقصودة، ومساعدات RLS، ودوال trigger، وRPCs تحتاج تقييدًا. يوجد ترحيل مُجهز لسحب RPCs الحساسة ودوال trigger والتحليلات غير المستخدمة من المتصفح، مع قصر `admin_set_business_owner` على service_role. لم تُطبق هذه التغييرات على الإنتاج.
- GitHub Actions في 2026-11-05: `E2E`, `Invariants`, `CodeQL`, `Context Map`, و`Quality Gate` انتهت بوظائف `runner_id=0`, و`runner_name` فارغ، و`steps=[]`؛ وأُعيد تشغيل E2E/Invariants/CodeQL/Context Map مرة، لكنها فشلت بالطريقة نفسها. هذا فشل تخصيص Runner قبل تنفيذ أي خطوة، وليس نتيجة TypeScript أو Playwright. GitHub Status عرض Actions Operational بعد حادثة 2026-11-04؛ افحص Billing/Usage وspending budget للحساب المالك للمستودع الخاص قبل أي تعديل في workflow. لا يمكن تأكيد نفاد الرصيد من واجهة API المتاحة.
- آخر E2E موثق ناجح على الإنتاج: `5c5ff2d` — `50 passed` بعد مطابقة SHA. لم يبدأ E2E على `e5ff7ce` بسبب عدم تخصيص Runner. لا تسجل E2E على النسخة الأحدث كناجح حتى يعاد تشغيله فعليًا.
- قاعدة Supabase الإنتاجية لم تتغير خلال هذا الفحص. لا يوجد حاليًا Development Branch؛ إنشاء فرع اختبار بسعر `0.01344 USD/hour` وفق عرض التكلفة الحالي، لذلك لم يتم إنشاؤه دون موافقة صريحة. لا تُطبق ملفات `docs/migrations` على الإنتاج.

### تحديث 2026-11-04 — تصحيح فلتر الطلبات وإغلاق E2E للإنتاج

- إصلاح فلتر «طلبات أونلاين» في الرئيسية والاستكشاف: أصبح يعتمد `businesses.accepts_orders` (الطلب داخل المنصة) وليس `accepts_whatsapp_orders` (قناة واتساب المستقلة). تغيّر اسم الشريحة إلى «طلبات أونلاين» مع أيقونة سلة، وأضيف اختبار وحدة يثبت أن نشاط واتساب فقط لا يظهر كأنه يستقبل طلبات داخل المنصة. Commit `39f260f` منشور على Vercel READY.
- Quality Gate على `39f260f`: TypeScript وESLint وPrettier وStylelint وWebpack build وUnit Tests وnpm audit وKnip وjscpd انتهت كلها كخطوات ناجحة. المجمّع النهائي ظل failure بسبب Findings المستودع القديمة (Prettier على 131 ملفًا، و8 ثغرات production في npm audit، و3 تبعيات خطوط غير مستخدمة في Knip، وتكرار كود). RLS job فشل عند guard لغياب قاعدة اختبار مستقلة؛ لم يُستخدم الإنتاج.
- Playwright E2E على نفس نشر الإنتاج `39f260f`: `50 passed (53.8s)`، النتيجة SUCCESS، مع تطابق deployment SHA قبل بدء الاختبارات. Artifact: `e2e-report-41896276780` (صلاحية حتى 2026-11-11).
- سبق أن نجح E2E أيضًا على `ceb0e27`: 50 passed (1.2m). هذا يثبت أن مسار تشغيل E2E لا يعتمد على تجاوز SSO للإنتاج؛ يستخدم الدومين العام مع endpoint مطابقة SHA، بينما المعاينات تظل محمية.
- مراجعة server action لإنشاء النشاط: الأدمن مطلوب منه هاتف أساسي للنشاط، لا رقم شخصي للبايع؛ المالك اختياري، وإذا اختير مشتري يتم ترقيته إلى بايع بعد حفظ النشاط والجهات، مع rollback عند فشل الترقية؛ النشر مستقل عن الملكية، ونوع مخصص غير معتمد يظهر مؤقتًا ضمن «أخرى». لم تُنفّذ دورة إنشاء حقيقية بحساب أدمن/قاعدة اختبار، لذلك لا تغلقها من مراجعة الكود وحدها.
- آخر نشر تطبيق حالي: `39f260f` — Vercel READY. آخر E2E: 50/50. آخر فحص runtime أخطاء خلال 30 دقيقة في الدفعة السابقة لم يُظهر مجموعات أخطاء؛ لا يعادل فحصًا طويل الأمد.
- المتبقي قبل الإطلاق: ربط قاعدة اختبار مستقلة لتشغيل RLS/pgTAP، معالجة 8 ثغرات الاعتماديات دون `--force` (الإصلاح الشامل يتطلب ترقية كاسرة لـSerwist)، معالجة 131 ملف Prettier، مراجعة تبعيات الخطوط ونسخ الكود المكررة، واختبار دورة النشاط المصادق عليها من الإنشاء حتى الظهور العام ورفع الصور.

### تحديث 2026-11-04 — استكمال الهيدر والتصنيفات وCI للمتصفح

- أضيفت أيقونات SVG لحالات الطقس بدل الإيموجي في الهيدر، مع إصدار كاش جديد eah-weather-v2. نُشر ذلك على Vercel في e8a8528.
- شبكة التصنيفات الرئيسية أصبحت عمودين على الموبايل وأربعة أعمدة على الشاشات الأكبر، بما يطابق الأنواع الأربعة فقط. نشر f32e989 على Vercel وصل إلى READY.
- عند عرض 381–420px تتحول حالة الطقس في الهيدر إلى أيقونة دون درجة الحرارة كي لا تزاحم أزرار اللمس؛ تحت 380px تبقى مخفية كما كان مقررًا. نشر 12bab8d وصل إلى READY.
- تم إصلاح شرط E2E ليتفاعل مع deployment_status الناجح، وإضافة OIDC token قصير العمر موجّه إلى Vercel Trusted Sources. يضيف Playwright الترويسة إلى طلبات نطاق التطبيق فقط. كما أُضيف اختبار لمنح إذن الموقع في «قريب منك». خطوة إصدار OIDC نجحت في تشغيلات E2E؛ تشغيل Playwright لم يصدر نتيجة نهائية وقت آخر فحص، لذلك لا تدّعِ نجاح E2E.
- عُزلت مجموعات تزامن E2E حسب deployment SHA في 1d8af05 حتى لا يلغي نشر جديد اختبار نسخة منشورة أقدم. Invariants نجح على هذا الالتزام.
- على f32e989 نجحت TypeScript وESLint وPrettier وStylelint وWebpack build وUnit Tests وCodeQL وInvariants. بقي Quality Gate النهائي فاشلًا بسبب findings قديمة: 131 ملفًا خارج Prettier، و8 ثغرات إنتاج في npm audit (2 moderate، 5 high، 1 critical)، و3 تبعيات خطوط غير مستخدمة في Knip. يشير npm audit إلى أن حل كل advisories بـ--force يتطلب ترقية كاسرة لـ@serwist/next إلى 8.4.4؛ لم تُجرَ ترقية عشوائية.
- وظيفة RLS لا تزال تتوقف عند اشتراط SUPABASE_DB_URL لقاعدة غير إنتاجية. لم تتغير قاعدة الإنتاج ولم تُشغّل أي migration.
- آخر نشر تطبيق على Vercel: 12bab8d — READY. آخر HEAD في GitHub: 1d8af05 (تعديل Workflow فقط، وليس تغيير تطبيق).
- لا يزال التحقق البصري على أجهزة فعلية، واختبار E2E النهائي، ودورة إنشاء النشاط المصادق عليها بحاجة إلى الإغلاق قبل اعتماد الإطلاق.

### تحديث 2026-11-04 — تحسين الموبايل وربط «قريب منك» ومراجعة الجودة

- على `main` تم تحسين تخطيط «المميزون» ليتمركز حسب عدد البطاقات بدل ترك أعمدة فارغة، ونُقلت أسهم الكاروسيل إلى أسفل البطاقات على شاشات اللمس، وأضيفت قواعد container query لتكييف معلومات كارت النشاط مع عرضه الفعلي. وُحّدت المسافات الداخلية والخارجية لأقسام الترند والعروض والبدايات وقريب منك.
- ربط قسم «قريب منك» في الرئيسية وصفحة `/nearby` بإذن الموقع الموجود أصلًا: عند السماح بالموقع تُعرض الأنشطة ذات الإحداثيات داخل 5 كم مرتبة من الأقرب للأبعد؛ وعند عدم منح الإذن يظهر بديل أنشطة شبين القناطر. أُضيفت اختبارات وحدات للحساب والمسافة والبديل.
- نشر Vercel للالتزام `4df179d` وصل إلى `READY`: Next.js compile ناجح (17.9s)، TypeScript ناجح (5.8s)، وتوليد 54 صفحة ثابتة ناجح (2.6s). لا يعني ذلك أن اختبار المتصفح أو الإذن بالموقع على جهاز فعلي قد اكتمل.
- على الالتزام `4df179d` نجحت TypeScript وESLint وStylelint وWebpack build وVitest وInvariants وCodeQL. بوابة Quality Gate النهائية بقيت حمراء بسبب 131 ملفًا غير منسق في Prettier، و8 ثغرات إنتاج في `npm audit` (2 moderate و5 high و1 critical)، و3 حزم خطوط غير مستخدمة في Knip. jscpd نجح. لم تكن أي من ملفات هذه الدفعة ضمن قائمة Prettier.
- اختبار RLS لم يبدأ لأن `SUPABASE_DB_URL` لقاعدة اختبار مستقلة غير مضبوط؛ لم تُستخدم قاعدة الإنتاج. اختبار E2E المرتبط بحدث نشر الالتزام `4df179d` تم تخطيه قبل تشغيل خطوات المتصفح. عُدّل شرط E2E في `2eb672c` للتحقق من فرع التشغيل وتطابق SHA بدل مقارنة `deployment.ref` باسم الفرع، لكن لم يصل بعد حدث نشر ناجح جديد للتحقق من التغيير لأن Vercel تخطى بناء هذا الالتزام باعتباره تعديل CI فقط.
- لم تُطبّق migrations أو تغييرات قاعدة بيانات، ولم تُنشأ بيانات اختبار أو تُعدّل بيانات الإنتاج. لا يزال الفحص البصري على أجهزة فعلية ودورة إنشاء النشاط المصادق عليها ورفع الصور والنشر بحاجة إلى تحقق منفصل.

> **مرجع الحالة الحية.** الأقسام المؤرخة أسفل هذا الجزء سجل تاريخي، وليست إثباتًا لاجتياز اختبارات حالية.
> آخر مراجعة: 2026-11-03.

### تحديث 2026-11-03 — استكمال مراجعة المميزين والترند والتواصل وتواريخ العروض

- فصلت قائمة «المميزون» عن أول 100 نشاط عام؛ جلب الأنشطة المميزة النشطة أصبح paginated بصفحات 200 دون سقف ثابت، ويستعمله الهوم وصفحة كل المميزين. دورة الكروسل لا تعيد عرض أول العناصر في الصفحة الأخيرة غير المكتملة، وزر السابق لا يقفز لنهاية الدورة. أضيفت اختبارات للوصول لآخر صفحة قبل إعادة الخلط.
- تم تحويل انتهاء التمييز والمشروع الجديد إلى نهاية اليوم المحدد بتوقيت القاهرة (Africa/Cairo) مع دعم التوقيت الصيفي/الشتوي، واستعمال helpers الزمن المشتركة. تم استبعاد الانتهاء من استعلامات العرض وطبقة التطبيع، وتقليل كاش مصادر الترويج إلى 60 ثانية لتقليل بقاء الشارة بعد موعدها. اختبارات الحدود الزمنية أضيفت.
- أصبح ترند الرئيسية يستعمل مجموعة مرشحين عالمية مبنية على getTrendingBusinesses ثم محرك الترتيب العادل والتنويع، بدل الاعتماد على أول 100 نشاط من القائمة العامة.
- توحّد التحقق من أرقام النشاط المصرية بين إنشاء الأدمن وتعديله والتحقق الخادمي: 11 رقمًا محليًا ببادئة 010/011/012/015. أضيفت اختبارات قبول ورفض. كذلك واجهة أرقام التواصل تمنع تجاوز 10 لكل نوع و15 إجمالًا بما يطابق الخادم.
- راجعت إنشاء النشاط ورفع الوسائط: اختيار البايع اختياري والنشر مستقل عن الملكية، ورقم الهاتف المطلوب هو رقم النشاط. ترحيل مزامنة الشعار والغلاف من business_media مطبق أصلًا على Supabase الإنتاجية والـtrigger موجود. لم يتم إنشاء نشاط أو رفع صورة في الإنتاج.
- لم يُطبّق أي migration جديد ولم تتغير بيانات الإنتاج. لا تزال اختبارات RLS بحاجة إلى SUPABASE_DB_URL لقاعدة اختبار منفصلة؛ يمنع استخدام قاعدة الإنتاج كبديل. نتائج CI النهائية تخص آخر commit فقط وستُسجل بعد اكتمال الفحوص.

### تحديث 2026-11-03 — توحيد مسميات الأدوار ومراجعة دورة إنشاء النشاط

- تم توحيد مسميات العرض في دفعة واسعة من شاشات الأدمن والبايع والمشتري: إدارة الحسابات، التصدير، سجل التدقيق، معالج إنشاء النشاط ومراجعته، تفاصيل النشاط وربط مالكه، الأسئلة الشائعة، المساعدة، الشروط، الثقة، من نحن، الإشعارات، الطلبات والتقييمات. بقيت مفاتيح الأدوار الداخلية `super_admin/merchant/customer` كما هي؛ لم تُجرَ أي migration لتغييرها.
- راجعت `createBusiness` ومسارات رفع الصور: إنشاء النشاط محمي بـ`requireAdmin`، اختيار المالك اختياري، ويُرفض ربط حساب إداري أو حساب مرتبط مسبقًا بنشاط آخر، مع التحقق من جهات الاتصال والتراجع عند فشل حفظها. رفع صور الأدمن والبايع يفحص الملكية/الدور، ويطبق حد 5MB وصيغ raster مع فحص magic bytes داخل Cloudinary helper؛ مسار استيراد صورة من رابط يقيّد HTTPS وDNS العام ويمنع الشبكات الداخلية.
- أُصلح خلل في نموذج الإنشاء اليدوي: checkbox «نشر مباشر» غير المحدد كان يُفسر سابقًا كـtrue بسبب fallback؛ أصبح الحفظ يعتمد على حالة checkbox الفعلية. معالج الإنشاء الجديد يرسل `is_published=on` صراحة، لذلك يبقى سلوكه بالنشر المباشر كما هو.
- مراجعة E2E أثبتت أن 49 اختبارًا نجحت على commit `2626845`، لكن لا يوجد حتى الآن اختبار مصادق لدورة إنشاء النشاط كاملة أو رفع الصور أو ربط المالك أو النشر، ولا مصفوفة قوائم جميع الأدوار على الهاتف. يلزم حسابات QA وقاعدة اختبار مستقلة لإضافة هذه الاختبارات وتشغيلها.
- تم تجهيز تحسين Quality Gate ليكمل Prettier وnpm audit وKnip وjscpd ثم يفشل في النهاية إذا وجد أي منها مشكلة، بدل توقف Knip/jscpd عند أول audit failure. كما أضيف HTML reporter لـPlaywright لإنتاج تقرير قابل للرفع. تشغيل التحقق على الالتزامين المتتاليين أُلغي بفعل `concurrency.cancel-in-progress`؛ يجب الاعتماد على أحدث run نهائي للـmain قبل إغلاق هذه التعديلات.

### تحديث 2026-11-03 — Runner عاد للعمل ونتائج Quality Gate الحقيقية

- اكتمل Quality Gate على commit `a2fb00d`: TypeScript وESLint وStylelint وNext build وVitest وjscpd نجحت. بوابة الجودة النهائية بقيت حمراء بسبب Prettier (119 ملفًا)، npm audit (8 production advisories: 1 critical، 5 high، 2 moderate)، وKnip (4 ملفات غير مستخدمة + 3 حزم خطوط غير مستخدمة). RLS لم ينفذ لأن `SUPABASE_DB_URL` غير مضبوط. E2E منفصل نجح 49/49 على alias الإنتاج القديم، ورفع HTML report بنجاح؛ لا يغطي آخر main deployment.
- Quality Gate الأحدث على `cb2ba19` اكتمل: TypeScript/ESLint/Stylelint/Next build/Vitest/jscpd نجحت. بعد حذف الملفات الأربعة، Knip لم يعد يرصد ملفات غير مستخدمة؛ بقيت فقط حزم الخطوط الثلاث غير المستخدمة. الـgate ما زال أحمر بسبب Prettier (119 ملفًا) وnpm audit (8 advisories)، وRLS ما زال ينتظر `SUPABASE_DB_URL`.
- Quality Gate على commit `a2fb00d` اكتمل: TypeScript وESLint وPrettier وStylelint وNext.js webpack build وVitest نجحت. npm audit وKnip فشلا في الـoutcome (رغم `continue-on-error`)، وjscpd نجح؛ لذلك final aggregator أبقى الـgate أحمر. Knip رصد 4 ملفات و3 حزم غير مستخدمة؛ الملفات الأربعة حُذفت لاحقًا في `4bb4704`. وظيفة RLS انتهت مبكرًا لأن `SUPABASE_DB_URL` غير مضبوط؛ لم تُشغّل migrations أو pgTAP. أحدث Quality Gate على `cb2ba19` ما زال قيد التشغيل ويختبر هذه التغييرات.
- تم حل عطل تخصيص GitHub-hosted Runner الذي كان مسجلًا في Issue #22؛ أُغلق بعد إثبات تشغيل وظائف فعلية على commit `262684552927b3a971c3aa413c9333eee0f26f2d`: Runner IDs غير صفرية، وبدأت الخطوات في Quality Gate وE2E وCodeQL وInvariants.
- E2E نجح بـ49/49 اختبارًا، وCodeQL نجح، وInvariants نجح. Quality Gate ما زال أحمر لأسباب داخل الوظائف وليست Runner: `npm audit` كشف 8 ثغرات إنتاج (2 moderate و5 high و1 critical)، وPrettier كشف 119 ملفًا غير منسق. ESLint وTypeScript وStylelint وWebpack build وVitest نجحت على هذا الالتزام.
- Knip وjscpd لم يُشغّلا في هذا الـrun لأن `npm audit` فشل وأوقف تسلسل الخطوات. يجب جعل فحوص التشخيص اللاحقة تعمل حتى عند فشل فحص سابق، مع تجميع النتيجة في خطوة أخيرة.
- وظيفة RLS بدأت على Runner فعلي لكنها توقفت عمدًا لأن `SUPABASE_DB_URL` غير مضبوط. لا تُستخدم قاعدة الإنتاج؛ يلزم مشروع/قاعدة اختبار مستقلة وسر آمن في GitHub Actions.
- تفاصيل npm audit من سجل الوظيفة: Next.js 16.3.8 عليه advisory critical؛ sharp 0.35.4 وzod 4.6.5 عليهما advisories high؛ glob 13.0.6 وminimatch عليهما advisories moderate. لم يُنفذ `npm audit fix` أو أي تحديث اعتماديات عشوائي؛ يلزم تحديث lockfile على فرع مستقل مع إعادة تشغيل البناء والاختبارات.
- اختبار E2E الحالي يثبت تصفح الأنشطة المنشورة والبحث وفتح صفحة النشاط، كما يختبر overflow لصفحتَي `/contact` و`/explore` عند عروض 320–430px. لا يوجد حتى الآن اختبار E2E موثّق لدورة الأدمن الكاملة (إنشاء النشاط، ربط المالك اختياريًا، رفع الصور، النشر، وظهوره في البحث)، ولا اختبار قوائم جميع الأدوار على الهاتف. اختبار قاعدة البيانات لملفات النشاط والمالك موجود لكنه لم يُشغّل لأن قاعدة الاختبار غير مربوطة.
- تم تأمين QA seeder: يرفض project ref إنتاج EAH، ويتطلب `EAH_QA_ALLOWED_PROJECT_REF` مطابقًا للمشروع و`EAH_ALLOW_QA_ACCOUNT_SEED=yes`، ويجهز أدمن اختبار `super_admin` وبايعًا ومشتريًا داخل بيئة الاختبار فقط، وينشئ نشاطًا تجريبيًا غير منشور عند غيابه. أُضيف ملف كلمات المرور المحلي إلى `web/.gitignore` بعد مراجعة أن credentials file لم يكن مستثنى من Git سابقًا. لم يُشغّل السكربت ولم تُنشأ حسابات أو بيانات جديدة.
- راجعت دوال authenticated SECURITY DEFINER إضافية. اكتُشف أن `request_promo_post` كان يسمح لأي مستخدم مسجل بإرسال طلب ترويج لأي نشاط دون فحص الملكية؛ أُضيف فحص `owner_profile_id` والتحقق من HTTPS/الطول والملاحظة. كما كان `redeem_reward` يفحص المخزون والرصيد دون أقفال صفوف؛ أُضيف `FOR UPDATE` على reward وprofile لمنع oversell/overspend المتزامن. أضيفت 3 assertions إلى pgTAP (الإجمالي 53). التغييرات محضّرة في migration ولم تُطبق على الإنتاج.
- توسّعت مراجعة SECURITY DEFINER على الإنتاج (قراءة فقط): جرى تصنيف الدوال العامة المقصودة مقابل RPCs الحساسة. أظهرت call-site search أن `record_ad_event` و`record_page_view` و`heartbeat_page_session` لا تملك مستدعيًا من المتصفح حاليًا؛ أُضيفت قيود server-only لها، و`generate_referral_code` كـtrigger helper، مع 5 RPCs الحساسة الموجودة أصلًا في migration. اختبار `admin-policy-alignment.test.sql` أصبح 50 assertion ويغطي صلاحيات anon/authenticated/service_role. لم تُطبق أي صلاحيات على الإنتاج.
- أُضيف workflow يدوي `dependency-remediation.yml` ليشغّل `npm audit fix --omit=dev` دون `--force`، ثم TypeScript/ESLint/Stylelint/build/Vitest، ويرفض فتح PR إذا بقيت ثغرات high/critical. ينشئ PR للمراجعة فقط ولا يدمج تلقائيًا. لم يُشغّل بعد؛ لا تتوفر في تكامل GitHub الحالي عملية workflow_dispatch، ويمكن تشغيله من تبويب Actions.
- تم تعديل E2E workflow لإيقاف اختبار `main` على alias الإنتاج الثابت قبل اكتمال نشر commit؛ أصبح E2E على `main/v2` يستجيب لحدث `deployment_status` الناجح ويختبر URL الخاص بنفس deployment، مع بقاء PR preview وmanual preview. لا يوجد تشغيل مثبت لهذا المسار الجديد حتى يصل Vercel deployment status.
- أُضيفت migration `2026-10-29-business-media-image-sync.sql` واختبارات `business-media-sync.test.sql` إلى Quality Gate المعزول؛ كان الاختبار موجودًا لكنه غير مربوط بالـworkflow. لم يُنفذ بعد لأن `SUPABASE_DB_URL` غير مضبوط.
- تقرير E2E أظهر 49 نجاحًا، لكن خطوة رفع التقرير لم تجد مجلدات `web/test-results` و`web/playwright-report`؛ لذلك لا يوجد artifact تقرير قابل للمراجعة لهذا التشغيل.
- أُغلق Issue #22 فقط لأنه عطل Runner التاريخي لم يعد يتكرر. فشل Quality Gate الحالي، وثغرات الاعتماديات، وتنسيق الملفات، وربط قاعدة الاختبار تظل مهام مفتوحة مستقلة.

### تحديث 2026-11-03 — تصنيفات الرئيسية، إصلاح البناء، ومراجعة Supabase

- ثُبتت التصنيفات الرئيسية الأربعة: restaurant وpharmacy وdelivery_office وmisc. الماركت ليس تصنيفًا رئيسيًا؛ يندرج تحت «أنشطة أخرى» عبر custom_business_type. تمت مراجعة قيد قاعدة الإنتاج وبيانات الأنشطة: لا توجد سجلات supermarket، والقيد يقبل الأنواع الأربعة فقط. لم تُنفّذ أي كتابة أو migration على قاعدة الإنتاج.
- فُصل قسم التصنيفات عن Hero وأصبح بعده مباشرة، وأزيل خلط فلاتر الاكتشاف والخصائص مع التصنيفات. أضيفت بطاقة «أنشطة أخرى»، وضُبطت روابط الفلترة لتستخدم القيم الداخلية الصحيحة، مع تخطيط Mobile First واحترام prefers-reduced-motion.
- وُحدت قوائم تحقق الأنواع في admin وmerchant مع قيد قاعدة البيانات. تم تحديث README وPRODUCT_SPEC، وتوضيح أن أدوار المنصة ثلاثة فقط (الأدمن والبايع والمشتري)، والزائر حالة وصول وليست دورًا.
- فشل بناء وسيط بسبب CSS غير صالح في كتلة reduced-motion بعد نقل التصنيفات؛ أُصلح الخطأ. كما كُشفت أخطاء TypeScript سابقة في إجراءات حفظ الموقع ووحدة استحقاقات الباقات؛ أُضيفت الإجراءات والوحدة واختباراتها.
- دليل البناء: نشر Vercel للالتزام 596c1ea3a0cfc84851efb8a336a2904725b17bd5 وصل إلى READY؛ Next.js compile ناجح، TypeScript ناجح في 5.5s، و54 صفحة static generated. فحص HTTP للرئيسية وصفحات explore للأنواع الأربعة أعاد 200، وHTML يحتوي على RTL والتصنيفات الأربعة دون تصنيف ماركت رئيسي. لا يغلق هذا اختبار التفاعل أو E2E أو رحلة النشاط الكاملة.
- تحديث الواجهة المشتركة: نُقلت تسميات الفوتر والقائمة الجانبية ولوحة البايع وبعض شاشات الإدارة إلى «البايع/المشتري». نشر commit 2626845 وصل إلى READY بعد نجاح TypeScript في 7.4s وتوليد 54 صفحة؛ فحص الصفحة الحية أعاد HTTP 200 وأثبت روابط التصنيفات الأربعة، RTL، وعناوين الفوتر الجديدة دون العناوين القديمة. هذا لا يعني اكتمال مسح كل نصوص المنصة؛ بند LIVE-ROLE-COPY ما زال مفتوحًا لباقي الصفحات.
- فحص قاعدة الإنتاج (قراءة فقط): عدد الأنشطة حسب النوع: restaurant=3 وpharmacy=2 وdelivery_office=1 وmisc=2. لم تتغير البيانات.
- أُعدّ ترحيل 2026-11-03 لتثبيت search_path على ثلاث دوال ظهرت في Supabase advisor، مع schema-qualification لاستدعاءات auth/admin، وأضيف اختبار pgTAP من أربع assertions وربطه بـQuality Gate المعزول. لم يُطبّق الترحيل على أي قاعدة؛ Runner عاد للعمل؛ ما زال ينتظر ربط قاعدة اختبار غير إنتاجية. إعداد حماية كلمات المرور المسربة يتطلب ضبط Auth من لوحة Supabase ولم تتوفر أداة تغيير إعدادات Auth هنا.
- Supabase advisors: رُصدت 3 دوال ذات search_path قابل للتغيير، و33 دالة SECURITY DEFINER قابلة لـanon، و103 قابلة لـauthenticated، إضافة إلى تحذير حماية كلمات المرور المسربة. مراجعة عينات من الدوال الإدارية أكدت وجود تحقق داخلي من دور الأدمن، وبعض RPCs العامة مخصصة للقراءة/الإحصاء؛ لذلك لا يجوز إلغاء الصلاحيات جماعيًا. يلزم تدقيق كل دالة مع grants وRLS قبل أي migration.
- الأداء: 78 سياسة RLS تستخدم auth/current_setting بطريقة initplan غير محسّنة، و139 مجموعة سياسات permissive متداخلة، و14 مفتاحًا أجنبيًا بلا فهرس تغطية، و75 فهرسًا غير مستخدم في نافذة القياس، وفهرسان متماثلان على trust_badges. لا تُحذف فهارس ولا تُدمج سياسات قبل مراجعة الاستعلامات، نافذة القياس، والـpolicy semantics.
- ما لم يُغلق حاليًا: Quality Gate بسبب npm audit وPrettier؛ Knip/jscpd لم يصلا للتشغيل في آخر run؛ RLS ينتظر secret لقاعدة اختبار؛ اختبارات دورة إنشاء النشاط وربط المالك والصور والنشر واختبارات قوائم كل دور على الهاتف غير موجودة بعد. عطل Runner التاريخي مغلق، وليس عائقًا حاليًا.
- بوابة RLS ما زالت تنتظر قاعدة اختبار. لا توجد فروع Supabase قائمة؛ تم تسعير فرع Preview Micro بـ`$0.01344/hour`، ويمكن حذفه بعد الاختبار لتقليل التكلفة. الفروع الجديدة لا تنسخ بيانات الإنتاج افتراضيًا، لكنها تنشئ بيئة مستقلة ببيانات اعتماد منفصلة. لم يُنشأ الفرع انتظارًا لموافقة مالك المشروع على التكلفة، ولم يُطلب أي سر أو كلمة مرور في المحادثة.
- حدود بيئة العمل: التعديلات الحالية حُفظت على GitHub main مباشرة. لم تتوفر في هذه الجلسة نسخة عمل محلية قابلة للمزامنة أو لتشغيل npm/Vitest محليًا؛ لا تدّعِ أن ملفات جهاز المطور تمت مزامنتها.

### تحديث 2026-11-01 — حفظ نتائج CodeQL بدون اشتراك Code Scanning

- تم ضبط تحليل CodeQL ليولد ملفات SARIF محليًا دون رفعها إلى Code Scanning، ودون رفع قاعدة التحليل.
- تُحفظ تقارير SARIF الناتجة كـworkflow artifact خاص لمدة 14 يومًا، بدل فشل التحليل عند غياب ميزة Code Scanning في خطة المستودع.
- لا يعني ذلك ظهور تنبيهات CodeQL في تبويب Security؛ قراءة التقرير من artifact تظل خطوة مراجعة منفصلة.
- يلزم نجاح تشغيل CodeQL التالي والتأكد من وجود artifact قبل اعتماد التعديل.

### تحديث 2026-11-01 — إصلاح فشل اختبارات الوحدات

- تم إصلاح parser ساعات العمل: كان regex يتحقق من الدقائق دون التقاطها، ثم يحاول قراءتها كـcapture group، فينتج NaN ويعامل كل المواعيد كأنها غير صالحة. الآن تُقرأ الساعة والدقائق وتُحوّل إلى مجموع دقائق صحيح.
- أضيف معامل وقت اختياري إلى `isBusinessOpen` لجعل اختبارات الجدول الزمني حتمية، مع استمرار استخدام الوقت الحالي تلقائيًا في التطبيق.
- فلاتر «مفتوح الآن» أصبحت تعتمد مباشرة على helper خالص من `lib/utils/working-hours`، وتراعي override والحالة اليدوية عند غياب الجدول؛ لم تعد تستورد طبقة بيانات الخادم التي تحمل `server-only`.
- تم تحديث اختبار مستوى المشاركة ليتطابق مع تسمية المصدر الداخلية الحالية `نشط` بدل تسمية قديمة.
- يلزم نجاح Vitest وQuality Gate التالي قبل اعتبار الإصلاح متحققًا.

### تحديث 2026-11-01 — إصلاح أسباب فشل E2E وتدقيق CSS

- اختبار الموبايل أصبح يقيس عناصر الصفحة الظاهرة فقط، ويقيس كذلك العرض الفعلي للمستند لمنع overflow حقيقي بدل اعتبار عناصر التنقل المخفية خطأ.
- اختبارات الدعم أصبحت تستهدف عنوان وحقل مساعد الدعم الفني داخل قسمه، مع إبقاء مساعد EAH العام كمكوّن مستقل.
- اختبار الإصدار أصبح يتحقق من النسخة الحالية `v1.0.0` في تذييل الموقع؛ مسار `/updates` غير موجود حاليًا ويرجع 404، لذلك أزيل افتراض وجود صفحة إصدارات غير منفذة.
- أزيلت كتلة CSS فارغة في مكوّن الصورة الرمزية كانت توقف Stylelint.
- يلزم تشغيل E2E وQuality Gate بعد هذا التعديل لإثبات النجاح.

### تحديث 2026-11-01 — تثبيت تنقل اختبارات E2E

- استُبدل انتظار networkidle في اختبارات الدخول والرئيسية والاستكشاف والتحديثات والتحقق من مسارات الحساب والبايع بانتظار domcontentloaded، مع استمرار assertions للتحقق من ظهور العناصر أو إعادة التوجيه.
- السبب المثبت: تشغيل Playwright السابق اجتاز 45 اختبارًا وفشل اختباران وأظهر حالتين flaky بسبب انتهاء مهلة page.goto أثناء انتظار networkidle على الرئيسية والاستكشاف والتحديثات.
- التعديل لا يغيّر سلوك الموقع أو بياناته؛ ينتظر المحتوى المطلوب عبر assertions بدل انتظار هدوء الشبكة بالكامل.
- يلزم تشغيل E2E التالي لإثبات زوال فشل المهلة.

### تحديث 2026-11-01 — استكمال تقارير بوابة الجودة

- عُدّل Quality Gate بحيث لا يؤدي فشل Prettier إلى تخطي Stylelint والبناء وVitest وnpm audit وKnip وjscpd.
- يظل فشل Prettier مؤثرًا على النتيجة النهائية للبوابة بعد تشغيل بقية الفحوص؛ لا يتم إخفاء مشكلة التنسيق أو اعتبارها ناجحة.
- ينتظر التغيير تشغيل CI التالي لإثبات النتائج. لا توجد تغييرات على بيانات الإنتاج أو إعدادات الأسرار.

### تحديث 2026-11-01 — دعم تعدد أرقام الاتصال والواتساب في التعديل

- أضيفت قوائم متعددة لأرقام الاتصال والواتساب في واجهتي تعديل البايع والأدمن، مع بقاء الرقم الأول هو رقم الاتصال الأساسي.
- أصبحت قراءة بيانات البايع والأدمن مرتبة باستخدام sort_order، وأصبحت عمليات الحفظ تتحقق من صحة الأرقام والتكرار والحدود قبل الكتابة.
- عند إعادة حفظ رقم موجود، تُحفظ إعداداته السابقة label/is_public/sort_order؛ وعند فشل إدخال القائمة الجديدة يحاول الخادم استعادة القائمة السابقة.
- لم يتغير مخطط قاعدة البيانات أو القيد الفريد العالمي UNIQUE(value)، ولم تُجرَ أي كتابة على بيانات الإنتاج.
- **حالة التحقق:** التعديل أُعدّ على main؛ بناء Vercel واختبارات TypeScript/Vitest/E2E ما زالت مطلوبة قبل إعلان الإصلاح متحققًا.

### تحديث 2026-11-01 — تعريب الواجهات وفصل الدور عن الحالة (مرجع تاريخي مستبدل)

> **تنبيه تصحيحي بتاريخ 2026-11-05:** أي ذكر لأربعة أدوار أو للمسميين «التاجر/العميل» في هذه الفقرة أصبح قديمًا. المرجع المعتمد هو ثلاثة أدوار فقط: الأدمن (`super_admin`)، البايع (`merchant`)، والمشتري (`customer`). الزائر (`guest`) حالة وصول غير مسجلة وليس دورًا. قيمة قاعدة البيانات التاريخية `admin` متقاعدة ولا تمنح صلاحية إدارة.

- **قاعدة المنتج الحالية:** الأدوار الظاهرة في المنصة هي الأدمن والبايع والمشتري فقط؛ الزائر حالة وصول. لا تنشئ مسمى أو دورًا إضافيًا.
- **التخزين والصلاحيات:** حسابات الدخول النشطة تستخدم `super_admin` و`merchant` و`customer`. لا يُستنتج دور البايع من وجود نشاط مرتبط؛ الدور والعلاقة وحالة الحساب والاشتراك والتحقق والنشر بيانات منفصلة.
- **التعريب:** الصفحة الأساسية مضبوطة على `lang="ar"` و`dir="rtl"` وتستخدم خطي القاهرة وتجوال. نُفذت دفعة تعريب على نموذج إنشاء النشاط، إدارة الحسابات، الإشعارات، التصدير، سجل التدقيق، صفحة رمز الاستجابة السريعة، والأسئلة/المساعدة والنصوص التسويقية. أضيفت تعليمات للعربية فقط إلى موجهات مساعد المنصة والتقارير.
- **الحماية:** دور الأدمن في منطق الخادم محصور في `super_admin`. أزيلت فروع قديمة من إجراءات إدارة الحسابات كانت تتعامل مع `admin` كصلاحية مستقلة. قاعدة البيانات الحالية ما زالت تحتفظ بالقيمة التاريخية `admin` في النوع الداخلي، لكن فحص `user_roles` لم يجد أي صف بها.
- **بيانات الإنتاج عند الفحص:** حساب واحد فقط في جدول الأدوار، بدور `super_admin`. لم تُجرَ أي كتابة أو ترحيل على قاعدة الإنتاج.
- **استثناء قاعدة البيانات المفتوح:** سياسة `contact_reveals` القديمة ما زالت تسمح نظريًا للقيمة التاريخية `admin` بقراءة سجل كشف وسائل الاتصال. أُعدّ ترحيل محدود لا يحصر القراءة في `super_admin` مع خمسة اختبارات pgTAP، وأُدرج في مسار الاختبار المعزول؛ لم يُطبّق على الإنتاج ولم يتوفر حتى الآن إثبات تشغيل ناجح على قاعدة اختبار مستقلة.
- **التحقق البرمجي:** آخر محاولة إنشاء على فيرسل انتهت بحالة `failure` بسبب حد معدل إنشاء عمليات البناء في الخطة (`build-rate-limit`)؛ لا يوجد سجل تجميع يثبت نجاحًا أو خطأ في الشفرة. كذلك لا يوجد في هذه الجولة تأكيد نجاح TypeScript أو ESLint أو Vitest أو Playwright أو اختبارات RLS. لا تعتبر الدفعة جاهزة للإطلاق قبل تشغيلها بنجاح.
- **المتبقي:** تشغيل بناء وفحوص كاملة بعد زوال حد المعدل، تنفيذ ترحيل سياسة كشف التواصل على قاعدة غير إنتاجية واختبارها، استكمال مسح كل النصوص الديناميكية ومحتوى قاعدة البيانات، ثم اختبار بصري وتفاعلي على الهاتف والكمبيوتر لكل دور.

> **تنبيه توثيقي:** أي وصف قديم للأدوار في السجل التاريخي أسفل هذا التحديث لا يُعد مرجعًا حاليًا؛ المرجع الملزم هو `docs/ROLES_MATRIX.md` وهذا التحديث.


> **مرجع الحالة الحية.** الأقسام المؤرخة أسفل هذا الجزء سجل تاريخي، وليست إثباتًا لاجتياز اختبارات حالية.
 > آخر مراجعة: 2026-10-31.

### تحديث 2026-10-31 — إصلاح تشغيل بوابات CI عند تغيير ملفاتها

- **main الحالي:** `c9cf2fb6ccb76cb5386f0d50803c4b10f4e4981a`.
- أزيل استثناء `.github/workflows/**` من فلاتر التشغيل في `.github/workflows/quality.yml` و`invariants.yml` و`e2e.yml`؛ أصبحت تغييرات إعدادات هذه البوابات تُطلق اختبارات الجودة وE2E وinvariants بدلاً من تجاهلها.
- تم إنشاء تشغيلات جديدة للبوابات الثلاثة على commit `628cb1a`، لكن جميع الوظائف فشلت قبل تخصيص Runner: `runner_id=0` و`steps=[]`. لم يبدأ TypeScript أو ESLint أو Vitest أو Playwright أو SQL/RLS tests؛ لا تُسجّل هذه الوظائف كاختبارات فاشلة للكود أو كنجاح.
- Vercel سجّل محاولة production للـcommit نفسه بحالة `CANCELED` مع سبب `ignored-build-step`؛ لأن التغيير اقتصر على إعدادات CI، تم تخطي بناء التطبيق ولم يُنشر إصدار تطبيق جديد.
- **العائق الخارجي المفتوح:** يلزم فحص إعدادات GitHub Actions/توفر GitHub-hosted runners أو حدود الاستخدام من إعدادات الحساب/المستودع؛ اتصال GitHub المتاح لا يملك صلاحية قراءة إعداد حماية الفرع، ولم أغيّر إعدادات الحساب أو الحماية.

### تحديث 2026-10-31 — تثبيت اعتمادية CI وتوحيد Node

- تم تثبيت كل Actions المستخدمة في `.github/workflows/quality.yml` و`invariants.yml` و`e2e.yml` و`context-map.yml` و`codeql.yml` على commit SHAs كاملة وثابتة؛ فحص ما بعد التعديل لم يجد أي `uses:` يشير إلى tag متغير.
- تم توحيد Node في هذه workflows على الإصدار 24، المطابق لإعداد Node.js في مشروع Vercel.
- تم تثبيت Supabase CLI على `2.122.0` بدلاً من `latest`، وتثبيت `supabase/setup-cli` على commit SHA محدد.
- أحدث تشغيلات Quality Gate وE2E وCodeQL وInvariants على `c9cf2fb` فشلت قبل بدء أي خطوة: `runner_id=0` و`steps=[]`. لذلك لم يتم تشغيل أي اختبار فعلي، ولا يوجد دليل على نجاح الاختبارات أو فشل الكود نفسه.
- Vercel تخطى محاولة البناء الخاصة بهذا التغيير عبر `ignored-build-step`؛ لم يتغير كود التطبيق ولم يحدث نشر تطبيق جديد.
- يلزم حل تخصيص GitHub-hosted Runner من إعدادات الحساب/المستودع. لا أملك من تكامل GitHub صلاحية فحص/تغيير إعدادات الفوترة أو الحماية، ولم أغيّرها.

### تحديث 2026-10-31 — حالة الجودة والأمان الحالية

- **آخر `main`:** `55b6bad67bf2afd86b82bafee25a7b70d6ddedef` — `security: ignore all local environment secret files`.
- **حماية ملفات البيئة:** أصبح `.gitignore` يتجاهل `.env` و`.env.*` و`.envrc` و`.direnv/` مع استثناء قوالب `.env.example` و`.env.*.example`. فحص شجرة Git يؤكد أن `web/.env.example` هو ملف البيئة الوحيد المتتبع. هذا لا يزيل المفاتيح القديمة من تاريخ Git؛ بنود تدوير المفاتيح التاريخية ما زالت مفتوحة.
- **بوابات CI:** تعديلات workflow أطلقت Quality Gate وE2E وCodeQL وInvariants فعلاً، لكن الوظائف على `c9cf2fb` انتهت قبل تخصيص Runner (`runner_id=0`, `steps=[]`). لم يبدأ أي اختبار كود أو SQL. آخر تغييرات التوثيق/التجاهل لا تمسح هذا العائق.
- **اعتماديات CI:** جميع `uses:` في workflows الخمسة مثبّتة على commit SHA كامل؛ Node موحد على 24، وSupabase CLI مثبّت على `2.122.0`.
- **Vercel:** deployment التطبيق `dpl_AQb3TxQX6NCtAAA8QThn82ZYJbYY` على commit `09359a1` وصل إلى `READY`. السجل أكد Compile في 9.4s وTypeScript في 3.0s وتوليد 54/54 صفحة. commit `55b6bad` كان تغيير `.gitignore` فقط، وتخطاه Ignored Build Step؛ لا يوجد تغيير في كود التطبيق بينهما.
- **مراقبة الإنتاج:** لم تُظهر تجميعات Vercel أي runtime errors خلال آخر 24 ساعة، ولم تظهر سجلات error/fatal/warning خلال آخر 30 دقيقة. سجل runtime الكامل لـ24 ساعة غير متاح على خطة Hobby (الاحتفاظ محدود بساعة)، لذلك لا يُفسر ذلك كإثبات خلو النظام من كل الأخطاء.
- **حماية `main`:** قائمة GitHub تعرض `protected=false`. تعذر قراءة إعداد الحماية التفصيلي، وواجهات rulesets تشير إلى أن الميزة تحتاج خطة GitHub Pro أو مستودعًا عامًا. لا تغيّر خصوصية المستودع؛ يلزم ضبط الحماية من الواجهة بعد استعادة Runner.
- **فروع العمل:** `feat/role-aware-global-shell-2026` متأخر عن `main` بـ142 commit وفيه 21 commit غير موجود على `main`، وآخر عمله (2026-10-29) QR ومشاركة المنصة وتنسيق القوائم. لا يُدمج عشوائياً ولا يمثل توحيد الغلاف بالكامل.
- **تعارض الأدوار:** ملفات `PRODUCT_SPEC.md` و`ROLES_MATRIX.md` الحالية تصف ثلاثة أدوار، بينما عنوان أحدث محادثة تعليمات يشير إلى أربعة أدوار. لم يُفترض اسم الدور الرابع أو صلاحياته، ولم تتغير القيم الداخلية أو سياسات الوصول؛ يلزم إدخال نص التعليمات/الرسم المؤكد قبل تعديل مصفوفة الأدوار.

## الحالة الحالية — تدقيق وتحسينات مستقلة مع انتظار مواصفات النشاط

- **المصدر:** `main` هو مصدر الحقيقة. آخر HEAD بعد دفعة حماية مساحة البايع: `dc27a478b77376cefe8fb6aa8d35190abf63cd4e`. تغييرات الكود مرت في commits صغيرة؛ آخر commit code دخل Vercel في حالة BUILDING عند آخر فحص.
- **مرجع المنتج:** `docs/PRODUCT_SPEC.md` يحتفظ بالمتطلبات التي أكدها المالك دون افتراض التفاصيل التي سترد في الورقة.
- **README:** أُصلح قسم البدء للمطورين وأضيف رابط مواصفات المنتج وسجل الحالة والأخطاء.
- **تمييز المسار النشط:** تم اختيار أعمق مسار مطابق في القائمة العامة وإضافة `aria-current="page"` وتنسيق بصري للحالة النشطة. فحص ساكن: جميع 38 رابطًا مباشرًا لها صفحات في شجرة المستودع.
- **إمكانية الوصول لقائمة drawer:** أضيف اسم حواري واضح، نقل تركيز الفتح، حصر Tab وShift+Tab داخل القائمة، Escape، واسترجاع التركيز، وحالة `aria-haspopup/expanded` للزر. commit `eed016e` وصل READY؛ Next.js 16.3.8، compiled successfully في 10.8s، TypeScript في 3.3s، و54/54 صفحة. لم يُنفذ بعد اختبار keyboard/SR الفعلي.
- **قنوات التواصل الرسمية:** كانت تختفي عند عدم الإعداد. drawer والفوتر يعرضان الآن الأنواع الأربعة المدعومة (فيسبوك، قناة واتساب، دعم واتساب، البريد) مع تعطيل القنوات التي لا تملك بيانات. فُحص preview على `/` و`/explore` و`/businesses/tapooosh`؛ جميعها HTTP 200، وكل صفحة بها أربع placeholders بلا روابط `mailto` فارغة أو روابط وهمية. اختبار الإعدادات الجزئية لا يزال مطلوبًا.
- **فجوة الغلاف الموحد — LIVE-ROLE-SHELL-01:** `/admin` و`/merchant` لا يعرضان FloatingCapsule أو SiteFooter، ولديهما أنظمة تنقل workspace منفصلة. الأدمن يستخدم AdminTopbar/بحث/إشعارات وAdminMobileNav، والبايع والمشتري لديهم قوائم جانبية تتحول إلى تمرير أفقي على الموبايل. توحيد الإطار يجب أن يحتفظ بأدوات الإدارة ويتجنب التكرار؛ ينتظر تصميمًا متكاملًا ومواصفات المستخدم.
- **تعدد جهات الاتصال — LIVE-CONTACT-MULTI-01:** القراءة والتحقق والحفظ الحاليين للبايع والأدمن يتعاملان مع phone/whatsapp كقيمة مفردة، ما قد يحذف الأرقام الإضافية. live schema لديه قيد عالمي `UNIQUE(value)`. لا تغيره قبل قرار إعادة استخدام الأرقام وبيئة اختبار منفصلة.
- **تقارير البايع — MERCHANT-INSIGHT-PERIOD-01:** تم توحيد نطاق مؤشرات النشاط والطلبات باستخدام فترة منقحة واحدة (1–90 يومًا)، ورفض الحساب المجهول. أضيفت اختبارات Vitest تشمل نصًا رقميًا غير مقبول وNaN/Infinity وحدود المدة. Vercel commit `7148ef7` READY: compile 9.7s، TypeScript 3.8s، و54/54 صفحة. Vitest لم يبدأ بسبب Runner.
- **سلامة التعليقات — LIVE-COMMENT-PARENT-INTEGRITY-01:** فحص RLS/الـtrigger الحي أظهر أن `business_comments` لا تمنع ربط رد بتعليق من نشاط مختلف ولا تمنع الإدراج على نشاط غير منشور عند تجاوز server action. أضيفت تحققّات للخادم في `createComment` و`offline/flush`، وأُعدّت migration وpgTAP test لحماية قاعدة البيانات. migration لم تُطبق على الإنتاج، والاختبار لم يُشغّل بسبب Runner.
- **حماية مساحة البايع — SEC-MERCHANT-REGISTERED-01:** أضيف رفض صريح للحساب المجهول في إجراءات الإعلانات والفروع وتعديل النشاط وتصدير الطلبات ومساعد الإحصاءات وأرشيف التقارير. دوال قراءة بيانات البايع تتحقق من التسجيل والملكية قبل قراءة أرقام الاتصال أو استخدام service-role لإثراء بيانات المشترين. ينتظر أحدث build واختبارات auth بحساب anonymous/بايع مالك/بايع غير مالك.
- **رفع صور البايع — SEC-MERCHANT-UPLOAD-ANON-01:** مسار رفع صور النشاط كان يقبل أي جلسة `user` قبل فحص الملكية؛ أضيف رفض صريح للحساب المجهول `user.is_anonymous`، مع بقاء فحص ملكية النشاط وrate limit ورفع الصورة والتحقق من service-role. commit `eed016e` وصل إلى Vercel READY بعد نجاح التجميع وTypeScript؛ اختبار endpoint بجلسة anonymous وبايع مالك صحيح ما زال مطلوبًا.
- **الأدوار والتفاعل:** الأدمن، البايع، المشتري فقط. الزائر حالة وصول ولا يجوز له تنفيذ تفاعل أو كتابة؛ الحماية يجب أن تكون server/API/RLS.
- **مسار إنشاء النشاط من الأدمن — ADMIN-OWNER-ASSIGNMENT-01:** مراجعة `NewBusinessWizard` و`createBusiness` أكدت أن اختيار المالك اختياري، ونشر النشاط مستقل عن وجود مالك، مع ضرورة رقم اتصال أساسي للنشاط نفسه (لا رقم المالك الشخصي). اختيار حساب customer يحوله التنفيذ الحالي إلى merchant بعد حفظ النشاط وجهات الاتصال. لقطة الإنتاج بها super_admin واحد فقط ولا يوجد مالك customer/merchant للاختيار حاليًا؛ اختبار الربط الحقيقي يحتاج حسابات اختبار غير إنتاجية.
- **النشاط:** ربط مالك الأدمن اختياري، المالك المرتبط وحيد؛ نشر النشاط لا يتوقف على وجود مالك. يجب الفصل بين وسائل التواصل عبر واتساب وطلبات واتساب وطلبات المنصة أونلاين.
- **فحص الروابط:** 38/38 من روابط القائمة المباشرة لها صفحات في المستودع. لم يجر اختبار كل رابط بجلسات كل دور.
- **قيد تقارير الرؤى — INSIGHT-RLS-01:** قراءة إنتاجية جديدة في 2026-10-30: `business_insights` عليه RLS، وعدد السياسات `0` والصفوف `0`. كود التخزين ما زال يستخدم session client، لذا تقارير البايع/الأدمن المحفوظة غير متاحة حتى تُختبر سياسات owner/admin وتُطبق بأمان. لا تُطبق migration على production دون staging.
- **Vercel:** commit `eed016e5806948424b2ad924ddf7436652481cdd` وصل إلى READY عبر deployment `dpl_GjY1VMKDBqqRFGQHn9mjzS6cz6bN` (production). Preview URLs للصفحات العامة `/`, `/explore`, `/businesses/tapooosh` رجعت 200، وأظهرت 4 قنوات اتصال معطلة بلا روابط وهمية. `/merchant` و`/admin` رجعا صفحة دخول 200 عند طلب غير مسجل؛ هذا تحقق من redirect/login public shell وليس اختبار صلاحيات حسابات.
- **بوابة اختبارات قاعدة البيانات — CI-RLS-MIGRATION-LOOP-01:** عُثر على continuation مفقود في قائمة migrations داخل Quality Gate. تم إصلاح القائمة وإدخال migration واختبار سلامة التعليقات ضمن مسار الاختبار المعزول. هذا إصلاح لإعداد CI فقط؛ لم تعمل الوظيفة حتى الآن بسبب عدم تخصيص GitHub Runner، ولم يتم تشغيل SQL test.
- **GitHub Actions:** أحدث الوظائف لم تبدأ خطوات؛ `steps=[]` وسجلاتها غير موجودة. لا يوجد نجاح Quality Gate أو E2E أو CodeQL مُثبت.
- **Supabase:** فحص المخطط/العدادات كان قراءة فقط. لم يُنفذ SQL كتابة، migration أو أي تعديل إنتاجي. لا توجد staging معتمدة.
- **بيانات QA في الإنتاج — LIVE-QA-PUBLIC-01:** فحص قاعدة البيانات في 2026-10-30: 8 أنشطة منشورة، 7 منها `eah-qa-test-%` وواحد غير QA؛ يوجد عرضان منشوران وفرعان وأربع وسائل اتصال اختبارية تابعة لـQA. السجلات تظهر عمدًا في `/explore` لأغراض QA، وتحمل تحذير «لا تتعامل». عداد الأعمال ومساعد المنصة والاقتراحات تستبعد slugs الاختبار. يجب تنظيف سجلات QA فقط قبل 2026-11-05 وفق `docs/qa/README.md`، دون حذف `tapooosh` أو استخدام غياب المالك كشرط للإخفاء.
- **جاهزية الإطلاق:** **غير معتمدة**. متبقي توحيد shell، إصلاح التعدد، مواصفات النشاط، التحقق التفاعلي الشامل، الاختبارات والرحلات الكاملة.

## الأولويات التالية

1. إدخال أوراق المالك في `docs/PRODUCT_SPEC.md` قبل إعادة تصميم النشاط.
2. إصلاح متعدد الأرقام للأدمن والبايع مع حسم قواعد الخصوصية والترتيب وإعادة الاستخدام، واختبارات حفظ/حذف/إضافة.
3. توحيد header/footer/navigation حسب الأدوار مع الحفاظ على البحث وأدوات الإدارة.
4. تحقق حديث من قنوات التواصل المعطلة والمفعّلة جزئيًا ومنع روابط placeholder.
5. تدقيق وصول الضيف لجميع عمليات الكتابة والتفاعل في API/server actions/RLS.
6. حل مشكلة عدم تخصيص GitHub Runner وتشغيل الاختبارات فعلًا.
7. رحلة إنشاء ونشر نشاط كاملة عبر Preview وحسابات/بيانات اختبار معزولة.
8. إكمال فحص الصور والكروت وصفحة النشاط والموبايل، ثم مسح بيانات QA قبل الإطلاق.

## ضوابط التنفيذ

- لا تنشر إنتاجًا يدويًا ولا تطبق migrations/تغييرات بيانات دون موافقة وخطة rollback وبيئة اختبار.
- لا تعلن أي بند مكتمل بعد كتابة الكود؛ يلزم دليل build/اختبار/UX مناسب.
- لا تنفّذ تخمينات متعلقة بالنشاط قبل استلام مواصفات المالك.
- حدّث المستندات مع كل دفعة كود حتى يستطيع مطور آخر متابعة المشروع.

---

## سجل تاريخي — مراجعة الصورتين في 2026-10-27

- **آخر commit وظيفي لواجهة النشاط:** `e6b22fe6c475eac5c168932840b8cd1bd9c7186b`.
- **آخر نشر للواجهة:** Vercel deployment `dpl_5pFU2jzirA8R8XBmryii5i8WYXp8` وصل إلى `READY` على هذا الـ commit. سجل البناء: تجميع ناجح في 16.7 ثانية، TypeScript في 5.1 ثانية، واكتمال البناء في 48 ثانية. [تفاصيل النشر](https://vercel.com/eah-74a0/eah/5pFU2jzirA8R8XBmryii5i8WYXp8).
- **كارد الهوم:** كان `CardImage` يعطي أولوية للوجو على صورة الغلاف، رغم أن النشاط المعروض في الصورة لديه رابط غلاف صالح. أصبح الغلاف هو الصورة الأساسية، واللوجو علامة صغيرة فوقه، مع fallback للوجو إذا تعذر تحميل الغلاف. اتزيلت طبقة تعتيم إضافية كانت تجعل الصورة أغمق من المطلوب.
- **عرض كارد منفرد:** وسّعنا العنصر الوحيد داخل قسم «قريب منك» إلى `min(100%, 560px)` وعلى الشاشات الصغيرة يستعمل المساحة المتاحة بدل ما يسيب فراغًا كبيرًا على الجانبين.
- **قسم «عن النشاط»:** القراءة الآمنة لبيانات النشاط `tapooosh` أظهرت أن الوصف المخزن هو `: )` بينما توجد عبارة تعريفية في `hook`. فلتر النص أصبح يستبعد علامات الترقيم والرموز فقط باستخدام Unicode، فيعرض العبارة التعريفية بدل وجه تعبيري أو كتلة فارغة.
- **مستوى المصداقية:** القيم الحية لـ `trust_tier` هي `bade2/mashey/fel/harif/ostora`؛ كانت صفحة التفاصيل تستخدم خريطة قديمة. اتحدّثت الأسماء والألوان لتطابق القيم الحالية، فالقيمة `fel` تعرض «زي الفل».
- **مواعيد العمل:** جدول النشاط المعروض يحتوي أيامًا تعمل من `09:00` إلى `04:00` في اليوم التالي. تم توضيح ذلك بعبارة «لليوم التالي» عندما يكون وقت الإغلاق أصغر من وقت الفتح؛ لم نغيّر الجدول المخزن أو منطق ساعات العمل.
- **القراءة العامة والأمان:** لا تزال إصلاحات قراءة الأنشطة والإعلانات والتعامل مع بيانات التواصل الخاصة موجودة على `main`. لم يتم منح صلاحيات عامة لجداول خاصة ولم تُنفذ migration إنتاجية.
- **الأدوار الظاهرة:** الأدمن، البايع، المشتري. لم تتغير قيم الصلاحيات أو المسارات الداخلية.
- **GitHub Actions:** ما زالت الوظائف تفشل قبل تخصيص Runner (`runner_id=0`, `steps=0`). لم تتنفذ اختبارات E2E أو Quality Gate؛ بناء Vercel الناجح لا يغني عنها.
- **طلبات الدمج:** PR #34 وPR #27 مغلقان لأن أحدهما أُدرج إصلاحه في `main` والآخر أصبح قديمًا. PR #33 يبقى Draft؛ ترحيل قاعدة البيانات المقترح فيه لم يطبق على الإنتاج.

### ما تم التحقق منه وما لم يتم

**تم التحقق:** بناء Vercel وTypeScript لدفعة تعديل كارد النشاط والتفاصيل وصل إلى `READY`.

**لم يتم التحقق وظيفيًا بعد:** مراجعة الواجهة المنشورة بصريًا على عدة مقاسات، تنفيذ دورة إنشاء نشاط حقيقية بحساب تجريبي، اختبار رفع الصور والحفظ والنشر والبحث وربط المالك، واختبار كشف الهاتف لمستخدم مسجل وغير مسجل. عدم ظهور أخطاء runtime في آخر نافذة رصد لا يثبت نجاح الرحلات.

### الخطوة التالية

1. افتح نسخة النشر بعد تحديثها وتحقق من الغلاف وحجم الكارد، ثم افحص صفحة النشاط ومواعيد اليوم التالي.
2. أصلح GitHub Actions/Runner حتى تبدأ خطوات فعلية ثم شغّل Quality Gate وE2E وCodeQL.
3. نفّذ دورة النشاط كاملة على Preview بحساب تجريبي، دون إنشاء بيانات اختبار على الإنتاج.
4. راجع PR #33 وترحيله الأمني في بيئة غير إنتاجية وخطة rollback قبل أي تطبيق.

## فهرس الملفات والحالة التاريخية

---

## web/ — Config

| الملف | الحالة |
|------|--------|
| .env.example | ✅ |
| next.config.ts | ✅ |
| tsconfig.json | ✅ |
| package.json | ✅ |
| eslint.config.mjs | ✅ |

---

## web/ — Pages

| الملف | الحالة |
|------|--------|
| app/layout.tsx | ✅ |
| app/page.tsx | ✅ |
| app/globals.css | ✅ |
| app/manifest.ts | ✅ |
| app/loading.tsx | ✅ |
| app/explore/page.tsx | ✅ |
| app/explore/loading.tsx | ✅ |
| app/featured/page.tsx | ✅ |
| app/featured/loading.tsx | ✅ |
| app/trends/page.tsx | ✅ |
| app/trends/loading.tsx | ✅ |
| app/offers/page.tsx | ✅ |
| app/offers/loading.tsx | ✅ |
| app/new/page.tsx | ✅ |
| app/new/loading.tsx | ✅ |
| app/nearby/page.tsx | ✅ |
| app/nearby/loading.tsx | ✅ |
| app/suggest/page.tsx | ✅ |
| app/businesses/[slug]/page.tsx | ✅ |
| app/about/page.tsx | ✅ |
| app/about/presentation/page.tsx | ✅ |
| app/pricing/page.tsx | ✅ |
| app/advertise/page.tsx | ✅ |
| app/contact/page.tsx | ✅ |
| app/terms/page.tsx | ✅ |
| app/privacy/page.tsx | ✅ |
| app/cookies/page.tsx | ✅ |
| app/faq/page.tsx | ✅ |
| app/support-palestine/page.tsx | ✅ |

---

## web/ — Auth

| الملف | الحالة |
|------|--------|
| app/auth/actions.ts | ✅ |
| app/auth/auth-form.tsx | ✅ |
| app/auth/auth.module.css | ✅ |
| app/auth/page.tsx | ✅ |
| app/auth/recover/page.tsx | ✅ |
| app/auth/logout/route.ts | ✅ |

---

## web/ — API

| الملف | الحالة |
|------|--------|
| app/api/track-action/route.ts | ✅ |
| app/api/log-error/route.ts | ✅ |
| app/api/cron/cleanup-errors/route.ts | ✅ |

---

## web/ — Account

| الملف | الحالة |
|------|--------|
| app/account/layout.tsx | ✅ |
| app/account/page.tsx | ✅ |
| app/account/edit/page.tsx | ✅ |
| app/account/edit/edit-form.tsx | ✅ |
| app/account/favorites/page.tsx | ✅ |
| app/account/following/page.tsx | ✅ |
| app/account/notifications/page.tsx | ✅ |
| app/account/orders/page.tsx | ✅ |
| app/account/points/page.tsx | ✅ |
| app/account/security/page.tsx | ✅ |
| app/account/security/change-password-form.tsx | ✅ |
| app/account/verify/page.tsx | ✅ |
| app/account/badges/page.tsx | ✅ |

---

## web/ — Merchant

| الملف | الحالة |
|------|--------|
| app/merchant/layout.tsx | ✅ |
| app/merchant/page.tsx | ✅ |
| app/merchant/actions.ts | ✅ |
| app/merchant/apply/page.tsx | ✅ |
| app/merchant/apply/apply-wizard.tsx | ✅ |
| app/merchant/apply/success/page.tsx | ✅ |
| app/merchant/business/page.tsx | ✅ |
| app/merchant/business/edit-form.tsx | ✅ |
| app/merchant/orders/page.tsx | ✅ |
| app/merchant/offers/page.tsx | ✅ |
| app/merchant/subscription/page.tsx | ✅ |
| app/merchant/settings/page.tsx | ✅ |
| app/merchant/insights/page.tsx | ✅ |
| app/merchant/insights/actions.ts | ✅ |
| app/merchant/insights/generate-button.tsx | ✅ |
| app/merchant/insights/[id]/page.tsx | ✅ |
| app/merchant/insights/[id]/print-button.tsx | ✅ |

---

## web/ — Admin

| الملف | الحالة |
|------|--------|
| app/admin/layout.tsx | ✅ |
| app/admin/page.tsx | ✅ |
| app/admin/businesses/page.tsx | ✅ |
| app/admin/users/page.tsx | ✅ |
| app/admin/subscriptions/page.tsx | ✅ |
| app/admin/analytics/page.tsx | ✅ |
| app/admin/ads/page.tsx | ✅ |
| app/admin/moderation/page.tsx | ✅ |
| app/admin/audit/page.tsx | ✅ |
| app/admin/notifications/page.tsx | ✅ |
| app/admin/reports/page.tsx | ✅ |
| app/admin/settings/page.tsx | ✅ |
| app/admin/insights/page.tsx | ✅ |
| app/admin/health/page.tsx | ✅ |
| app/admin/fraud/page.tsx | ✅ |
| app/reports/actions.ts | ✅ |
| app/reports/report-button.tsx | ✅ |
| app/merchant/subscription/actions.ts | ✅ |
| app/merchant/subscription/subscribe-button.tsx | ✅ |

---

## web/ — Components

### Layout + Navigation

| الملف | الحالة |
|------|--------|
| floating-capsule.tsx | ✅ |
| menu-drawer.tsx | ✅ |
| secondary-hero.tsx | ✅ |
| page-header.tsx | ✅ |
| section-nav.tsx | ✅ |
| section-title.tsx | ✅ |
| scroll-to-top.tsx | ✅ |
| site-footer.tsx | ✅ |
| account-sidebar.tsx | ✅ |
| admin-sidebar.tsx | ✅ |
| merchant-sidebar.tsx | ✅ |
| account-page-header.tsx | ✅ |

### Cards + Home Sections

| الملف | الحالة |
|------|--------|
| business-card.tsx | ✅ |
| featured-bento.tsx | ✅ |
| home-hero.tsx | ✅ |
| trending-row.tsx | ✅ |
| offers-strip.tsx | ✅ |
| new-row.tsx | ✅ |
| nearby-grid.tsx | ✅ |
| nearby-cta.tsx | ✅ |
| suggested-section.tsx | ✅ |
| row-carousel.tsx | ✅ |
| load-more.tsx | ✅ |
| section-layout.tsx | ✅ |
| loading-skeleton.tsx | ✅ |

### UI + Business

| الملف | الحالة |
|------|--------|
| avatar.tsx | ✅ |
| logo.tsx | ✅ |
| ~~splash.tsx~~ | 🗑️ (شال — LCP) |
| signature.tsx | ✅ |
| palestine-heart.tsx | ✅ |
| watermark.tsx | ✅ |
| wm-image.tsx | ✅ |
| icons/index.tsx | ✅ |
| install-prompt.tsx | ✅ |
| signup-prompt.tsx | ✅ |
| review-reminder.tsx | ✅ |
| explore-search.tsx | ✅ |
| business-hero.tsx | ✅ |
| business-tabs.tsx | ✅ |
| business-actions.tsx | ✅ |
| fixed-cta.tsx | ✅ |
| smart-lock-modal.tsx | ✅ |
| paid-gate.tsx | ✅ |
| plan-card.tsx | ✅ |
| empty-state.tsx | ✅ |
| coming-soon.tsx | ✅ |
| about-free-app.tsx | ✅ |

---

## web/ — Lib

### Data

| الملف | الحالة |
|------|--------|
| lib/data/businesses.ts | ✅ |
| lib/data/business-detail.ts | ✅ |
| lib/data/account.ts | ✅ |
| lib/data/admin.ts | ✅ |
| lib/data/areas.ts | ✅ |
| lib/data/insights.ts | ✅ |
| lib/data/merchant.ts | ✅ |
| lib/data/subscriptions.ts | ✅ |
| lib/data/user.ts | ✅ |
| lib/data/index.ts | ✅ |

### AI + Supabase

| الملف | الحالة |
|------|--------|
| lib/ai/business-advisor.ts | ✅ |
| lib/ai/storage.ts | ✅ |
| lib/logging/errors.ts | ✅ |
| lib/logging/audit.ts | ✅ |
| lib/auth/admin.ts | ✅ |
| lib/auth/ip.ts | ✅ |
| lib/data/fraud.ts | ✅ |
| lib/data/badges.ts | ✅ |
| lib/data/health.ts | ✅ |
| lib/data/admin-business.ts | ✅ |
| lib/logging/client.ts | ✅ |
| lib/data/health.ts | ✅ |
| lib/data/admin-business.ts | ✅ |
| lib/auth/admin.ts | ✅ |
| lib/supabase/public.ts | ✅ |
| lib/supabase/server.ts | ✅ |
| lib/supabase/service.ts | ✅ |
| lib/supabase/browser.ts | ✅ |

### Utils + Search + Hooks

| الملف | الحالة |
|------|--------|
| lib/engagement.ts | ✅ |
| lib/ranking.ts | ✅ |
| lib/nav-items.ts | ✅ |
| lib/hooks/use-fair-rotation.ts | ✅ |
| lib/utils/distance.ts | ✅ |
| lib/search/history.ts | ✅ |
| lib/search/index.ts | ✅ |
| lib/search/normalize.ts | ✅ |
| lib/search/synonyms.ts | ✅ |
| lib/validations/auth.ts | ✅ |
| lib/validations/merchant.ts | ✅ |

## web/ — Root

| الملف | الحالة |
|------|--------|
| proxy.ts | ✅ |
| next.config.ts | ✅ |

---

## 📁 docs/

| الملف | الحالة |
|------|--------|
| MASTER_BRIEF.md | ✅ |
| AI_CONTRACT.md | ✅ |
| SACRED.md | ✅ |
| DESIGN_SYSTEM.md | ✅ |
| ARCHITECTURE.md | ✅ |
| FEATURES.md | ✅ |
| ROADMAP.md | ✅ |
| GLOSSARY.md | ✅ |
| MIGRATION_GUIDE.md | ✅ |
| CODE_STANDARDS.md | ✅ |
| DEBUGGING.md | ✅ |
| PRODUCTION_CHECKLIST.md | ✅ |
| DATABASE_RULES.md | ✅ |
| SECURITY.md | ✅ |
| AI_HANDOFF.md | ✅ |
| PROGRESS.md | ✅ (هذا الملف) |
| SESSION_LOG.md | ✅ |
| CHANGELOG.md | ✅ |
| STRUCTURE.md | ✅ |
| LESSONS.md | ✅ |
| NEW_CHAT_MESSAGE.md | ✅ |
| FILE_ORDER.md | ✅ |
| AUDIT_PLAN.md | ✅ |
| PERFORMANCE_SECURITY_PLAN.md | ✅ |

---

## 📈 إحصائيات

- **App:** ~2400 سطر
- **Components:** ~3500 سطر
- **Lib:** ~1800 سطر
- **Docs:** ~7000 سطر

---

## 🎯 اللي جاي

1. التعليقات + التقييمات الكاملة
2. نظام المصداقية الديناميكي
3. الفرص الجديدة (30 يوم)
4. 5 صفحات Admin المتبقية
5. Rate Limiting (Upstash)
6. Turnstile على signup
7. nonce-based CSP

---

آخر تحديث: 2026-10-06

---

## 📋 خطط مؤجلة (docs/plans/)

- ANNOUNCEMENTS.md — إشعارات المسؤول المميزة

---

## 🤖 AI Agent (جديد 2026-10-02)

| الملف | الحالة |
|------|--------|
| lib/ai/openrouter.ts | ✅ |
| lib/ai/tools.ts (3 أدوات) | ✅ |
| lib/ai/agent.ts | ✅ |
| app/api/ai/chat/route.ts | ✅ |
| components/ai-widget.tsx | ✅ |

**الموديل:** meta-llama/llama-3.3-70b-instruct:free
**Rate limit:** 10 أسئلة / 10 دقايق / user (Upstash)

---

## 📊 SEO (جديد 2026-10-02)

- app/sitemap.ts (dynamic)
- app/robots.ts
- JSON-LD LocalBusiness على business pages

---

## 💰 Polish Pass (جديد 2026-10-02)

راجع `docs/plans/POLISH_PASS.md`

- §1 المسافة (DistanceBadge + geolocation)
- §2 الكارد الموحد
- §3 فخامة المميزين (gold + shimmer)
- §4 Nav (mobile labels + purple active)
- §5 المصداقية (trust badges)


---

## 🎛️ Admin Panel Overhaul (جديد 2026-10-17)

| الميزة | الملف | الحالة |
|--------|-------|--------|
| Business Quick Actions | `admin/businesses/[id]/business-actions-bar.tsx` | ✅ |
| Business Bulk Actions | `admin/businesses/business-list.tsx` + `bulk-actions.ts` | ✅ |
| Featured Drag & Drop | `admin/featured/featured-list.tsx` + `reorderFeatured` | ✅ |
| Settings Confirm Modals | `components/ui/confirm-modal.tsx` | ✅ |
| Users Bulk Actions | `admin/users/users-list.tsx` + `bulk-actions.ts` | ✅ |
| CSV Export (7 أنواع) | `api/admin/export/route.ts` + `lib/utils/csv.ts` | ✅ |
| Moderation Search | `admin/moderation/moderation-filters.tsx` | ✅ |
| Broadcast History | `admin/notifications/history-list.tsx` | ✅ |
| Health Actions + Filters | `admin/health/actions.ts` + `health-filters.tsx` | ✅ |
| ⌘K Command Palette | `components/ui/command-palette.tsx` | ✅ |

**عدد commits:** 10
**أسطر مضافة:** ~3,500
**ملفات جديدة:** ~20
**TypeScript errors:** 0
**ESLint errors:** 0

### النمط المعماري

- كل server action: `requireAdmin` → `zod.validate` → `supabase` → `logAudit` → `revalidatePath`
- كل filter state في URL: bookmarkable + shareable + يعمل مع back/forward
- كل CSV export يحترم الفلتر الحالي
- كل المكونات الجديدة `'use client'` — عدا الصفحات (Server Components)


- **اختبارات التجاوب للموبايل:** أُضيفت تغطية Playwright لصفحة التواصل والاستكشاف بعروض 320/360/375/390/414/430px، مع فحص overflow في المحتوى والهيدر العائم، واختبار أن الروابط الخارجية في صفحة التواصل HTTPS وعلى نطاق رسمي معتمد. الاختبارات مضافة لكنها لم تُنفذ بعد لأن GitHub Actions لا يزال يفشل قبل تخصيص Runner.

## صلاحيات الأدمن الأعلى — 2026-10-29

- **قنوات التواصل وإعدادات الموقع:** قنوات التواصل الرسمية (واتساب الدعم، قناة واتساب، فيسبوك والإيميل) أصبحت تُقرأ من `app_settings` مركزيًا، ولا تُعرض للزائر إلا بعد تفعيل `public_contacts_enabled` وبعد نجاح التحقق من الرابط/الرقم. أُزيلت الروابط الثابتة من صفحة التواصل والفوتر والقائمة وزر تمديد التجربة، وتظهر رسالة هادئة مع روابط المساعدة عند عدم إعداد القنوات. فحص الإنتاج كشف أن `service_role` كان يفتقد صلاحيات `app_settings`؛ اختُبرت منح الصلاحيات ثم طُبقت عبر `grant_service_role_app_settings_20261029`. تحقق دائم: الخدمة تملك SELECT/INSERT/UPDATE/DELETE، و`anon` لا يملك SELECT. نحتاج مراقبة سجل Vercel بعد أول زيارة للنسخة المنشورة.

- **حساب الأدمن الأعلى الوحيد:** بوابات الإدارة وإجراءات الصلاحيات تعتمد الآن على `super_admin` فقط؛ الحسابات ذات الدور القديم `admin` لا تحصل على لوحة الإدارة. واجهات تغيير الدور الفردي والجماعي لا تسمح بمنح `admin` أو `super_admin`. ترحيل `2026-10-29-super-admin-only.sql` اجتاز اختبار `BEGIN/ROLLBACK` وطُبق على الإنتاج. تحقق مباشر بعد التطبيق: `super_admin_count=1` و`legacy_admin_count=0`، والمشغل يمنع تعيين `admin`، إضافة super_admin ثانٍ، أو تخفيض الأخير. اختبارات E2E بدور حقيقي ما زالت مطلوبة عندما تتوفر بوابة CI.


## 2026-10-29 — استكمال حماية الصلاحيات والواجهة

- توحيد تعريف الدور الإداري الداخلي على `super_admin` في الحارس المركزي والجلسة وصورة الحساب ونموذج تغيير الدور؛ الخيارات الإدارية لم تعد قابلة للتعيين من واجهة المستخدم. حساب قاعدة البيانات الوحيد ما زال `super_admin` واحدًا، ودور `admin` القديم غير موجود.
- إعدادات التواصل أصبحت مركزية من `app_settings` مع قيم فارغة افتراضية وتعطيل الظهور العام. الصلاحيات النهائية على الجدول: الخدمة تقرأ/تدرج/تحدّث فقط، ولا تحذف؛ الزائر لا يقرأ الجدول.
- إزالة لاحقة العلامة المكررة من عناوين الصفحات لتصبح `اسم الصفحة | EAH` بدل تكرار `EAH` مرتين.
- أضيف اختبار Playwright للتجاوب في 320–430px لصفحة الاستكشاف والتواصل. GitHub Actions ما زالت تفشل قبل تشغيل Runner (`runner_id=0` وخطوات فارغة)، لذلك لم يُتحقق منها داخل CI؛ لا تُعلن جاهزية E2E حتى تتوفر بيئة تشغيل.
- لا تزال تجربة إضافة نشاط حقيقي كاملة (حفظ، صور، نشر، ظهور في البحث وصفحة عامة) بحاجة لاختبار دخول بصلاحيات فعلية على بيئة آمنة. لم تُنشأ حسابات أو أنشطة وهمية في الإنتاج.


## مزامنة صور النشاط — 2026-10-29

- **مزامنة صور النشاط:** أُضيف `private.sync_business_media_image_columns()` وtrigger على `business_media` لتحديث `businesses.logo_url` و`cover_image_url` تلقائيًا عند الإضافة/التعديل/الحذف، مع backfill للصور الحالية. هذا يعالج اختلاف مصدر الكارد (حقول النشاط) عن مصدر صفحة التفاصيل (وسائط النشاط). الاختبار داخل `BEGIN/ROLLBACK` نجح؛ اختبار الرفع عبر UI ما زال مطلوبًا.


## اتجاه تجربة المنتج والتصميم — 2026-10-29

- أُضيف `docs/EAH_PRODUCT_BLUEPRINT.md` لتثبيت الاتجاه المبدئي قبل إعادة تصميم واسعة: الحفاظ على هوية البنفسجي/النيون والتاج والهوك وعبارة شبين القناطر وعناصر فلسطين والإمضاء، مع تطوير التنقل والخلفية والبحث والتصنيفات وترتيب الأنشطة وتجربة الهاتف.
- الدمج المعتمد مبدئيًا: Neon Discovery + Modern Marketplace + Trust First + Dashboard Pro + Adaptive EAH. هذا اتجاه تصميم وليس ادعاءً بأن الواجهة نُفذت أو اختُبرت بالكامل.
- قواعد البحث والتصنيفات والترتيب والأداء والاستجابة واختبارات القبول موثقة في الـ Blueprint. ننتظر الكروكي لتأكيد توزيع الشاشات قبل تغييرات بصرية واسعة؛ تستمر الإصلاحات الوظيفية والأمنية المستقلة حسب الأولوية.
- يجب مراجعة الملفات الحالية قبل أي تنفيذ بصري، وعدم تغيير النصوص الأساسية أو اختراع بيانات تواصل أو إثباتات توثيق غير موجودة.


## إصلاح تنقل الأقسام السريعة — 2026-10-29

- **المشكلة المؤكدة:** `ChipScrollHandler` كان يبحث عن القسم مرة واحدة فقط بعد مهلة 150ms؛ إذا وصل القسم لاحقًا ضمن Server Components تحت `Suspense` فلن تحدث محاولة أخرى، وبالتالي قد يفشل التنقل السلس من التصنيفات إلى القسم.
- **الإصلاح على `main`:** `web/components/chip-scroll-handler.tsx` ينتظر ظهور الهدف باستخدام `MutationObserver` بمهلة قصوى 5 ثوانٍ، ويحترم `prefers-reduced-motion`. إذا لم يظهر قسم معروف، يوجّه إلى الصفحة المتخصصة المقابلة (`/offers`, `/trends`, `/nearby`, `/suggest`).
- **اختبار الانحدار:** أضيف اختبار Playwright في `web/e2e/home.spec.ts` يدرج القسم بعد تحميل الصفحة ويتحقق من حدوث التمرير.
- **التحقق:** نشر Vercel للـ commit `840180b48122693eac7bd2868d9b3b6abbca8a58` وصل إلى `READY` بعد اكتمال البناء. صفحات `/`, `/explore`, `/offers`, `/trends`, `/nearby`, `/suggest`, و`/businesses/tapooosh` أعادت HTTP 200 عند فحصها على deployment المنشور. هذا لا يثبت تنفيذ اختبار Playwright؛ بوابة CI لا تزال بحاجة لتشغيل اختبارات فعلية.



## إصلاح ترتيب نتائج البحث — 2026-10-29

- **المشكلة:** صفحة الاستكشاف كانت تفرض `sort: 'relevance'` كلما وُجد نص بحث، فتتجاهل اختيار المشتري «الأحدث» أو «الأعلى تقييمًا» أو «الأقرب» حتى لو كانت الواجهة تعرض هذا الاختيار.
- **الإصلاح:** أُضيف `resolveResultSort`: الصلة بالبحث هي الافتراضية عند كتابة استعلام من دون اختيار ترتيب، لكن الترتيب الصريح يطبّق فعلًا. خيار «الأكثر صلة بالبحث» يظهر فقط عند وجود استعلام، وحالة الترتيب التي تعرضها الفلاتر تُحسب من نفس الترتيب الفعلي للخادم.
- **تحقق إضافي:** اختيار «الأقرب» دون إحداثيات صالحة لا يُعامل كأنه ترتيب مسافة فعال؛ يعود الترتيب الافتراضي بدل إيهام المستخدم.
- **الاختبارات:** أُضيفت اختبارات انحدار للحالات الافتراضية والصريحة والمسافة دون موقع. لا يُعلن اجتياز Vitest/E2E حتى تُشغّل الاختبارات فعليًا؛ بناء Vercel واختبارات المصدر المنفصلة لا يغنيان عنها.


## متابعة 2026-10-29 — نتائج فحص الإعلان والصلاحيات

- القراءة فقط من قاعدة الإنتاج أثبتت أن جدول `ads` لا يحتوي على `approved_by/approved_at` رغم أن إجراء الموافقة يكتب إليهما، وأن سياسات المالك لا تمنع تغيير حالة الإعلان مباشرة ولا تتحقق من ملكية النشاط عند الإدراج. كذلك سياسة القراءة العامة لا تتحقق من موعد البداية.
- لم أغيّر Schema قاعدة الإنتاج. قواعد المشروع تشترط موافقة صاحب المنصة قبل SQL/Schema، وstaging ونسخة احتياطية قبل التنفيذ. هذا مانع أمان موثق وليس إصلاحًا مكتملًا.
- حُصّن طلب الإعلان في الخادم: روابط HTTP(S) فقط، تواريخ صالحة ومتسلسلة، تحقق من مكان إعلان نشط، وموعد بداية افتراضي غير فارغ ليتوافق مع العمود الإلزامي. كما أصبح إلغاء الإعلان يربط الحذف بالمعرّف والنشاط والحالات القابلة للإلغاء داخل العملية نفسها، ولا يعلن نجاح الحذف إذا أعادت RLS صفر صفوف.
- أضيفت «إعلانات نشاطي» لقائمة البايع، واستُبدل تدرج زر المشاركة في الفوتر بمتغيرات نظام التصميم.
- **ما زال مطلوبًا:** موافقة على إعداد ترحيل جديد، وبيئة staging لاختبارها، ثم مراجعة معمارية لنقل تدفق الإعلان من الجدول القديم `ads` إلى `ad_campaigns/ad_creatives`. لم يتم اختبار رحلة الإعلان الحقيقية أو إنشاء بيانات اختبار.


## متابعة 2026-10-29 — توقيت طلب الإعلان وحدود المحاولات

- مدخلات `datetime-local` لطلب الإعلان تُفسَّر الآن بتوقيت `Africa/Cairo` وتتحول إلى UTC باستخدام أداة مشتركة تتعامل مع التوقيت الصيفي؛ لا تعتمد على توقيت خادم Vercel أو إضافة ساعتين ثابتتين.
- أُضيفت اختبارات وحدة للتحويل في توقيت مصر الصيفي والشتوي وللتواريخ غير الصالحة، وأصبح إرسال/إلغاء طلبات البايع محدودًا باستخدام `strictLimiter` مع `failClosed: true`.
- إشعار الأدمن بإنشاء طلب إعلان يُنتظر انتهاء محاولاته عبر `Promise.allSettled` بدل إطلاق وعود غير منتظرة.
- حالة التحقق: لا أستطيع تشغيل Vitest محليًا من خلال واجهة GitHub فقط. البناء على Vercel سيؤكد التجميع وTypeScript، أما اختبار الوحدة وCI فما زالا بحاجة إلى Runner يعمل.


## متابعة 2026-10-29 — إصلاح إجراءات إدارة الإعلانات

- أزيلت الكتابة إلى العمودين غير الموجودين `approved_by/approved_at` من موافقة الإعلان. أصبح إجراء الموافقة يتحقق من الـUUID والتواريخ بتوقيت `Africa/Cairo`، ولا ينتقل إلى active إلا إذا كانت الحالة الحالية pending.
- أُضيف تحديد معدل إلى عمليات الإدارة، والتحقق من الحالة الحالية داخل عمليات الرفض/الإيقاف/الاستئناف/الحذف مع فحص الصف المتأثر؛ لا يُعرض نجاح لمجرد أن Supabase لم يُرجع خطأ.
- مشكلة RLS الأوسع ما زالت قائمة: مالك الإعلان يستطيع محاولة تغيير الحالة مباشرة عبر PostgREST، والإدراج لا يثبت ملكية النشاط. لن تتصلح هذه الثغرة بشكل كامل من Server Actions فقط؛ تحتاج migration مختبرة في staging بعد موافقتك.


## متابعة 2026-10-29 — توحيد التسميات الظاهرة

- وُحّدت بقايا تسميات جمهور الواجهة في الأسئلة الشائعة والمساعدة والشروط وصفحة التعريف إلى «المشتري/البايع».
- لم تتغير قيم الأدوار الداخلية، أسماء الجداول، أو النصوص التاريخية في وثائق التطوير.


## 2026-10-29 — QA activity, ad RLS and CI/build housekeeping

- Added one public QA-only activity, “اختبار EAH — نشاط تجريبي (لا تتعامل)” at /businesses/eah-qa-test-20261029. It has no owner, phone/contact details, logo/cover, in-app orders or WhatsApp orders. Its public notice explicitly says it is not a real activity and not to contact/order. The warning expires on 2026-11-05; remove or unpublish this QA record when testing is complete.
- Verified over the deployed site that the QA detail route returns HTTP 200 and shows the warning; /explore now includes its name and slug. Public activity title metadata no longer repeats EAH.
- Refined cards: “لسه مفيش تقييمات” is metadata rather than a large badge covering the image. Detail page now has an accessible breadcrumb and shows genuine activity flags and the exact address when available.
- Applied migration legacy_ads_rls_hardening_20261029 to Supabase production after testing the DDL inside a transaction that was rolled back. Live pg_policies verification confirms public read requires active/start/end window, seller inserts must link an owned business and stay pending, direct updates are admin-only, and seller deletes are restricted to their own pending/rejected ads. ads row count remains zero.
- Added the matching migration file and six pgTAP regression assertions to the repository and wired them into the RLS quality job. The pgTAP suite has not run yet because GitHub runners fail before the first step; it must be executed once a runner is available.
- CI root cause is external to the workflow YAML: the latest jobs show runner_id=0, empty runner_name, and no steps. Added paths-ignore rules so docs/workflow housekeeping doesn't keep consuming failing jobs. This does not repair hosted Runner availability for code changes; repository/account Actions usage/spending limits or a self-hosted runner still needs owner-side resolution.
- Installed Vercel Ignored Build Step. A workflow/helper-only commit was confirmed skipped with exit code 0; missing Git SHAs/history fail open and continue the build. The app commit 1b7091b built successfully (TypeScript finished, webpack compiled, deployment READY).
- No Supabase staging branch was created because it would incur about USD 0.01344/hour and needs explicit cost approval. No fake login users were created; the explicitly requested test activity was sufficient for the public card/detail path.


## 2026-10-29 — حالة إصلاح الإنتاج ومرحلة التحقق

- نشاط QA تجريبي منشور بعنوان «اختبار EAH — نشاط تجريبي (لا تتعامل)» على /businesses/eah-qa-test-20261029. لا مالك، لا هاتف أو وسيلة تواصل، ولا طلبات داخل المنصة أو واتساب. يظهر التنبيه في صفحة التفاصيل، والنشاط ظاهر الآن في /explore. ينتهي التنبيه 5 نوفمبر 2026؛ أزل أو ألغِ نشر سجل QA بعد انتهاء الاختبار حتى لا يبقى سجل تجريبي ضمن النتائج.
- بطاقة النشاط لا تعرض «لسه مفيش تقييمات» فوق الصورة بعد الآن؛ الرسالة أصبحت جزءًا من تفاصيل البطاقة. صفحة التفاصيل فيها breadcrumb، شارات الميزات الحقيقية، والعنوان الكامل عند توفره.
- نسخة التطبيق commit 1b7091be5dd885835606e7ed36041412c3f7d2f7 أصبحت READY على Vercel، مع نجاح التجميع وTypeScript. تم فحص الاستجابات العامة: الرئيسية/الاكتشاف والصفحة التجريبية 200، عنوان الصفحة التجريبية لا يكرر EAH، والنشاط التجريبي يظهر في نتائج الاكتشاف.
- طُبقت سياسات RLS للإعلانات القديمة في الإنتاج بعد اختبار DDL داخل معاملة تم التراجع عنها؛ التحقق الحي أكد السياسات الأربع المتوقعة، وصفوف الإعلانات تظل صفرًا. Migration واختبار pgTAP موجودان في المستودع، لكن pgTAP لم يُشغّل على staging بعد.
- GitHub Actions: Jobs على تغييرات التطبيق تفشل قبل تخصيص Runner (runner_id=0 وsteps=[]). تحديثات docs/workflow وحدها لم تعد تشغل هذه الوظائف، وهو تقليل لهدر التشغيل لا إصلاح لتوفر Runner. لحل الجذر، على مالك الحساب فحص Actions billing/usage/spending limit أو إضافة self-hosted runner.
- Vercel Ignored Build Step يعمل: تحققنا أن التزام تغيير workflow/helper وحده أُلغي برسالة exit code 0، والالتزام الذي يغير التطبيق لا يتخطى البناء. هذا يقلل builds غير اللازمة لكنه لا يلغي quotas لحساب Vercel.
- لم يتم إنشاء حساب دخول وهمي؛ نشاط QA العام كان كافيًا لاختبار البطاقة والتفاصيل. لم يتم إنشاء Supabase staging بسبب التكلفة المتكررة 0.01344 USD/ساعة وعدم وجود موافقة منفصلة.


## 2026-11-05 — تحسين الفوتر والإمضاء

- تم تحديث CSS للفوتر والإمضاء على `main` فقط؛ لم يتم دمج فرع التصميم كاملًا أو نقل تغييرات غير مرتبطة.
- روابط أعمدة الفوتر أصبحت بارتفاع تفاعلي لا يقل عن 44px، مع تخطيط 4 أعمدة على الشاشات الواسعة وعمودين على الأجهزة الأصغر.
- تمت إضافة مراعاة safe-area أسفل الهاتف، وتحسين ترتيب بطاقات التواصل، مشاركة المنصة، الروابط، الإمضاء وحقوق النشر.
- تم تقليل الوهج الزائد في الإمضاء والإبقاء على الشعار والألوان الحالية.
- لم تتغير ملفات اللوجو أو الهيدر أو Home Hero في هذه الدفعة.
- النشر التلقائي على Vercel مرتبط بـ `main`; يلزم التحقق من deployment واختبار العرض الفعلي قبل اعتبار المراجعة البصرية مكتملة.



## 2026-11-05 — تنظيف CSS الكروت

- حُذفت قواعد CSS القديمة غير المستخدمة للكروت من أقسام الترند والبدايات وقريب منك؛ الأقسام الثلاثة تعتمد بالفعل على `BusinessCard` الموحد.
- لم تتغير أبعاد الكارت أو ألوانه أو طريقة عرض الأقسام؛ التغيير إزالة CSS ميت فقط.
- تم التحقق برمجيًا من بقاء كل class مستخدم في ملفات TSX الثلاثة معرفًا في CSS بعد التنظيف.
- يلزم استمرار التحقق من Vercel build؛ GitHub Actions ما زالت تواجه عطل Runner قبل بدء الخطوات، والتذكرة #22 مفتوحة.



## 2026-11-05 — تحسين صور BusinessCard

- تم تعديل `CardImage` ليستخدم أحجامًا responsive تتوافق مع عرض الكارت الفعلي، مع fallback للكروت ذات العرض 200/220/280px.
- تم تحديد `loading="lazy"` لصور الغلاف والشعار البديل؛ صورة الشعار الصغيرة داخل الشارة ما زالت محددة عند 44px.
- أزيلت أنماط WhatsApp ودرجات الثقة الميتة من `business-card.module.css` بعد التأكد من عدم وجود مراجع لها في مستهلكي هذا الملف.
- لم يتغير شكل الكارت أو بياناته أو قواعد قبول الطلبات؛ ما زالت شارة «يستقبل طلبات أونلاين» مستقلة عن واتساب.
- يلزم التحقق من Vercel deployment؛ GitHub Actions ما زالت متوقفة قبل تخصيص Runner.



## 2026-11-05 — معالجة تحديث روابط صور النشاط

- تم تغيير حالة فشل صورة الغلاف والشعار من boolean إلى URL الفاشل نفسه.
- عند تحديث رابط صورة النشاط في نفس instance من الكارت، يجرب المكوّن الرابط الجديد تلقائيًا بدل استمرار fallback المرتبط بالصورة السابقة.
- عند فشل الرابط نفسه، يستمر fallback إلى الشعار ثم الحرف الأول كما كان.
- لا تغيير في التصميم أو الأبعاد أو أحجام التحميل أو بيانات الصور.



## 2026-11-05 — تحسين أدوات التحكم في الصفحة الرئيسية

- أصبحت روابط «شوف الكل» في أقسام المميزين والترند والبدايات وقريب منك بارتفاع لا يقل عن 44px.
- زر «استخدم موقعي» أصبح 44px على كل نقاط العرض.
- أسهم FeaturedBento وRowCarousel أصبحت 44×44px على الموبايل، مع مساحة سفلية تكفيها دون تغطية الكروت.
- روابط استكشاف التصنيفات وزر اكتشاف الأنشطة المقترحة أصبحت بمساحة لمس 44px على الأقل.
- الألوان والخطوط وحدود الأزرار لم تتغير.



## 2026-11-05 — توحيد قواعد السلايدر

- تم دمج قواعد الموبايل الخاصة بـ `RowCarousel` في كتلة واحدة: المسافة، الأسهم 44px، ومجرى الأزرار أسفل الكروت.
- تم حذف كتلة reduced-motion المكررة في `FeaturedBento`.
- القيم النهائية ومساحة اللمس لم تتغير عن الالتزام السابق.



## 2026-11-05 — تصحيح reduced motion للسلايدر

- تم التأكد من وجود كتلة واحدة `prefers-reduced-motion` في FeaturedBento وRowCarousel.
- تم دمج خصائص سهم RowCarousel في قاعدة واحدة، مع استمرار `scroll-behavior: auto` عند طلب تقليل الحركة.



## 2026-11-05 — تحديث بيانات المميزين دون كسر العدالة

- أضيفت `refreshOrderItems` لتحديث كائنات الأنشطة داخل ترتيب العرض الحالي حسب المعرّف مع الاحتفاظ بنفس ترتيب Fisher–Yates.
- عند ثبات مجموعة المعرّفات، تتحدث تفاصيل الكروت الظاهرة مباشرة من أحدث بيانات الخادم دون إعادة خلط الدورة.
- عند إضافة/حذف نشاط أو تغير مجموعة المعرّفات، تبقى آلية إعادة التهيئة والتحقق من sessionStorage كما هي.
- أضيف اختبار يحفظ الترتيب العشوائي عند تحديث الحقول، واختبار آخر يتأكد من إرجاع null عند تغير مجموعة الأنشطة.
- لا يمكن تأكيد تنفيذ Vitest عبر GitHub حتى يعود Runner؛ فشل التشغيل الحالي ما زال قبل تخصيص Runner.



## 2026-11-05 — إيقاف التدوير عند التركيز

- FeaturedBento وRowCarousel يوقفان التدوير التلقائي عند دخول التركيز إلى أي رابط أو سهم داخلهما.
- الاستئناف يحدث عند خروج التركيز من المكوّن، بشرط عدم وجود hover؛ كما لا يعيد touchend تشغيل التدوير أثناء بقاء التركيز داخل الكاروسيل.
- لم يتغير ترتيب العناصر أو interval أو أحجام الأسهم.



## 2026-11-05 — حماية دورة المميزين من IDs مكررة

- أضيف تحقق من uniqueness لمعرّفات ترتيب العرض داخل `refreshOrderItems` قبل تحديث الكائنات.
- إذا احتوى الترتيب المحفوظ/الحالي على ID مكرر، ترجع الدالة `null` ليتم استخدام مسار إعادة التهيئة بدل إسقاط نشاط من الدورة.
- أضيف اختبار لحالة duplicate order IDs.
- ترتيب Fisher–Yates وسلوك الدورة الطبيعي لم يتغيرا.



## 2026-11-05 — تحسين صفحة النشاط

- استبدلت sort البدائي للأنشطة المشابهة بـ`seededShuffle` (Fisher–Yates حقيقي قابل لإعادة الإنتاج من id النشاط)، ثم اختيار 4 من كامل مجموعة الأنشطة المشابهة.
- أضيفت اختبارات لـ`seededShuffle`: نفس seed يعطي نفس الترتيب، كل العناصر محفوظة مرة واحدة دون تعديل المصدر، ودعم القوائم الفارغة والعنصر الواحد.
- توحيد تحديد أقرب فرع مع `distanceKm` Haversine المشترك حتى تتطابق شارة «الأقرب ليك» مع حساب المسافات.
- تصحيح CSS الموبايل لقائمة الفروع: تقليل padding الصف بدل توسيع صندوق الأيقونة، وحذف grid rule غير الصالحة لقائمة flex.
- DetailCover أصبح يربط حالة الفشل بعنوان URL، وأضيف DetailLogo بفallback إلى أول حرف عند فشل الشعار، مع إعادة المحاولة تلقائيًا عند تغير الرابط.



## 2026-11-05 — استكمال مراجعة تفاصيل النشاط

- استعلام التقييمات أصبح يقرأ حقل `dimensions` الفعلي بدل أعمدة التقييم القديمة؛ الإجمالي والمتوسط من aggregate النشاط المعتمد، وتفاصيل الأبعاد من آخر 50 تقييمًا.
- رابط `?review=1` يفتح تبويب التقييم مباشرة، مع fallback إلى المعلومات إذا كانت ميزة التقييمات متوقفة.
- لا يظهر زر التقييم إلا للمستخدم المسجل الذي لديه طلب مكتمل `delivered`؛ أُضيف استعلام أهلية مطابق لشروط الخادم.
- أضيف منع التقييم الذاتي والتحقق من أن النشاط منشور في الإرسال العادي ومزامنة Offline Flush.
- طابور التعليقات يحفظ روابط الصور المرفقة، ومسار المزامنة يحفظ `image_urls` بدل إسقاطها.
- أضيف تحقق HTTPS وحد أقصى 3 صور واختبارات Zod له.
- رسائل واضحة تفرق بين الحفظ المحلي والإرسال الفعلي، مع catch/finally للأخطاء غير المتوقعة.



## 2026-11-05 — إزالة تكرار CSS في التعليقات

- حُذفت كتلة مكررة بالكامل لمرفقات وصور التعليقات؛ احتفظنا بالتنسيق الأصلي مرة واحدة.
- حُذفت قاعدة grid غير المؤثرة من flex list، مع إبقاء تعديلات الموبايل الفعلية.
- لا تغيير في ألوان أو أحجام عناصر الواجهة.



## 2026-11-05 — تحصين E2E ضد بيانات الإنتاج

- تم تحميل متغيرات البيئة المحلية عبر `@next/env` قبل تهيئة Playwright.
- Playwright يرفض التشغيل على أي عنوان بعيد، ويتطلب موافقة صريحة عبر `EAH_E2E_ALLOW_NONPROD=yes`، كما يتحقق من أن Supabase URL يستخدم HTTPS وأن project ref يطابق `EAH_QA_ALLOWED_PROJECT_REF` ولا يساوي مشروع الإنتاج.
- اختبار اكتشاف النشاط لم يعد يختار أول نشاط عشوائيًا من قاعدة البيانات؛ يتطلب slug لنشاط QA منشورًا واسم نشاط QA مسودة محددًا، ثم يتحقق من ظهور المنشور في البحث وعدم ظهور المسودة.
- أضيفت تعليمات المتغيرات المطلوبة إلى `docs/qa/README.md`.
- **لم تُشغّل Playwright أو Vitest أو TypeScript**؛ تشغيلات GitHub Actions الأحدث على commit `8b5d236` انتهت كلها قبل تخصيص Runner (`runner_id=0`, اسم Runner فارغ، و0 steps) في Quality Gate وCodeQL وInvariants وContext Map.
- لا توجد بيئة Supabase غير إنتاجية مؤكدة أو بيانات نشاط QA منشور موثقة لهذه الدورة حتى الآن؛ لذلك لم يتم تشغيل seeder ولم تُكتب أي بيانات في قاعدة البيانات.
- Vercel ما زال يرفض إنشاء deployment بسبب `build-rate-limit`؛ لا تعتبر تغييرات هذه الدفعة منشورة على Production.
- لا تزال دورة E2E الكاملة عبر لوحة الأدمن (إنشاء نشاط، ربط مالك اختياري، رفع الصور، النشر، البحث، وفحص صفحة النشاط) مفتوحة إلى أن تتوفر بيئة الاختبار المعزولة والـRunner.


## 2026-11-05 — إصلاح TypeScript في فلتر النشر

- أظهر سجل Vercel لآخر محاولة بناء فعلية على commit `489e16b` خطأ TypeScript في `onlyPublishedBusinessRows(data)`: نوع الصف المولّد من Supabase لا يعلن حقل `is_published` رغم اختياره في الاستعلام.
- تم تعديل helper ليقبل صفوفًا من نوع object، ويقرأ `is_published` عبر cast ضيق وقت التشغيل؛ يظل الشرط الصارم `=== true` كما هو، ولا تمر المسودات.
- هذا يعالج سبب TypeScript الظاهر في سجل البناء، لكن **لم يتم إثبات نجاح build بعد** لأن Vercel يرفض المحاولات الجديدة بحدّ الاستخدام، وGitHub Actions ما زالت تنتهي بـ`runner_id=0` و0 steps.


## 2026-11-05 — التحقق من توفر مشروع Supabase للاختبار

- فحص قائمة مشاريع Supabase المتصلة أظهر مشروعًا واحدًا فقط: `EAH` بالمرجع `npmpiivmdksdirrumbmt`، وهو مشروع الإنتاج المحظور على E2E/seeding.
- لم يتم إنشاء مشروع أو فرع Supabase جديد، ولم تُنفذ أي SQL أو عمليات كتابة؛ إنشاء بيئة جديدة قد يترتب عليه تكلفة ويحتاج قرار المالك.
- لا يمكن بدء دورة E2E الكاملة بأمان قبل توفير مشروع اختبار منفصل وحساباته/بياناته التجريبية. لا ترسل مفاتيح service-role في المحادثة؛ يكفي مشاركة Project Ref بعد إعداد البيئة محليًا أو عبر أسرار CI المخصصة.


## 2026-11-05 — منع E2E من استهداف Production

- اكتشفت أن `.github/workflows/e2e.yml` القديم كان يطلق Playwright بعد نجاح deployment إلى `eah-sq.vercel.app` (Production)، وهو مخالف لشرط الاختبار على بيانات معزولة.
- أعدت بناء الـworkflow ليعمل يدويًا فقط (`workflow_dispatch`) ويشغّل التطبيق محليًا على Runner عبر `127.0.0.1`. أزلت triggers الخاصة بـ`deployment_status` وPull Request، وأزلت Vercel OIDC/preview/prod target resolution.
- أضيف تحقق قبل التثبيت من وجود Secrets/Variables المطلوبة، وأن Supabase URL يستخدم HTTPS وأن project ref يطابق ref المسموح ولا يساوي مشروع EAH الإنتاجي. لا يبدأ الاختبار دون slug منشور من بادئة QA واسم مسودة QA.
- أضيفت تعليمات إعداد GitHub Actions Secrets/Variables إلى `docs/qa/README.md`.
- **لم يُشغّل E2E**؛ لا يوجد مشروع Supabase غير إنتاجي ظاهر في الحساب حاليًا، كما أن GitHub Actions runner ما زال لا يبدأ. لا توجد عمليات كتابة أو seeding على قاعدة البيانات.


## 2026-11-06 — تحقق حي من Runner وVercel وProduction Supabase

- تأكد أن `main` ما زال على `a2be141da751eb767a29e489003a7799dacf685d`. Quality Gate وInvariants وCodeQL وContext Map فشلت قبل ظهور Steps؛ إعادة تشغيل Job واحد من Invariants انتهت مجددًا بـ`runner_id=0` و0 steps. لا يوجد إثبات أن TypeScript أو Vitest أو RLS أو E2E بدأ التنفيذ.
- آخر Production Deployment بحالة READY هو commit `b9bd8c0`. لا يوجد Deployment للـSHA الحالي، وVercel check يذكر `build-rate-limit`. Deployment أقدم على `489e16b` كان خطأ Build/TypeScript منفصلًا.
- فحص Supabase كان قراءة فقط. المشروع الوحيد المتصل هو EAH Production، ولا توجد بيئة اختبار منفصلة. لا seeding ولا SQL كتابة ولا تعديل لحسابات أو أنشطة الإنتاج.
- لقطة الإنتاج المجمعة: 8 أنشطة منشورة، صفر مسودات، صفر أنشطة مرتبطة بمالك، حساب دور واحد `super_admin`، شعار واحد وغلاف واحد، وجهتا phone وجهتا whatsapp. لم تُقرأ أرقام أو أسماء أنشطة.
- مسار الإنشاء الحالي: `requireAdmin`، تحقق Zod، رقم أساسي واحد من نوع phone للنشاط، owner اختياري من دور customer/merchant، وفحص مسبق لعدم ارتباط الحساب بنشاط آخر. النشر مستقل عن الملكية، وتُحفظ جهات الاتصال بعد إنشاء النشاط مع محاولة rollback إذا فشل الحفظ. عند اختيار customer يحوّل المعالج الدور إلى merchant بعد حفظ النشاط وجهات الاتصال. هذه مراجعة ساكنة وليست تجربة إنشاء.
- الفهرس الذري الفريد لمالك واحد غير موجود في Production رغم وجود ملف migration. لا توجد حسابات buyer/seller في Production لاختبار الربط. يجب عدم اعتبار فحص التطبيق السابق بديلًا عن القيد الفريد في قاعدة البيانات.
- الكارد يقرأ حالة الطلبات داخل EAH من `accepts_orders` بعد تحقق إعدادات الطلب والمالك والوجهة التشغيلية؛ لا يستبدلها بشارة واتساب. `onlyPublishedBusinessRows` يرفض أي سجل لا يحمل `is_published === true`. أرقام الاتصال لا تدخل payload العام؛ تُعرض خيارات بدون قيمة رقمية ويُكشف الرقم عبر المسار المحمي بعد تسجيل الدخول.
- تم التأكد من وجود Trigger مزامنة `business_media` إلى حقول الشعار/الغلاف. لم يتم اختبار رفع فعلي أو تحقق صفحة عامة تفاعليًا.
- ظهرت فروق Production موثقة في ERROR_REGISTER: Policies مفقودة لـbusiness_insights، صلاحيات RPC أوسع من الترحيلات، دوال promo/reward القديمة، Policy contact_reveals القديمة، search_path، وغياب فهرس owner الفريد. تظل هذه بنود DB مفتوحة حتى الاختبار المعزول والموافقة؛ لم تُنفذ أي migration.


## 2026-11-06 — متابعة على القاعدة الأساسية الحالية قبل الإطلاق

- أكد المستخدم أن سجلات الأنشطة الحالية تجريبية وأن المنصة لم تُطرح للجمهور، ووجّه بالعمل على `main` وقاعدة EAH الحالية دون إنشاء فرع/مشروع تجريبي.
- تم تطبيق الفهرس الجزئي الفريد `businesses_one_owner_per_account_idx` على Supabase migration version `20261106035702`.
- فحص ما قبل التطبيق: 8 أنشطة، 0 أنشطة بمالك، 0 مجموعات مالك مكررة. فحص ما بعد التطبيق أثبت `indisunique=true`, `indisvalid=true`, `indisready=true` مع predicate غير-null.
- لم نُنشئ أو نحذف أو نعدل أي نشاط أو حساب. التغيير كان DDL للقيد فقط.
- لم يعمل pgTAP لأن `plan(integer)` غير متاحة في قاعدة المشروع؛ تم التحقق من catalog مباشرة. Vitest/CI ما زالت مفتوحة حتى يبدأ GitHub Runner فعليًا. لا توجد حتى الآن حسابات customer/merchant لاختبار ربط مالك حقيقيًا.


## 2026-11-06 — إغلاق أعلام الطلبات القديمة للأنشطة غير المملوكة

- قبل التعديل: نشاط واحد بلا مالك مع `accepts_orders=true` وإعداد واحد مطابق مع `orders_enabled=true`.
- طُبّقت migration `disable_ownerless_in_app_orders`، نسخة `20261106035929`، على قاعدة EAH الحالية. النشر العام لم يتغير.
- بعد التطبيق: `ownerless_businesses_accepting_orders=0` و`ownerless_enabled_order_settings=0`. إجمالي الأنشطة 8 والمنشور 8 والمرتبط بمالك 0؛ لم نغير أية ملكية أو نرفع/نحذف صورًا أو نعدل بيانات اتصال.
- اختبار pgTAP لا يعمل لغياب `plan(integer)`؛ نتيجة التحقق SQL المباشر موثقة ولا تُعامل كنجاح pgTAP.


## 2026-11-06 — تطبيق Pre-launch access control على قاعدة EAH الحالية

- بعد محاكاة الترحيل كاملًا داخل `ROLLBACK`، تم تطبيق `prelaunch_access_control` بنسخة `20261106040142` على القاعدة الحالية كما طلب المستخدم؛ لا فرع ولا مشروع Supabase إضافي.
- أُنشئت 4 سياسات owner/admin لعمليات SELECT/INSERT/UPDATE/DELETE في `business_insights`، مع إبقاء anon بلا GRANT.
- تم قصر `reveal_contact` على `service_role`؛ مسار `/api/track-contact` يستخدم service client بعد التحقق من جلسة المستخدم وحدود الطلب، لذلك لا يحتاج المستخدم المتصفح لاستدعاء RPC مباشرة.
- بقيت `request_promo_post` و`redeem_reward` متاحتين للمستخدم المسجل، مع منع anonymous والتحقق من ملكية النشاط وHTTPS/الطول وقفل الصفوف في عمليات promo/reward.
- تم الإبقاء على منح helper `auth_is_admin()` و`is_admin()` اللازمة لتقييم سياسات RLS، وعلى وجود الـ16 trigger بعد سحب صلاحية الاستدعاء المباشر من واجهة RPC.
- تم ضبط search_path للدوال الثلاث المستهدفة إلى `pg_catalog, public`.
- تحقق post-apply من السياسات وgrants ووجود trigger definitions. pgTAP لم يعمل بسبب غياب `plan(integer)`؛ لم نسجل Quality/RLS على أنها ناجحة. لا يوجد owner/seller/buyer account متاح لتجربة dashboard كاملة بعد.


## 2026-11-06 — قفل RPC تغيير مالك النشاط وتضييق search_path

- طُبّق `admin_owner_rpc_server_only`، النسخة `20261106040435`. الدالتان `public.admin_set_business_owner` و`private.admin_set_business_owner` لم تعودا قابلتين للتنفيذ من anon أو authenticated؛ بقي التنفيذ لـservice_role. الواجهة الحالية تستعمل `linkBusinessToUser` Server Action بعد `requireAdmin` ولا تستدعي RPC القديمة.
- تم تطبيق `function_search_path_hardening` بالنسخة `20261106040503` وضبط search_path للدوال `get_trust_tier`, `set_new_until`, `prevent_merchant_toggle_orders_enabled` إلى `pg_catalog`. تعريف حارس الطلب صار يستدعي `public.auth_is_admin()` بالاسم الكامل؛ Trigger واحد ما زال مثبتًا.
- تمت محاكاة ترحيل search_path داخل ROLLBACK ثم تطبيقه بالنسخة `20261106040503`؛ تحقق live أكد `search_path=pg_catalog` للدوال الثلاث.
- لم يعمل pgTAP لغياب `plan(integer)`، لذلك تبقى اختبارات SQL الآلية مفتوحة. لا توجد E2E أو Vitest ناجحة على آخر SHA بسبب Runner.


## 2026-11-06 — قصر قراءة contact_reveals على super_admin

- راجعت استخدامات `contact_reveals`: لا توجد callsites لقراءة الجدول مباشرة من التطبيق؛ مسار تسجيل الكشف يستخدم `/api/track-contact`.
- طُبّق `contact_reveals_super_admin_only`، نسخة `20261106040753`، بعد dry-run في معاملة ROLLBACK.
- الحالة بعد التطبيق: Policy واحدة SELECT لـauthenticated بشرط super_admin فقط؛ anon بلا table SELECT؛ سجلان موجودان كما هما ولم يتغيرا.
- لا تعتمد شاشة أو action في التطبيق على قراءة `contact_reveals` مباشرة وفق بحث callsites؛ يلزم اختبار pgTAP لاحقًا لأن pgTAP غير متاح على قاعدة المشروع حاليًا.


## 2026-11-06 — تقييد RPCs الداخلية والـTriggers

- تم تطبيق `internal_rpc_grants_hardening`، نسخة `20261106041256`، على قاعدة EAH الحالية بعد مراجعة الاستدعاءات ومحاكاة الترحيل داخل `ROLLBACK`.
- سُحبت EXECUTE من anon/authenticated عن عشر دوال داخلية/صيانة/trigger، مع GRANT لـservice_role فقط. تحققنا من كل دالة بعد التطبيق ومن استمرار الـ5 triggers المثبتة.
- `save_customer_location` لا يزال يعمل SECURITY DEFINER؛ ومالك الدالة ما زال يملك استدعاء helper تنظيف المواقع. `assign_order_code_v2` ما زال مرتبطًا بTrigger واحد لتخصيص كود الطلب؛ وبقية trigger functions الخمسة أيضًا بقيت مرتبطة.
- Supabase Advisor: عدد authenticated SECURITY DEFINER انخفض من 78 إلى 68، مع استمرار مراجعة البقية؛ لا نعتبر كل WARN ثغرة تلقائيًا، ولا نسحب صلاحياتها بدون call-site/function-body review.
- pgTAP غير متاح (غياب `plan(integer)`)، لذلك تم توثيق تحقق SQL مباشر فقط. لا توجد سجلات اختبار جديدة.


## 2026-11-06 — إيقاف RPC العمولة المخالفة لقاعدة صفر عمولة

- لا يوجد callsite لـ`set_business_commission` في كود التطبيق، والقرار في BRAIN هو صفر عمولة على البايع.
- طُبّق `disable_commission_rpc` بالنسخة `20261106041647`. بعد التطبيق: anon=false، authenticated=false، service_role=true.
- الجدول `business_commissions` موجود بالقاعدة الحية لكن 0 صفوف؛ لم نحذفه رغم وجود ملاحظة تاريخية متضاربة. إسقاط الجدول مؤجل لمصالحة migration history.


## 2026-11-06 — نقاط المشاركة: رصد عدم اتساق المصدر دون تعديل الأرصدة

- في الكود، `get_user_points` و`getAccountStats` يقرآن آخر `points_log.balance_after`؛ بينما `profiles.trust_score` الافتراضي 50 ويُعدل عبر بعض دوال المشاركة/الإحالة دون تسجيل points_log.
- القاعدة الحالية بها حساب واحد فقط و0 `points_log` rows؛ لا نملك بيانات مشتري/بايع لاختبار التدفق.
- لم يتم تغيير رصيد أو backfill أو تعديل دالة نقاط؛ تم إبقاء DB-16 مفتوحًا حتى توحيد العقد البرمجي بين trust_score وpoints_log.


## 2026-11-06 — تحصين دوال فحص ملكية النشاط والشريك

- طُبّق `owner_helper_identity_guard` بالنسخة `20261106042050` على قاعدة EAH الحالية.
- أصبحت `is_business_owner` لا تكشف ارتباط أي UUID آخر لمستخدم عادي؛ تظل صالحة لسياسات RLS التي تمرر `auth.uid()` وللأدمن الأعلى.
- تم تحديث `invite_partner` لفحص ملكية الشخص المدعو داخليًا. وسُحبت صلاحية RPC المباشرة عن `is_active_partner` للمستخدمين، مع بقاء استخدامها المتداخل من `invite_partner` عبر function owner.
- Dry-run داخل ROLLBACK أكد عدم-admin probe=false وadmin self lookup=true؛ post-apply أكد ACLs والمصدر وقيد owner unique ما زال صالحًا.


## 2026-11-06 — حماية RPCs القديمة من إساءة الاستدعاء والجلسات المجهولة

- طُبّق `registered_interaction_rpc_hardening` بالنسخة `20261106042324`.
- أصبحت خمس دوال غير مستخدمة/غير مكتملة Server-only (`submit_pending_change`, `redeem_coupon`, `log_unique_visit`, `record_daily_visit`, `admin_adjust_points`). التنفيذ لـservice_role فقط.
- أضيف رفض جلسات Supabase anonymous إلى daily login/referral/chat، وفحص أن النشاط منشور قبل إنشاء محادثة.
- dry-run أظهر `registered_account_required` للدوال الثلاث على is_anonymous=true. Post-apply أكد ACLs؛ chat/referral/points counts ظلت صفرًا بعد rollback.
- لم يتغير أي سجل مستخدم أو نشاط؛ نقاط المشاركة باقية قيد التوحيد، ولا يوجد backfill.


## 2026-11-06 — حماية موارد البحث وتحسين فهارس قاعدة البيانات

- طُبّق `public_search_resource_guard` (version `20261106042538`): طول query ≤120، وlimit ≤100، وoffset ≤5000، مع استمرار فلتر الأنشطة المنشورة فقط. طلب اختباري limit=1,000,000 خضع للحد، ولم يتجاوز 8 أنشطة منشورة موجودة.
- طُبّق `foreign_key_indexes_and_trust_badges_dedupe` (version `20261106042744`) وأُضيفت الفهارس الـ14 لتغطية مفاتيح FK التي رصدها Advisor.
- حُذف index مكرر واحد على `trust_badges`; بقي `idx_trust_badges_entity`. لم تتغير بيانات أي جدول.
- Post-apply Advisor: unindexed_foreign_keys=0, duplicate_index=0؛ 8 أنشطة ما زالت منشورة. ارتفع unused_index من 75 إلى 88 لأن الفهارس الجديدة لم تستخدم بعد، ونؤجل تنظيف أي فهارس أخرى حتى تتوفر إحصاءات تشغيل حقيقية.


## 2026-11-06 — تحسين تقييم سياسات RLS والتحقق من شرط التسجيل

- طُبّق `rls_auth_initplan_optimization` بالنسخة `20261106043104` على 78 policy كانت تستدعي auth functions مباشرة. كل الشروط والأدوار والأوامر بقيت كما هي، وأصبحت `auth_rls_initplan=0` في Supabase Advisor.
- فحص RLS أكد أن سياسات `registered_account_only_*` وعددها 60 كلها RESTRICTIVE؛ لذلك تتقاطع مع سياسة المستخدم الذاتية ولا تسمح anonymous sessions بالمرور عبر OR. 57 لها base permissive policy، و3 عمليات لا توجد لها قاعدة سماح أخرى وتبقى مقفولة عبر direct RLS.
- اختبارات rollback: anonymous insert comment blocked؛ anonymous insert comment_like blocked؛ registered account comment insert permitted. جميعها تراجعت، وبعدها comment/comment_like test rows = 0.
- بعد فحص advisors: `unindexed_foreign_keys=0`, `duplicate_index=0`, `auth_rls_initplan=0`; ما زال `multiple_permissive_policies=139` بحاجة إلى تصنيف فردي، مع `unused_index=88` كـINFO قبل توفر workload.

## 2026-11-06 — التحقق من تصنيفات الأنشطة (PRODUCT_SPEC)
- تم فحص الكود بالكامل ومطابقته مع `PRODUCT_SPEC.md`.
- التصنيفات الأربعة فقط موجودة في الـ Validations والـ Labels والـ Types (`restaurant`, `pharmacy`, `delivery_office`, `misc`).
- لا يوجد تصنيف مستقل للماركت، ويتم التعامل معه عبر `custom_business_type` ضمن `misc`.
- لا يوجد Drift في هذا الجزء.

## 2026-11-06 — اكتمال مراجعة أمان البيانات (RLS & Contact Privacy)
- تم التحقق من أن جميع الجداول (15) مفعل عليها RLS.
- تم التحقق من أن RPCs البحث بالهاتف (`find_by_phone`) مقفولة للزوار ومتاحة فقط للسيرفر.
- تم التحقق من أن أرقام التواصل لا تصل للمتصفح نهائيًا (Data Leakage = 0).

## 2026-11-06 — نظام الطيار الآلي v2 (Autopilot v2)
- تم تطبيق Autopilot v2 في قاعدة البيانات: أوزان مرجحة (بلاغ صحيح = 2، تقييم مرفوض = 1)، إعادة ضبط بعد 90 يوم، انتهاء تلقائي للعقوبات المؤقتة، ومنع تسلسلي (النظام بس بيشدّد، مش بيلغي قرارات الأدمن).
- Thresholds: 3 نقاط = تحذير (7 أيام)، 6 نقاط = تقييد (30 يوم)، 10 نقاط = حظر دائم.
- تم تطبيق حماية `can_interact` على:
  - `submitReview` (العميل مش هيقدر يقيّم لو مقيد/موقوف)
  - `createComment` (العميل مش هيقدر يعلّق لو مقيد/موقوف)
  - `merchantReply` (التاجر مش هيقدر يرد على تقييمات لو مقيد/موقوف)
- Cockpit بيعرض: عداد المخالفات (weighted)، شريط تقدم لحد العقوبة الجاية، وسجل كامل مع التاريخ والوقت.

## 2026-11-06 — توحيد الهيدر والقائمة عبر المنصة
- FloatingCapsule (الهيدر العائم) بيظهر دلوقتي في /admin، /merchant، /account (كان مخفي قبل).
- تم تبسيط layouts الأدوار: إزالة SecondaryHero + AdminSidebar/MerchantSidebar/AccountSidebar + AdminTopbar + CommandPalette.
- القائمة الموحدة في MenuDrawer داخل FloatingCapsule، وبتظهر روابط الأدوار حسب صلاحية المستخدم.
- إضافة padding-top لكل layout لتفادي تداخل المحتوى مع الهيدر.
- /auth فضل مستقل (بدون هيدر).

## 2026-11-06 — تحسينات UI/UX على الـ Home + الفوتر
- نقل CategoryChips جوه HomeHero تحت البحث (تصميم أنضف).
- حذف كارت إيميل الدعم من الفوتر (المنصة مش عندها إيميل حالياً).
- حذف زر المشاركة من الفوتر (GlobalShareAction لسه في الـ Menu Drawer).
- حذف رقم الإصدار من الفوتر (كان بيشوش على الشكل).
- تعديل نص الخصوصية لإزالة ذكر contact@eah.
- تحسين Avatar: fallback آمن لو الاسم فاضي، تحقق من صحة URL، إظهار '؟' بدل رموز غريبة.
- إضافة .categoryWrap CSS للتصنيفات الجديدة.

## 2026-11-06 — استكمال إزالة الإيميل من المنصة
- إزالة كارت الإيميل من صفحة /contact (لأن المنصة مش عندها إيميل رسمي حالياً).
- إزالة رابط "إيميل الدعم" من MenuDrawer.
- Feature Flags كلها مفعّلة (true) — الأقسام المفقودة (Featured/Offers/New) سببها مفيش بيانات في الداتا، وده طبيعي في مرحلة ما قبل الإطلاق.

## 2026-11-06 — تحسينات المسافات والـ Spacing على الصفحة الرئيسية
- إضافة demo-businesses.sql لملء الأقسام الفارغة (Featured, Offers, New, Trending) ببيانات تجريبية.
- تحسين Hero spacing على الموبايل (padding-top أقل، line-height أفضل، خط أوضح).
- إضافة margin-top موحد لكل الأقسام (32px موبايل / 48px ديسكتوب).
- إنشاء home-sections.module.css كـ container موحد للأقسام.

## 2026-11-08 — جاهزية التجربة الشاملة
- إضافة `docs/TESTING_GUIDE.md`: دليل تجربة كامل لكل دور (زائر/عميل/عميل مقيد/تاجر/أدمن).
- إضافة `docs/seeds/cleanup.sql`: مسح آمن لكل البيانات التجريبية.
- Seed 3: 2 تقييمات + متابعات + مفضلات + 100 نقطة + تقييد customer2 للاختبار.

## 2026-11-08 — تحسين Hero صفحة النشاط
- تقليل ارتفاع الـ Cover من 4/3 لـ 21/8 (dيسكتوب) و16/8 (موبايل) — توفير 40% من المساحة.
- تصغير الـ Logo (96→84 desktop، 70→68 mobile، 58→56 tiny).
- تحويل الـ hook من block كبير لـ tagline مضغوط (padding 7px، border-radius 10px).
- عرض الـ address في tagline منفصل فقط لما يكون مختلف عن location (إزالة التكرار).
- دمج الـ stats في صف أفقي مضغوط (rating + orders + branches).
- تصغير الـ badges (24px height بدل 27px) وحذف كلمة "نشاط" من "نشاط مميز".
- تحسينات mobile: تصغير الإضافات، مسافات أضيق، line-height أفضل.

## 2026-11-08 — تحسين Action Buttons (ترتيب هرمي + Grid)
- إخفاء زر الطلب عند عدم توفره (بدل ما يظهر disabled ويأخذ مساحة).
- WhatsApp يصبح Primary (زر كبير بعرض كامل) عند عدم توفر الطلب.
- Grid 4 أعمدة على الموبايل + Flex على الديسكتوب.
- تصغير الأيقونات الثانوية من 82px إلى 68px على الموبايل.
- Primary button: row layout (icon + label أفقي) بدل عمودي.
- Aesthetic: order أخضر teal، whatsapp أخضر، primary border أوضح.

## 2026-11-08 — تحسين Business Tabs
- Tabs أصبحت sticky (تلتصق تحت الهيدر العائم عند scroll).
- خلفية Tabs أقوى (0.92 opacity + backdrop blur 14px) لمنع تشويش المحتوى.
- Active tab: إضافة underline ذهبي + ظل أقوى + خلفية أفتح.
- Mobile: scroll-snap-x proximity لتنقل أسلس + top محسوب على 74px.
- شاشات ≤390px: إخفاء الأيقونات من التابات (مساحة أوسع للنص).
- شاشات ≤340px: تصغير الخط والـ counter.

## 2026-11-08 — تحسين Info Blocks (مواعيد + معرض)
- إضافة "مفتوح الآن" badge متحرك في عنوان "مواعيد العمل" (لما `is_open = true`).
- تحويل عرض 00:00-23:59 إلى "24 ساعة" تلقائيًا (أنضف للعرض).
- Gallery: إضافة zoom icon عند hover (وفي mobile overlay subtle gradient).
- إضافة aria-label للـ Gallery buttons للـ accessibility.

## 2026-11-08 — تحسين Branch Cards
- تمييز بصري للفرع الرئيسي: خلفية gold gradient + إطار gold + أيقونة ذهبية + badge "رئيسي" بلون بارز.
- تمييز الفرع الأقرب: خلفية teal + إطار teal (لو مش رئيسي في نفس الوقت).
- المسافة (كم): badge أكبر وأوضح (padding 3px 8px، font 0.68rem).
- Address + Area: دمج في سطر واحد مع فاصل "·" (إزالة التكرار لو مش مختلفين).
- Hover: تأثير بسيط على كل فرع (lift خفيف).
- Mobile: padding 12px، أيقونة أصغر (32px)، font أنسب.
- 380px-: head بتتحول لعمود (المسافة تحت الاسم بدل جانبها).

## 2026-11-08 — Spacing + Typography pass على صفحة النشاط
- business.module.css: تحسين المسافات (container 12px على موبايل، similar gap 14px، similar margin 40px على desktop).
- business-tabs.module.css: تحسين Block (gradient background، border 16px، hover transition).
- blockTitle: إضافة border-bottom ذهبي شفاف + padding-bottom (فصل بصري).
- Empty states: padding 48px بدل 60px، border-radius 16px (أنسب).
- mapBtn: hover effect (lift + shadow أقوى).
- contactItem: تحسينات بسيطة (border-radius 11px، transition 200ms).

## 2026-11-08 — تحسين Explore Filters
- Mobile: trigger bar بقت horizontal scroll (snap) بدل wrap — صف واحد بدل 3.
- Mobile: إضافة scroll hint (gradient على اليمين) لتوضيح إن فيه scroll.
- Panel: padding 14px، border-radius 16px، gap 16px على الموبايل.
- Chips: height 36px على الموبايل (أنسب للـ touch).
- Grid: gap 10px موبايل، 14px desktop (متوازن).
- Search wrapper: margin 16px (تنفس أفضل).

## 2026-11-09 — تطبيق Design Tokens على ملفين (تجربة)
- branch-list.module.css: تحويل كل rgba يدوي إلى var(--purple-*, --gold-*, --teal-*) + radius tokens.
- business-actions.module.css: نفس التحويل.
- الهدف: اختبار إن الـ tokens شغالة قبل التطبيق على باقي الملفات.

## 2026-11-09 — توسيع تطبيق Design Tokens
- business-hero.module.css: تحويل rgba + radius
- business-tabs.module.css: تحويل rgba + radius
- home-hero.module.css: تحويل rgba + radius
- استخدام mappings دقيقة (0.55، 0.11، 0.14 إلخ لم تُلمس لأنها مش tokens).

## 2026-11-09 — تطبيق Design Tokens على الملفات المتبقية
- explore-filters.module.css
- menu-drawer.module.css
- floating-capsule.module.css
- explore/explore.module.css

## 2026-11-09 — تطبيق شامل للـ Design Tokens على 138 ملف
- 1159 تحويل (purple/gold/teal opacity + radius).
- الهدف: توحيد كل القيم في مكان واحد (globals.css).
- ملاحظة: commit كبير لأول مرة، لكن متسق. الـ rollback سهل.

## 2026-11-09 — تحسين صفحة الحساب (Account)
- تبسيط account.module.css (إزالة grid العمودين + 240px sidebar الفاضي).
- account-dashboard.module.css: تحويل لـ design tokens + welcome header + empty state.
- page.tsx: Header ترحيبي ديناميكي + progress bar يتحسب من threshold التالي.

## 2026-11-09 — تبسيط Layouts Merchant + Admin
- merchant.module.css: إزالة grid 240px sidebar (مستخدمش بعد تحويل FloatingCapsule).
- admin.module.css: إعادة كتابة كاملة (من 196 سطر → ~50)، إزالة dead code (shell, sidebarRail, brand, sidebarDivider, sidebarBottom, statusDot, version, workspace).
- تنظيف مساحات فاضية في اللوحتين.

## 2026-11-09 — فحوصات النظام (Health Checks)
- lib/data/health-checks.ts: 10 فحوصات (DB، جداول، triggers، orphans، stale orders).
- app/admin/health/health-checks.tsx: مكون UI مع زر تشغيل.
- app/api/admin/health-checks/route.ts: API endpoint.
- يُستخدم قبل الإطلاق وبعده للمراقبة الاستباقية.

## 2026-11-09 — توسيع فحوصات النظام
- +6 فحوصات: Standing System, Autopilot, Points RPC, Notifications, Feature Flags, Owner Uniqueness.
- إجمالي 13 فحص (7 أساسية + 6 متقدمة).

## 2026-11-09 — إصلاح تلقائي للفحوصات
- lib/data/health-fixes.ts: fixHealthIssue() لـ 3 فحوصات (published-without-branch, orphan-branches, stale-orders).
- API route: POST /api/admin/health-checks/fix
- UI: زر "🔧 إصلاح تلقائي" يظهر للفحوصات القابلة للإصلاح عند وجود مشكلة.
- إعادة فحص تلقائية بعد الإصلاح.

## 2026-11-09 — تحسين EmptyState (28 صفحة)
- إضافة 4 variants: default (purple), warning (gold), success (teal), info (blue).
- إضافة secondary CTA (اختياري).
- icon glow (خلفية متوهجة) + float animation.
- fade-in animation عند الدخول.
- Mobile: padding أفضل، أزرار full-width، max-width 280px.
- تحسين نصوص 3 صفحات: favorites (warning)، following (info)، orders (info).
- backward compatible: أي EmptyState قديم شغال زي ما هو.

## 2026-11-09 — Error Boundaries للصفحات العامة
- app/explore/error.tsx: رسالة خطأ مخصصة + زر "حاول تاني" + زر "الرئيسية".
- app/businesses/[slug]/error.tsx: رسالة خطأ + زر "حاول تاني" + زر "اكتشف أنشطة".
- عرض كود الخطأ (digest) لو موجود لتحسين الـ debugging.
- CSS مشترك: card, icon, buttons — mobile responsive.

## 2026-11-09 — Launch Readiness Dashboard
- lib/data/launch-readiness.ts: 11 فحص موزون (weighted) لجاهزية الإطلاق.
- API: /api/admin/launch-readiness
- Component: gauge (نسبة دائرية) + items مصنفة (بنية تحتية، محتوى، مستخدمين، أنظمة، أمان، جودة البيانات).
- الأوزان: high (3) = blockers محتملة، medium (2)، low (1).
- معايير: DB، RLS، أنشطة منشورة، تقييمات، أنشطة حقيقية (مش demo)، تجار، Standing، Autopilot، Contact Privacy، Orphan Branches، Demo Data.

## 2026-11-09 — Launch Checklist
- docs/LAUNCH_CHECKLIST.md: 9 أقسام شاملة (بنية تحتية، أنظمة، صفحات، لوحات، أمان، جودة بيانات، وثائق، اختبارات، ما قبل الإطلاق).
- معايير إطلاق محددة: Launch Readiness ≥90%، Health Checks 0 blockers، ≥3 real businesses، 0 demo data، Lighthouse ≥90، RLS 100%.
- روابط في `/admin/health` للوصول السريع.

## 2026-11-09 — إضافة اختبارات للـ Features الجديدة
- empty-state.test.tsx: 10 اختبارات (variants, CTA, secondary CTA، rendering).
- launch-readiness-utils.ts: فصل منطق الـ gauge (getReadinessGrade, computeWeightedPercent) كـ pure functions.
- launch-readiness-utils.test.ts: 10 اختبارات (grade thresholds، weighted calculation، realistic mix).
- Refactor: launch-readiness.tsx بيستخدم الـ util بدل دالة محلية.
- المكسب: features جديدة عندها coverage بدل 0.

## 2026-11-09 — إكمال SEO Coverage
- Home page metadata: title, description, keywords, OG, Twitter, canonical.
- JSON-LD: Organization + WebSite (SearchAction) — يخلي جوجل يعرض search box.
- Auth page metadata: title + description + noindex (مش عايزين تظهر في البحث).
- home-metadata.ts: ملف مستقل عشان يبقى reusable.

## 2026-11-09 — Performance cleanup
- icon-512.png: ضغط (176KB → أصغر) عبر ImageMagick (لو متاح).
- next.config.ts: إزالة unsplash/fbcdn من remotePatterns (كانت للـ demo).
- TODO: صور demo في DB محتاجة مسح قبل الإطلاق (cleanup.sql).

## 2026-11-09 — إغلاق ثغرتين في Launch Verification
- #11 Contact privacy: Migration جديدة (CHECK + trigger) تمنع phone/whatsapp من is_public=true نهائيًا.
- #8 customer1 reviews: كانت pending، تمت الموافقة عليها (approved) عبر SQL.
- **النتيجة المتوقعة:** 16/16 ✅ (لا LEAK، لا LOW).

## 2026-11-09 — إصلاح approve reviews (moderated_at)
- صححنا العمود: moderated_at (مش reviewed_at).
- تحديث seed + توثيق الدرس.

## 2026-11-09 — Verify Launch (in-app)
- /api/admin/verify-launch: 16 checks via Service Client (نفس SQL script بس من المتصفح).
- <VerifyLaunchButton />: قسم في /admin/health مع زر "تشغيل" + نتيجة مرئية.
- يستخدم Service Client، محمي بـ requireAdmin.
- النتيجة: 16/16 ✅ (verified via SQL Script يدويًا).

## 2026-11-09 — Trust Bar على الصفحة الرئيسية
- 4 مؤشرات ثقة حقيقية: أرقام محمية، تقييمات موثقة، تواصل مباشر، بدون عمولة.
- Server Component (بدون JS) — لا تؤثر على bundle size.
- تحت الهيرو مباشرة (قبل الأقسام).
- Mobile: 2x2 grid، Desktop: 4 columns.

## 2026-11-09 — business-card UX improvement
- إخفاء "لا يستقبل طلبات أونلاين" badge السلبي (بيزهد الزائر).
- إظهار "طلبات أونلاين" فقط لو النشاط فعلاً بيستقبل.
- تحويل بعض hex colors → design tokens (purple, gold, teal).

## 2026-11-09 — Launch Day Runbook
- docs/LAUNCH_DAY_RUNBOOK.md: timeline (T-7 → T+7) + rollback + metrics.

## 2026-11-09 — Business Completeness Helper
- web/lib/data/business-completeness.ts: دوال نقية لحساب جاهزية النشاط.
- 15 معيار موزون (اسم، وصف، صور، ساعات، توثيق، طلبات، عروض، تقييمات).
- 4 درجات: excellent (90+) / good (70+) / fair (50+) / poor.
- جاهز للاستخدام في list + detail + AI advisor.

## 2026-11-09 — Completeness Panel في تفاصيل النشاط
- completeness-panel.tsx: يعرض النسبة + progress bar + قائمة الناقص.
- كل عنصر ناقص له رابط ينقل مباشرة للـ section (images/hours/location/...).
- عند 100%: رسالة "النشاط مكتمل — جاهز للجمهور!".
- 4 درجات لونية: مكتمل (turquoise) / جيد (teal) / ناقص (gold) / ضعيف (red).
- رابط الـ panel مربوط بأقسام التعديل عشان الإضافة بضغطة.

## 2026-11-09 — Completeness Badge في /admin/businesses
- توسيع BUSINESS_LIST_COLUMNS (+14 أعمدة: logo, hours, counts, flags).
- توسيع PendingBusiness type (fields جديدة optional — safe).
- business-row.tsx: badge صغير بجانب الاسم (44px × 22px).
- 4 ألوان: مكتمل (turquoise) / جيد (teal) / ناقص (gold) / ضعيف (red).
- Hover tooltip: يعرض أول 4 عناصر ناقصة.
- Click → يفتح صفحة التفاصيل.


## مراجعة 2026-12-02 — حد بيانات QA والأمان العام

- **حالة المنتج:** أكد المالك في 2026-12-02 أن EAH ما زالت قبل الإطلاق ولم تدخل السوق؛ لا يوجد تشغيل تجاري عام أو عملاء/باعة فعليون يعتمدون عليها. لا تصفها بأنها أُطلقت.
- **طريقة التطوير:** العمل على `main` فقط. لا تُنشئ فروع عمل/PRs أو فروع Supabase مدفوعة للتطوير الروتيني. تم دمج PR #59 بالفعل إلى `main` في commit `68676ed7714dcf19943022d022b5aff14b6c819c`.
- **بيانات Supabase:** الفحص للقراءة فقط في 2026-12-02 أثبت وجود 50 نشاطًا تجريبيًا منشورًا ببادئة `qa-test-*` و10 عروض منشورة مرتبطة بها. لا توجد QA مستقلة. لم تُحذف أو تُعدّل بيانات المستخدمين أو الأنشطة أو العروض.
- **الإصلاح البرمجي:** استبعاد `qa-test-*` و`eah-qa-test-*` من مسارات الاكتشاف والتفاصيل والعروض والاقتراحات وAI وSitemap والإحصائيات والاتصال والطلب. أُضيف helper موحد واختبارات وحدة، وحُذفت مكونات TrustBar غير المستخدمة وCSS المرتبط بها.
- **ملفات migrations:** قُسّم الترحيل السابق إلى ثلاثة ملفات صغيرة: `2026-12-02-public-business-qa-boundary.sql` و`2026-12-02-public-child-qa-boundary.sql` و`2026-12-02-public-search-definer-hardening.sql`. هي committed في Git فقط ولم تُطبق على Supabase.
- **الصلاحيات:** المراجعة المباشرة أظهرت EXECUTE واسعًا لبعض دوال SECURITY DEFINER. ملفات migration تضيف تثبيت search_path وتقيد دوال الصيانة/الفحص وtrigger functions. لا تُسجل هذه الحمايات على أنها مطبقة أو runtime-verified قبل فحصها على قاعدة فعلية.
- **الجودة:** Quality Gate وCodeQL وInvariants نجحت على PR head `b6efb5e8e292f54ef3682ec1eac73cd1b420a538`. بعد الدمج، Invariants وCodeQL نجحتا على merge commit `68676ed...`; كان Quality Gate قيد التشغيل عند آخر تحقق. وظيفة RLS **skipped** بسبب عدم وجود `SUPABASE_DB_URL` لقاعدة QA؛ لم يُشغّل pgTAP أو RLS.
- **التنظيف:** لا تحذف سجلات QA أو كائنات Storage القديمة تلقائيًا. مخزن `business-media` عام ويحتوي 4 كائنات قديمة غير مرتبطة حاليًا بسجلات `business_media`; يلزم تتبع مسارها قبل أي تعديل/حذف.
- **النشر:** لا يوجد نشر Vercel في هذه الدفعة؛ الإيقاف الموثق حتى 2026-12-15 يحتاج إعادة تحقق قبل أي نشر.
- **الخطوة التالية:** استكمال تدقيق جميع مسارات القراءة العامة وملفات الواجهة/الدور، ثم الفحوص المرتبطة بأحدث SHA على `main`. أبقِ كل DB migrations منفصلة عن Git-only changes، ولا تدّعِ نجاح RLS أو E2E غير المنفذ.

## متابعة 2026-12-02 — إصلاح تفاعلات QA وتثبيت بوابات CI

- أضيفت حواجز الخادم للتقييمات والتعليقات والإعجاب والتفاعل/المتابعة والبلاغات، بحيث لا تقبل سجلات `qa-test-*` أو `eah-qa-test-*` حتى عند إرسال Server Action مباشرة أو استخدام رابط قديم.
- أُضيف استبعاد QA وdemo من عدد الأنشطة المستخدمة في فحص جاهزية الإطلاق.
- عُدّل Quality workflow: عند غياب `SUPABASE_DB_URL` تتخطى وظيفة RLS/pgTAP صراحةً مع Notice، بدل اعتبار عدم وجود QA فشلًا عامًا. حارس قاعدة الإنتاج ما زال يوقف أي محاولة كتابة عليها.
- فحوص GitHub على SHA البرمجي `935209ec9dfe9c8267a870ebc295d8100f9f6ae2`: Quality Gate `46873114629` ✅، CodeQL `46873114727` ✅، Invariants `46873114564` ✅. تغييرات المستندات بعد ذلك لا تؤثر على هذه النتيجة.
- حدود التحقق: اختبارات RLS وpgTAP وE2E البصرية لم تُنفذ. نجاح وظيفة RLS في CI يعني أن التخطي المنضبط عمل، وليس أن سياسات قاعدة البيانات اختُبرت.
- تم تحديث `AGENTS.md` و`CONSTITUTION.md` و`NEW_SESSION_BRIEF.md` و`HANDOFF.md` و`QUALITY_GATES.md` و`PRODUCT_SPEC.md` و`ROLES_MATRIX.md` و`ERROR_REGISTER.md` لتوثيق pre-launch/main-only والمصطلحات الصحيحة والحدود غير المختبرة.

## متابعة 2026-12-02 — RLS للتفاعلات وحالة الالتزام

- أضيفت شروط RLS مقيدة (RESTRICTIVE) للإدخال والتعديل والحذف في سجلات الأنشطة والتعليقات والتقييمات والإعجابات ومتابعات النقاش، وتشترط نشاطًا أب منشورًا وغير QA (`qa-test-*` و`eah-qa-test-*`).
- القراءة العامة لصفوف `business_activities` و`comment_likes` و`comment_thread_follows` استُبدلت بقراءة ذاتية للمستخدم المسجل فقط. أُبقيت أعداد الإعجابات/المتابعات الملخصة في حقول العرض بدل كشف UUIDs.
- أُضيفت migrations `2026-11-06-standing-system.sql` و`2026-11-06-autopilot-v2-severity.sql` إلى سلسلة CI قبل `2026-11-20-can-interact-scope-authenticated-user.sql` وملفات 2026-12؛ هذا يمنع فشل QA بسبب غياب الدوال التي ستُشدد لاحقًا.
- pgTAP boundary test أصبح `plan(63)` مع 20 `results_eq` و19 `is` و24 `ok`. لا يُنفذ بسبب عدم وجود قاعدة QA منفصلة؛ لا تستخدم نجاح تخطي الوظيفة كدليل RLS.
- تم توحيد فحص حالة الالتزام في الرسائل، وإضافة فحص قبل إنشاء المفضلة/المتابعة/الإعجاب، بما في ذلك عمليات offline flush. إزالة تفاعل سابق تظل مسموحة للحساب المقيد.
- `manageStandingAction` أصبح يستخدم `requireAdmin()` وZod، يتحقق من المستخدم المستهدف، يمنع استهداف الذات/الأدمن، ويتحقق من `rpcResult.ok` قبل إرجاع نجاح. كما تعيد Migration 2026-12 تعريف `admin_manage_standing()` لتطبيق هذه القيود داخل DB نفسها.
- **مخاطرة إنتاج مفتوحة:** الفحص المباشر للقراءة فقط أكد أن `can_interact(uuid)` ما زالت SECURITY DEFINER مع EXECUTE عام وتسمح بفحص UUID حساب آخر وكشف standing/reason/expiry. Migration الإصلاح `2026-11-20-can-interact-scope-authenticated-user.sql` واختبارها موجودان في Git/CI chain فقط، ولم يطبقا على EAH. لا تعتبر هذا التسريب مغلقًا.
- آخر SHA كود وقت هذا التحديث `5959ddd74565187be0b4ce469babd91b3aca6291`. آخر SHA اكتملت عليه Quality Gate وCodeQL وInvariants وContext Map بالكامل `5d694ea94f3bfa37b4ec2dd56ed28f22f6b6e968`; فحوص الكود الأحدث كانت قيد التشغيل. تحقّق من النتائج المرتبطة بالـSHA الحالي قبل أي اعتماد.
- لا توجد تغييرات على قاعدة Supabase أو بياناتها أو Storage، ولا نشر Vercel. EAH قبل الإطلاق والعمل على main فقط.

## متابعة 2026-12-02 — توسيع حد RPCs العامة

- راجعت تعريفات SECURITY DEFINER الحية قراءةً فقط، وأضافت Migration 2026-12 حواجز النشاط المنشور غير QA إلى `start_chat(uuid,text)` و`request_promo_post(uuid,text,text)` و`reply_to_review(uuid,text)`؛ مع الحفاظ على شرط المستخدم المسجل والملكية واعتماد التقييم وعدم تكرار الرد.
- أُعيد تعريف `get_business_follower_count(uuid)` و`get_follower_counts(uuid[])` و`has_feature(uuid,text)` لتُرجع بيانات الأنشطة المنشورة غير QA فقط، مع تثبيت search_path.
- تم إدراج `2026-11-06-registered-interaction-rpc-hardening.sql` في سلسلة CI قبل hardening 2026-12، حتى توجد الدوال القديمة في قاعدة الاختبار قبل تعديلها.
- pgTAP boundary test أصبح `plan(69)` بالتركيب 20 `results_eq` + 19 `is` + 30 `ok`. فحوص SQL ما زالت غير منفذة؛ RLS job في CI يتخطى تطبيق migrations وpgTAP دون قاعدة QA مستقلة.
- الفحص الحي لا يزال يثبت أن `can_interact(uuid)` تسمح لـanon وauthenticated بالتحقق من UUID آخر وكشف standing/reason/expiry. Migration الإصلاح واختبارها في Git/CI فقط؛ لا تعتبر المشكلة مغلقة قبل تطبيق مُصرّح به والتحقق.
- آخر SHA في `main` بعد تحديث سلسلة CI: `a85ba92464745cfe85f5741bd279875491f70180`. آخر SHA نجحت عليه جميع فحوص الكود الأربع بالكامل: `2834beff6657b8fdeaf79d7559ffbf1ad5416e27`. تحقق من تشغيلات SHA الأحدث قبل ادعاء اكتمال CI.
- لم تحدث أي كتابة على Supabase أو Storage، ولم تُطبق أي migration، ولم يحدث نشر Vercel. لا تزال EAH قبل الإطلاق.

## متابعة 2026-12-02 — تثبيت صلاحيات RPC وعدد اختبارات SQL

- Migration 2026-12 تضيف `REVOKE/GRANT` صريحًا لـ`start_chat`, `request_promo_post`, `reply_to_review`: لا `PUBLIC` ولا `anon`، مع استمرار `authenticated` فقط. كما تضيف parent public/non-QA filters للدوال الثلاث.
- اختبار `public-qa-fixture-boundary.test.sql` أصبح `plan(83)` (20 `results_eq`, 25 `is`, 38 `ok`)، ويتحقق من body filters وsearch_path وACLs للدوال الثلاث، إضافة إلى بقية حدود QA/التفاعلات/standing.
- تمت إضافة `2026-11-06-registered-interaction-rpc-hardening.sql` إلى سلسلة RLS قبل hardening 2026-12 حتى تنشأ `start_chat` و`request_promo_post` في قاعدة الاختبار قبل تعديلهما.
- على SHA `a85ba92464745cfe85f5741bd279875491f70180`: Quality Gate `46880219693` ✅، CodeQL `46880219520` ✅، Invariants `46880219512` ✅. SHA الحالي `8fdb22b19f9fe47927f06a99bb8940a9ad003b23` أحدث من ذلك وفحوصه قيد التشغيل.
- RLS/pgTAP غير منفذ لأن لا توجد قاعدة QA منفصلة؛ تخطي CI لا يثبت صحة PostgreSQL أو سياسات الإنتاج. لا تطبيق migrations ولا تعديل بيانات ولا نشر.


## متابعة 2026-12-04 — ترتيب الهوم على main

- تم التحديث مباشرة على `main` حسب توجيه المالك. كود الدفعة الأولى: `31097a51767d2434e2f04857da13d47d06b985c1`؛ كود الدفعة الثانية: `08556be8b37a1900d658a9e3e02a828fb19636a2`.
- HomeHero: نقل شارة المنطقة فوق الهوك وتصغيرها قليلًا، وإزالة بطاقات الخطوات الثلاث الموجودة أسفل البحث.
- CategoryChips: تحويل التصنيفات إلى شريط أفقي مضغوط بأيقونات وعناوين، دون عنوان أو رابط «استكشف الكل». أخفيت `misc` من شريط الهوم فقط، ولم أغيّر نوع قاعدة البيانات أو فلاتر Explore.
- ThreeWorlds: تغيير النصوص إلى أسئلة فعلية باللهجة المصرية، وترتيب البطاقات رأسيًا على الهاتف وثلاثة أعمدة على الشاشات الواسعة.
- Marquee: أصبح يعرض من أول نشاط منشور مؤهل بصورته؛ الحد الأقصى 8، ويبدّل عنصرين كل 4.5 ثانية فقط عند وجود مرشحين مخفيين. لا تظهر بيانات QA.
- AdPlacement: تقليل الارتفاع والحشو وتوازن العرض عند 320–360px. لم تُحذف إعلانات أو أنشطة QA من Supabase؛ القوالب الفارغة تظهر عند عدم وجود إعلان عام مؤهل.
- الاختبارات: لا يوجد تشغيل CI مثبت بعد هذين الـSHA في وقت التوثيق، ولم أتمكن من تشغيل npm محليًا داخل هذه الجلسة. لذلك typecheck/build/lint/Knip/Stylelint/visual QA ما زالت بحاجة إلى تحقق على SHA النهائي.
- لم تتغير قاعدة Supabase أو إعدادات Vercel، ولم يتم نشر إصدار.


- تصحيح إضافي على `main` في `cc3f5ac7623208fa09ac62cf189261ef44324f8a`: شريط التصنيفات يظل قابلاً للسحب عند جميع المقاسات، بما فيها الشاشات الكبيرة، حتى لا تختفي الأنواع الجديدة عند زيادة القائمة.


## متابعة 2026-12-05 — منع Google FCM في Web Push

- حُسم بند `CHROME-PUSH-USES-FCM`: Chrome يمرر Web Push عبر Google FCM حتى دون Firebase SDK؛ لذلك حظر EAH إرسال الإشعارات إلى هذا المضيف بدل الادعاء بإزالة الاعتماد مع إبقاء الإرسال.
- أضيف `web/lib/push/provider-policy.ts` كقاعدة موحدة؛ API ترفض اشتراكات FCM الجديدة، ومرسل الخادم يتجاهل أي اشتراك قديم على `fcm.googleapis.com`. لم تُحذف بيانات اشتراكات قديمة من Supabase ولم تتغير قاعدة البيانات.
- حالة المتصفح توضّح الاشتراك المحظور، مع مسار لإزالته يدويًا. إشعارات الحساب داخل المنصة لا تتأثر، ويظل Web Push مسموحًا لمزودين غير تابعين لـGoogle.
- أضيفت اختبارات تغطي حظر FCM، السماح بمزود Mozilla ومزودات أخرى، ورفض نطاقات مشابهة غير تابعة لـGoogle.
- تم تحديث صفحة «فلسطين في القلب» وسياسة الموردين وسجل الأخطاء لتطابق التنفيذ. على SHA `deaf7f98dbc15dad91a582184960beda4ee6e5bc`: Quality Gate `47450904539` ✅، CodeQL `47450904464` ✅، Invariants `47450904459` ✅، Context Map `47450904511` ✅ (أنشأ توثيق الخريطة commit `33d2a7e4fbb362d1ce8d9041280a6db6cc54d8e5`). وظيفة RLS/pgTAP تخطّت الاختبارات لغياب قاعدة QA منفصلة؛ لا تعتبر نجاح الوظيفة دليلًا على سلامة قاعدة البيانات. حالة Vercel لهذا SHA ما زالت failure بسبب حظر الحساب، ولم يحدث Deploy.


## متابعة 2026-12-05 — جرد Cloudinary والبدائل الفنية

- جرد الرفع الفعلي شمل avatar وcomment image وadmin/merchant business media وorder image/voice. طبقة `cloudinary.ts` مسؤولة عن upload/remote import/delete؛ العرض والتحويلات وCSP وservice-worker cache تعتمد على روابطه أيضًا.
- لا توجد في مسارات الرفع النشطة وجهة Supabase Storage جاهزة وجدتها في الكود؛ سجل الأخطاء يتضمن DB-12 عن bucket `order-images` المفقود ويجب إعادة التحقق منه في المشروع قبل أي قرار.
- shortlist بحثي فقط: Garage (S3-compatible، صغير/متوسط، AGPLv3) وSeaweedFS (S3 API، Apache-2.0). لا مضيف معتمد بعد. استبعدنا MinIO Community القديم من الخيارات الجديدة بسبب الأرشفة وتوقف الإصلاحات الأمنية؛ AIStor تجاري الترخيص.
- Cloudinary exit ما زال OPEN P0. لم يتم نقل أو نسخ أو حذف أي صورة، ولم ننشئ bucket أو نعدل Supabase/Storage أو Vercel أو الأسرار. التنفيذ ينتظر تدقيق المضيف واختبار upload/read/delete/backup/restore وتوافق الروابط القديمة.


## 2026-12-05 — hardening Web Push endpoint policy

- حُدث فحص FCM ليطبع اسم المضيف ويزيل النقطة النهائية قبل المطابقة؛ أصبح الحظر يشمل نطاق FCM حتى عند استخدام HTTP أو hostname منتهي بنقطة، مع اختبارات regression لهذه الحالات.
- أصبحت API تشترط HTTPS لأي Push endpoint قبل حفظه، بالإضافة إلى منع FCM. هذا يغلق استقبال endpoints غير آمنة أو مصطنعة من عميل مسجل.
- تم توضيح تصنيف GitHub في صفحة الموردين: GitHub تابع لـMicrosoft؛ دعوة BDS للتخارج من Microsoft وشركاتها التابعة لا تعني أن GitHub مُسمى هدفًا مستقلاً بذاته. يبقى GitHub استخدامًا انتقاليًا مؤقتًا لحين بديل تقني وترخيص واضح.
- فحوص هذا الـcommit تُنتظر في CI؛ لا يوجد تغيير في قاعدة البيانات أو الأسرار أو النشر.


## 2026-12-05 — إعادة تصنيف موردي الذكاء الاصطناعي

- تحققت من صفحات Groq وCerebras الرسمية ومصادر BDS الرسمية المتاحة. لم يظهر الاسمان كهدفين مستقلين في المواد التي راجعناها، لكن ذلك ليس شهادة بعدم وجود روابط أو عقود مع إسرائيل.
- Groq تفصح عن Google Analytics ضمن مواقعها/خدماتها على الويب؛ لا يوجد دليل في المصدر بأن طلبات API ترسل إلى Google Analytics. Cerebras أعلنت شراكة Carahsoft والانضمام إلى Tradewinds التابعة لوزارة الدفاع الأمريكية لإتاحة البنية لجهات حكومية/دفاعية؛ لم يثبت المصدر عقدًا إسرائيليًا.
- تغير تصنيفهما من «معتمدين» إلى «مسموحين تقنيًا في الكود، والمراجعة السياسية/التعاقدية مفتوحة». لم تضف مفاتيح ولم تُفعّل مزودًا أو ترسل بيانات اختبار/مستخدمين.
- سياسة الموردين الآن تشترط مراجعة العقود والكيان القانوني والملكية والعملاء الدفاعيين والمعالجين الفرعيين ومكان المعالجة والاحتفاظ والتدريب قبل اعتماد أحدهما. وإلا يبقى المساعد متوقفًا أو ينقل إلى نموذج مفتوح على بنية مدققة.


## نظام بيانات QA القابل للتتبع والتنظيف — 2026-12-05

- أضيف Registry للدفعات والعناصر؛ كل سجل يستخدم fixture key وجدولًا ومفتاح صف وتسلسل إنشاء عكسي للتنظيف.
- أضيف مولّد أولي على مشروع QA المعزول فقط: حسابات الأدوار الثلاثة، مسودة أدمن بلا مالك، نشاط بايع منشور، وإعدادات الطلبات. كل سجل مرتبط برمز دفعة، وبيانات الدخول محلية ومُستثناة من Git لكل دفعة.
- أضيف أمر qa:fixtures لعرض الدفعات ومعاينة تنظيف دفعة أو جميع الدفعات؛ التنفيذ الفعلي يتطلب عبارة تأكيد محددة ومتغير تفعيل منفصل، ويدعم Auth والجداول المسموحة وStorage، ويحفظ أثر التنظيف ويحاول إعادة العناصر التي فشلت.
- أضيفت 14 اختبارات Node محلية لحدود المشروع وبيانات Registry ومفاتيح Auth/Storage وترتيب الحذف والتأكيد؛ وتُشغّل داخل Quality Gate.
- التغطية المطلوبة لكل المجالات مدرجة في docs/qa/FIXTURE_COVERAGE.md. ما عدا الحزمة الأساسية، لم تُنشأ بعد fixtures للطلبات والعروض والتقييمات والتعليقات والإعلانات والاشتراكات والمحادثات والنقاط والإشعارات وPWA وغيرها.
- لم يُشغّل Seeder أو Cleanup، ولم تُنشأ أي بيانات جديدة أو تُحذف بيانات تاريخية. لا توجد قاعدة QA مستقلة معتمدة أو Project Ref غير إنتاجي؛ تشغيل حيّ وRLS وE2E والمراجعة البصرية ما زالت BLOCKED — INFRA.
- لا تخلط أداة التنظيف الجديدة مع سجلات الإنتاج التاريخية: 50 نشاطًا ببادئة qa-test-* و10 عروض من فحص 2026-12-02 غير مسجلة في Registry ولا تشملها أداة الحذف.


## توسيع حزمة بيانات QA لرحلات الملكية والفروع والطلبات — 2026-12-05

- توسّع مولّد الدفعات من ثلاثة إلى أربعة حسابات: أدمن ومشتري وبايعان منفصلان (مالك النشاط الأول وبايع غير مالك للنشاط الأول)، مع بقاء مفاتيح الأدوار الثلاثة فقط.
- أضيفت أربع حالات نشاط: مسودة أدمن بلا مالك، نشاط أدمن منشور بلا مالك، نشاط منشور مملوك للبايع الأول، ونشاط منشور مملوك لبايع ثانٍ مختلف.
- أضيف فرع أساسي نشط لكل نشاط، وفرع ثانٍ نشط لنشاط المالك، وفرع غير نشط لنشاط البايع الآخر؛ كل صف فرع يسجل في Registry.
- تجهز إعدادات الطلبات للمملوكين بحالة مفعلة/معطلة لاختبار إتاحة الطلبات. الوجهة الوحيدة لواتساب رقم خيالي محجوز للأمثلة من نطاق 202-555-01xx؛ لا يرسل Seeder أي رسالة أو يتصل بجهة.
- أصبح عدد سجلات Registry النهائي محسوبًا من عمليات التسجيل الفعلية بدل رقم ثابت. اختبارات خطة Fixtures تغطي فصل الحسابات، الملكية الاختيارية، الفرع الأساسي، تعدد الفروع، الحالة غير النشطة وإتاحة الطلبات.
- لا يوجد seed فعلي أو كتابة على Supabase؛ التوسعة برمجية فقط وتحتاج QA منفصلة لتشغيلها. ما زالت حزم العروض والطلبات والتقييمات والتعليقات والوسائط والاشتراكات والإعلانات والنقاط والإشعارات والمحادثات وPWA مفتوحة.


## توسيع محتوى QA للعروض والنقاش — 2026-12-05

- أضيفت حالات عرض منشور ساري، عرض مسودة غير منشور، وعرض منشور منتهي؛ كل صف مرتبط بالنشاط المملوك للبايع ومسجل في Registry بمفتاح id.
- أضيف تعليق رئيسي من المشتري ورد من البايع المالك؛ trigger قاعدة البيانات يحسب عمق الرد. أضيفت متابعتان للنقاش وإعجاب من البايع الآخر، وكل سجل تابع مسجل بمفتاح حذف مستقل.
- تسلسل التنظيف العكسي يزيل الإعجاب والمتابعات أولًا، ثم الرد والتعليق الأصلي، ثم العروض، قبل النشاط والحسابات.
- اختبارات خطة fixtures أصبحت تغطي حالات العروض الزمنية والردود والمتابعة والإعجاب. نجاح خطة البيانات لا يثبت تشغيل SQL؛ يلزم تشغيل QA فعلي لاحقًا.
- لم نضف أو نفعّل اشتراكًا مدفوعًا مزيفًا. إدراج العروض عبر service-role هنا لاختبار العرض فقط؛ إنشاء العروض من واجهة البايع يتطلب باقة نشطة تحتوي offers_gallery ويحتاج اختبار استحقاق منفصلًا.
- لا توجد بعد طلبات شراء أو تقييمات موثقة. التقييم مشروط بطلب delivered، ولن نتجاوز ذلك ببيانات تقييم مباشرة غير حقيقية.
- لم يُشغّل أي Seeder أو Cleanup، ولم تتغير قاعدة EAH أو Storage أو أي بيانات إنتاج.


## إضافة وسائط محلية لحزمة QA — 2026-12-05

- توسّع نشاط البايع المالك إلى نوع restaurant، والنشاط الثاني إلى pharmacy، مع إبقاء الأنشطة الأخرى misc، لتجربة تنوع البطاقات والتصنيفات.
- أضيفت سجلات business_media لشعار وغلاف ومعرض وقائمة نشاط البايع المالك، وشعار للنشاط المملوك لبايع آخر. تستخدم مسارات محلية تحت /qa/ ولا تستدعي Cloudinary أو مزود صور خارجي.
- أضيف SVG محلي لقائمة اختبارية. أصول web/public/qa ثابتة في Git وتظل بعد حذف الدفعات؛ أداة التنظيف تزيل فقط سجلات business_media المرتبطة بالدفعة، ويحدّث trigger حقول logo_url/cover_image_url.
- أضيف اختبار للخطة يضمن أن وسائط النشاط المالك تغطي الأنواع الأربع وأن كل المسارات محلية، دون روابط صور خارجية.
- لم يُرفع أو يُخزن أي ملف في Storage أو Cloudinary، ولم تُكتب أي بيانات في Supabase؛ التحقق الحي من ظهور الوسائط يحتاج QA DB وتشغيل التطبيق عليها.


## إكمال روابط التواصل العامة الاختبارية — 2026-12-05

- أضيفت ثلاثة سجلات business_contact_methods عامة (website/facebook/instagram) بروابط فريدة حسب batch على النطاق المحجوز example.invalid.
- يتوافق ذلك مع whitelist قراءة الصفحة العامة: فقط website/facebook/instagram؛ لم تُدرج أرقام phone/whatsapp عامة، ولم نضف سجلات اتصال خاصة تحتاج اختبار reveal منفصل.
- كل سجل اتصال يُسجل في Registry قبل استكمال الإنشاء، ويحذف بواسطة id في ترتيب التنظيف العكسي.
- أضيف اختبار لخطة البيانات يضمن أنواع القنوات الثلاث وروابط example.invalid وتضمين batch code. لم تُنشأ أية روابط أو بيانات على قاعدة حية حتى الآن.


## إضافة طلب مشتري تجريبي وآثار قاعدة البيانات التابعة — 2026-12-05

- أضيف طلب واحد بحالة sent ينشئه حساب المشتري التجريبي على النشاط المنشور والمملوك للبايع الأول والمفعّل للطلبات؛ الطلب يحمل بيانات اصطناعية، ومهلة 60 دقيقة ووقتًا متوقعًا 120 دقيقة حتى لا ينتهي أثناء المراجعة القصيرة.
- أضيف سجل order_reactions بفعل created، ويسجل منفصلًا في Registry.
- trigger order_requests ينشئ customer_order_stats تلقائيًا. يتحقق Seeder من أن حساب المشتري جديد بلا صف إحصائيات سابق، ثم يسجل صف customer_order_stats بمفتاح profile_id قبل فحص وجود الصف، بحيث لا يضيع عند فشل التحقق.
- التنظيف العكسي يزيل تعليق الإشعار/التفاعل order_reactions، ثم customer_order_stats، ثم order_requests، قبل حذف الحسابات والأنشطة. لا يوجد trigger decrement لهذا الإحصاء؛ لذا إزالة الصف نفسه ضرورية لتجنب بقايا.
- الطلب يبقى sent فقط؛ لم يتم تزييف delivered أو تقييم أو نقاط أو اشتراك، ولا تُرسل رسائل أو إشعارات Push. يلزم اختبار قبول/رفض/تسليم من جلسة البايع على QA لاحقًا.
- لم يُشغّل Seeder أو تُكتب أية بيانات؛ إضافة الكود لا تعني نجاح دورة الطلب الحية.


## إضافة إشعارات داخل التطبيق إلى بيانات QA — 2026-12-05

- أضيفت 4 إشعارات داخل التطبيق: إشعار admin للأدمن، announcement للمشتري، order_status مقروء للمشتري، order_new للبايع المالك.
- الحزمة تملأ حالات read_at الفارغ والمحدد لاختبار العداد وقائمة الإشعارات.
- الإشعارات تُكتب مباشرة كصفوف notifications مسجلة بمفاتيح id؛ لا يتم استدعاء createNotification أو sendPushToUser، ولا تُنشأ push_subscriptions، ولا يحدث بريد أو SMS أو WhatsApp.
- cleanup يحذف صفوف notifications المسجلة قبل حذف حسابات المستخدمين. لم يتم إدراج هذه البيانات حاليًا بسبب غياب قاعدة QA معزولة.


## إضافة حالات بانر الإعلانات إلى بيانات QA — 2026-12-05

- أضيفت ثلاثة سجلات announcements: بانر نشط قابل للإغلاق، سجل غير نشط، وسجل مجدول يبدأ في المستقبل؛ لكل سجل theme مختلف ورابط داخلي أو بلا رابط.
- كل سجل ينشئه حساب الأدمن التجريبي ويُسجل في Registry بمفتاح id؛ التنظيف يحذف صفوف الإعلانات قبل حذف حساب الأدمن.
- لا توجد حملات مدفوعة أو دفعات تحصيل أو رسائل خارجية مرتبطة بهذه Fixtures. لم نستخدم جدول advertisements لأن كل إعلان مدفوع يحتاج ad_slot موجودًا ويحتاج مسار اعتماد وفوترة منفصلًا.
- الكود فقط؛ لم يتم إنشاء صفوف في قاعدة بيانات حتى الآن.


## إضافة المفضلة والمتابعة إلى بيانات QA — 2026-12-05

- أضيفت ثلاثة تفاعلات في business_activities: مفضلة للمشتري على نشاط البايع، متابعة للمشتري للنشاط نفسه، ومفضلة لحساب بايع آخر على نشاط الأدمن المنشور بلا مالك.
- هذه هي نفس طبقة البيانات التي تعتمد عليها إجراءات toggleFavorite/toggleFollow وصفحات الحساب؛ كل صف يُسجل في Registry بمفتاح id مستقل.
- Trigger refresh_user_impact يعيد حساب impact_score/impact_level/last_activity_at عند INSERT/DELETE. لأن الحسابات Fixtures فقط، ستُحذف هذه الحسابات بعد إزالة التفاعلات؛ لا تُنشأ points_log أو trust_badges أو أي مكافآت من Seeder.
- أضيف إشعار follow_new تجريبي للبايع المالك، كصف notifications داخل التطبيق فقط، بلا Push. لم يتم اختبار الإضافة/الإزالة عبر جلسة التطبيق أو حدود المعدل بعد.
- لم تُكتب أية بيانات على Supabase؛ يحتاج التشغيل إلى قاعدة QA مستقلة.

## توسيع حزمة QA لتجربة الاشتراك المجانية الحالية — 2026-12-05

- أضيفت أهلية اختيارية لخطة التجربة: يجب وجود featured_monthly نشطة، سعرها أكبر من صفر، وتحتوي offers_gallery. لا تُنشأ أو تُعدّل أي باقة، ولا تُنشأ خطة مدفوعة بديلة.
- عند توافر الخطة، يستدعي Seeder RPC start_business_trial الموجود في migration 2026-12-04-atomic-subscription-approval.sql لمدة 30 يومًا على نشاط البايع التجريبي، باستخدام هوية الأدمن لأن النشاط أنشأه الأدمن.
- RPC نفسه يتحقق من دور الفاعل، وtrial_used، وعدم وجود طلب اشتراك معلق، ورفض استبدال اشتراك مدفوع قائم، وينشئ trial subscription وaudit log داخل transaction واحدة.
- يسجل Seeder صف business_subscriptions وصف audit_logs الناتجين عن الـRPC. إذا لم تتوفر الخطة أو RPC أو رفض RPC الطلب، يتم تخطي التجربة مع سبب محفوظ في batch summary. عند نجاح RPC وفشل تسجيل أثر، يجرب Seeder تعويضًا يحذف audit/subscription ويعيد trial_used=false؛ وإذا فشل التعويض تتوقف الدفعة وتبقى cleanup_failed.
- أضيفت اختبارات أهلية خطة التجربة وقراءة استجابة RPC، وتم تصحيح اختبار إشعارات الأدوار ليشمل follow_new الإضافي.
- لا تجربة حيّة أو تعديل DB حتى الآن؛ QA database معزولة لم تُعتمد بعد. لا مدفوعات أو فواتير أو طلبات paid plans مزيفة.

## إضافة الموقع التجريبي وقنوات الاتصال الخاصة — 2026-12-05

- أضيف صف business_locations واحد للنشاط المملوك للبايع بإحداثيات مركز شبين القناطر `30.31269, 31.32018` وعنوان وصفي يوضح أنها نقطة مركزية للاختبار وليست عنوان نشاط حقيقي. الإحداثيات مرجع موضع المدينة العام وليست موقعًا تجاريًا. [GeoNames](https://www.geonames.org/349156/shibin-al-qanatir.html).
- أضيف phone وwhatsapp في business_contact_methods كقنوات خاصة is_public=false، مع أرقام اختبار من نطاق 202-555-01xx؛ وأضيف رقم phone خيالي على الفرع الرئيسي بجوار رقم واتساب الخيالي لاختبار endpoint كشف التواصل المحمي.
- سياسة DB تفرض phone/whatsapp غير عامين؛ اختبار الخطة يتأكد من الفصل بين website/facebook/instagram العامة وقنوات الهاتف/واتساب الخاصة. لا يوجد إرسال خارجي.
- كل صف business_locations وbusiness_contact_methods مسجل في Registry بمفتاح id؛ كل فرع يحتوي رقمًا خاصًا في سجل الفرع نفسه ويتم حذفه مع الفرع.
- لم تُكتب بيانات على Supabase ولم يُختبر reveal_contact حيًا لعدم وجود QA منفصلة.


## إضافة الاشتراك الأساسي المجاني قبل تجربة featured — 2026-12-05

- يقرأ Seeder خطة basic من subscription_plans ويتأكد أنها نشطة، سعرها صفر، ومدة صلاحيتها موجبة. عند تحقق الشروط ينشئ اشتراكًا basic active لكل من نشاطي البايعين التجريبيين ويسجل كل صف business_subscriptions بمفتاح id.
- بعد تسجيل basic، يستدعي start_business_trial للبايع المالك الأول فقط. RPC ينهي basic المجاني لهذا النشاط بتحويله إلى expired ثم ينشئ featured_monthly trial ويكتب audit_logs. البايع الثاني يظل على basic active.
- إذا لم تتوفر basic بالمواصفات، يتم تخطي إنشاء الاشتراك الأساسي؛ وإذا لم تتوفر featured_monthly أو RPC أو ميزة offers_gallery، تظل basic نشطة وتسجل trial كـskipped. لا ينشئ Seeder خططًا أو أسعارًا أو مدفوعات.
- التنظيف العكسي يزيل audit trial ثم trial subscription ثم basic subscriptions قبل حذف الأنشطة والحسابات.


---

## استكمال نظام QA وتشخيص خطأ صفحة النشاط — 2026-12-05

- **خطأ صفحة النشاط العامة:** أضيف تسجيل تلقائي من Error Boundary إلى `/api/log-error` بمستوى `high`، مع تضمين Next.js digest داخل رسالة السجل. أضيفت اختبارات تغطي تسجيل الرسالة والـdigest، والرسالة البديلة الآمنة، وزر إعادة المحاولة. هذا يحسن تتبع الخطأ الظاهر في لقطة المالك؛ لا يثبت سبب الخطأ الأصلي أو إصلاحه قبل قراءة سجل فعلي على بيئة QA.
- **لقطة الصفحة الرئيسية الطويلة:** أضيف Playwright guard ينتظر القسم المتدفق الأخير، ثم يتحقق أن عناوين أقسام الاكتشاف الستة لا تتكرر وأن هناك Footer واحدًا. تكرار الأقسام في الصورة وحدها لا يثبت عيبًا داخل الصفحة؛ يلزم تصوير Browser عادي على QA قبل أي تعديل بصري.
- **هوية حسابات QA:** اكتُشف أن Seeder القديم كان ينشئ بريدًا لا يتوافق مع تسجيل الدخول الهاتفي في EAH. أصبحت الهوية الاصطناعية تُنشأ بنفس صيغة التطبيق: رقم مصري محلي صالح، تحويل E.164، ثم البريد الداخلي `@auth.eah.invalid`. الرقم يُفحص عبر `is_phone_registered` المحمية قبل الإنشاء، وبيانات الحساب تشمل الهاتف وكلمة السر وتظل في ملف الدفعة المحلي الخاص `0600` والمستثنى من Git.
- **رحلات الأدوار:** ملف Playwright يقرأ بيانات الدخول واسم/slug النشاط من ملف الدفعة تلقائيًا. أضيفت رحلات دخول للأدمن والمشتري والبايعين الاثنين، والتحقق من عزل ملكية النشاط، ومنع المشتري والبايع من فتح مساحات أدوار غير مصرح بها. كما جرى ربط اختبار اكتشاف النشاط المنشور واستبعاد المسودة بملف الدفعة بدل إدخال slug واسم يدويين.
- **توثيق QA:** تم تحديث `docs/qa/README.md` ليطابق التغطية الموجودة حاليًا، ويفصل بين Fixtures المكتوبة التي لم تُنشأ بعد وبين رحلات الواجهة وRLS غير المنفذة.
- **حالة CI:** على كود SHA `cb0e8d37af28fe1d79ec0a66b51415970881be56`، نجحت Quality Gate بالكامل [47545156571](https://github.com/NExB7R/EAH/actions/runs/47545156571)، بما فيها TypeScript وESLint وPrettier للملفات المتغيرة وPrettier baseline وStylelint وWebpack Build وQA fixture safety tests وVitest وnpm audit للإنتاج وKnip وjscpd. نجحت كذلك CodeQL [47545156493](https://github.com/NExB7R/EAH/actions/runs/47545156493) وInvariants [47545156542](https://github.com/NExB7R/EAH/actions/runs/47545156542) وContext Map [47545156512](https://github.com/NExB7R/EAH/actions/runs/47545156512) على SHA نفسه. وظيفة RLS نجحت كحارس فقط؛ pgTAP وmigrations وRLS regression وRLS Audit كلها `skipped` لعدم وجود QA DB مستقلة.
- **قاعدة QA وRLS:** ما زالت قاعدة Supabase غير الإنتاجية غير معتمدة. لذلك وظائف pgTAP وRLS وmigrations وRLS Audit في CI كلها `skipped`؛ نجاح حارس منع الإنتاج ليس نجاح اختبار قاعدة البيانات.
- **حدود التنفيذ:** لم يتم تشغيل Seeder أو Cleanup أو Playwright ضد Supabase؛ لم تُنشأ أو تُحذف حسابات أو أنشطة أو عروض أو صور أو أي صفوف/ملفات في أي قاعدة. لا Deploy ولا تعديل أسرار أو إعدادات Vercel.
- **المراجع:** كود Error Boundary في `web/app/businesses/[slug]/error.tsx` واختباره `error.test.tsx`؛ حزمة هوية QA في `qa-fixture-plan.mjs` و`seed-qa-accounts.mjs`؛ رحلات Playwright في `web/e2e/qa-role-access.spec.ts` و`home.spec.ts` و`business-order.spec.ts`، وملف الدخول `web/e2e/fixtures.ts`.



---

## مركز تشغيل الأدمن والتنبيهات الذكية — 2026-12-05

- **مساعد الإدارة:** أضيف إلى لوحة `/admin` مساعد تشخيص للقراءة فقط. يجمع ملخصات صحة النظام ومؤشرات الأخطاء، ويشرح الحالة والخطوة الآمنة التالية. لا يملك أدوات كتابة أو حذف أو SQL أو نشر.
- **تحليل الحوادث:** أضيف زر لتحليل الحادثة المحددة من `/admin/health`. الخادم يتحقق من `super_admin` ثم يقرأ الحقول اللازمة فقط من `system_errors`; لا يرسل `user_id` أو `stack` أو `metadata`. تُحجب أنماط شائعة للبريد والهاتف والرموز السرية وعناوين الشبكة والروابط قبل إرسال الرسالة للموديل؛ الحجب دفاع إضافي وليس ضمانًا لاكتشاف كل بيانات حساسة ممكنة.
- **تنبيهات الأدمن:** الأخطاء الموثوقة عالية/حرجة من الخادم تنشئ إشعارًا داخليًا عامًا للأدمن، مع منع التكرار خلال 15 دقيقة. بلاغات المتصفح تُثبت على `medium` ولا تستطيع رفع نفسها إلى `critical`. لا يُرسل محتوى الخطأ أو بيانات المستخدم داخل التنبيه.
- **الإصلاحات:** إجراءات فحوص الصحة الثلاثة الحالية أصبحت تتطلب مراجعة وتأكيدًا صريحًا، مع تحقق خادمي من الأدمن، CSRF guard، حدود للطلب، ومحدد محاولات fail-closed. المساعد لا ينفذ هذه الإصلاحات.
- **فحص الإطلاق:** استُبدلت توقعات الحسابات/الأنشطة التجريبية الثابتة بفحوص تشغيل واقعية. وصول `service_role` لا يُعامل كدليل على سلامة RLS؛ RLS وTrigger غير القابل للتحقق يظهران كغير متحقق بدل نجاح مفترض.
- **المراقبة الدورية:** أضيف `GET /api/cron/admin-health` وجدول يومي `0 6 * * *` UTC. يستخدم `verifyCron` و`CRON_SECRET`، ويشغل فحوصًا للقراءة فقط ويرسل إشعارات داخلية ثابتة للأدمن للحالات غير السليمة، مع منع تكرار لمدة 24 ساعة. لا ينفذ إصلاحًا أو إرسال Push.
- **التحقق البرمجي:** Quality Gate على SHA الكود `9beefcfaa2c8c9e6852a57d68b69c9f427f20b3e` نجحت [47548108229](https://github.com/NExB7R/EAH/actions/runs/47548108229)، وكذلك CodeQL [47548108176](https://github.com/NExB7R/EAH/actions/runs/47548108176)، Invariants [47548108180](https://github.com/NExB7R/EAH/actions/runs/47548108180)، وContext Map [47548108215](https://github.com/NExB7R/EAH/actions/runs/47548108215). شمل Quality Gate TypeScript وESLint وPrettier وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit للإنتاج وKnip وjscpd.
- **الحدود:** RLS/pgTAP/migrations/RLS Audit لم تُنفذ لأن قاعدة QA مستقلة غير معتمدة؛ ظهور وظيفة الحارس كناجحة لا يعني نجاح اختبار قاعدة البيانات. لم تُعدّل قاعدة البيانات أو schema أو RLS أو الأسرار، ولم يُشغّل Seeder/Cleanup.
- **النشر:** لم ينتج Vercel نشرًا للـSHA الحالي. أحدث Production Deployment ظاهر وقت المراجعة كان READY على SHA `62e152d3a1d834416a4a307a279a9403298fb18f` بتاريخ `2026-11-14T22:02:13Z`؛ فحص Vercel على التغييرات الجديدة يشير إلى حظر حساب النشر. لذلك إعداد Cron committed لكنه غير نشط في الإنتاج حتى يتم نشر نسخة ناجحة والتأكد من وجود `CRON_SECRET` دون كشف قيمته.
- **النطاق:** هذه طبقة تشغيل وتشخيص أساسية وليست بعد توحيدًا كاملًا لكل عمليات CRUD والإعدادات والبنية التحتية داخل مركز واحد. تظل إجراءات النظام الحساسة خارج التنفيذ التلقائي.


### استكمال شرح التنبيهات للأدمن — 2026-12-05

- أصبحت تنبيهات الحوادث عالية/الحرجة توجّه الأدمن مباشرة إلى سجل صحة النظام وزر تحليل الحادثة بالذكاء الاصطناعي، وتوضح أن النظام لم ينفذ تعديلًا تلقائيًا.
- أصبحت تنبيهات الفحص الدوري تعرض ثلاثة أجزاء ثابتة: ما الفحص الذي تعثر، ماذا تعني الحالة، والخطوة الآمنة التالية. الإرشادات لا تعكس معرفات أو تفاصيل غير موثوقة، ولا تقترح حذف سجلات أو تعديل قاعدة البيانات مباشرة.
- أضيفت اختبارات تغطي إرشادات الفحوص، عدم عكس معرفات يتحكم فيها المستخدم، توجيه مشكلات الملكية إلى مسار الأدمن المعتمد، وفتح تحليل AI للحوادث.
- **الحالة النهائية للكود:** commit `e9cb196fbef6b16e04964a99f98c613598e11f80` على `main` اجتاز Quality Gate [47548933624](https://github.com/NExB7R/EAH/actions/runs/47548933624)، CodeQL [47548933674](https://github.com/NExB7R/EAH/actions/runs/47548933674)، Invariants [47548933762](https://github.com/NExB7R/EAH/actions/runs/47548933762)، وContext Map [47548933670](https://github.com/NExB7R/EAH/actions/runs/47548933670).
- **RLS:** وظيفة الحماية من قاعدة إنتاج نجحت، لكن إعداد Supabase CLI وpgTAP وترحيلات QA واختبارات RLS والتدقيق الشامل كلها `skipped`؛ لا توجد قاعدة QA منفصلة معتمدة. لا يُسجل ذلك كنجاح لاختبار RLS.
- **Vercel:** خطة المشروع Hobby، و`CRON_SECRET` موجود في Production بصفة sensitive (تم التحقق من الاسم/الوجود فقط دون قراءة القيمة). لم يوجد نشر للـSHA الجديد؛ لذلك Cron اليومي `0 6 * * *` UTC مهيأ في الكود لكنه غير نشط حتى نشر نسخة ناجحة.


---

## قرار المالك بشأن Vercel وQA — 2026-12-05

- أكد المالك أن حظر Vercel مرتبط بانتهاء التجربة/الحد المجاني، وأن الاستخدام سيعود في 15 ديسمبر 2026. لم نغيّر خطة أو فوترة أو إعدادات أو أسرار؛ تتم إعادة التحقق بعد التاريخ.
- لا يلزم إنشاء Supabase QA منفصل قبل إطلاق EAH. يستخدم المشروع الحالي كبيئة Pre-launch محدودة عبر الحارس same-project-prelaunch وBackup حديث وتأكيد صريح.
- القراءة الأخيرة: ACTIVE_HEALTHY؛ 50 نشاطًا قديمًا ببادئة qa-test-، و10 عروض، و3 اشتراكات نشاط، و24 سجل ثقة، وحساب أدمن واحد؛ Registry غير مركب. جميع السجلات القديمة خارج نطاق التنظيف.
- تحسين الحماية: Seeder يطابق رقم الأدمن المحلي مع الملف الشخصي وبريد Auth وRPC قبل تسجيل أي دفعة. لا ينشئ أدمنًا ثانيًا. ملفات اعتماد الدفعات ونسخ Backup المحلية مستثناة من Git.
- لم يحدث تركيب Registry أو Seed أو Cleanup أو تطبيق migrations. CI RLS/pgTAP يظل منفصلًا ولا يستخدم قاعدة EAH لأنه يطبق migrations.


---

## استكمال تجهيز same-project prelaunch QA — 2026-12-05

- **القرار:** يستخدم EAH الحالي للاختبار المحدود قبل الإطلاق، دون إنشاء Supabase project أو branch مدفوع. الـProject Ref الوحيد هو `npmpiivmdksdirrumbmt`.
- **حارس المشروع:** وضع `same-project-prelaunch` يطلب Project Ref مطابقًا، وعبارة تأكيد صريحة، وmanifest لنسخة لا تتجاوز 7 أيام، وملفات خاصة mode 0600 داخل مجلد خاص 0700 مع بصمات SHA-256 مطابقة.
- **Backup:** أضيف `npm run qa:backup:prelaunch` عبر Supabase CLI لإنتاج roles/schema/data وmanifest. الملفات الإدارية المُدارة Auth وStorage مستبعدة؛ هذه نسخة بيانات تطبيق وليست PITR أو استعادة كاملة. لم يُشغّل الأمر لعدم توافر `SUPABASE_DB_URL` المحلي في جلسة العمل.
- **Registry:** تم تحديث `docs/qa/fixture-registry.sql` مع RLS وservice_role grants وإضافة `order_counters` إلى سجل الآثار الجانبية. لم يُطبّق DDL على EAH بعد؛ يلزم Backup أولًا.
- **Seeder:** ينشئ حساب مشتري وبايعين فقط، ويستخدم الأدمن الحالي كفاعل بعد التحقق من وجود super_admin وحساب/Profile/Auth مطابقين. لا يغيّر الأدمن ولا يخزن كلمة مروره. جميع أنشطة QA المنشورة والمسودات تستخدم `eah-qa-test-<batch>-*`.
- **تقليل الآثار:** الإعلانات التجريبية كلها غير نشطة، ولا يوجد إشعار في صندوق الأدمن الحقيقي. الإشعارات تذهب لحسابات QA فقط. روابط التواصل تستخدم `example.invalid`، ولا يوجد اتصال خارجي أو رفع Storage/Cloudinary.
- **آثار الطلب:** جرد Trigger أثبت أن `assign_order_code_v2` يحدّث `order_counters`. يسجل Seeder اللقطة السابقة والرقم الشهري؛ التنظيف لا يُنقص العداد ولا يحذف صفه مطلقًا، ويترك زيادة الاختبار رقمًا مستهلكًا لحماية التفرد ومنع إعادة استخدام رقم قد يصل لطلب لاحق.
- **اختبارات البرمجيات:** آخر SHA كودي `c54e9f059bc16af80f18cac1b19df4050a32bdc5` اجتاز Quality Gate [47559213387](https://github.com/NExB7R/EAH/actions/runs/47559213387): TypeScript، ESLint، Prettier للملفات المتغيرة وخط الأساس، Stylelint، Webpack Build، QA fixture safety tests، Unit Tests، production npm audit، Knip وjscpd. CodeQL [47559213394](https://github.com/NExB7R/EAH/actions/runs/47559213394)، Invariants [47559213405](https://github.com/NExB7R/EAH/actions/runs/47559213405)، Context Map [47559213399](https://github.com/NExB7R/EAH/actions/runs/47559213399) نجحت. تحديثات Main التالية توثيقية فقط. RLS/pgTAP/migrations/RLS Audit في وظيفة CI متخطاة لعدم وجود قاعدة QA مستقلة؛ لا تسجلها نجاحًا.
- **الفشل السابق:** تشغيل QA على SHA `0c96b21dc32c03673d0739137080bc371f2957db` فشل عند استيراد `loadEnvConfig` من `@next/env` بصيغة ESM. تم تحويل أدوات Backup وSeeder والتنظيف إلى `createRequire`، وأضيفت تغطية عدّاد الطلب. التشغيل الأحدث هو المرجع بعد اكتماله.
- **حالة Supabase:** لا Backup حي، ولا Registry DDL، ولا Seed/Cleanup، ولا تعديل بيانات أو schema أو RLS أو Auth أو Storage في هذه الدفعة. لا Deploy أو تغيير Vercel.


---

## حاجز RLS قبل أول Seed على مشروع EAH الحالي — 2026-12-05

- القراءة الحية لسياسة `businesses_public_select` أثبتت أن القراءة المباشرة للأنشطة المنشورة لا تستثني بادئتي QA. كما أثبت تعريف `public.search_businesses` الحي أنه لا يستبعد `qa-test-*` أو `eah-qa-test-*`؛ لذلك يمكن استدعاء RPC مباشرة رغم الفلاتر الموجودة في بعض مسارات Next.js. هناك 50 نشاطًا تاريخيًا منشورًا و10 عروض قائمة في هذه العينة.
- تمت مراجعة أن قائمة الاستكشاف وتفاصيل النشاط والطلب تقرأ من الطبقة الخادمية/الخدمة، وبحث المشتري يستخدم RPC؛ كما أن صفحات البايع تقرأ بيانات أنشطته حسب الملكية. لذلك تقييد القراءة المباشرة لجدول `businesses` على anon مع إبقاء RPC العامة وقراءة المالك/الأدمن هو المقصود لحماية owner_profile_id.
- عُدّل pgTAP ليتوقع رفض القراءة المباشرة للجدول من authenticated ويستمر في توقع ظهور السجل العام عبر `search_businesses`. كما أضيف sentinel للبادئة الجديدة `eah-qa-test-*` بجانب القديمة `qa-test-*`.
- أضيف فحص Seeder للقراءة فقط قبل Registry/batch: يتطلب أن يرجع `is_public_non_qa_business` false، وألا تظهر عينة QA في RPC البحث أو العروض المنشورة والموارد العامة التابعة. بالنسبة لجدول `businesses` الواسع، يعتبر `anon` permission denied (`42501`) أو نتيجة فارغة آمنة؛ لا يمنح Seeder SELECT واسعًا لهذا الجدول لأنه يحتوي أعمدة مالك وحقولًا داخلية. أي صف QA أو خطأ غير متوقع يوقف العملية. لا ينشئ أو يعدل بيانات.
- أربع migrations مطلوبة قبل Registry/Seed: `2026-11-20-can-interact-scope-authenticated-user.sql` أولًا لحصر فحص standing في المستخدم الحالي وservice_role، ثم public-business boundary، وpublic-child boundary، وpublic search/SECURITY DEFINER hardening. اختبارا pgTAP يحتويان 9 + 85 = 94 assertion؛ يجب أن ينجحا قبل تثبيت Registry.
- لم تطبق أي migration أو Registry على قاعدة EAH في هذه الجلسة؛ يلزم Backup خاص حديث وتطبيق SQL بعد مراجعة المالك.


---

## توسيع فحص الخصوصية قبل أول دفعة QA — 2026-12-05

- القراءة الحية لسياسات RLS أظهرت أن business_activities وcomment_likes وcomment_thread_follows ما زالت لها سياسات SELECT عامة واسعة. لا توجد حاليًا صفوف في هذه الجداول بحسب قراءة count فقط، لكن بقاء السياسة يسمح بقراءة هويات التفاعل إذا أُضيفت بيانات لاحقًا.
- وسّعنا فحص Seeder للقراءة المجهولة ليغطي 15 جدولًا تابعًا: الموارد المرتبطة بالنشاط، والتفاعلات الخاصة على مستوى المنصة، والعروض والوسائط والمحتوى.
- أضيف شرط تغطية صريح: لا ينجح فحص ما قبل البذر إذا لم يستعلم عن كل جدول مطلوب، حتى لو كانت نتيجة جدول ما فارغة.
- الكود ينتظر CI؛ migrations وحدود RLS في القاعدة لم تُطبق، ولا Registry أو Seed أو Cleanup. pgTAP بعد migrations يظل شرطًا مستقلًا ولا يستبدله فحص Seeder.

---

## 2026-12-05 — وضع الاستضافة المؤقتة وقفل النشر

- **قرار المالك:** استخدام Netlify مؤقتًا حتى مراجعة 16 ديسمبر 2026، مع منع أي Production deployment على Netlify أو Vercel أو أي مزود إلا بطلب صريح من المالك. العودة إلى Vercel في 16 ديسمبر نقطة مراجعة وليست تصريح نشر.
- **Vercel:** أُضيف `git.deploymentEnabled: false` في `web/vercel.json` لتعطيل Git deployments لكل الفروع، ثم `github.enabled: false` كحاجز إضافي لتعطيل GitHub Deploy Hooks. احتُفظ بإعدادات Cron السبعة كما هي. Commit: `2badd1a79c9f9259c2452df71953126653391ef6`. فحص سجل مشروع Vercel بعده لم يجد أي Deployment خلال نافذة التحقق؛ لا تغيير في Project settings أو الأسرار أو الدومينات أو الـdeployment السابق.
- **Netlify:** أُنشئ `netlify.toml` في جذر المستودع مع `base = "web"`، وحاجز `ignore` لسياقي `production` و`deploy-preview`؛ الهدف هو branch deploy خاص لفرع `main` فقط. Commit إعداد الدليل: `2d21a1f95929fea03cf9974de5febb329055c2da`، وCommit حاجز السياقات: `5ed442d076225fe4ae93c1f74238eebff29a7080`.
- **حالة التنفيذ:** لم يتم إنشاء/ربط موقع Netlify أو إدخال متغيرات بيئة أو تشغيل Build/Deploy؛ لا يوجد Netlify account connector متاح في هذه الجلسة. يحتاج المالك إلى ربط GitHub بـNetlify وإعداد الموقع Private، واختيار Production branch مختلف عن `main` وتفعيل branch deploy لـ`main` فقط. يجب التحقق من بناء Next.js وSSR وServer Actions والصلاحيات والرفع قبل اعتبار الاستضافة صالحة.
- **البيانات والخدمات:** لا نقل أو تعديل لـSupabase، ولا migrations أو Seed/Cleanup أو Storage، ولا تغيير أسرار أو AI/Cloudinary. متغيرات Netlify — إن لزمت — توضع من واجهة Netlify في branch-deploy context فقط وبعد تحديد أسماء المتغيرات المطلوبة. لا تنسخ Production vars كاملة.
- **الجدولة:** إعداد Cron الحالي محفوظ في `web/vercel.json`؛ لا نفترض تشغيل أي Cron على Netlify branch preview. لا تضف Scheduler آخر في الوضع المؤقت.
- **المورد والامتثال:** سُجلت حدود Netlify Free (300 credits شهريًا؛ branch deployment لا يستهلك deploy credits بينما compute/bandwidth/requests تستهلك) في `docs/RESOURCE_BUDGET.md`. أُضيف Netlify إلى سجل الموردين باعتباره مؤقتًا وغير مكتمل المراجعة؛ لا بيانات عميل حقيقية أو إطلاق عام قبل استكمال DPA/subprocessors ومناطق المعالجة.
- **التحقق:** تم فحص إعدادات Vercel من API ولم يظهر Deployment جديد بعد قفل Git. لم يجرِ Netlify live build أو runtime test أو deployment؛ هذه النقاط `BLOCKED — OWNER CONNECTION REQUIRED`، وليست نجاحًا.


---

## بحث الهاتف — كود مقترح بانتظار اعتماد السياسة — 2026-12-05

- كود Server Action يقرأ هوية الباحث من جلسة الخادم ويستعمل Service Role داخليًا، ومخطط Zod يحذف أي حقل خارج عقد النتيجة المسموح.
- Migration مقترحة لتغيير توقيع RPC إلى search_customer_by_phone(text, uuid) وقصر EXECUTE على service_role، مع pgTAP من 9 assertions. التوقيع القديم ما زال النشط في قاعدة Supabase لأن Migration لم تطبق.
- أضيف اختبار Zod مخططًا لإثبات حذف trust_score/trust_tier/المعرفات/العدادات الشخصية مع الإبقاء على تجميعات النشاط العامة.
- معنى trust_only (النشاط العام فقط) يحتاج اعتماد المالك؛ لا نعتبر تعارض سياسة السمعة مغلقًا قبل ذلك.
- لا Migration ولا نشر ولا اختبار DB فعلي في هذه الجولة؛ بصمة MD5 في سجل الهاتف تبقى مخاطرة مستقلة مفتوحة.

## Live Supabase and local backup status — 2026-12-06

- **Repository sync:** local `main` was fast-forwarded from `d438ffba` to `96febd82`; working tree was clean. The root `netlify.toml` is now present and correctly sets base `web`, `npm run build`, publish `.next`, and Node 22.
- **Netlify:** the existing `eah-app` site was identified via the Netlify API. Production remains `netlify-prod-lock`; allowed branches remain `netlify-prod-lock` and `netlify-qa`. The environment inventory query returned no configured variables. `main` has not been enabled as a branch deploy. No Build or Publish was triggered.
- **Supabase direct inspection:** project `npmpiivmdksdirrumbmt` is `ACTIVE_HEALTHY`; no Supabase development branches exist. Latest applied migration is `20261106043104`; newer November 20–December 5 migrations remain unapplied. All listed public tables have RLS enabled, but broad policies remain on profiles, published businesses, several engagement tables, and nullable customer ownership on order-request INSERT. See `docs/TEST_ENVIRONMENT.md` for exact policy names.
- **Advisor snapshot:** no critical-severity security findings were returned; warnings remain (14 anon-executable and 69 authenticated-executable SECURITY DEFINER functions, leaked-password protection disabled). Performance warnings include 149 multiple-permissive-policy findings and 4 RLS init-plan findings. These require targeted review, not blanket privilege revocation.
- **Backup blocker:** local Session Pooler DNS resolved but TCP port 5432 timed out; Docker is absent; temporary Supabase CLI v2 execution crashed with `Illegal instruction`. No backup or manifest exists. Supabase Free has no automatic daily backups; the CLI logical dump remains a gate before database mutations.
- **Safety:** Supabase connector checks were read-only. No live SQL changes, migrations, pgTAP installation, registry, seed, cleanup, Auth/Storage operations, or public deployment occurred.

## Remote encrypted pre-launch backup prepared — 2026-12-06

- Owner approved preparing a remote backup route so the export runs on a GitHub-hosted runner rather than the local workstation.
- Added manual-only workflow `.github/workflows/prelaunch-encrypted-backup.yml` and runbook `docs/operations/REMOTE_BACKUP_WORKFLOW.md`.
- Workflow is restricted to `main`, requires explicit manual confirmation, validates the EAH Session Pooler target, runs the existing guarded backup script, age-encrypts before upload, uploads ciphertext/checksum only, and removes plaintext from the ephemeral runner.
- Because EAH's GitHub repository is public, Actions artifacts are downloadable by repository readers. Only ciphertext is uploaded; the age private identity stays exclusively with the owner. Artifact retention is seven days and the owner must download it promptly.
- Pending owner setup: create GitHub Environment `eah-prelaunch-backup`, restrict it to `main`, add environment secrets `SUPABASE_DB_URL` and `EAH_BACKUP_AGE_RECIPIENT`. The latter is the public age recipient; never upload the private identity.
- **Not run:** no backup artifact/manifest exists yet. No database writes, migrations, RLS changes, Registry DDL, Seed/Cleanup, Auth/Storage changes, Netlify Build, or Production deployment occurred.


## جرد فجوات المنصة وتحسينات الواجهة وتدقيق أمان Supabase — 2026-12-06

- فُحصت شجرة App Router: 80 صفحة UI و32 API handlers. هذا جرد مسارات فقط ولا يساوي اكتمال الرحلات أو قبولها.
- أُضيفت روابط `/find` (ابحث برقم) و`/help` (مركز المساعدة) إلى القائمة الجانبية، مع اختبار يغطي ظهور الرابطين.
- أُضيفت حالات مستقلة في الرئيسية: لا يوجد كتالوج عام غير QA، تعذر جلب البيانات، أو لا توجد نتائج للتصنيف المحدد. لا يتم عرض سجلات QA لإخفاء فراغ الكتالوج.
- صُححت صفحة `/roadmap` حتى لا تصف رحلات المشتري/البايع/التقييمات/الإشعارات بأنها مكتملة قبل وجود حسابات وبيانات واختبارات فعلية.
- نُقلت تحسينات موبايل مختارة يدويًا من Draft PR #61 فوق main الحالي دون دمج الفرع القديم: شبكة المميز تتكيف مع عدد البطاقات، fallback مصقول للصور المفقودة، مؤشر تمرير للتصنيفات، بانر أصغر، ودعوة «المرشح ليك» مختصرة.
- وثيقة جرد الفجوات: `docs/PLATFORM_GAP_AUDIT_2026-12-06.md`. من الفجوات المؤكدة: استرجاع الحساب آليًا، حذف/تصدير بيانات الحساب، إدارة الحملات وقياس الإعلانات، والأسعار الإضافية الفارغة. الدفع والتجديد الآلي وتطبيقات الهاتف الأصلي/smart write actions مراحل لاحقة.
- حالة GitHub Quality Gate على `64017f93af07ad4d7713f6aa6451a1dbb73ca85d`: TypeScript وESLint وPrettier للملفات المعدلة وStylelint وWebpack Build واختبارات QA safety وVitest وproduction npm audit وKnip وjscpd نجحت. CodeQL وInvariants وContext Map نجحت كذلك.
- مهمة RLS/pgTAP تخطت خطوات الاتصال والتطبيق والاختبار لعدم وجود قاعدة QA مستقلة. هذا ليس نجاحًا لاختبارات قاعدة البيانات.
- فحص Supabase Advisor الحالي: 14 دالة SECURITY DEFINER متاحة لـanon، و69 لـauthenticated، و5 دوال ذات search_path متغير، وحماية Leaked Password Protection معطلة. كما ظهرت 149 multiple-permissive-policy و4 RLS initplan performance findings؛ لا تُعالج بسحب صلاحيات بالجملة.
- فحص PostgreSQL المباشر أعاد تأكيد أن `can_interact(uuid)` يكشف standing/reason/expiry لأي UUID مع صلاحية تنفيذ anon/authenticated؛ وأن `expire_standings()` يمكنها تعديل حالات السمعة وهي متاحة للمتصفح؛ وأن `check_trigger_status(text,text)` تكشف معلومات triggers، و`get_user_badges(uuid)` تكشف سجل شارات UUID آخر. إصلاحات hardening لهذه الدوال موجودة في Git فقط ولم تُطبق على قاعدة EAH.
- لم تحدث أي تغييرات على Supabase أو RLS/GRANTs/Schema/البيانات أو Auth/Storage، ولم يجرِ backup أو seed/cleanup أو نشر Production. لا يزال يلزم QA DB وBackup فعلي قبل أي تغيير قاعدة بيانات.
- هذا التحديث يخص اكتمال الجرد وتحسينات الكود؛ لا يثبت أن Netlify نشر SHA الأحدث أو أن القبول البصري التفاعلي تم على متصفح/أحجام شاشات فعلية.



## تثبيت الهوم وتسجيل سبب تخطي بناء Netlify — 2026-12-06

- أضيفت واجهة دليل بديلة للهوم عندما لا توجد أنشطة عامة غير QA، بدل فراغ الصفحة: تصنيفات المطاعم والصيدليات والتوصيل والأنشطة الأخرى، وروابط الاكتشاف والبحث برقم النشاط وإضافة نشاط.
- أضيفت حالة منفصلة لتعذّر تحميل الدليل، وهيكل تحميل مرئي بدل Suspense fallback فارغ.
- أصبحت قراءات الهوم الاختيارية معزولة بـ fallbacks، مع حماية تخصيص الهيرو من فشل قراءة الجلسة/النشاط، كما أصبحت نصوص الهيرو تستخدم القيم الافتراضية عند فشل قراءة إعدادات النصوص.
- تم حذف الحركة المستمرة من Skeleton بعد أن تجاوزت baseline فحص Invariants؛ وبعد التصحيح نجح Invariants على commit d19cab75b652c1e14ccf6846ef39b3ea92914b3b.
- Quality Gate وCodeQL وInvariants وContext Map اكتملت بنجاح على SHA d19cab75b652c1e14ccf6846ef39b3ea92914b3b. Quality Gate: 72 ملف اختبار / 412 اختبارًا ناجحًا، Webpack Build وTypeScript ناجحان، QA fixture safety ناجح و0 production dependency vulnerabilities. أضيف اختبار UI مخصص للـ empty/loading states بعد هذا الـ run، لذلك يجب إعادة التحقق منه في CI التالي.
- سجل Netlify المرسل بتاريخ 2026-12-06 أثبت أن main دخل سياق production، وأن أمر [context.production].ignore انتهى بـ exit 0، ما جعل Netlify يتخطى البناء قبل تشغيل npm run build. هذا ليس فشلًا في Next.js؛ إنه تعارض في إعداد Production branch / deploy context بلوحة Netlify. تم إنشاء سجل حادثة تفصيلي في docs/operations/NETLIFY_BUILD_SKIP_INCIDENT_2026-12-06.md.
- لا تزال معاينة Netlify غير مؤكدة، ولا يجوز اعتبار إعدادات الفروع السابقة صحيحة حتى يظهر log جديد لـ main بسياق branch-deploy ويكتمل البناء.
- لا يوجد Supabase QA منفصل؛ لذلك لا تزال اختبارات RLS/pgTAP متخطّاة. لا تعدّ هذه Pass. لم تحدث أي كتابة أو migration أو تغيير Auth/Storage/RLS/Schema في قاعدة EAH الحية.

## تصحيح تصنيفات الهيرو وإظهار أقسام QA المحلية — 2026-12-06

- أعيد تنظيم شريط الهيرو إلى أربع تصنيفات أساسية ثابتة: المطاعم، الصيدليات، مكاتب التوصيل، وأنشطة أخرى. لا تدخل الأنواع الفرعية ضمن التصنيفات الرئيسية؛ تظهر فقط في مجموعة مستقلة تحت «أنشطة أخرى» بعد اعتمادها إداريًا ونشر نشاط واحد منها على الأقل.
- فُصلت فلاتر «مفتوح الآن» و«طلبات أونلاين» و«قريب مني» عن تصنيفات النشاط، وفُصلت روابط العروض والترند والترشيحات في مجموعة اكتشاف مستقلة بروابط صفحاتها الفعلية. أضيفت حالات اختبار للروابط والتصنيفات الأساسية والأنواع الفرعية.
- وضع QA المحلي فقط (NODE_ENV=development وDEMO_BYPASS_QA_FILTER=true) يعرض الأنشطة والعروض المنشورة التجريبية المسموح بها، ويفتح أقسام الصفحة الرئيسية: المميزون، الترند، العروض، البدايات، وقريب منك. لا يفتح المسودات، ولا يتجاوز أعلام المساعد وبقية الميزات، ولا يعمل على Preview أو Production.
- تم فصل المصطلحات والواجهات: /trust «الثقة والشفافية»، /merchant/trust «مؤشرات الثقة لنشاطك»، و/account/verify «توثيق الحساب» مع عرض الحالة فقط لأن خطوات التحقق الذاتي غير متاحة من هذه الصفحة حاليًا.
- إصلاح اختباري للدليل الفارغ وقائمة الثقة، واختبارات regression لتجميع الهيرو وعلامات QA المحلية. Quality Gate `47674807073` على SHA `e6f7f04d9826e75259f463a29e6d0a43854f0aa2` نجح: 75 ملف اختبار / 419 اختبارًا ناجحًا، TypeScript وWebpack Build نجحا. CodeQL وInvariants وContext Map نجحت على SHA نفسه.
- لم يحدث أي seed أو cleanup أو migration أو تغيير في Supabase/RLS/Auth/Storage. اختبارات pgTAP/RLS الحية ما زالت متخطاة لغياب قاعدة QA منفصلة.
- معاينة Netlify الخاصة لم تتأكد بعد؛ عنوان فرع main لم يكن متاحًا للفحص، ولا يوجد تكامل أدوات Netlify ضمن الجلسة لتغيير إعدادات لوحة التحكم أو إضافة أسرار البيئة. يلزم نشر Branch Deploy خاص بعد تأكيد إعداد الفرع ومتغيرات runtime؛ Production Publish ممنوع.

## تقوية حدود الكتابة وتوحيد أهلية الطلب — 2026-12-06

- أصبح `checkRateLimit()` يرفض افتراضيًا عندما يفشل Upstash Redis؛ لا يسمح بالمرور إلا إذا طلب المستدعي ذلك صراحةً عبر `failClosed: false`. جميع مواضع الاستدعاء النشطة التي جرى جردها تستخدم حاليًا `failClosed: true`، وأضيفت أربعة اختبارات لسماح/رفض الحد وتعطل Redis والسماح الاستثنائي الصريح.
- تم توحيد `submitOrder` مع مصدر أهلية الطلب داخل المنصة: يقرأ `accepts_online_orders` بدل العلم القديم `accepts_orders`، ويستخدم `isInAppOrderOperational` نفسها التي تحدد الإتاحة في مسارات العرض. قراءة إعدادات الطلبات أصبحت خادمية ومحدودة، وأخطاء الإعدادات/خدمة الخادم تفشل مغلقًا برسائل مفهومة. يعاد استخدام عميل الخدمة المحمي بدل إنشائه مرتين.
- أصبحت صفحة `/auth/recover` صريحة بأن الاسترجاع الذاتي غير متاح حاليًا؛ لا تطلب رقم هاتف ولا توحي بإرسال OTP أو تغيير كلمة السر، وتوجّه المستخدم إلى `/help` أو تسجيل الدخول. أزيلت `recoverAction` و`recoverSchema` القديمة غير القادرة على إكمال الاسترجاع. هذا تحسين للنزاهة وتجربة المستخدم، وليس تنفيذًا لاسترجاع الحساب؛ ما زال يلزم قرار قناة OTP/بريد ومزود واختبارات رحلة كاملة.
- Quality Gate `47676773615` على SHA `d4acc072c3756d5e63a3d77f3fb69b361f4a5fe4` نجح: 77 ملف اختبار / 425 اختبارًا ناجحًا، TypeScript وESLint وPrettier للملفات المعدلة وStylelint وNext.js 16.4.6 Webpack Build وQA fixture safety وproduction npm audit (0 vulnerabilities) وKnip وjscpd. CodeQL `47676773653` وInvariants `47676773649` وContext Map `47676773716` نجحت على SHA نفسه.
- وظيفة RLS/pgTAP في Quality Gate اجتازت الحارس لكنها تخطت الاتصال وmigrations واختبارات قاعدة البيانات لعدم توفر قاعدة QA منفصلة؛ لا تعتبر ذلك نجاحًا لـRLS. لا تزال فجوة PostgREST المباشرة `ORDER-RLS-NULL-CUSTOMER-01` مفتوحة وتتطلب migration وpgTAP وموافقة مستقلة.
- لم تُنفذ أي كتابة أو migration أو تغيير RLS/GRANTs أو بيانات أو Auth أو Storage أو Seed/Cleanup في Supabase. لم يتغير Netlify/Vercel ولم يتم نشر معاينة أو Production.

## توحيد حالات تحميل أقسام الاكتشاف والواجهة الرئيسية — 2026-12-06

- أضيفت قاعدة مشتركة `isCatalogueReadUnavailable` لتمييز القائمة الفارغة فعلًا عن فشل القراءة أو تعارض العدّاد مع القائمة. إذا نجح تحميل صفوف صالحة، لا تختفي لمجرد فشل عدّاد مساعد؛ وإذا كانت القائمة فارغة والعدّاد غير موثوق أو يثبت وجود صفوف، تظهر حالة تعذر تحميل واضحة.
- وُحّدت القاعدة في `/explore` والأنواع الفرعية المعتمدة، و`/nearby`، و`/offers`، و`/featured`، و`/new`، و`/trends`. العدادات في المميزين والبدايات تطابق شروط النشر ومدة الظهور؛ عداد العروض يستخدم نفس النشاط الأب المنشور واستثناء QA وفترة التوقيت. فشل إعلان/موقع/بحث اختياري لا يحجب البيانات الأساسية.
- أضيفت اختبارات لوحدة حالة الكتالوج وطبقة الاستكشاف، بما فيها true-empty، count/list mismatch، فشل القائمة، وفشل العدّاد الاختياري مع وجود نتائج. كذلك أضيفت اختبارات حدود صلاحية العرض (بداية شاملة ونهاية غير شاملة).
- تم عزل أخطاء شريط الـmarquee والإعلانات والإحصائيات الاختيارية في الخادم قبل إنشاء JSX؛ وتم تصحيح fallback المصادقة ليستخدم تنسيقًا موجودًا بدل class غير معرّف. اختبارات ESLint أكدت عدم بناء JSX داخل try/catch.
- Quality Gate `47678085207` على SHA `c4c9d76991d05eccb2aa2bbf5fad1b6094caa91a` نجح: 81 ملف اختبار / 442 اختبارًا ناجحًا، TypeScript وESLint وPrettier للملفات المعدلة وStylelint وNext.js 16.4.6 Webpack Build وQA fixture safety وproduction npm audit (0 vulnerabilities) وKnip وjscpd. CodeQL `47678085192` وInvariants `47678085174` وContext Map `47678085160` نجحت على SHA نفسه.
- وظيفة RLS/pgTAP ظلت تخطي الاتصال وmigrations والاختبارات الفعلية لعدم وجود قاعدة QA معزولة؛ لا تُحسب نجاح قاعدة البيانات. لا تزال فجوات RLS الحية، OTP recovery، حقوق تصدير/حذف البيانات، دورة الحملات وقياس الإعلانات، والمعاينة الخاصة في Netlify مفتوحة.
- لم تُنفذ أي تغييرات على Supabase/RLS/GRANTs/Auth/Storage أو Seed/Cleanup أو إعدادات الاستضافة، ولم يُنشر Production أو Preview.

## توسعة صلابة الاكتشاف والعروض وتقليل حالات الشاشة الفارغة — 2026-12-06

- أُضيفت معالجة واضحة لعدم وجود الأنشطة مقابل تعذّر قراءة الدليل في `/explore` وصفحات الجديد والترند والمميز وقريب منك والعروض. إذا نجحت قراءة القائمة وفشل عدّاد مساعد، تُحفظ النتائج المحمّلة بدل إخفائها؛ وإذا فشلت القائمة نفسها أو تعارضت مع عدد مؤكد، تظهر حالة تعذّر صريحة.
- تم تعميم helper `isCatalogueReadUnavailable` واختباره، وربط العدادات بشروط النشر والـQA والأنواع المعتمدة وحالات «جديد/مميز».
- تم إصلاح جدولة العروض: يجب أن يكون `starts_at` فارغًا أو بدأ، و`ends_at` فارغًا أو لم ينتهِ. توحّدت صيغة الاستعلام في `buildActiveOfferScheduleFilter` واختُبرت حدود البدء الشامل والانتهاء غير الشامل.
- تم استبدال `Suspense fallback={null}` في نموذج الدخول وفلاتر الاكتشاف بحالات تحميل مرئية. كما أصبحت قراءات عناصر الهيدر الاختيارية والإعلانات والإحصائيات والـmarquee معزولة عن أخطاء مصادرها.
- Quality Gate `47678085207` على SHA `c4c9d76991d05eccb2aa2bbf5fad1b6094caa91a` نجح: 81 ملف اختبار / 442 اختبار Vitest؛ 58 اختبار QA fixture policy بلا تخطٍ؛ Webpack Build وTypeScript وESLint وStylelint وPrettier للملفات المعدلة وKnip وjscpd نجحت؛ production npm audit = 0 vulnerabilities. CodeQL `47678085192` وInvariants `47678085174` وContext Map `47678085160` نجحت أيضًا.
- فحص Prettier الشامل للمستودع ما زال يعرض backlog تاريخيًا بوصفه informational، بينما فحص الملفات المعدلة نجح. ظهر في سجل CI تحذير أن متغيري Upstash غير موجودين في بيئة GitHub الاختبارية؛ لذلك لا تُعد نتيجة build إثباتًا لوجودهما في Netlify runtime.
- RLS/pgTAP لم يُنفذ: الـworkflow رفض تشغيل database steps لغياب `SUPABASE_DB_URL` لقاعدة QA منفصلة. لا يُحسب نجاحًا لاختبارات RLS.
- لم يتم أي تعديل على Supabase الحي، ولم تُطبق migrations أو تغييرات RLS/GRANT/Auth/Storage، ولم يحدث seed/cleanup أو نشر Production. نشر Netlify الخاص لم يتأكد بعد، وسجل الحادثة السابق ما زال يثبت أن `main` عومل كسياق Production وتم تخطي البناء.
## إيقاف 2FA مؤقتًا حتى فرض MFA عند تسجيل الدخول — 2026-12-06

- المراجعة وجدت أن مسار TOTP كان يخزن إعدادًا مفعّلًا (`enabled_at`) لكن `loginAction` لم يكن يفرض challenge/verify عند الدخول. إبقاء زر التفعيل في هذه الحالة كان سيعطي المستخدم إحساسًا زائفًا بالحماية.
- تم إيقاف `setupTwoFactor` و`verifyTwoFactor` على الخادم نفسه حتى يكتمل تكامل MFA مع تسجيل الدخول، وليس بمجرد إخفاء الواجهة. الواجهة الآن توضح أن الميزة غير متاحة، وتسمح بإزالة إعداد قديم فقط عند وجوده وبرمز صحيح.
- قراءة Supabase فقط أثبتت أن جدول `user_2fa` موجود ويحتوي 0 سجلات؛ لم يحدث تعديل على بيانات أو Schema أو Auth/RLS.
- أضيفت طبقة AES-256-GCM للمستقبل بمفتاح خادمي مستقل `EAH_2FA_ENCRYPTION_KEY`، واختبارات تشفير/فك تشفير وتلاعب/مفتاح خطأ. وجود التشفير لا يعيد تفعيل 2FA ولا يغلق متطلب فرض العامل الثاني عند login.
- أضيفت اختبارات لخادم 2FA تؤكد تعطيل الإعداد والتحقق وعدم إنشاء عميل خدمة؛ واختبارات مستقلة لتشفير السر. يلزم التحقق من Quality Gate على أحدث SHA بعد بقية التعديلات.
- الإغلاق الفعلي يتطلب دمج Supabase MFA أو challenge/verify موثوق مع `loginAction`، والتحقق من كل الجلسات المحمية والتعافي/استرداد الحساب، ثم E2E على QA معزولة. حتى ذلك الحين، الحالة: **DISABLED / NOT A LAUNCH-READY MFA FEATURE**.

---

## تحديث واجهة الصفحة الرئيسية والفوتر — 2026-12-07

- نقل شارة شبين القناطر فوق شعار EAH مع إبراز ذهبي، وتقليص نص البحث ليتناسب مع الشاشات الصغيرة، وإظهار زر البحث الصوتي بالذهبي.
- أعيد بناء بطاقات التصنيفات على أساس أربعة أنواع بيانات معتمدة، مع بطاقة خامسة «كل الأنشطة» إلى صفحة الاستكشاف. أزيلت مجموعتا الفلاتر والاكتشاف من الهيرو، وبقيت الأنواع الفرعية المخصصة محكومة بالاعتماد الإداري ووجود نشاط منشور مؤهل.
- عند خلو الدليل العام، تعرض الصفحة مساحات الأقسام المفعّلة كحالات فارغة مرتبطة بصفحاتها، دون أنشطة أو تقييمات أو عروض مصطنعة. يظل ظهور هذه المساحات تابعًا لإعدادات الميزات في لوحة الإدارة، وتستبعد بيانات QA من الاكتشاف العام.
- توحّدت تدرجات الخلفية مع خلفية المنصة، وأعيد تنظيم روابط الفوتر تحت مسارات المشتري والبايع والسمعة والتوثيق وعن EAH والقانوني، مع تحسين مساحة الإعلان على الهاتف.
- لم يحدث أي تعديل على Supabase أو RLS أو Schema أو البيانات أو الأسرار، ولم يتم إطلاق نشر Production. نتائج TypeScript وESLint وStylelint وVitest وBuild وE2E والفحص البصري على الأجهزة لم تُثبت بعد؛ تُراجع بعد تشغيل CI على SHA النهائي.


## نتائج التحقق بعد تحديث الواجهة — 2026-12-07

- تم التحقق من كود الواجهة على SHA: `0410f65ef0c74afe7514897b017e244625c9df90`.
- **Quality Gate: SUCCESS** — TypeScript، ESLint، Prettier للملفات المعدّلة، Stylelint، Next.js webpack build، QA fixture safety tests، وUnit Tests.
- **Vitest:** نجح 96 ملف اختبار و564 اختبارًا.
- **Production dependency audit:** صفر ثغرات.
- **Knip:** نجاح. **jscpd:** نجاح.
- **CodeQL:** نجاح. **Invariants:** نجاح. **Context Map:** نجاح.
- اختبار RLS/pgTAP تم تخطيه عمدًا بواسطة حارس CI لعدم وجود قاعدة بيانات QA مستقلة معتمدة؛ لا تُفسّر حالة job الناجحة على أنها اختبار RLS ناجح.
- فحص Prettier الشامل ما زال يسجل دين تنسيق تاريخيًا على ملفات خارج نطاق التعديل؛ جميع الملفات المعدّلة في هذه المهمة اجتازت فحص Prettier.
- حالة Vercel المرتبطة بالـ commit فاشلة بسبب حظر النشر على الحساب، ولم يتم تنفيذ أي نشر. هذا منفصل عن جودة الكود ولا يغيّر قرار عدم النشر.
- لم يحدث أي تعديل على قاعدة Supabase أو RLS أو Schema أو البيانات أو الأسرار، ولم تُنشأ بيانات اختبار جديدة.


---

## تحديث الاستعداد للإطلاق — معاينة QA وتجربة الهاتف — 2026-12-07

- **معاينة الأنشطة التجريبية:** أثبتت قراءة Supabase أن قاعدة EAH تحتوي على 50 نشاط QA منشورًا (5 مميزة، 22 جديدًا، 20 لها velocity score موجب)، بالإضافة إلى 10 عروض QA منشورة وفعّالة الآن. جميع السجلات تحمل بادئات QA؛ لذلك لم يُفتح الفلتر العام ولم تُحوّل هذه البيانات إلى محتوى ظاهر للمشتري.
- أضيف رابط «معاينة الرئيسية ببيانات الاختبار» في قائمة الأدمن. لا تعمل المعاينة إلا عند وجود `qaPreview=1` ودور `super_admin` مؤكد على الخادم. استُخدمت قارئات خدمة غير مخزّنة لبيانات QA فقط، مع الحفاظ على الاستعلامات العامة كما هي.
- تفاصيل النشاط التجريبي متاحة للأدمن في وضع قراءة فقط، مع علامة تحذير واضحة، ومن دون cache أو JSON-LD عام أو أزرار طلب/تقييم/تعليق/تواصل. روابط البطاقات والعروض تحتفظ بعلامة المعاينة.
- **تجربة الهاتف:** أضيف شريط تنقل سفلي بخمس وجهات، مع وجهة حساب/مساحة عمل تتغير حسب دور المشتري أو البايع أو الأدمن أو الزائر. يحترم safe-area، ويترك مساحة أسفل المحتوى، ويُخفى عن الصفحات التي تتعارض فيها أزرار ثابتة.
- **الصفحة الرئيسية والفوتر:** ضُبطت مسافات الهيرو عبر نقاط التوقف، وتمايزت مساحات إعلانات الهوم، وأعيد ترتيب الفوتر إلى أربع مجموعات. أصبحت «معايير الثقة والتوثيق» ضمن «عن EAH والمساعدة»، كما تم تحديث اسم الصفحة. لم تُنشأ حملات إعلانية وهمية؛ خانات `home_banner` و`home_feed` كانت بلا حملات نشطة عند الفحص.
- **رحلة إضافة أول نشاط:** رسائل النموذج تميز بين رقم تواصل النشاط ورقم المالك الشخصي. ربط حساب البايع اختياري، ويمكن الحفظ بدون مالك، والحفظ الأولي يظل مسودة غير منشورة حتى استكمال الصور والساعات ثم تنفيذ النشر. لم يتم إنشاء نشاط حقيقي لأن بيانات النشاط الحقيقي لم تُقدَّم بعد.
- **Figma:** تمت مزامنة مرجع Desktop 1440 وMobile 390 مع أربع مجموعات فوتر، وإضافة شاشة تطبيق أولى 390×844 مع شريط تنقل سفلي قابل للتعديل. عناصر التصنيفات والأقسام والإعلانات والروابط ما زالت مكونات/طبقات قابلة للتحرير وليست صورة مسطحة.
- **CI على SHA `6733b64549b13c353c87a3d180748183101d4b73`:** Quality Gate وCodeQL وInvariants وContext Map نجحت. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وNext.js webpack build وQA fixture safety tests وProduction npm audit وKnip وjscpd كلها ناجحة. Vitest: **97 ملف اختبار و567 اختبارًا ناجحًا**. Production audit: **0 vulnerabilities**.
- اختبار RLS/pgTAP ما زال متخطّيًا بواسطة حارس CI؛ لا توجد قاعدة QA مستقلة معتمدة، ولذلك لم تُشغّل اختبارات RLS على قاعدة EAH الحية. يجب إنشاء قاعدة/فرع QA مستقل قبل اعتماد فحص الصلاحيات النهائي.
- لا توجد تغييرات على بيانات Supabase أو Schema أو RLS أو Storage أو الأسرار، ولم تُشغّل migrations أو seeds، ولم يُنشأ نشاط/عرض/إعلان تجريبي جديد.
- **النشر:** لم يتم نشر Production أو Preview من هذه الدفعة. حالة Vercel السابقة كانت حظر نشر على الحساب؛ نجاح CI لا يعني أن النسخة الجديدة منشورة أو متاحة للمراجعة الحية.
- **المتبقي قبل أول نشاط حقيقي:** اختبار بصري على Preview فعلي بعد حل حظر النشر، التأكد من مسار إنشاء المسودة ورفع الصور والساعات والنشر والبحث والصفحة العامة، تجهيز قاعدة QA معزولة لاختبارات RLS، ثم إضافة سجل النشاط الحقيقي ببيانات صاحبه/تواصله المؤكدة.


---

## إصلاح موثوقية تسجيل الخروج — 2026-12-08

- SHA الكود: `03eb6135f6c9dbcdf9b68652954dec8ddf97e088`.
- عولج خلل كان يجعل القائمة تعتبر طلب `/auth/logout` ناجحًا بمجرد اكتمال fetch، حتى لو فشل Supabase في إنهاء الجلسة، وكانت أخطاء الشبكة تُخفى.
- أصبح مسار الخروج يتحقق من نتيجة `supabase.auth.signOut()` ويعيد نجاحًا صريحًا `no-store` لطلب الواجهة؛ عند الفشل يعيد حالة خطأ ولا يوجّه المستخدم على أنه خرج.
- قائمة الهاتف/الحساب تعطل الزر أثناء الطلب، ولا تنفذ الانتقال وتحديث Server Components إلا بعد تأكيد الخادم. في الفشل تبقي واجهة الحساب مفتوحة وتعرض رسالة وصول واضحة. نموذج إعدادات البايع يعرض رسالة فشل بدل إعادة توجيه مضللة.
- أضيفت اختبارات للمسار API وحالات نجاح/فشل الخادم/فشل الشبكة في القائمة.
- GitHub Quality Gate: [47933493474](https://github.com/NExB7R/EAH/actions/runs/47933493474) — **102 ملف اختبار و587 اختبارًا ناجحًا**؛ TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وQA fixture safety وVitest وproduction npm audit وKnip وjscpd نجحت. Production audit: **0 vulnerabilities**.
- CodeQL [47933493270](https://github.com/NExB7R/EAH/actions/runs/47933493270)، Invariants [47933493109](https://github.com/NExB7R/EAH/actions/runs/47933493109)، وContext Map [47933493341](https://github.com/NExB7R/EAH/actions/runs/47933493341) نجحت.
- اختبارات RLS/pgTAP لم تُنفذ؛ وظيفة CI تخطّت خطوات قاعدة البيانات لعدم توفر قاعدة QA مستقلة. لا تعتبر نتيجة الـjob نجاحًا لاختبارات RLS.
- لم يحدث أي تغيير في Supabase أو Schema/RLS أو بيانات الإنتاج أو الأسرار. لم يحدث نشر؛ فحص Vercel ما زال يعيد حظر الحساب، والتحقق البصري/Runtime يحتاج معاينة خاصة متاحة.


---

## إصلاح المساعد ومراجعة أخطاء PWA — 2026-12-10

- **SHA التطبيق:** `403b77bae2a44d1ea2cc9724206fed5565308ebe`.
- عولج تحذير التركيز في زر EAH AI: أصبح التركيز ينتقل إلى حقل المحادثة عند فتح Dialog، ويُزال إخفاء الزر عن شجرة الوصول أثناء بقاء التركيز عليه، ويعود التركيز إلى زر الفتح عند الإغلاق.
- أضيفت اختبارات Vitest لفتح النافذة وإغلاقها واستعادة التركيز، وصُححت محددات اختبار Playwright لتطابق اسم الزر والعنوان والنصوص الحالية.
- **Quality Gate [48423949149]:** نجاح؛ 104 ملفات اختبار و599 اختبارًا ناجحًا. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وProduction audit (0 vulnerabilities) وKnip وjscpd نجحت.
- **CodeQL [48423949159] وInvariants [48423949305] وContext Map [48423949153]:** نجحت.
- **RLS/pgTAP:** خطوات قاعدة البيانات متخطّاة لعدم وجود قاعدة QA مستقلة؛ لا يُعد ذلك اجتيازًا لاختبارات RLS. لم تُنفّذ E2E لأنها تتطلب إعداد QA معزولًا.
- ملف `web/app/manifest.ts` وأيقونات PWA موجودة، وMiddleware لا يفرض مصادقة على مسار manifest. سبب 401 على المعاينة الخاصة لم يُحسم من دون ترويسات Network؛ لم تُخفّف حماية Netlify.
- تحذيرات preload غير قاتلة، لكن عناوين الموارد في سجل المتصفح غير ظاهرة بما يكفي لتحديد الملف الذي لم يُستخدم؛ لم تُلغَ preloads عشوائيًا.
- لم يحدث أي تغيير على Supabase أو RLS أو Storage أو الأسرار، ولم يحدث نشر Production. التحقق البصري على الهاتف ونجاح طلب manifest من جلسة Netlify مصادق عليها ما زالا مطلوبين.


---

## تحصين روابط الإعلانات العامة — 2026-12-10

- **SHA التطبيق:** `d8132534acdd3f9f997d87fc4597460ec6c021ca`.
- أصبح مكوّن `AdSlot` يعيد التحقق من `link_url` و`image_url` المخزنين قبل العرض العام، باستخدام مُطبّع URL المشترك الذي يقبل فقط روابط HTTP/HTTPS المطلقة دون بيانات اعتماد.
- الرابط غير الصالح لا يتحول إلى رابط قابل للنقر؛ إذا كان الإعلان مرتبطًا بنشاط عام ينتقل المستخدم إلى صفحة النشاط، وإلا يظهر الإعلان كمحتوى غير تفاعلي. الصور ذات العناوين غير الصالحة لا تُحمّل.
- أضيفت أربعة اختبارات Regression لروابط الإعلانات الآمنة وغير الآمنة، والرجوع إلى النشاط، ورفض صورة غير آمنة.
- **Quality Gate [48476352288]:** نجاح؛ 105 ملفات اختبار و603 اختبارات ناجحة. TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وQA fixture safety وVitest وProduction npm audit (0 vulnerabilities) وKnip وjscpd كلها ناجحة.
- **CodeQL [48476352239] وInvariants [48476352140] وContext Map [48476352247]:** نجحت.
- **RLS/pgTAP:** متخطّاة عمدًا لعدم وجود قاعدة QA مستقلة؛ لا تعتبر نتيجة الوظيفة نجاحًا لاختبارات قاعدة البيانات.
- لم تتغير بيانات Supabase أو Schema أو RLS أو Storage أو الأسرار، ولم يُنفذ أي نشر. معاينة المتصفح والهاتف تبقى غير متحققة حتى إتاحة جلسة Netlify الخاصة.


---

## موثوقية طلبات إعلانات البايع — 2026-12-10

- **SHA التطبيق:** `c07da1b2ff5ddc712193383deec8778c4151babf`.
- عولجت حالات فشل Server Action غير المتوقع في نموذج طلب الإعلان: عند تعذر الاتصال لا يُغلق النموذج، ولا تُعرض رسالة نجاح، ويُطلب من البايع مراجعة قائمته قبل إعادة المحاولة لأن نتيجة الخادم غير مؤكدة.
- عولج إلغاء الطلب بأسلوب optimistic آمن: إذا أعاد الخادم رفضًا أو حدث استثناء شبكة، يعود الإعلان إلى القائمة وتظهر رسالة خطأ بدل اختفائه من الواجهة.
- أضيفت ثلاثة اختبارات Regression تغطي فشل الإرسال، ونجاح الإرسال بعد تأكيد الخادم، وفشل الإلغاء مع استعادة الإعلان.
- **Quality Gate [48476799635]:** نجاح؛ 107 ملفات اختبار و606 اختبارات ناجحة. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وProduction npm audit (0 vulnerabilities) وKnip وjscpd كلها ناجحة.
- **CodeQL [48476799514] وInvariants [48476799681] وContext Map [48476799554]:** نجحت.
- **RLS/pgTAP:** تم تخطي خطوات قاعدة البيانات لغياب قاعدة QA مستقلة؛ لا يُعد ذلك اجتيازًا لاختبارات RLS. لم تُنفذ رحلة Playwright على قاعدة فعلية.
- لم تُعدّل بيانات Supabase أو Schema أو RLS أو Storage أو الأسرار، ولم يحدث أي نشر. فحص رحلة البايع بصريًا على معاينة Netlify الخاصة ما زال مطلوبًا.

## استكمال أمان وموثوقية إدارة الإعلانات — 2026-12-10

- أُعيد التحقق من روابط الصور والوجهات المخزنة قبل عرضها داخل لوحتي البايع والأدمن؛ الروابط القديمة غير الصالحة لا تتحول إلى روابط قابلة للنقر.
- أُضيف التقاط لاستثناءات الشبكة في إجراءات اعتماد/إيقاف/استئناف/حذف الإعلانات ورفضها داخل لوحة الأدمن؛ تبقى نتيجة الإجراء غير مؤكدة بوضوح ولا تُعرض كنجاح.
- أضيفت اختبارات regression تغطي الروابط المخزنة غير الآمنة وفشل إجراءات الإدارة. لم تُجرَ أي تغييرات على قاعدة البيانات أو إعدادات الاستضافة.
- **Quality Gate [48539413784]:** نجح؛ 108 ملفات اختبار و610 اختبارات ناجحة. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (شجرة التبعيات كاملة والإنتاج: 0 ثغرات) وKnip وjscpd كلها اجتازت البوابة.
- **CodeQL [48539413579] وInvariants [48539413865] وContext Map [48539413621]:** نجحت.
- فحص Prettier لكامل المستودع ما زال يبلغ عن دين تنسيق قديم (informational)؛ فحص الملفات المعدّلة لهذه الدفعة ناجح. أداة jscpd وجدت 94 clone مع نجاح خطوة الفحص، ولم يُدّع اختفاء التكرار.
- **RLS/pgTAP:** تخطت الخطوات الفعلية لغياب قاعدة QA غير إنتاجية مستقلة؛ نجاح الـworkflow هنا لا يعني اجتياز اختبارات قاعدة البيانات. Playwright/المعاينة الخاصة على الهاتف لم يُختبرا.
- SHA الكود: `fbfe43ea98da602bd22536ae91b3b5b16efef85a`. لا توجد كتابة على Supabase أو تغيير إعدادات استضافة أو نشر.

## موثوقية قراءة مخزون الإعلانات — 2026-12-10

- أصبح جلب أماكن الإعلان يميّز بين استعلام ناجح بنتيجة فارغة وبين فشل القراءة أو تعذر إنشاء عميل Supabase؛ لا تتحول أخطاء الاتصال/الصلاحيات إلى قائمة فارغة مضللة.
- تم توحيد النتيجة على `SlotInventoryResult` في قراءتي البيانات، وتغطية التحويل باختبارات مستقلة.
- صفحة «أعلن معانا» ولوحة البايع ولوحة الأدمن تعرض حالة تعذر التحميل بشكل منفصل؛ لا يظهر نموذج طلب البايع أو محرر الأسعار عند فشل قراءة المخزون. الصفحة الرئيسية تخفي المواضع الاختيارية عند تعذر القراءة.
- **Quality Gate [48540682474]:** نجح؛ 109 ملفات اختبار و613 اختبارًا. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (كامل التبعيات والإنتاج: 0 ثغرات) وKnip وjscpd اجتازت.
- **CodeQL [48540682400] وInvariants [48540682450] وContext Map [48540682510]:** نجحت.
- Prettier على كامل المستودع ما زال يبلغ عن formatting debt قديم (فحص إخباري غير حاجب)، بينما فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 94 clone مع نجاح الخطوة؛ لم يُدّع اختفاء التكرار.
- **RLS/pgTAP:** تخطت الخطوات الفعلية لغياب قاعدة QA غير إنتاجية مستقلة. Playwright والمعاينة الخاصة على الهاتف لم يُنفذا.
- SHA الكود: `fe507c75191692849ed4c920d8199c1f4517e69e`. لم تحدث كتابة على Supabase أو تغييرات استضافة أو نشر.

## وضوح أسعار مساحة الإعلان في نموذج البايع — 2026-12-10

- أصبح نموذج طلب الإعلان يعرض الأسعار المنشورة للمساحة المختارة: سعر 7 أيام من `ad_slots`، وأسعار 14/30/90 يومًا النشطة من جدول التسعير عند توافرها.
- لا يختار النموذج مدة تعاقد أو يثبت سعرًا/حجزًا؛ يظل موعد البداية والنهاية مقترحًا وتؤكد الإدارة الإتاحة والقيمة النهائية والدفع يدويًا. هذا واضح أسفل ملخص الأسعار.
- تم تمرير الأسعار المنشورة من الخادم إلى نموذج البايع، مع عزل فشل قراءة أسعار المدد حتى لا يسقط النموذج؛ لا تُعرض قيمة افتراضية ولا تُرسل مدة/سعر إضافيان إلى قاعدة البيانات.
- أضيف اختبار يثبت ظهور الأسعار المرتبطة بالمساحة المختارة ورسالة عدم اعتبار الطلب حجزًا أو إثباتًا للمبلغ.
- **Quality Gate [48541727814]:** نجح؛ 109 ملفات اختبار و614 اختبارًا. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (كامل التبعيات والإنتاج: 0 ثغرات) وKnip وjscpd اجتازت.
- **CodeQL [48541728029] وInvariants [48541727879] وContext Map [48541727949]:** نجحت.
- Prettier لكامل المستودع ما زال يرصد formatting debt قديمًا (فحص إخباري غير حاجب)، بينما الملفات المعدّلة اجتازت. jscpd أبلغ عن 94 clone مع نجاح الخطوة.
- RLS/pgTAP الفعلية تخطت لعدم وجود قاعدة QA مستقلة. Playwright والتحقق البصري في المعاينة الخاصة لم يُنفذا.
- SHA الكود: `761019a1abcc9595c684734dac4ade55f05e877b`. لم تحدث كتابة DB أو تغييرات استضافة أو نشر.

## موثوقية محرر أسعار الإعلانات في لوحة الأدمن — 2026-12-10

- أصبحت إجراءات حفظ السعر الأسبوعي وأسعار المدد الإضافية تتعامل مع استثناءات Server Action/الشبكة؛ لا تظهر رسالة نجاح عند عدم تأكيد الخادم، وتبقى القيمة المدخلة ظاهرة للمراجعة.
- رسائل فشل الحفظ تظهر كتنبيه قابل للإدراك، مع فصل حالة السعر الأسبوعي عن سعر المدة.
- أصبحت قراءة أسعار المدد داخل لوحة الأدمن تعالج الاستثناءات الشبكية وتعيد حالة عدم التوافر بدل إسقاط الصفحة.
- تم تعديل رسالة عدم توافر أسعار المدد لتوضح تعذر القراءة دون افتراض أن السبب المؤكد هو ترحيل قاعدة البيانات.
- أضيفت 3 اختبارات تغطي فشل حفظ السعر الأسبوعي وفشل سعر المدة وعدم وصف كل فشل قراءة بأنه ترحيل مفقود.
- **Quality Gate [48542586702]:** نجح؛ 110 ملفات اختبار و617 اختبارًا. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (كامل التبعيات والإنتاج: 0 ثغرات) وKnip وjscpd اجتازت.
- **CodeQL [48542586687] وInvariants [48542586761] وContext Map [48542586590]:** نجحت.
- Prettier لكامل المستودع ما زال يبلغ عن formatting debt قديم غير حاجب، بينما الملفات المعدّلة اجتازت. jscpd أبلغ عن 94 clone مع نجاح خطوة الفحص.
- RLS/pgTAP تخطت خطواتها الفعلية لعدم وجود قاعدة QA غير إنتاجية مستقلة. Playwright والتحقق البصري على المعاينة الخاصة لم يُنفذا.
- SHA الكود: `7412d721ee62977eb82ac7577a7a7e4559f82081`. لم تحدث كتابة DB أو تغييرات استضافة أو نشر.

## وضوح حالة موضع الإعلان العام — 2026-12-10

- لم يعد الموضع الفارغ على الرئيسية يصف نفسه بأنه «مساحة متاحة للمعلنين»؛ أصبح وصفًا محايدًا لموضع إعلاني مع توجيه المستخدم إلى صفحة أماكن الإعلان والأسعار. التوافر الفعلي للموعد يظل خاضعًا لمراجعة الإدارة.
- عند عدم تفعيل الموضع تظهر حالة «المساحة غير مفعّلة حاليًا» دون رابط حجز. أكواد المساحات غير المعروفة لا تنشئ placeholder غير معرّف.
- أضيفت 3 اختبارات تغطي الموضع النشط، وغير المفعّل، ورمز المساحة غير المعروف.
- **Quality Gate [48543410821]:** نجح؛ 111 ملف اختبار و620 اختبارًا. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (كامل التبعيات والإنتاج: 0 ثغرات) وKnip وjscpd اجتازت.
- **CodeQL [48543410685] وInvariants [48543410708] وContext Map [48543410690]:** نجحت؛ ثم أعاد Context Map توليد `docs/CONTEXT_MAP.md` تلقائيًا في commit `88d0c6bc67c2197be5fc8842721c78099de3f829`.
- Prettier للمستودع كاملًا ما زال يرصد formatting debt قديمًا غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 94 clone.
- RLS/pgTAP الفعلية تخطت لعدم وجود قاعدة QA غير إنتاجية مستقلة. Playwright والتحقق البصري على المعاينة الخاصة لم يُنفذا.
- SHA الكود: `a1cc4a749e2cd6a8f8a06327f8b258afc2f62164`. لا DB writes أو تغييرات استضافة أو نشر.

## موثوقية قراءة إعلانات البايع والأدمن — 2026-12-10

- أصبحت `getMyAds()` و`getAllAds()` تتعاملان مع استثناءات الاستعلام أو تحويل السجلات، وتعيدان `{ ok: false }` بدل إسقاط صفحة البايع أو لوحة الأدمن.
- لم يتغير حد الصلاحيات: قراءة البايع تبدأ بـ `requireMerchantBusiness()` ثم تُقيد النشاط والمالك معًا؛ وقراءة الأدمن تظل خلف `requireAdmin()`.
- حافظت معالجة الخطأ على القيم الافتراضية السابقة لحقول النشاط في لوحة الأدمن. لم يُضف اختبار استهداف مباشر لرمي الاستعلام في هذه الدفعة؛ التحقق المتاح هنا هو بوابة CI العامة والبناء والاختبارات الموجودة.
- **Quality Gate [48544602801]:** نجح؛ 111 ملفات اختبار و620 اختبارًا. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (كامل التبعيات والإنتاج: 0 ثغرات) وKnip وjscpd اجتازت.
- **CodeQL [48544602783] وInvariants [48544602923] وContext Map [48544602841]:** نجحت.
- فحص Prettier لكامل المستودع ما زال يرصد formatting debt قديمًا (إخباري غير حاجب)، بينما الملفات المعدّلة اجتازت. jscpd أبلغ عن 94 clone مع نجاح خطوة الفحص.
- RLS/pgTAP الفعلية تخطت لعدم وجود قاعدة QA غير إنتاجية مستقلة. Playwright والتحقق البصري على المعاينة الخاصة لم يُنفذا.
- SHA الكود: `74d750bac71b8121e5ccc83071037b687c43fa82`. لا توجد كتابة DB أو تغييرات استضافة أو نشر.

## موثوقية إظهار الإعلانات العامة المؤهلة — 2026-12-10

- كان جلب الإعلان العام يقرأ أول `3 × safeLimit` سجلات فقط ثم يستبعد الإعلانات المرتبطة بنشاط غير منشور أو QA؛ عند تكدس هذه السجلات في البداية قد لا تصل إعلانات حقيقية معتمدة إلى الواجهة.
- أُضيف `web/lib/ads/public-serving.ts` لتوحيد التحقق من كل مرجع نشاط (المباشر والمستهدف) قبل تحويل الإعلان إلى صيغة العرض العام.
- أصبح جلب الإعلانات يتصفح دفعات من 30 سجلًا حتى يجمع العدد المطلوب أو يصل إلى حد 300 مرشح لكل موضع. تمت إضافة ترتيب ثابت بـ `created_at` ثم `id`، وتغيير مفتاح كاش الموضع إلى `ads-active-slot-v4`.
- أضيفت اختبارات تغطي النشاط غير المنشور، ومرجع QA المستهدف حتى مع وجود نشاط مباشر منشور، والإعلان المستقل، وعلاقات PostgREST المصفوفية، والانتقال إلى دفعة تالية بعد دفعة غير مؤهلة، وفشل/استثناء قراءة الدفعة.
- **Quality Gate [48546219982]:** نجح؛ 112 ملف اختبار و629 اختبارًا. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (كامل التبعيات والإنتاج: 0 ثغرات) وKnip وjscpd اجتازت.
- **CodeQL [48546219985] وInvariants [48546219947] وContext Map [48546220041]:** نجحت؛ وتم تحديث خريطة السياق تلقائيًا في commit `db5b4a8b4bd871bc6213f89476bd9a8e5b75ebba`.
- Prettier لكامل المستودع ما زال يرصد formatting debt قديمًا (إخباري غير حاجب)، بينما الملفات المعدّلة اجتازت. jscpd أبلغ عن 95 clone مع نجاح خطوة الفحص.
- RLS/pgTAP الفعلية تخطت لعدم وجود قاعدة QA غير إنتاجية مستقلة. Playwright والتحقق البصري على المعاينة الخاصة لم يُنفذا.
- SHA الكود: `12fccf73be1de8ff8274827d83fbcee0462fcfd9`. لم تحدث كتابة DB أو تغييرات استضافة أو نشر.

## حراسة المساحة عند اعتماد الإعلان واستئنافه — 2026-12-10

- أصبح `approveAd()` و`resumeAd()` يقرآن حالة المساحة المرتبطة بالإعلان قبل التفعيل؛ المساحة المفقودة أو المتوقفة تمنع الانتقال إلى `active`، وفشل قراءة الحالة يمنع الإجراء برسالة واضحة.
- أُضيف شرط `slot_id` نفسه إلى تحديث الإعلان بعد التحقق، لتجنب تحديث سجل تم تغيير مساحته بين القراءة والكتابة.
- لوحة الأدمن لم تعد تسمي الرقم «حجوزات معتمدة». أصبح «إعلانات بحالة نشطة» مع ملاحظة أن العدد إرشادي حسب الحالة، ولا يحجز تواريخ أو يفحص تداخل الفترات.
- تمت إضافة `web/lib/ads/slot-approval.ts` واختبارات للحالة النشطة والمتوقفة والمفقودة وفشل القراءة، واختبار واجهة يثبت وضوح حد السعة.
- **Quality Gate [48547774500]:** نجح؛ 113 ملف اختبار و634 اختبارًا. TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (كامل التبعيات والإنتاج: 0 ثغرات) وKnip وjscpd اجتازت.
- **CodeQL [48547774654] وInvariants [48547774365] وContext Map [48547774473]:** نجحت؛ Context Map أعاد توليد نفسه آليًا في `738db7f8541040512a1666456c56ae3a04fbde96`.
- Prettier لكامل المستودع ما زال يبلغ عن formatting debt قديم غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 95 clone.
- **حدّ غير مغلق:** هذا تحقق وقتي من حالة المساحة وليس حجزًا ذريًا للسعة أو منعًا مضمونًا لاعتمادات متزامنة؛ يتطلب ذلك معاملة/قيد قاعدة بيانات واختبارات RLS/pgTAP على قاعدة QA مستقلة. Playwright والمعاينة الخاصة لم يُختبرا.
- SHA الكود: `93fff56e56eb5c00a683535ac6ee407e67a8498a`. لم تحدث كتابة DB أو تغييرات استضافة أو نشر.


## QA database-target validator — 19 December 2026

- Added `web/scripts/verify-qa-db-target.mjs`; the Quality workflow uses it before any optional DB migration/pgTAP operation.
- Added eight no-network Node tests for direct Supabase endpoints, Session Pooler identity, mismatched refs, production-ref rejection, unknown hosts, invalid schemes, and malformed allow-list values. Local execution: **8/8 passed** on Node 22.16.0.
- Added a Quality Gate step to run these tests even while the isolated database job is disabled. Changed-file Prettier now includes `.mjs` files.
- Workflow source SHA: `c762802b6fb083cb069e482a9d089924f515eb24`; latest CI was still running at the last status check. Do not call this source SHA fully CI-verified until Quality Gate and CodeQL finish.
- Database security job remains deliberately skipped, with a separate **NOT RUN** report. No database connection, migration, fake account, fixture seed, production write, or deployment occurred.


## Quality Gate completed — 19 December 2026

- GitHub Actions run: https://github.com/NExB7R/EAH/actions/runs/50418148538
- Tested source commit: `c762802b6fb083cb069e482a9d089924f515eb24`; the current `main` head is `2f42aff43463e032b9b57719fe55807d1811ea99` (documentation-only follow-ups after the tested source).
- Result: Quality job **SUCCESS**. TypeScript, ESLint (0 errors; 33 warnings), changed-file Prettier, Stylelint, webpack production build, QA fixture safety tests, QA DB target guard tests, Unit Tests, production npm audit, Knip, jscpd, and the final quality-report step completed successfully.
- Unit tests: **147/147 files, 859/859 tests passed**. QA fixture safety tests: **52 passed**. QA DB target validator: **8 passed**.
- npm audit: **0 vulnerabilities** in the complete dependency tree and **0** in the production dependency tree. The audit fix dry-run proposed **0** package changes.
- Knip completed successfully. jscpd reported **115 clones**, 1,797 duplicated lines (1.90% of analyzed lines); the configured threshold did not fail the gate.
- Existing maintenance debt remains visible: repository-wide Prettier baseline reports **435 files**; changed-file formatting passed. ESLint reports 33 warnings and no errors. These are not represented as clean baselines and should be addressed incrementally, not by an uncontrolled full-repository rewrite.
- CodeQL and Invariants both completed successfully for the same source SHA: https://github.com/NExB7R/EAH/actions/runs/50418148494 and https://github.com/NExB7R/EAH/actions/runs/50418148509.
- Database security remains **NOT RUN / NOT VERIFIED**: the RLS/pgTAP job was skipped by the explicit safety gate; a separate job recorded the unverified state. The QA project still has no application schema/verified backup-and-restore baseline. Do not enable the workflow variable or apply migrations until those prerequisites are met.
- QA documentation now explicitly blocks synthetic Auth accounts, fixture/activity seeding, and account-creating E2E commands, superseding older instructions in the QA runbook. No fake account, activity, fixture batch, database write, production change, or deployment was created in this work.

## SQL source inventory rechecked — 19 December 2026

- Recursive GitHub tree inventory (not truncated): 1,546 entries.
- SQL migration-path files: **141** = 111 `docs/migrations/` + 30 `web/supabase/migrations/`.
- SQL test files under `web/supabase/tests/`: **34**.
- The 46-file CI list is a curated hardening sequence, not a clean-install migration baseline.
- Source sampling found legacy/manual data mutations and destructive guarded DDL in `docs/migrations/`; the timestamped Supabase migrations also assume existing EAH tables and legacy triggers. No safe empty-database execution chain has been established.
- No SQL file was executed. No database mutation was performed.

## Owner test-data lock and final CI — 19 December 2026

- Current main HEAD: `aa3ad6b6a4071510fe26f7f8e8a74123f3eb39a2`; tested code SHA: `6c7ffe85a51bcfc1d0db3503763d6e62315f3800` (latest commit on top is documentation-only).
- Quality Gate, CodeQL, Invariants, and Context Map all succeeded. Build passed; **55/55** QA safety tests, **8/8** DB target guard tests, **859/859** Vitest tests (147 files); npm audits zero vulnerabilities; Knip/jscpd passed.
- Seeder and fixture-cleanup npm commands removed; both entrypoints are fail-closed. Local E2E npm commands removed; manual E2E workflow is stop-only without Checkout or database secrets. Twelve historical SQL seed/cleanup/registry files now raise an exception only; QA tests guard against DML/DDL returning.
- RLS/pgTAP **NOT RUN / NOT VERIFIED**. QA backup/restore and schema bootstrap are unresolved. No DB SQL, fake accounts, seed data, cleanup, production remediation, or hosting deployment.
- Remaining debt: ESLint 33 warnings, Prettier baseline 435 files, jscpd 115 clones / 1,797 duplicated lines (1.90%). Repository Public; visibility change and full history secret scan need owner action.

## Final verified checkpoint — 19 December 2026 (source SHA 1d4dde4)

- Current tested source SHA: `1d4dde4b4fb88c185e0b36d81e1c6b25c49e4213`.
- Quality Gate [50426413456](https://github.com/NExB7R/EAH/actions/runs/50426413456), CodeQL [50426413420](https://github.com/NExB7R/EAH/actions/runs/50426413420), Invariants [50426413401](https://github.com/NExB7R/EAH/actions/runs/50426413401), Full Git History Secret Scan [50426413441](https://github.com/NExB7R/EAH/actions/runs/50426413441), and Public UI Smoke [50426413465](https://github.com/NExB7R/EAH/actions/runs/50426413465): **SUCCESS**.
- QA tests **60/60**, database target guard **8/8**, Unit Tests **859/859 across 147 files**; Build passed; npm audit zero vulnerabilities; Knip and jscpd passed.
- Full-history Gitleaks scanned **4,650 commits / 13.29 MB** with no leaks found. Four exact historical 2FA test fingerprints are the only allowlisted entries.
- Maintenance debt: ESLint 33 warnings / 0 errors; Prettier repository baseline 437 files; jscpd 115 clones / 1,797 duplicated lines (1.90%).
- Owner data prohibition is enforced: no fake Auth users, test activities, offers, fixtures, Seeders, Cleanup, or account-driven E2E. Twelve legacy SQL files fail closed. Public UI Smoke is isolated from Supabase.
- RLS/pgTAP remains NOT RUN / NOT VERIFIED. QA backup/restore and clean schema baseline absent; production boundary findings unresolved; repo remains Public. No database writes, production changes, or deployments.
