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


## 2026-12-30 — Launch readiness recheck and controlled-runbook correction

- Re-inspected the live GitHub branch heads, exact-current-develop CI, Supabase project metadata/tables/migration inventories/advisors, Vercel project/deployment metadata and non-decrypted environment-variable names.
- Current develop SHA 4d581da75279d1f7b07e12cfe52b10e42d4216b7 passed Quality Gate, CodeQL, Public UI Smoke, Full Git History Secret Scan and Invariants on that exact SHA. These source checks do not replace QA restore, migration-lineage, RLS/pgTAP, role-flow, runtime or load testing.
- Reconfirmed Production P0 direct public-read gap in [issue #128](https://github.com/NExB7R/EAH/issues/128), ten source/ledger migration discrepancies, current browser-role ACL/SECURITY DEFINER review, and the need to preserve every Production record.
- Reconciled current QA state: 85 public application tables exist, but the migration ledger is empty, the baseline manifest remains NOT_READY and remote PostgreSQL 17 restore remains NOT_VERIFIED. The older “zero application tables” statement is superseded; QA remains frozen for DDL/RLS/pgTAP/fixtures until provenance and restore are verified.
- Rechecked Vercel: Hobby team, project metadata live=false, SSO enabled, Git deployments locked; READY Preview metadata exists for a feature branch, while no production-release deployment was returned. No deployment/configuration change was performed.
- Confirmed the Vercel Hobby non-commercial restriction and that Vercel Fair Use requires authorization for load testing. No load test was attempted. Supabase organization is Free; leaked-password protection is Pro+ per current Supabase documentation. No paid-plan or billing change was made.
- Replaced unsafe launch-day instructions and refreshed the canonical launch/session snapshots on branch docs/launch-safety-and-current-state-20261230. Added the conflicting runbook directives to ERROR_REGISTER.md.
- No Production/QA SQL, DDL, DML, migration, Auth/Storage mutation, secret read, Vercel setting, deployment, billing, DNS or branch-protection write occurred.
- Remaining critical sequence: verify remote QA restore and canonical migration baseline; validate security migrations and RLS/pgTAP on restored QA; fix the public-read/ACL issues with exact review and owner approvals; establish commercial hosting eligibility and monitoring; only then perform provider-authorized isolated capacity testing and launch approval.


## Read-only launch recheck and exact-branch CI updates — 30 December 2026

- Rechecked Production and QA through Supabase aggregate-only SQL/catalog queries. Each project returned one row in `auth.users`, `public.profiles` and `public.user_roles`; both returned zero in `businesses`, `business_branches`, `business_locations`, `offers`, `order_requests`, `chats`, `messages` and `business_reviews`. No identifiers or row values were read. This supersedes neither the historical 2 December 50-business snapshot nor the backup record; reconcile the discrepancy rather than infer deletion.
- Production's current `businesses_public_select` policy is anon-only and includes the three source exclusion prefixes, but source migration `20261211120000` remains absent from the 114-entry Production ledger. Keep issue #128 open for lineage/reconciliation.
- Production branch/location read policies still differ from QA: branch visibility checks active + published parent only, location visibility checks published parent only, and neither uses `private.is_public_non_qa_business`. Browser roles retain column SELECT on 13 branch and 7 location columns; no table-wide SELECT and no current child rows were found. Source migration `20261211121000` is absent. This is a pre-onboarding blocker.
- Production ACL sweep still reports anon MAINTAIN on 75 public tables and authenticated MAINTAIN on 77; both have TRUNCATE/TRIGGER on 8 tables. Advisors report 5 anon and 43 authenticated SECURITY DEFINER warnings, 114 multiple-permissive-policy warnings and leaked-password protection disabled. No grants, rows, Auth, Storage or settings were changed.
- PR #180 head `c2031d3` includes the idempotent private-schema detection regression test/fix; Quality Gate, CodeQL and Invariants pass. The manually gated restore workflow remains NOT RUN / NOT VERIFIED, and the PR remains open.
- PR #181 head `3860f87` updates the stale hero motion assertion to enforce the approved single 280ms opacity/transform entrance only under `prefers-reduced-motion: no-preference`. Quality Gate, CodeQL and Public UI Smoke were still running when this note was prepared; do not mark the PR ready until exact-head checks and visual review complete.
- Generated an external onboarding tracker with 28 public-source leads across restaurants, cafes, retail, pharmacies and delivery. These are prospects only: 0 contacted, 0 owner approvals, 0 verified contact/address records, 0 photo permissions and 0 EAH records created. No data has been imported to Production or QA.
- No Production/QA SQL writes, DDL, DML, migrations, grants, fixture creation, secrets, provider settings, billing, DNS, deployment or branch protection changes occurred.


## Follow-up exact-head CI verification — 30 December 2026

- PR #181 head `3860f87a46abeacd757881ce2556cdb775ba8ceb`: Quality Gate SUCCESS; 154 test files / 891 tests PASS; TypeScript, ESLint, Prettier changed-file check, Stylelint, Webpack build, QA offline guards, read-only SQL/RLS scanner regressions, npm production audit, Knip and jscpd all succeeded.
- PR #181 Public UI Smoke (public routes and responsive shell without Supabase), CodeQL, Full Git History Secret Scan and Invariants all SUCCESS. Database security tests and RLS/pgTAP remain SKIPPED because QA is not enabled for those jobs.
- The Vercel project has zero Preview deployments for `feature/ux-cinematic-system-2027`; no visual review or physical-phone acceptance can be claimed.
- PR #180 head `c2031d376be508eb05ee78eb8778ae71618daca2` remains green on Quality Gate, CodeQL and Invariants. No manual restore was run.
- No PR was merged. No deployment, database mutation, load test or provider setting change occurred.

## UI/brand PR integration audit — 30 December 2026

- Audited all 25 repository PRs reported open. The current experience/brand batch is PR #181–#191; all eleven exact current heads passed Quality Gate, CodeQL, Public UI Smoke (no database), Full Git History Secret Scan and Invariants (5/5 each). Exact SHAs and draft states are recorded in the authoritative top section of `docs/SESSION_STATE.md`.
- No PR in this batch was merged. GitHub returned no submitted reviews or inline review threads for these eleven PRs. Source CI does not replace independent review, authenticated role acceptance, live QA RLS/pgTAP, visual browser checks or phone acceptance.
- Reconciled the shared `web/components/business-tabs.module.css` change between #181 and #182; both branches contain blob `212fddcb45b097df929a8656971f4dc1df3a4004`.
- Identified `docs/DEVLOG.md` append overlap across multiple feature branches. Any integration must be sequential: accept one PR, sync the next branch to the new `develop` SHA, resolve the log append, then rerun exact-head checks.
- PR #170 is a separate older visual-system proposal: it is 9 commits ahead / 4 behind current `develop`, overlaps #181's visual CSS, and its own description still lists responsive browser verification as pending. Its footer/card-width work must be reconciled rather than discarded or merged blindly.
- PRs #151, #167 and #168 also use the older `f7e9ae3` base and need current-base review. PR #177 is a broad `main`-targeting batch with an unfilled PR template; the CI result alone is not release approval. PR #180's manual schema-only restore has not been dispatched. PRs #72 and #156 remain non-mergeable security/migration drafts.
- No merge, deployment, database write, migration, Auth/Storage mutation, permission change, secret read, provider setting, billing, DNS or branch-protection change occurred in this audit.
- Current outcome: source code checks are green for the eleven new UI/brand PRs; integration approval and visual/runtime/QA evidence remain separate open gates.


## 2026-12-31 — EAH launch-document consistency and terminology audit

- Reconciled active operating guidance with the 30 December read-only project evidence: QA contains 85 public application tables and one private application relation, but has no recorded application migration lineage; the canonical baseline remains `NOT_READY` and the isolated PostgreSQL 17 restore remains `NOT VERIFIED`. QA DDL, migrations, RLS/ACL changes, pgTAP and write-based tests remain blocked.
- Corrected the QA status in `AGENTS.md`, `docs/DEVELOPMENT_GUIDE.md`, `docs/TEST_ENVIRONMENT.md` and `docs/qa/README.md`; older empty-schema statements are explicitly historical/superseded.
- Synced the owner-approved `docs/PRODUCT_LANGUAGE.md`, `docs/PRODUCT_SPEC.md` and `docs/ROLES_MATRIX.md` wording from the existing approved `main` source into this review branch. Updated `AGENTS.md` and the development guide so user-facing labels remain الأدمن / صاحب النشاط / المستخدم, with الزائر as an access state and الإدارة as the platform team.
- Corrected the release workflow and Prettier evidence in `docs/QUALITY_GATES.md`: normal work starts from `develop`, and the dated 449-file repository-wide formatting debt is informational while changed-file formatting remains blocking. Fixed a duplicate checklist number.
- Scope is documentation only. No application source, SQL, migrations, database rows, Auth/Storage, secrets, Vercel settings, deployments, billing, DNS, or branch protections were changed. No tests requiring database writes or synthetic accounts were run.
- Documentation-only changes do not trigger the application Quality Gate because Markdown paths are excluded. The Full Git History Secret Scan must pass on the final exact PR head before merge; this does not certify application behavior or database security.
