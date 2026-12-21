## Latest checkpoint — 21 December 2026

## Final verification checkpoint — 21 December 2026 (owner terminal + CI)

- Owner terminal successfully fetched origin and fast-forwarded local `main) from `ed2206cc` to `a53a95d7`; final local status was clean and exactly synchronized with `origin/main`.
- Follow-up documentation-only main commit: `c70351002bf94015641e4c1ea6d2d099a69df6ed`. Full Git History Secret Scan [50708342691](https://github.com/NExB7R/EAH/actions/runs/50708342691): **SUCCESS**.
- Draft PR #72 latest checked head: `fb7a97ebe8ecb241a91c27f15d6d54dbeef3b14b`. Quality Gate [50705732238](https://github.com/NExB7R/EAH/actions/runs/50705732238), CodeQL [50705732205](https://github.com/NExB7R/EAH/actions/runs/50705732205), and Invariants [50705732298](https://github.com/NExB7R/EAH/actions/runs/50705732298): **SUCCESS**.
- Quality Gate: **147 test files / 861 tests passed**, TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack Build, production npm audit (**0 vulnerabilities**), Knip and jscpd passed. The repository-wide Prettier baseline reported 439 legacy files as informational debt; its step succeeded and changed-file formatting remained blocking/clean.
- Database security / RLS and pgTAP jobs are **SKIPPED / NOT RUN**. They are not a database pass.
- The user has since synced local main to `a53a95d7`; another documentation commit may require one final `git pull --ff-only origin main` after this checkpoint.


## Vercel legacy deployment and alias recheck — 21 December 2026

- The current project API reports `live=false` and SSO protection enabled for `all_except_custom_domains`.
- No Preview deployments are returned for the project.
- One old deployment still exists with target `production`: deployment ID `dpl_BQXxyVzXpPFKDusQYAR2krW5mU8e`, source branch `main`, SHA `62e152d3a1d834416a4a307a279a9403298fb18f`, created **14 November 2026**, state READY.
- Three non-deleted aliases currently point to that old deployment: `eah-sq.vercel.app`, `eah-eah-74a0.vercel.app`, and `eah-git-main-eah-74a0.vercel.app`. The project API says SSO protects all deployment types except custom domains; access was not separately tested. An old share-link bypass on `eah-sq.vercel.app` has an expiry timestamp in November and is not current.
- The Vercel project API's `live=false` flag is not proof that the old deployment or aliases were deleted. Do not state that no Production deployment exists; state that no new Production deployment has been created and the only listed current Production target is stale and SSO-protected by project configuration.
- The alias inventory also includes three older Dependabot/hotfix branch alias records. Do not delete aliases or deployments during pre-launch preparation without owner approval and a clear retention need.
- This check was read-only. No deployment, alias, SSO, password, domain, DNS, or project setting was changed.


## Verified local main synchronization — 21 December 2026

The owner ran the following terminal sequence successfully: `git fetch origin --prune`, `git status -sb`, `git pull --ff-only origin main`, final status and last commit inspection.

- Before pull: local `main) and refreshed `origin/main` showed `behind 112`; the working tree was clean.
- `git pull --ff-only origin main` completed as a fast-forward from `ed2206cc68f0af3908319050600162565abc6cee` to `a53a95d78b671fc69fce240f2a2610a9dc1d60d7`.
- The final status was `## main...origin/main` (no ahead/behind marker), and `git log -1 --oneline` returned `a53a95d7 [skip netlify] docs: record Vercel preview-only hold and sync status`.
- Git updated 30 files (2,553 insertions / 230 deletions) and fetched remote branch references. No merge conflict or local modification is shown.
- This confirms the local checkout is synchronized to the remote main commit at the time of the command. It does not prove a build or database test; it is a Git synchronization result only.

# Current session checkpoint — 21 December 2026

Read first: [the Vercel Preview setup/status](./operations/VERCEL_PREVIEW_SETUP_2026-12-16.md), [the hosting policy](./operations/HOSTING_POLICY.md), then the project instructions in `AGENTS.md`.

- Vercel team is already Hobby/free. The project has no Preview deployments; its latest Production deployment is old (14 November 2026).
- `web/vercel.json` disables Git deployments globally. Do not remove this protection until a compliant private Preview route has been approved.
- Vercel Hobby terms are personal/non-commercial only. EAH has commercial intent. Written Vercel confirmation or a suitable paid plan is needed before deploying the app.
- Preview has QA public Supabase variables and exact project-ref allow-list; the QA Service Role key is missing. Production Service Role must never be copied to Preview. Verify all third-party Preview credentials separately.
- QA database auth still fails with PostgreSQL 28P01; backup/restore and clean schema baseline are not verified. No database changes.
- Local terminal reports SHA `ed2206cc`; GitHub remote main is `a38d9a7`, 111 commits ahead. Fetch and fast-forward safely; do not reset or force push.
- No Vercel deploy, billing/plan change, env/secret edit, domain/DNS change or database write was performed.

## Latest verified handoff checkpoint — 19 December 2026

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

## Current Vercel-first Preview status — 16 December 2026

