## 2027-01-02 — Reapply unified visual refresh while preserving the current story-led hero

- Created a separate review candidate from PR #190's exact current head `9a1e015906f00a3c1eacbb5286352d71a280052d`; the original hero/brand branch and PR #170 remain untouched.
- Reapplied PR #170's UI-only intent over that current base rather than merging its stale, diverged branch. The 18 changed UI files cover account/admin/activity-owner page identity headers, public discovery and offer/trending/new card geometry, shared surfaces and separators, mobile navigation spacing, and the footer's separate identity/legal band.
- Preserved the current HomeHero, logo, manifest/PWA identity, homepage composition, scroll-scene motion, search/category contracts, business and offer data behavior, and current develop changes. Responsive card widths are aligned at desktop, tablet and narrow-phone sizes; existing container-query and reduced-motion behavior is retained.
- This is a source-only Draft review candidate. Exact-head CI, browser screenshots at 320–1440px, keyboard focus, reduced-motion and authenticated workspace visual acceptance are pending; no green status is inferred from older PR heads.
- No database/SQL, Auth/Storage, user data, secrets, Vercel settings, Preview/Production deployment, DNS, billing, long-lived branch or Production operation was changed.

## 2027-01-02 — Integrate homepage discovery motion with the story-led EAH hero

- Retained the official lamp-and-smoke wordmark, the configured two-line hook and slogan, the 14-chapter manual-first story, the search form, category navigation, and the existing homepage data and route contracts from the story-led hero work.
- Integrated the homepage scene choreography into the same branch for seven major discovery sections: nearby, featured, trending, offers, new, suggested, and Three Worlds.
- Used one CSS view-timeline pattern behind `@supports`, limited to `transform` and `opacity`, with a 320ms range, a complete static-first fallback, and a full `prefers-reduced-motion` override. No JavaScript scroll listener, animation dependency, per-card cascade, or content hiding was added.
- Kept the hero's own one-shot entrance rather than adding a second outer hero animation; this avoids competing nested entrance effects while preserving the Claude story-led composition.
- Kept existing homepage section order and IDs, filter/search behavior, ads, feature flags, personalization, QA-preview gating, rankings, and permissions unchanged.
- Added focused regression coverage for the seven scene markers and the motion constraints. Browser screenshots, authenticated role journeys, physical-device behavior and throttled low-end performance remain separate visual acceptance gates.
- Integrated source head: `c9d17584b7e48c0a09b492d8bbc503c7a97386a1`. The exact-head GitHub CI run was started; its final result must be recorded against the final documentation commit, not inferred from the preceding code head.
- No database/SQL, Auth/Storage, production data, secrets, hosting settings, deployment, DNS or billing changes were made.

## 2027-01-02 — Expanded EAH homepage story across the full product journey

- Expanded the hero from a feature teaser into a 14-chapter journey for visitors, registered users, and activity owners: local discovery, Egyptian Arabic text/voice search, EAH AI, consent-based nearby discovery and directions, activity details, featured/trending/offers/new projects, contact/sharing/eligible online orders, account benefits/rewards, owner presence, activity suggestions, management, QR, trust/help, installation and the future roadmap.
- Added a `/contact` action to the missing-activity chapter so an owner can view the official contact channels configured for EAH. The page is not an automatic suggestion form; any proposed activity/category still requires review and approval before publication.
- Changed chapter playback to opt-in: the story is static/manual by default, the visitor can explicitly start the finite sequence, manual navigation stops it, and reduced-motion preference keeps manual browsing while removing timed playback. No forced autoplay on first visit. Added an in-scene contact action for owners suggesting a missing activity/category.
- Kept conditional capabilities conditional: AI and QR chapters are removed when their feature flags are disabled; online ordering is described only for activities that enable it; advanced insights remain plan-dependent.
- Kept unverified or incomplete capabilities on the roadmap: expanded offline behavior, phone lookup, smarter maps, the integrated ad-campaign lifecycle, and direct human/admin support. No public personal trust score, automatic verification, absolute security claim, or unverified Palestine donation claim is made.
- Reconciled the feature branch with `develop` at `9848873fb804b0b2eb3c7d370902fecab113062f` using a two-parent merge commit (`9c3636bcda7e1e7f1a578d4efac22dad548bc8c1`). The only overlapping file was this development log; all latest `develop` files were retained and the net application diff remains limited to this PR's 22 paths.
- Preserved the configured hero hook and slogan, official lamp/wordmark identity, existing search form, categories, routes, and existing data/authorization contracts. No database, Auth/Storage, secrets, hosting settings, DNS, billing, or deployment changes were made.
- Added focused regression tests for opt-in playback, manual interruption, reduced-motion navigation, feature-flag-aware AI/QR chapters, the suggestion route, and replay. Exact-head CI and browser visual acceptance remain separate gates.

