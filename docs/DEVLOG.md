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

## 2026-12-24 — QA schema import review and staged database remediations

- Owner manually imported only the extracted schema.sql from the encrypted prelaunch export into eah-qa, then ran an owner-held upgrade/test SQL file. Reported output: 365 passed / 54 failed. The script and per-assertion output are not tracked; this is diagnostic only, not a reproducible RLS/pgTAP pass. A schema-only import is not a verified database restore.
- Read-only QA inventory: 85 public tables + one private table, all public tables have RLS, eight public tables have no policies, pgTAP 1.3.3 installed, and no application migration ledger. Queried system tables businesses, business_media, site_designs, subscription_plans, business_subscriptions, ad_slots and ad_slot_pricing are empty.
- Default ACL audit: postgres public table defaults still grant MAINTAIN, TRUNCATE and TRIGGER to anon/authenticated. QA manifest remains NOT_READY.
- Focused checks: business-type 4/4, merchant order settings 9/9, server-only table read grants 14/14, legacy RPC lockdown 30/30. The updated child privacy suite is 28/30; its two failures are the absent hidden-parent soft-delete policy exception and comment guard trigger. The updated 114-assertion catalog has 11 failures (#3/#4/#5/#6/#8 ACL, #44/#51 comments, #64/#65 RPCs, #91/#92 media). The owner's 365/54 aggregate cannot be fully mapped because that local SQL artifact and named output were not attached.
- Staged branch fix/qa-database-security-and-test-drift-2026-12-24 contains six fail-closed SQL migrations, catalog/child-privacy test corrections and an expanded QA manifest verifier. Nothing was executed on QA or Production. The catalog migration restores only the 14 reviewed plan rows and 4 existing ad slots, while rejecting partial/divergent values. It creates no home_footer or duration pricing. The atomic subscription migration retains its active/trial unique-index preflight. A 10-assertion catalog pgTAP test is now in the guarded workflow. Home-footer pricing is excluded pending a separate pricing decision.
- PR #155 merged to develop as efd32b1aa32c56dcc2ed5ff09bac589c4c5212d0, correcting the malformed SQL quote in the chat parent-lock migration. Exact-head Quality Gate, CodeQL, Invariants and Full History Secret Scan passed.
- PR #151 remains Draft. All five CI checks passed on exact head 82e1784, but the branch is now two commits behind develop after PRs #154/#155. Independent review and runtime PWA acceptance remain open.
- This review performed no Production query/write or migration, no additional QA DDL/DML, no Vercel setting/deployment/secret, billing, DNS, branch-protection, Auth or Storage mutation. The owner's schema import/test SQL were restricted to QA.