- Vercel is the owner's intended primary private Preview; Netlify is temporary fallback. Team remains Hobby; no commercial EAH Preview until Pro/Enterprise is active and the owner explicitly authorizes one private deployment.
- Production Supabase URL/publishable/Service Role/site URL are Production-only. Preview public URL/publishable key/allow-list point to eah-qa. QA Service Role key still needs owner setup directly in Vercel Preview scope; build rejects Preview without it.
- Source rejects Preview if Supabase URL/ref differ from the approved QA project, dynamically aligns CSP, Next image and Service Worker hosts with QA, restricts Server Actions to the Preview host, sets canonical URL from VERCEL_URL, marks noindex and gates QA fixture preview to the exact host/ref.
- Business-image uploads retain 5 MiB source selection, compress larger images to WebP <=3.75 MiB, and the API caps file size at 4 MiB / request at 4.25 MiB to fit Vercel Function limits.
- Latest validated source commit for these features: a7a81c4a5385d29adcb9f152105b9342eafac690. Quality Gate PASS (147 Vitest files / 838 tests), Public UI Smoke 23/23 PASS, CodeQL, Invariants and Context Map PASS. RLS/pgTAP remains skipped, not passed.
- Moderate semver 7.8.5 ReDoS under @serwist/next remains open pending compatible remediation. Order/comment/transcription/voice uploads are not yet made Vercel-compatible.
- No Vercel/Netlify deployment or production DB write occurred. QA app schema, backup/restore and clean bootstrap are not ready. First real activity remains blocked.
- Detailed gates: docs/operations/VERCEL_PREVIEW_SETUP_2026-12-16.md and docs/operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md.

---

## Vercel return recheck — 2026-12-15

- Linked team `eah-74a0` still uses Hobby; latest API deployment is READY but from 14 Nov 2026 on old SHA `62e152d3a1d834416a4a307a279a9403298fb18f`. Current main: `dd5e62950621b9b5d00fec113a5c33aa9f77444d`.
- Hobby is a no-go for public/commercial EAH under current Vercel Terms/Fair Use. No plan/trial/payment or deployment action.
- Upload API limits exceed Vercel's 4.5 MB default. 20 MiB beta needs 4 GB Performance memory and Node runtime; not a Hobby solution.
- `SUPABASE_SERVICE_ROLE_KEY` is listed for Production, Preview and Development. Values were not compared; no separate QA Supabase is verified. Preview/Development remain blocked.
- Global order housekeeping runs on buyer/merchant/admin requests, and reminder send/mark has a concurrency race. Do not remove page behavior until a higher-frequency approved scheduler and atomic QA-tested claims are ready.
- Seven daily Cron definitions are within current count/frequency limits. Dashboard Root Directory/Ignore Step/Git protection settings remain unverified.
- Full decision gates: `docs/operations/VERCEL_MIGRATION_READINESS_2026-12-15.md`. RLS/pgTAP remains skipped, not passed.

---

## New-maintainer/continuity foundation — 2026-12-14

- Read DEVELOPER_HANDBOOK.md for code onboarding, PROJECT_CONTINUITY.md for successor/ownership/recovery, and DATABASE_MIGRATION_LEDGER.md before any SQL.
- Git migration inventory: 111 docs/migrations + 26 web/supabase/migrations. CI explicitly applies a curated 46-file security/patch sequence across both; QA security sequence lists 11. No clean-room baseline or live migration-history reconciliation is verified.
- Remote encrypted DB backup excludes Auth users and Storage objects/configuration; no verified restore drill is recorded. Do not claim disaster recovery is complete.
- Personal email/WhatsApp removed from current public docs; keep credentials/recovery material in a private owner-controlled vault.

---

## Commercial host and upload blockers — 2026-12-13

- Vercel Hobby is restricted to personal/non-commercial use under current Terms/Fair Use. EAH's intended advertising/paid packages make Hobby an unapproved public/commercial target without written Vercel confirmation. Do not auto-upgrade. Netlify Free officially permits commercial use within 300 monthly credits/no auto-recharge, but check actual usage and accept pause at cap.
- Current upload API contracts exceed Vercel's 4.5 MB Function request-body cap: order 5 MiB + overhead; comment/business image 5 MiB; transcription 10 MiB. 20 MiB beta requires 4 GB Performance memory and isn't a Hobby solution. No implementation yet; design signed direct Cloudinary uploads or approved compression limits.
- `middleware.ts` is Edge-based and `proxy.ts` does not exist; don't rename mechanically. `web/.env.example` contains a stale Netlify URL placeholder. `/api/deployment-info` returns only low-sensitivity environment/match metadata, no secrets.
- New issues in `ERROR_REGISTER.md`: Hobby commercial use (P1), upload payload (P1), middleware (P2), env example (P3), deployment-info metadata (P3). No app code, secrets, provider settings, build, deploy or database mutation changed.

---


## Hosting runbook correction — 2026-12-13