## 2026-12-30 — Activity detail interaction pass and CSS correction

- Extended the UI foundation into the public activity-detail experience: quick-action touch targets, contact links, tab controls, and owner/preview links now meet a consistent touch baseline while keeping contact, WhatsApp, and in-app ordering as separate capabilities.
- Preserved keyboard focus styles when separating pointer hover from touch interaction. Reduced-motion settings disable the new press/transition effects.
- **Near miss caught before merge:** an initial source-only CSS transformation incorrectly joined selector text to generated `@media` blocks. It was detected during direct source inspection on the feature branch, before any merge or deployment. The affected stylesheets were regenerated from the clean `develop` source and re-committed with valid fine-pointer wrappers.
- Corrective commits: `a9f2e23`, `fa33bf0`, `512358e`, and `24544bd`. Earlier malformed intermediate commits remain only in the open feature-branch history and are superseded by the corrective commits.
- No deployed code, long-lived branch, live user data, DB/API contract, role, permission, secret, or hosting setting was changed.
- Visual behavior still requires browser review; low-end device/frame-time measurements remain NOT VERIFIED.

## 2026-12-30 — Shared role and discovery surfaces (continued UX foundation)

- Extended the same feature branch across shared public page headers, activity section navigation, empty-state feedback, and dashboard statistic cards.
- Applied fine-pointer-only hover affordances to the shared public/account/admin/activity-owner stylesheet families so touch users receive no sticky hover states.
- Updated the activity-owner, admin and user-dashboard CSS families to use the same pointer-aware interaction contract while preserving their task layouts and existing server-side data/authorization.
- Replaced hard-coded accent values in the shared account-style page header with the existing EAH design tokens; retained the approved palette.
- Changed the shared empty-state entrance to a shorter one-shot transition; the existing reduced-motion override remains in force.
- No page routes, business data, orders, roles, permissions, DB/API contracts, dependencies, secrets, or deployment settings were changed.
- Current feature-branch review remains open. Visual/browser verification and low-end device measurements remain NOT VERIFIED until a safe browser evidence path is available.

## 2026-12-30 — EAH 2027 experience and motion foundation (feature branch)

- Created `feature/ux-cinematic-system-2027` from the observed `develop` head `4d581da75279d1f7b07e12cfe52b10e42d4216b7`; no long-lived branch was moved.
- Added the owner-approved 2027 experience contract covering public discovery, activity details, user account, activity-owner workspace, administration, and first-visit UX.
- Added project-local design direction, motion engineering, and UI quality skills under `.agents/skills/` and routed feature delivery to them.
- First implementation slice: one-shot reduced-motion-aware public hero entrance, lighter pointer-only activity-card feedback, responsive featured-card density, and reduced non-semantic glow. Existing content/data/permissions and the approved palette remain unchanged.
- No dependencies, database objects/data, Auth/Storage records, secrets, hosting settings, DNS, billing, or deployments were changed.
- Automated CI and browser-level visual review are pending on the exact feature-branch SHA; low-end device performance remains unverified until a safe browser/device measurement is available.

## 2026-12-24 — Production browser-role table ACL audit (read-only)

- Read-only effective privilege counts across 85 Production public tables: anon SELECT 14, MAINTAIN 75, TRUNCATE/TRIGGER 8; authenticated SELECT 44, INSERT 32, UPDATE 28, DELETE 22, MAINTAIN 77, TRUNCATE/TRIGGER 8. The same eight explicit ACL targets as QA are affected.
- The eight affected relations all have RLS enabled. Aggregate counts were zero except `customer_order_stats` (one row); no row data or identifier was retrieved. Preserve that row.
- The only non-internal trigger among those tables is `user_2fa_touch` on `user_2fa`. Six SECURITY INVOKER trigger-returning functions are executable by both browser roles. Production Security Advisor counts remain 5 anon and 43 authenticated SECURITY DEFINER functions.
- No direct PostgREST arbitrary-DDL/TRUNCATE/maintenance path was demonstrated. This is a confirmed database least-privilege over-grant, not proof of HTTP exploitation. Opened issue #162 and linked it from #128. No Production or QA mutation occurred.

## 2026-12-24 — Full QA effective ACL inventory and PWA branch synchronization