- Current authority: `docs/operations/HOSTING_POLICY.md`. `docs/MIGRATION_GUIDE.md` has been marked historical; do not follow its obsolete auto-deploy/Preview-on-every-push directions.
- Netlify env docs now specify the private `main` branch-deploy context, not stale `netlify-qa`.
- Buyer/merchant QA fixture preview is pinned to the exact Netlify host and stays closed on Vercel Preview until isolated QA DB/credentials exist. `NEXT_PUBLIC_SITE_URL` overrides Vercel URL variables; inspect securely before approved deployment.
- Docs-only correction; no deployment/build/secret or Supabase mutation.
## Vercel migration preflight — latest, 2026-12-13

- Owner expects the Vercel Hobby pause to end at **00:00 Cairo time on 15 December 2026**.
- Separate past quota incident: about 100 branch previews plus ~20 main pushes exhausted the Hobby deployment allowance; a 3 Nov preview request also returned 402 `api-deployments-free-per-day`. Never deploy/redeploy/Preview/CLI/hooks as diagnostics. This is only a status/Usage recheck, not permission to deploy or migrate.
- Latest reviewed `main` before this documentation bundle: `ece4c0afa509ca48d0918916495083400a23c8ad`; latest application code: `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526`.
- `web/vercel.json` blocks Git auto-deployment and GitHub deployment hooks. Keep both disabled. No Vercel deploy/build/Preview has been triggered.
- Vercel environment metadata includes `SUPABASE_SERVICE_ROLE_KEY` for Production, Preview and Development. Values were not read. Preview remains blocked until scope/QA isolation is resolved; do not connect Preview to primary EAH DB.
- Global order housekeeping currently runs during account/merchant/admin page requests with Service Role; potential CPU exposure, not established as pause root cause. It needs a safe replacement and isolated idempotency/concurrency tests before refactor.
- Seven Cron definitions are daily; review-reminder has three separate daily definitions at 10/15/20 UTC. No Hobby frequency violation confirmed.
- On application SHA `63b5ca5`, Quality Gate, Public UI Smoke, CodeQL, Invariants and Context Map all succeeded. RLS/pgTAP and DB migrations were skipped because isolated QA Supabase is unavailable; skipped is not pass.
- The Context Map docs-only auto-commit now includes `[skip ci] [skip netlify]` (commit `ece4c0a`) so documentation generation does not trigger redundant resource-consuming workflows/builds.
- Remaining preflight: verify Vercel dashboard Root Directory and Ignored Build Step; review env scopes without exposing values; complete private Netlify browser/visual QA; keep Auth/RLS/three-role DB journeys blocked until isolated QA exists.
- No deployment, secret update, DB/Auth/Storage mutation, migration, seed or cleanup was performed.

---

---

## Latest security work — phone lookup endpoint