- Extended read-only effective privilege counts across all 85 QA public tables: anon SELECT 14, MAINTAIN 75, TRUNCATE/TRIGGER 8; authenticated SELECT 44, INSERT 29, UPDATE 26, DELETE 22, MAINTAIN 77, TRUNCATE/TRIGGER 8. Row-operation counts remain subject to RLS; MAINTAIN/TRUNCATE/TRIGGER are separate table privileges.
- Eight public tables have both browser-role TRUNCATE/TRIGGER/MAINTAIN; all eight returned zero rows in aggregate checks. Six SECURITY INVOKER RETURNS TRIGGER functions are executable by both browser roles; only one non-internal trigger among the eight tables was observed. No trigger was created or invoked, and no direct PostgREST arbitrary-DDL path was demonstrated.
- QA's live businesses_public_select policy currently matches the intended anon-only three-prefix exclusion shape, and owner/admin policies are present. This is policy-shape evidence only, not migration-lineage proof.
- Function inventory: 158 public functions, 144 SECURITY DEFINER; all 144 have explicit but varied search_path values. Fifteen public functions have anon EXECUTE, 53 authenticated EXECUTE; 5/43 are SECURITY DEFINER subsets. Global implicit PUBLIC EXECUTE remains for future postgres-created functions. Issue #124 has expanded evidence; issue #158 tracks table ACLs.
- PR #151 synchronized with develop through PR #160; feature head is now a677e4a, 7 ahead / 0 behind, still 20 application/test files. All five exact-head CI checks passed. PR remains Draft pending independent review, private QA Preview, role journeys and installed PWA acceptance.
- Updated canonical QA/launch documentation. No QA/Production DDL/DML, grants, RLS, migrations, Auth/Storage writes, deployments, secrets, billing, DNS or hosting-setting changes occurred.

## 2026-12-24 — Follow-up QA ACL review: existing TRUNCATE and function defaults

- After PR #157 merged as `0d674c9ffdd31a29c5deecad903af92059d0a1af`, a further read-only catalog query found that eight existing public tables grant both `anon` and `authenticated` effective `TRUNCATE`, `TRIGGER` and `MAINTAIN`: `ad_slot_pricing`, `area_requests`, `audit_events`, `customer_order_stats`, `order_reactions`, `phone_search_log`, `standing_events`, and `user_2fa`.
- Aggregate-only counts for all eight tables were zero. RLS does not constrain SQL TRUNCATE. This is a confirmed DB privilege finding, not proof of a PostgREST HTTP exploit. Created issue #158 for per-object review; no ACL was changed.
- Corrected the prior QA recheck wording about function defaults: absence of a global postgres-owned `pg_default_acl` function row means PostgreSQL's implicit global `PUBLIC EXECUTE` default remains; the explicit public-schema row does not cancel it. Storage also has schema-specific function defaults granting browser roles EXECUTE. Keep issue #124 open; do not change Supabase-managed Storage defaults or run blanket revokes.
- Refreshed QA state documents and marked old ACL inventory notes as superseded. No QA/Production DDL/DML, ACL/RLS/Auth/Storage writes, migration, deploy, secret, billing, DNS or hosting-setting change occurred.

## 2026-12-24 — Reconcile live QA schema and default-ACL state after develop sync

- The owner fast-forwarded local `develop` cleanly to `efd32b1aa32c56dcc2ed5ff09bac589c4c5212d0`; the commit corrects one SQL string literal in the new `start_chat` migration. Push Quality Gate, CodeQL, Invariants and Full Git History Secret Scan all succeeded.
- Rechecked QA project `qtuiklyvlboazwcgyvoz` using read-only metadata, migration inventory, security checks and catalog/aggregate SELECTs. The database contains a substantial EAH schema in `public` and `private`, contrary to the prior session snapshot. The migration ledger table is absent and `list_migrations` is empty; the canonical manifest remains `NOT_READY`, and `schema.sql` is missing from source.
- Aggregate counts were zero for businesses, profiles, offers, orders, chats, messages, reviews and business media; eight RLS-enabled tables with no policies also returned zero rows. This does not prove every relation is empty.
- QA security inventory reports 5 anon-executable and 43 authenticated-executable public SECURITY DEFINER functions, plus 8 RLS tables without policies. Public function default EXECUTE is restricted to postgres, but public table defaults still grant MAINTAIN/TRIGGER/TRUNCATE to anon and authenticated; the current ACL guard would fail. Supabase-managed storage defaults were not changed.
- The private schema has USAGE for anon/authenticated, but its actual PostgREST exposure was not established. The private HMAC-key table has no direct browser-role table grants. The live QA `start_chat` definition matches the corrected source body, but cannot establish complete migration lineage.
- Updated the canonical session and launch status to classify QA as **schema-present but unbaselined**, not schema-empty. Required next gate is a controlled schema-only snapshot compared with a clean disposable PG17 source-migration replay. No QA/Production writes, migration execution, ACL changes, Auth/Storage writes, deployment, secret, billing, DNS or hosting changes occurred.

## 2026-12-24 — Sync PWA updates branch after canonical state merge