- Latest main SHA: `5377f3e2a0cb8f157d96366ad8891e037e32bfc4`.
- Fixed phone-search privacy issue: public API required only CAPTCHA while invoking legacy service-role `find_by_phone`. It now requires verified non-anonymous session, calls privacy-aware `search_customer_by_phone` with session-derived user ID, enforces privacy modes, allowlists output fields, hides premium/phone/role/profile ID/bio/trust fields, and sets no-store.
- Added 8 API tests. Corrected one test-double bug in commit `5377f3e`.
- Latest CI: Quality Gate [49036164878](https://github.com/NExB7R/EAH/actions/runs/49036164878) PASS (135 files / 749 tests); Playwright [49036164841](https://github.com/NExB7R/EAH/actions/runs/49036164841) PASS 23/23; CodeQL, Invariants, Context Map all PASS.
- Legacy DB RPC still exists with EXECUTE only for postgres/service_role; app no longer calls it. Do not apply SQL to primary. Plan a separate migration to retire it only after isolated QA verifies callers.
- Database RLS/pgTAP remains untested (SKIPPED/BLOCKED), no seed/users/DB writes/production deploy performed.

## Security note: private phone-search key table

- Supabase reports an RLS-disabled advisory on private.phone_search_hmac_keys.
- Read-only privilege checks show no direct SELECT/INSERT/UPDATE to anon/authenticated/service_role; only postgres owns the table. The related SECURITY DEFINER search RPC is service_role-only and the Server Action authenticates the user and derives the searcher ID from that session.
- This does not prove direct API exposure, but the RLS advisory remains open for a careful policy decision. No SQL or DB changes made; do not grant client access to the HMAC secret.

## Latest verified source and UI test status — 2026-12-13

- Verified application commit: f1e02f2e6a0b57ca841aaaf613299ce47819abcf.
- Public UI Smoke [run 49033566237](https://github.com/NExB7R/EAH/actions/runs/49033566237) **PASS — 23/23 tests in 2.2m**. Covers Home fallback, About/Privacy/Terms/Palestine, presentation, cookies, FAQ, help, roadmap, trust, phone-search, contact, advertiser information, pricing, discovery, featured, offers, nearby, new, trends, PWA manifest and responsive widths 320/360/390/768/1280.
- Two product issues discovered by the expanded run and fixed: /about/presentation now has a semantic main root; /find passes SearchIcon so SecondaryHero renders its missing heading.
- Quality Gate [49033566313](https://github.com/NExB7R/EAH/actions/runs/49033566313), CodeQL [49033566302](https://github.com/NExB7R/EAH/actions/runs/49033566302), Invariants [49033566281](https://github.com/NExB7R/EAH/actions/runs/49033566281), Context Map [49033566253](https://github.com/NExB7R/EAH/actions/runs/49033566253): all PASS. Quality Gate has 133 test files / 736 Vitest tests; TypeScript, ESLint (0 errors/28 warnings), changed-file Prettier, Stylelint, Webpack Build, QA fixture safety, production npm audit (0 vulnerabilities), Knip and jscpd passed.
- RLS/pgTAP/migration tests remain SKIPPED/BLOCKED because no isolated QA DB exists. Do not interpret successful completion of the guard-only RLS job as tests passing.
- Owner will not install local Docker/CLI or supply setup from a weak device, and has permanently refused paid Supabase branches/projects. Do not ask again. Primary EAH DB remains categorically forbidden as QA target.
- No Production deployment or Supabase DB/Auth/Storage mutation occurred.
- Still open: real authenticated role/ownership tests, true RLS/pgTAP, activity create/link/publish/search, orders, media upload, advertiser/admin authenticated journeys, Netlify private-preview visual/runtime QA, manifest 401 response headers and active Service Worker/offline/push.

## Latest no-database UI smoke and CI status — 2026-12-13

- Current remote `main` SHA: `2d1b1e43a40b669a2e2f04b2b3b2a80523c656cb`.
- Added GitHub-hosted public UI smoke: `Public UI Smoke (no database)` [run 49032478836](https://github.com/NExB7R/EAH/actions/runs/49032478836) **PASS — 7/7 tests in 40.8s**. Uses a closed local Supabase port and placeholders only; no real project URL or Supabase secret.
- Covers Home when public directory requests fail safely, About, Privacy, Terms, Palestine support, PWA manifest, and horizontal overflow at 320/360/390/768/1280px. No authenticated or mutation routes are claimed as tested.
- Quality Gate [49032480573](https://github.com/NExB7R/EAH/actions/runs/49032480573), CodeQL [49032478739](https://github.com/NExB7R/EAH/actions/runs/49032478739), Invariants [49032478922](https://github.com/NExB7R/EAH/actions/runs/49032478922), Context Map [49032478741](https://github.com/NExB7R/EAH/actions/runs/49032478741) all PASS. Quality Gate includes 133 files / 736 unit tests, webpack build, changed-file formatting, production npm audit (0 vulnerabilities), Knip and jscpd. ESLint reports 0 errors and 28 warnings.
- RLS/pgTAP/migration test steps remain SKIPPED/BLOCKED because no isolated QA database exists. Do not interpret the RLS job's successful completion as database tests passing.
- User has categorically refused paid Supabase branches/projects and will not run local Docker/CLI on a weak device. Do not ask them to install tooling or prepare a local database. Do not test on the primary EAH database.
- No production deploy, hosting setting change, DB write, migration, seed, Auth or Storage mutation happened in this work.
- Open: authenticated role/ownership tests, true DB/RLS and business/order lifecycle, uploads, advertiser/admin workflows, Netlify private-preview browser/visual QA, manifest 401 response analysis and Service Worker runtime behavior.

# EAH — New Session Brief

## Latest source/test and deployment status — 2026-12-13

- Application code/test SHA: `8702044a9f22c718c85bd8375f1c7f70214cc384`; Quality Gate `49028981604`, CodeQL `49028981525`, Invariants `49028981566` and Context Map `49028981625` all **PASS**. `getCategoryComparison()` now verifies the target activity by user session/RLS before reading only public aggregate fields for peers through the server.
- Owner-supplied Netlify log confirms `main` Branch Deploy: Build ID `6b1dbd9292c0f358d66a3b11`, Deploy ID `6b1dbd9292c0f358d66a3b13`. Next.js `16.5.0` compiled successfully, secret scan found no secrets across 4,099 files, and Netlify reported `Site is live`. The log does not include the source SHA; do not infer it. This is `branch-deploy`, not Production.
- RLS job skipped Supabase CLI/Postgres/pgTAP/migrations and RLS regression because no dedicated QA database exists; **SKIPPED, not PASS**. No database writes or migrations were performed.
- Build warnings reviewed: do not migrate `middleware.ts` to `proxy.ts` blindly; Next 16 Proxy uses Node.js runtime while Netlify documents Middleware through Edge Functions. Serwist registration is manual via `SwRegister` and needs browser confirmation. Plugin `5.16.10` is one patch behind `5.16.11`; upgrade deferred as separate maintenance.
- Browser/visual QA remains open because the preview domain could not be fetched by the web tool. The earlier `manifest.webmanifest` 401 has not been diagnosed from actual response headers/Request ID. Keep Site Protection enabled and Production locked.
- GitHub still shows the known account-level Vercel block; it is separate from the passed Quality Gate and successful Netlify branch deployment.
- Owner-confirmed local `main` before this documentation follow-up: `25dfe64b`. Fast-forward to remote `main` before local changes. Do not apply staged RLS migrations to the primary EAH Supabase project.
## Current operational hand-off — 2026-12-12

**Latest source-validation SHA:** `8702044a9f22c718c85bd8375f1c7f70214cc384` passed all code quality workflows. Remote `main` now also contains documentation-only CI/handoff updates; the owner's last confirmed local SHA is `7609a3a3`. Fast-forward to current `origin/main` before local edits.

### Netlify private branch deploy

- First `main` Branch Deploy: commit `3fa073cc`, Deploy ID `6b1c8b2532dcd33497230163`, status **Ready**. Initializing, Building, Deploying, Cleanup and Post-processing completed; Netlify secret scan found no exposed secrets.
- Cause of earlier canceled builds: repository-root `netlify.toml` sets `base = "web"`; commit `7705cf64` modified only `docs/NEW_SESSION_BRIEF.md`. Netlify had no changed content inside the configured base directory and correctly returned early. This was an expected no-op, not a build/compiler failure.
- A one-time `ignore = "false"` override was used only in `[context.branch-deploy]` in commit `3fa073cc` to validate the initial branch deploy. It was removed in `78477ad5`; standard change detection is restored. Production and Deploy Preview skip guards remain. No Production deploy was triggered.
- The deploy proves the Netlify Build/Deploy path only. Browser runtime, route/auth/upload checks, mobile/desktop visual QA and manifest response verification remain open. Keep Site Protection enabled and the project private.

### Current code and CI status

- The latest application code present in the successful deploy is the code through `f47a617a`; later commits through `78477ad5` changed documentation/hosting configuration rather than application files.
- On code/config SHA `78477ad5`, Quality Gate `48900725566`, CodeQL `48900725547`, Invariants `48900725588` and Context Map `48900725598` all completed successfully. Quality Gate passed TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack Build, QA fixture safety tests, Unit Tests, production npm audit, Knip and jscpd. The RLS job skipped Supabase CLI, pgTAP, migrations and RLS checks because no dedicated non-production QA DB is configured. This is **SKIPPED, not PASS**. The documentation follow-ups after `78477ad5` do not change the application or Netlify base directory; no application build is expected for them.
- GitHub's Vercel commit status reports an account-level deployment block; that is separate from the successful Netlify branch deploy and not evidence of a source build failure.

### Mandatory safety and next actions

- Do not deploy/publish Production, change DNS, weaken Netlify Site Protection, change secrets, or run database migrations.
- Next: browser/runtime and visual QA against the private branch deploy; inspect `/manifest.webmanifest` response headers and Request ID if the 401 recurs; verify home, explore, business detail, images, search, admin and merchant paths.
- RLS/pgTAP and data-mutating QA remain blocked until a dedicated non-production Supabase project exists and is approved. The primary EAH project is not a QA target.
- Material incidents, failed approaches, temporary workarounds and prevention rules must be recorded automatically in the project docs without waiting for an owner prompt. See `AGENTS.md`, `docs/DEVELOPMENT_GUIDE.md`, `docs/ERROR_REGISTER.md` (`HOST-NETLIFY-NO-BASE-CHANGE-01`) and `docs/DEVLOG.md` (EAH-014).


---

## Historical verified code snapshot — 2026-12-09 (superseded by live follow-up above)

- Current code SHA: `49b6507b4e9fff33664266357f36e04a29d7b7c6`.
- Quality Gate [48389096118](https://github.com/NExB7R/EAH/actions/runs/48389096118), CodeQL [48389095688](https://github.com/NExB7R/EAH/actions/runs/48389095688), Invariants [48389095717](https://github.com/NExB7R/EAH/actions/runs/48389095717), and Context Map [48389096090](https://github.com/NExB7R/EAH/actions/runs/48389096090) all passed on the same SHA.
- Quality Gate completed TypeScript, ESLint, changed/repository Prettier, Stylelint, Webpack build, QA fixture safety, **589 Vitest tests in 102 files**, production npm audit (0 vulnerabilities), Knip and jscpd.
- RLS job deliberately skipped Supabase CLI, PostgreSQL, pgTAP, migrations and RLS regression/audit because no dedicated non-production DB is configured. It is **SKIPPED, not PASSED**.
- The live ads table denies browser roles all direct SELECT/INSERT/UPDATE/DELETE privileges. Application ads readers/writers now use guarded server-only service access; seller operations re-check merchant role and exact ownership, admin operations require admin, and session entitlements are bound to the authenticated user's owner_profile_id. No database GRANT/RLS/schema/data change was made.
- Seller/admin ad list failures are no longer shown as empty lists/zero counts; new seller requests are paused when ad history cannot load. Paused ads can be safely rescheduled and resumed with compare-and-set and audit metadata.
- Next.js retains the real `server-only` package. Vitest has a test-only JSDOM alias so server-module unit tests can run.
- Netlify browser/runtime preview remains unverified; no Production deployment or preview deployment was triggered.

Full current findings: `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

---


**Last verified:** 9 December 2026  
**Primary branch:** `main` only  
**Current audit:** [LIVE_DATABASE_AUDIT_2026-12-09.md](./operations/LIVE_DATABASE_AUDIT_2026-12-09.md)

> This brief replaces stale operational notes below it in older handoff documents. For live database facts, hosting restrictions and next safe actions, the linked 9 December audit is authoritative. Re-check GitHub Actions on the exact current HEAD before describing CI as green.

## 1. Non-negotiable operating rules

- EAH is **pre-launch**. Do not describe it as launched or invent real buyers, sellers, activities, ads, orders or traction.
- Work directly on `main`. Do not create routine feature branches or PRs. Check `git status` before local edits and never overwrite another agent's work.
- Keep the local checkout synchronized before any push. The owner last confirmed a clean local tree at baseline `0d606fc7`; this session subsequently added commits to remote `main`. Pull before making local changes or pushing.
- **No Production deployment** to Vercel, Netlify or any provider. Do not publish, promote, alias, change DNS, add a custom domain, upgrade plans, buy credits or enable paid features without a separate explicit owner request.
- Vercel's pause ending after 15 December is a review point only. Re-check account status; do not auto-deploy or migrate back without explicit direction.
- Netlify is only a temporary private QA preview. Keep visibility Private, Branch Deploy allowlist to `main` only, and Production branch inert/locked. Never press Publish.
- Do not read, print, copy, commit or share secret values. Report only variable names and whether configured.
- Do not modify Supabase schema, RLS, GRANTs, Auth, Storage or data; do not run migrations, seeds or cleanup without the documented backup gate and explicit approval for the exact operation.
- RLS/pgTAP skipped is not a pass. Build/CI success is not proof of runtime, database or visual correctness.

## 2. Product contract

- Exactly three registered roles: **الأدمن** (`super_admin`), **البايع** (`merchant`) and **المشتري** (`customer`). Visitor is an access state, not a stored role.
- Keep stored role keys and existing routes stable.
- Separate role, activity ownership, account standing, verification, subscription, publication and order eligibility.
- Admin may create an activity without an owner. Linking an existing user is optional and must not require that user's personal phone.
- Draft/unpublished activities must not appear in public discovery or public details.
- EAH is a local discovery directory with contact and simple requests, not an online store. Avoid storefront/cart/shipping/online-payment claims.
- Buyer-first strategy; provide a clear seller journey.
- Preserve design contract: dark-only, purple + gold, Cairo + Tajawal, RTL, mobile-first from 320px, existing shared components/tokens, short micro-animations, accessible focus/touch targets/reduced motion. Do not modify Header/Footer/Hero without the required explicit approval.

## 3. Verified repository and CI baseline

Baseline commit `0d606fc733c545a9cada42b4a16c1a6d2fb454ba` had:
- Quality Gate: success
- CodeQL: success
- Invariants: success
- Context Map: success
- Vercel external status: failure due account-level deployment block, not a code-build failure

This session then committed:
- `5a49ee77` — harden the staged migration by disabling the stale legacy `get_active_ad` SECURITY DEFINER endpoint for API roles.
- `3e7988df` — add one pgTAP assertion for that protection; `public-qa-fixture-boundary.test.sql` now plans 86 assertions.

On code commit `3e7988df`, Quality Gate `48383740460`, CodeQL `48383740401`, Invariants `48383740446` and Context Map `48383740299` all passed. The RLS job skipped CLI, pgTAP, migrations and RLS regression because no dedicated non-production database was configured. Several documentation-only commits followed that code verification; pull the current `origin/main` rather than relying on an earlier short SHA. Always query Actions again for the current `main` SHA before claiming success.

## 4. Supabase state — historical 9 December snapshot (corrected by live follow-up above)

The connected EAH project is `npmpiivmdksdirrumbmt` in `eu-central-1` (PostgreSQL 17). It is the pre-launch working database, not a general-purpose QA database.

**Live controls verified by direct catalog reads:**
- `ads_insert` now checks `user_roles.role = merchant` and keeps an admin bypass.
- Profile SELECT is self-only through `profiles_self_read`.
- New order insertion requires non-null `customer_profile_id = auth.uid()`.
- Nine reviewed internal `businesses` columns are not selectable by `anon` or `authenticated`.
- `business_activities` SELECT is self-only.
- RLS is enabled on the reviewed core tables.

**Important open database blockers:**
- Public `search_businesses` still returns all 50 published historical `qa-test-*` activities. Ten published offers belong to the same QA data. The live public parent/child policies do not yet enforce the non-QA helper. UI filtering is not a database security boundary.
- `can_interact(uuid)` still allows cross-account standing lookup through browser-role execution.
- `expire_standings()` and `check_trigger_status(text,text)` remain executable by browser roles; `expire_standings` mutates standing and lacks a fixed search_path.
- `admin_manage_standing(...)` still has an anon EXECUTE grant at the ACL level, even though its body checks admin role.
- The legacy `get_active_ad(...)` function is stale, references columns absent from the current slot schema and has no current application callsite. A staged migration now disables API-role execution.
- Supabase Advisor reports 14 anon and 69 authenticated SECURITY DEFINER grants, 5 mutable search paths, 149 multiple-permissive-policy findings and 4 RLS initplan findings. Review function-by-function; no blanket REVOKE.
- Leaked Password Protection is disabled.
- pgTAP is not installed and no dedicated non-production database is configured. DB tests have not passed.

Do not apply the staged migration chain to EAH until a verified private backup exists, an approved test path is selected, and the owner explicitly approves the exact database operation. The remote encrypted-backup workflow is prepared but has not been run. Its archive excludes managed Auth/Storage and is not PITR.

## Additional read-privacy blocker — order settings

Live catalog inspection found `mos_select_authenticated USING (true)` on `merchant_order_settings`, which exposes all seller order settings to any authenticated user. The table currently has **0 rows**; no row values were read. Public eligibility and order submission use server-only service clients, while seller/admin pages have owner/admin-scoped policy paths. A staged migration now removes the broad policy and retains `mos_select_own`; pgTAP boundary suite is now 88 assertions, for 97 total with the 9 assertion standing suite. Not applied to Supabase.

## 5. Ads — current actual state

Four active slots are configured:
- Home banner: 400 EGP weekly, capacity 3.
- Home feed: 200 EGP weekly, capacity 3.
- Category banner: 300 EGP weekly, capacity 2.
- Trend pin: 400 EGP weekly, capacity 1.

Current row counts for `ads`, `ad_campaigns`, `ad_creatives`, `ad_events`, `ad_stats_daily` and `ad_slot_pricing` are all zero. The duration pricing table lacks review metadata columns. Do not claim ad campaigns, live ads, impressions/clicks analytics, or approved 14/30/90-day prices. Seller booking currently uses admin review and manual payment confirmation. Atomic concurrent capacity reservation and actual metrics remain open.

## 6. Hosting state

- `web/vercel.json` disables Git deployments and GitHub integration deployment.
- Root `netlify.toml` skips Production and Deploy Preview contexts and configures the `main` branch-deploy runtime.
- Repository configuration is not proof of the current Netlify dashboard settings or a successful deployed preview. No deployment was triggered in this audit.
- Never enable a public release while working on these tasks.

## 7. Required next sequence

1. Inspect Quality Gate and CodeQL for the latest SQL test/migration commits. Keep database-test status separate.
2. Complete and verify the encrypted private backup route; do not upload plaintext dumps.
3. On an approved isolated target, apply the reviewed migration chain and run `can-interact-scope.test.sql` (9 assertions) plus `public-qa-fixture-boundary.test.sql` (88 assertions). Require all 97 assertions.
4. Re-read policies, grants, helper/function definitions and Advisor results. Only then consider a separately approved live operation.
5. Confirm Netlify dashboard privacy/branch controls and a successful private Branch Deploy before browser QA.
6. Complete visual/mobile QA of home, ad placement, public activity detail, admin and seller flows using actual screenshots and E2E reports.
7. Continue end-to-end in the agreed order: roles/privacy/data isolation → admin activity creation/optional owner/media/publish/search → orders, ads and subscriptions.

## 8. Canonical references

- `AGENTS.md` — controlling developer instructions and approval boundaries.
- `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md` — current live audit facts.
- `docs/DEVELOPMENT_GUIDE.md` — architecture and quality loop.
- `docs/PRODUCT_SPEC.md` and `docs/ROLES_MATRIX.md` — product and role contracts.
- `docs/SECURITY.md` and `docs/DATABASE_RULES.md` — security/database rules.
- `docs/TEST_ENVIRONMENT.md` and `docs/qa/README.md` — controlled QA/backup workflow.
- `docs/QUALITY_GATES.md` and `.github/workflows/quality.yml` — automated quality gates.
- `docs/ERROR_REGISTER.md`, `docs/PROGRESS.md`, `docs/DEVLOG.md` — debt and history. Historical notes are superseded by the latest dated audit when they conflict.

## Vercel lock/automation verification — 2026-12-13

- The Git guard in web/vercel.json was committed 5 Dec, after the last Vercel Deployment on 14 Nov. Its live effect is not proven; Dashboard Root Directory (web/) and Git auto-deploy status must be checked before any post-unpause event.
- Current main contains 7 daily Cron definitions including admin-health added 5 Dec; the last deployed build predates that job. Dashboard Cron inventory is still open.
- Dependabot and CodeQL have weekly GitHub schedules; E2E/backup/dependency-remediation are manual-only. No workflows were manually triggered. Main is currently unprotected; do not change without owner approval.


### QA database target guard — 19 December 2026

Eight no-network tests now validate direct Supabase and Session Pooler connection identity, reject production/mismatched projects, and ensure malformed or non-Supabase endpoints fail closed. Quality Gate runs this check before any optional database integration job. The latest workflow change is `c762802b6fb083cb069e482a9d089924f515eb24`; CI is being checked before declaring it green.


## Latest verified checkpoint — 19 December 2026

- Current `main`: `2f42aff43463e032b9b57719fe55807d1811ea99`.
- Quality Gate for source SHA `c762802b6fb083cb069e482a9d089924f515eb24`: **SUCCESS** ([run](https://github.com/NExB7R/EAH/actions/runs/50418148538)). Build, TypeScript, ESLint, changed-file Prettier, Stylelint, QA fixture checks, 8 QA target-guard tests, and **859 tests across 147 files** passed.
- Full and production npm audits: zero vulnerabilities. Knip passed. jscpd: 115 clone regions / 1,797 duplicated lines (1.90%). Legacy repository Prettier debt remains 435 files; ESLint has 33 warnings / 0 errors.
- CodeQL and Invariants passed on the tested SHA.
- RLS/pgTAP: **NOT RUN / NOT VERIFIED**. Dedicated QA schema is still empty; backup/restore and canonical clean-install migration baseline are incomplete.
- Explicit owner prohibition: **never create synthetic/disposable Auth accounts, seeded test activities, or fixture batches**; never run `qa:seed:accounts` or any account-creating E2E path. QA README now puts this restriction before and above legacy steps; QA bootstrap runbook step 5 is blocked pending a non-seeding alternative.
- No database mutations, production remediation, or hosting deployments were made. Do not enable the DB CI job or deploy until the QA baseline and approvals are complete.

## Verified migration inventory — 19 December 2026

- 141 migration-path SQL files: 111 under `docs/migrations/`, 30 under `web/supabase/migrations/`; plus 34 SQL tests.
- CI’s 46-file sequence is a hardening/patch set for an existing schema, not an empty-database bootstrap.
- Legacy `docs/migrations/` includes manual/data-mutation and guarded destructive scripts. The timestamped Supabase sequence begins by requiring existing tables and a specific legacy trigger. Do not run them wholesale or alphabetically.
- No database SQL or writes were performed. Private QA backup/restore and a canonical clean-install schema baseline remain blockers.

## Owner test-data lock and final CI — 19 December 2026

- Main HEAD at checkpoint: `aa3ad6b6a4071510fe26f7f8e8a74123f3eb39a2`; tested code SHA: `6c7ffe85a51bcfc1d0db3503763d6e62315f3800` (documentation-only follow-up is on top).
- Quality Gate, CodeQL, Invariants, and Context Map passed. QA tests **55/55**, DB target guard **8/8**, and Unit Tests **859/859** across 147 files. Build passed; npm audit zero vulnerabilities; Knip and jscpd passed.
- The synthetic Auth seeder and fixture-cleanup tool are inert fail-closed stubs; their npm commands and local E2E commands are removed. Manual E2E workflow is stop-only, with no Checkout or QA secrets. Twelve historical seed/cleanup/registry SQL files are fail-closed exceptions only; tests assert no DML/DDL remains.
- RLS/pgTAP remains **NOT RUN / NOT VERIFIED**. QA backup/restore and clean-install baseline remain blockers. No DB writes, fake accounts, or deployments.
- Debt remains visible: 33 ESLint warnings / 0 errors; 435-file repository Prettier baseline; 115 jscpd clones / 1,797 duplicated lines (1.90%). Repo is still Public; full history secret scan and visibility review remain.

## Final verified checkpoint — 19 December 2026 (source SHA 1d4dde4)

- Tested source SHA: `1d4dde4b4fb88c185e0b36d81e1c6b25c49e4213`. Quality Gate [50426413456](https://github.com/NExB7R/EAH/actions/runs/50426413456), CodeQL [50426413420](https://github.com/NExB7R/EAH/actions/runs/50426413420), Invariants [50426413401](https://github.com/NExB7R/EAH/actions/runs/50426413401), full-history Gitleaks [50426413441](https://github.com/NExB7R/EAH/actions/runs/50426413441), and public no-DB Smoke [50426413465](https://github.com/NExB7R/EAH/actions/runs/50426413465) all succeeded.
- Quality metrics: QA safety **60/60**, DB target guard **8/8**, Vitest **859/859** (147 files), Build passed, npm audit zero vulnerabilities, Knip/jscpd passed.
- Gitleaks scanned **4,650 commits / 13.29 MB**, no leaks found; only four exact historical 2FA fixture fingerprints are allowlisted (no wildcard). Current tests generate 2FA keys in memory.
- Debt remains visible: ESLint 33 warnings / 0 errors; 437 files in the informational repository-wide Prettier baseline; 115 jscpd clones / 1,797 lines (1.90%).
- Synthetic account/fixture seeding and cleanup are removed or fail-closed; local E2E commands are removed; default Playwright config rejects invocation. Public Smoke runs only with a closed local Supabase target and placeholders. Twelve historical SQL seed/cleanup/registry scripts are exception-only.
- RLS/pgTAP is **NOT RUN / NOT VERIFIED**. QA backup/restore and canonical schema baseline remain missing. Production privacy/write-boundary findings remain unresolved. No DB writes or deployments.
- Repository is still Public. Owner must review visibility before launch.


## Follow-up — 19 Dec 2026: source guard hardening

- Read-only SQL scanner now lexically masks comments/literals, checks forbidden statements throughout SQL (including CTE/same-line statements), SELECT INTO, row/table locks, psql meta-commands and selected known side-effect functions; eleven Node regression tests added.
- QA migration/RLS job is manual-only on main with four required false-default boolean acknowledgements, repository gate `EAH_RLS_TESTS_ENABLED=true`, and GitHub Environment `eah-qa-ddl`. Pushes no longer trigger its DDL sequence. Owner must configure required reviewers on that Environment.
- SUPERSEDED: Quality Gate 50495833150 on f5d672a validated the strengthened scanner and manual-only DDL workflow.
- No SQL executed on QA/production, no Auth or app fixtures, no secret/settings changes and no deployment. Database security remains NOT RUN / NOT VERIFIED; launch remains NO-GO.