- The owner fast-forwarded the local `develop` checkout to `9e78f4942508f4f1369b7f67049280613857cc7b`; the reported working tree was clean. `main` and `production-release` were not changed.
- PR #153 merged documentation-only state reconciliation into develop as `9e78f494`. It records the P0 Production direct-read policy gap and the owner's narrow private Hobby Preview exception.
- PR #151's feature branch had become one commit behind develop after #153. Verified there was no overlap between the 20 PR #151 application/test files and the five PR #153 documentation files.
- Created a two-parent merge commit `82e17842e2c7c91789df63c87f6d09c3d98e978b` on `feature/release-updates-pwa-latest-mainline` with current develop as the second parent; update used `expected_sha` and was non-force. PR #151 now compares **6 ahead / 0 behind** develop, still 20 application/test files.
- On exact PR #151 head `82e1784`, Invariants and Full Git History Secret Scan are SUCCESS; Quality Gate, CodeQL and Public UI Smoke were IN_PROGRESS at the last check. The older 5/5 pass on `9863484` is not substituted for the new head.
- The P1 Service Worker private-cache thread is resolved on current PR #151. The requested independent Codex re-review remains unavailable after the review usage limit; no exact-head Codex approval is claimed.
- A fresh Vercel inventory confirms the private Hobby Preview exception is owner-approved but no deployment is ready: project `eah` remains `live=false`, Git deployments remain disabled, the latest deployment is an old ERROR, Preview is missing the QA-only Service Role key and Groq key, and Preview Cloudinary/Upstash/Turnstile/OpenRouter resource isolation remains unverified.
- No deployment, secret read/decryption or mutation, Vercel setting, billing, DNS, Supabase write, branch promotion or Production operation occurred.
## 2026-12-24 — Confirm Production direct-read exposure of published QA/demo-named businesses (read-only)

- A focused Production catalog review counted 50 rows in `public.businesses`; all 50 match `qa-test-%`, `eah-qa-test-%` or `demo-%`, and all 50 are `is_published = true`. The query returned counts only and did not fetch names, UUIDs, owners or row payloads.
- The table has RLS enabled, but `anon` has column-level SELECT on 41 columns. The live permissive `businesses_public_select` policy currently targets `{anon,authenticated}` and checks only `is_published = true`. Therefore those published rows are readable through the direct public Data API path; a table-level SELECT privilege check alone would have missed this because the grant is column-level.
- Inspected the relevant live functions: `search_businesses` filters all three slug families; follower-count functions also apply the non-QA filter. Those RPC safeguards do not close direct-table access.
- Source migration `20261211120000_restrict_direct_business_reads_to_public_anon.sql` narrows the policy to `anon` and excludes all three patterns, but it is absent from the 104-entry Production migration ledger (latest recorded `20261111110948`). The live policy still has the older predicate.
- Added the evidence as a P0 launch blocker in the current state and Error Register and attached a reconciliation note to issue #128. Required path: QA restore + canonical baseline → apply/test exact policy migration on QA → RLS/pgTAP + role/read verification → separate owner-approved Production change. No record deletion or unpublishing is part of this review.
- All operations were read-only catalog/aggregate SELECTs. No database writes, secret changes, Vercel setting, deployment, branch promotion, billing or DNS change occurred.

## 2026-12-24 — PWA privacy correction, exact-head CI and Vercel Preview owner decision

- Reconciled PR #151 against its current exact head `9863484af57b0d47a735d0be7fbc5d2c73b589b4` (20 files; base `develop` at `9bdcd70c838567a893b7637ae3268bec30bd95b7)). Quality Gate, CodeQL, Invariants, Full Git History Secret Scan and Public UI Smoke all completed SUCCESS on that exact SHA (runs 51507839697, 51507839649, 51507839625, 51507839633 and 51507839624 respectively).
- Recorded the earlier P1 CodeQL/Codex review finding on head `a8e15bf2fb921be454a516f78cb2c4a6020e3e3b`: deferring a new Service Worker could leave a prior worker serving legacy private caches. The implementation at `5b02310a864200aa28f3e3bfc7c0c3e750f77282` now performs immediate install-time cleanup/activation only when known private-response caches exist; public/static-only caches retain user-approved deferral. The current `9863484` source and regression tests were manually inspected.
- The Codex re-review request for `5b02310` hit the review usage limit; no independent review result exists for current head `9863484`. PR #151 remains Draft pending exact-head independent review, protected QA Preview, signed-in role journeys and installed desktop/mobile PWA acceptance.
- Owner decision: private SSO-protected non-production Preview on the existing Vercel Hobby team is permitted for testing, with the owner accepting the possibility that Vercel may pause it or request payment. This narrow exception does not authorize public/commercial use, Production, an upgrade or billing changes.
- Runtime Preview remains blocked: QA has no EAH application schema/migrations, remote PG17 restore and baseline are not verified, manifest is NOT_READY, RLS/pgTAP are not run, and Preview lacks QA-only `SUPABASE_SERVICE_ROLE_KEY` and `GROQ_API_KEY`. No fail-closed guard was weakened.
- Refreshed canonical launch state and error register in the documentation PR. No changes to `develop`, `main`, `production-release`, Supabase data/schema, Vercel settings/deployments/secrets, billing, DNS or GitHub branch protections occurred.

## 2026-12-24 — Merge QA baseline guard and refresh launch-state evidence

- PR #87 was marked Ready and merged by squash into `develop` as `5d2c46725e7087785d4d862da75d1617a81fcee9`. Its exact feature head `79b96b4a4c168507aacfc55f7ea46670b88e9f39` passed Quality Gate, CodeQL, Invariants, Full Git History Secret Scan and Public UI Smoke. The merge adds a fail-closed QA schema verifier, required restore/default-ACL evidence, a complete path-sorted SQL inventory, externally pinned manifest hash, schema/migration digest checks, manifest-only SQL execution and 23 offline regression tests.
- The QA manifest remains deliberately `NOT_READY`; the remote PG17 restore, canonical schema, default-ACL proof and external manifest hash pin do not exist yet. QA DDL remains blocked before its first statement. RLS/pgTAP and database companion were SKIPPED / NOT RUN.
- PR #81 remains Draft. Its branch was synchronized with develop using merge commit `b66138acbca490c827872f8dd15542e1e868d021`; compare reports 0 commits behind and the diff contains only the 15 feature-owned application/test files. Exact-head CI is being rerun; authenticated Updates and installed-PWA acceptance on a protected Preview remain pending.
- A new read-only Production catalog recheck reconfirmed 50 published `qa-test-*` business records under the current anon/auth direct-read policy; authenticated browser-role INSERT/UPDATE on chats/messages and INSERT on order_requests; replayable `review_promo_post`; `start_chat` without QA slug guards; and partner invitation functions without row-lock/pending-state guards. Ten source migrations remain unapplied in the Production migration ledger.
- All SQL/catalog review in this session was read-only. No QA/Production SQL, DDL, DML, Auth/Storage writes, deployment, Vercel setting, secret, billing, domain, DNS or branch-protection change occurred. `main` and `production-release` remain at `f92a5b50`; the owner's local `main` is clean and synchronized.

## 2026-12-24 — QA/Production release model and Netlify retirement

- Owner clarified the operational model: experiment in a dedicated QA environment, approve changes, then release only selected work to the stable Production environment.
- Created Git branch `develop` from the latest `main` after the hosting-removal source commit passed all required source CI checks.
- Authoritative branch plan: `main` = Production source; `develop` = QA/Preview integration; `feature/*` and `bugfix/*` PR into `develop`; `hotfix/*` PR into `main` and reconcile back.
- Production deployment remains manual from the exact approved `main` SHA. Stable tags use `vMAJOR.MINOR.PATCH` only after Production verification; no release tag exists yet.
- Supabase Production ref `npmpiivmdksdirrumbmt` has 104 applied migrations and existing data; QA ref `qtuiklyvlboazwcgyvoz` has zero public tables and zero migrations. No SQL, DDL, DML, Auth, Storage or data changes were made.
- Read-only review found Production `public.release_notes` table has zero rows and authenticated lacks SELECT privilege despite a read RLS policy; QA does not have the table. Track/repair through a canonical migration and QA first; no DB mutation was performed.
- Current Service Worker uses `skipWaiting: true`, so user-visible update consent is not implemented. Record the branded update-available prompt and controlled reload as a required PWA feature.
- Retired Netlify source/dependency cleanup commit: `afa6dac19ae825702ee6922717aa8dbe2089698f`. Quality Gate, Public UI Smoke, CodeQL, Invariants, Context Map and full-history secret scan all succeeded.
- Vercel remains Hobby and Git deployments remain globally locked. No Preview/Production deployment, plan upgrade, secret edit, alias/domain/DNS change or paid operation occurred.


## 2026-12-24 — Correct QA RLS workflow guard and reconcile release guidance

- Investigated PR #81 Quality Gate failure [51457576190](https://github.com/NExB7R/EAH/actions/runs/51457576190). The failure came from a stale test guard expecting the manual RLS/pgTAP job to run on `main`; the current workflow correctly restricts it to `develop` with four required acknowledgements, `eah-qa-ddl` environment and repository variable gate.
- Fixed the static expectation in PR #82, head `f4ce46021496690fe780a890e3c399f812af260b`; merged by squash into `develop` as `d91d83d8ddaf048fdbcadff76f373e02c5583d7c`.
- Exact-head Quality Gate, CodeQL, Invariants and Full Git History Secret Scan succeeded. Database companion and RLS/pgTAP remained SKIPPED; no database connection or mutation occurred.
- Began one documentation reconciliation branch to remove stale direct-to-`main` instructions, retire the November workflow guide, route future Dependabot updates to `develop`, and clarify that public marketing launch is pending while Production already serves real users.
- No QA/Production database, Vercel, secret, billing, domain, DNS, deployment, repository visibility or branch-protection settings were changed.


## 2026-12-24 — Owner-approved Preview-only main and separate Production branch

- Owner clarified the desired Vercel workflow: use a stable Preview from the long-lived main branch; keep Production behind a separate locked branch and an explicit release request.
- Final branch/environment model: develop = QA integration; main = stable Vercel Preview source only; production-release = Vercel Production Branch.
- Created production-release from stable main SHA f92a5b50b627660ef4036adff4fec152583530bc. The branch creation did not create a deployment or change the Production database.
- Normal feature/bugfix flow: short-lived branches from develop, PR back to develop, isolated QA checks, then a reviewed develop-to-main PR to update the Preview.
- Production flow: only after the owner explicitly requests a release, open a separate main-to-production-release PR. Its approved merge updates the release source only; a separate explicit owner request is required for a manual Production deployment from the exact approved SHA. Hotfixes start from production-release and are reconciled to main and develop.
- Target Vercel routing after all prerequisites pass: Dashboard Production Branch = production-release; source allow-list wildcard false, main true (Preview), production-release false (manual Production only). The current web/vercel.json all-Git-deployments lock remains unchanged.
- Fixed preview URL candidate: https://eah-git-main-eah-74a0.vercel.app. It remains unapproved until a READY Preview from main confirms routing after the Dashboard Production Branch is changed to production-release.
- Vercel team eah-74a0 remains Hobby; no deployment was created because commercial eligibility and QA restore/schema/RLS plus QA-only Service Role/provenance remain unresolved.
- Netlify remains retired from active source. Historical build incident reports remain in the archive; no external Netlify account/site setting was changed.
- No Supabase SQL, DDL, DML, migration, Auth/Storage change, Vercel setting, deployment, secret, billing, domain, DNS or branch-protection setting was changed.


## 2026-12-24 — Arabic Updates categories and PWA consent refinement

- Reviewed Draft PR #81 against the owner's requirement for a simple, login-gated update history.
- Added the Removal category to the release-note domain type and made the four categories explicit: New, Improvement, Fix and Removal.
- Added separate category badges using the EAH palette: purple, teal, gold and red respectively. The Arabic page description now includes removals and changes as well as new features, improvements and fixes.
- Added a regression test for the complete category set. Existing release note content remains a QA preview record in the source-controlled catalogue; Production exposes only notes marked published.
- Verified source structure: /account/updates requires a signed-in session; the legacy Supabase release_notes table is not used; the PWA worker waits for the user's explicit Update now action and retains Later.
- Exact feature head at this change: ae8246ea1c414e0c4a6433ff56032f7d0b826db8. Quality Gate, CodeQL, Invariants, Full Git History Secret Scan and Public UI Smoke were still pending/in progress; database companion and RLS/pgTAP remain SKIPPED. No database, deployment or provider setting was changed.


## 2026-12-24 — Merge canonical release policy and sync Updates feature

- Merged PR #83 by squash into develop as `1dc5e0026523b1590bd2174d82d5076aa8be0b37`. Its exact-head Quality Gate, CodeQL, Invariants, Full Git History Secret Scan and verify passed. QA database companion and RLS/pgTAP remained SKIPPED.
- Synced the Updates/PWA feature branch with current develop using a merge commit `9a7526435cfc760d662b1806ae49e8059d4c48f5`. The merge kept the current develop release process and RLS verifier while carrying only the 15 feature-owned code/test files.
- Updated PR #81 description with the global drawer entry for buyer, seller and admin; the guest link is absent and direct access redirects to sign-in.
- On PR #81 head `9a7526435cfc760d662b1806ae49e8059d4c48f5`, Full Git History Secret Scan and verify passed at the last check; Quality Gate and CodeQL remained in progress and Public UI Smoke was queued. Database checks remain SKIPPED. The PR remains Draft pending full CI and authenticated/browser/PWA acceptance.
- No Vercel deployment, Dashboard change, Supabase SQL/DDL/DML, Auth/Storage mutation, secret, billing, domain, DNS or branch-protection setting was changed.


## 2026-12-24 — Clarify pending branch protection and final Updates CI state

- Corrected active instructions to distinguish the intended protected `production-release` branch from actual GitHub state: all three long-lived branches currently report `protected=false`; no Rulesets are active.
- Corrected the release guide so merging `main → production-release` updates the release source only. Production deployment remains a separate manual action from the exact owner-approved SHA after a distinct release request.
- PR #81 current head `ce358fa3e7d52e2f59e3640ffe8210ffef06e79f` is synchronized with develop and contains only 15 feature files (0 commits behind).
- On that exact head, Quality Gate, CodeQL, Invariants, Full Git History Secret Scan and verify passed. Public UI Smoke remains in progress; QA DB companion and RLS/pgTAP remain SKIPPED.
- No branch protection, Vercel Dashboard, deployment, Supabase, secret, billing, domain or DNS setting was changed.


## 2026-12-24 — Final PR #81 CI baseline and PR #85 merge

- PR #85 merged into develop as `3b96e68f858122307df09570528f2329187b3742` after Full Git History Secret Scan passed on exact head.
- Current release policy distinguishes the intended Production Branch from actual GitHub protections: develop, main and production-release are all unprotected pending owner configuration.
- PR #81 exact head `ce358fa3e7d52e2f59e3640ffe8210ffef06e79f` passed Quality Gate, CodeQL, Invariants, Full Git History Secret Scan, verify and Public UI Smoke.
- Database companion and RLS/pgTAP remain SKIPPED. PR #81 remains Draft because these checks do not validate the authenticated Updates route or the installed-PWA update-consent flow; a protected Vercel Preview is not available yet.
- No deployment, database mutation, branch-protection setting, secret, billing, domain or DNS change occurred.

## 2026-12-31 — Fix false-green changed-file Prettier gate

- Confirmed the Quality Gate's prior changed-file Prettier step was evaluating the `web/` pathspec from inside `web/`, producing an empty `web/web/` search and a misleading no-files success on PR #190.
- Fixed path discovery with `git -C "$GITHUB_WORKSPACE"`, NUL-delimited path handling, relative paths for Prettier, fail-closed PR inputs and actionable formatting diffs.
- Added an offline integration test that extracts and executes the real workflow script against a disposable temporary Git repository. It covers PR diff, push before/head range, workflow dispatch, names with spaces, Markdown exclusion and missing base SHA.
- Fixed the regression test formatting using the actual Prettier diff, then resolved one intermediate duplicate-comma TypeScript typo before final validation.
- PR #193 exact head `fbb9e54f010915c794071c542a7a068d996620d3`: Quality Gate **SUCCESS** (155 test files / 897 tests passed); changed-file Prettier explicitly checked `lib/verify-prettier-scope.test.ts` and passed; webpack, npm production audit, Knip, jscpd and offline QA guards passed. CodeQL, Invariants, Full Git History Secret Scan passed. Public UI Smoke **24/24 SUCCESS**.
- Database companion and RLS/pgTAP remain **SKIPPED / NOT RUN**. No live database, synthetic QA data, secrets, Vercel settings, deployment, billing or DNS changes were made.
- Remaining independent review is required before PR merge; the three long-lived branches remain unprotected.


## 2027-01-02 — Semantic icon audit and QA-homepage removal PRs

- Audited EAH icon usage by context. PR [#228](https://github.com/NExB7R/EAH/pull/228) adds the admin shield badge, restores coherent semantic icons for AI, categories, account states, announcements, primary branches, business settings, trust, order metrics and similar activities, and records the iconography contract in `docs/DESIGN_SYSTEM.md`.
- Retained `CrownGoldIcon` only for featured/paid/subscription/loyalty meanings within the touched surfaces. The EAH AI launcher in both the floating widget and mobile navigation now uses `SparklesIcon`.
- Exact-head CI first exposed missing `GiftIcon`/`SparklesIcon` imports and a malformed follow-up import. The missing `GiftIcon` reference in the offers section was later restored on the branch; the follow-up head `e50fb07e4e0f6be5828571359e8798a96a692f96` passed TypeScript but Quality Gate then failed only at changed-file Prettier, reporting 11 affected files. CodeQL, Invariants, Full Git History Secret Scan and Public UI Smoke passed on that pre-formatting head; repository-wide Prettier separately reported 454 legacy baseline files (informational, not the changed-file failure).
- The supplied QA URL maps to a Vercel READY deployment from `brand/1230-223345` at SHA `17107cb563154a61636b2654ad9c471388bc162b`. That branch is 98 commits ahead and 16 behind `develop`, so it was not merged or rewritten.
- PR [#229](https://github.com/NExB7R/EAH/pull/229) is a narrow three-path correction targeting only `brand/1230-223345`: it removes the "نفسك في إيه دلوقتي؟" `HomeWishes` component/styles and routes an empty directory through the existing `HomeDirectoryEmpty` state. The canonical `develop` branch already lacks `HomeWishes`.
- No PR was merged; no Preview/Production deployment, database/Auth/Storage operation, secret, provider setting, billing, domain or DNS change was made. Visual QA on a newly built Preview remains pending; the deployed QA alias still points to the previously recorded SHA until a separately approved deployment/update.


### 2027-01-02 — Follow-up: restore the offers icon import after exact-head CI

- Rechecked Quality Gate run [53214059708](https://github.com/NExB7R/EAH/actions/runs/53214059708) on the then-current branch head. TypeScript found that `GiftIcon` remained referenced by the `offers` section in `business-form-config.ts` but was no longer imported after the settings-icon mapping was changed.
- Restored the explicit `GiftIcon` import on commit `3ed1e1f5a3e2ac27ef17690108bc825cb0d4f5ac`. Category selectors continue using Utensils/Pill/Bike/Store, while the offers section retains Gift.
- Applied the exact Prettier output from the failing Quality Gate to the 11 changed files only: admin business overview/list, moderation fraud view, admin settings form, public business detail, merchant order settings, Palestine support page, AI widget, avatar CSS/component, and mobile app navigation. These were formatting-only edits; no behavior or role logic was changed.
- Aligned visible role terminology across the touched UI: the profile role theme now displays `الإدارة` / `صاحب النشاط` / `المستخدم`; admin error navigation and moderation decision labels say `الإدارة`; business-owner onboarding says `الإدارة` and `لوحة إدارة النشاط`; admin diagnostics prompt refers to `فريق الإدارة`; mobile admin navigation uses `التنقل السريع للإدارة`; owner search uses `أصحاب الأنشطة`; and merchant navigation uses `صاحب النشاط`. Technical role identifiers, permissions and authorization checks were not changed. These wording edits are separate from the 11-file formatting-only correction; their final combined head and documentation update require fresh exact-head CI before approval. Keep PR #228 Draft; database companion and RLS/pgTAP remain skipped, and authenticated/device visual review is still outstanding.
- Follow-up Quality Gate on head `83c81a70b613b8a8607561e859aafbd277c5e4b6` found two stale role-navigation assertions in `mobile-app-navigation.test.tsx` (the code used the approved aria labels but tests still expected the old labels); 935/937 tests passed and 2 failed. Updated the two assertions to the approved accessibility names. Prettier also reported three changed-file diffs in admin owner-search copy wrapping, the admin error boundary JSX layout, and business-owner success copy wrapping; applied the exact formatted forms. Latest branch head after these corrections is `e13f330f45800336a1779ea9214f7cf0b5fe9de6`; Full Git History Secret Scan and CodeQL are running, while Quality Gate/Public UI Smoke have not yet returned on that head. Do not reuse prior results; keep PR #228 Draft until the final SHA is fully green.

## 2027-01-02 — Story-led EAH homepage hero and official lamp identity

- Expanded the brand review work into a focused public-hero experience: the approved EAH lamp-and-smoke wordmark stays unchanged, the owner-configured hook remains fixed, and the supporting copy becomes a short seven-chapter story.
- The editable draft script covers local discovery, smart text/voice search, EAH AI, activity details, value for activity owners, free registration/basic plan and zero order commission, then a discovery-oriented close. The AI chapter is omitted when `ai_agent_enabled` is false.
- Kept the existing search form, voice-search callback, eligible activity marquee, category navigation and their routes/data contracts intact. Rebalanced desktop into a two-column brand/story composition; mobile stacks the brand and narrative before the existing search and category controls.
- Story progression is one-shot (5.2 seconds per chapter), pauses while the visitor interacts, supports manual previous/next and pause/resume/replay, and disables autoplay under `prefers-reduced-motion`. Touch controls retain 44px targets.
- Added focused tests for the story's opening, smart/voice search chapter, conditional AI chapter, pause/resume, completion and replay.
- Exact-head Quality Gate on intermediate SHA `831c222989990e89ad0ed2d6c6b5b0eb3eae3925` exposed a strict TypeScript error: indexed story-scene selection was not narrowed as non-empty. Added an explicit first-scene fallback on `4c03c12f1d2ea11d1efe887dffe2ccc6f978fdc7`. The corrected exact-head CI is pending; do not attribute older checks to this SHA.
- Browser visual UAT, 320–1440px screenshot review and real-device acceptance remain **NOT VERIFIED**. Keep PR #190 Draft until the script is agreed and visual acceptance is recorded.
- No Supabase SQL/DDL/DML, Auth/Storage writes, secrets, production data, Vercel settings/deployment, billing, DNS or branch-protection changes were made.
