## 2026-12-23 — Netlify PR Deploy Preview cancellation verified

- Rechecked Dependabot PRs #77, #78 and #79 through GitHub. Each head completed Quality Gate, CodeQL and Invariants successfully; database-security companion checks were not run and RLS/pgTAP remained skipped.
- The GitHub status context `netlify/eah-app/deploy-preview` was green for all three PRs, but the matching Netlify Bot comments explicitly state `Deploy Preview for eah-app canceled.`: [#77](https://github.com/NExB7R/EAH/pull/77#issuecomment-8010131820), [#78](https://github.com/NExB7R/EAH/pull/78#issuecomment-8010138446), [#79](https://github.com/NExB7R/EAH/pull/79#issuecomment-8010161933).
- Root `netlify.toml` still contains the owner-policy ignore command for `[context.deploy-preview]`. Netlify documents exit code 0 as stopping the build; the explicit bot cancellation is consistent with that control. A green GitHub status is not proof of a published preview.
- No PR was merged. #78 is an ESLint 9→10 major update; #79 is a jsdom 25→31 major update; #77 groups 12 package updates. Keep manual review and do not enable auto-merge.
- Resolved the specific PR-preview ambiguity as **CANCELED / NO PUBLISHED PREVIEW ESTABLISHED**. Privacy and environment scope for the separate `main` branch deploy remain unverified.
- No application source, dependency, Netlify setting, build, deployment, secret, database, DNS or billing configuration changed.

---

## 2026-12-23 — Launch readiness, hosting and monitoring audit

- Read-only GitHub, Supabase and Vercel recheck found 31 timestamped application migrations in source; 10 are absent from the Production migration ledger, which currently ends at `20261111110948` (104 applied records). The exact pending versions and scope are recorded in `docs/ERROR_REGISTER.md`.
- Production Supabase security/performance checks completed with warnings: 5 anon-executable SECURITY DEFINER routines, 43 authenticated-executable SECURITY DEFINER routines, leaked-password protection disabled, 114 multiple-permissive-policy findings, 8 RLS-enabled/no-policy relations, 3 unindexed FKs and 65 unused indexes. Findings were not blanket-modified.
- Isolated QA remains PostgreSQL 17.12, ACTIVE_HEALTHY, with no EAH app relations or migrations. The QA encrypted export is integrity-verified; restore, canonical schema baseline and baseline verifier remain open.
- Vercel project `eah` remains on Hobby with SSO protection enabled, no approved current deployment, and a fail-closed Preview build error due to a missing QA-only service-role key. The Production key remains Production-only. Third-party Preview environment-variable values were not decrypted or compared.
- Verified source foundation for monitoring: admin health dashboard, server-side health checks, client error intake with capped severity, 30-second critical pulse while the admin panel is open, and daily Cron health notifications. Vercel Cron only runs on Production deployments; scheduled execution is not verified. Current Cron alerts are in-app only and no external email/push alert was enabled.
- Added `.github/dependabot.yml` in commit `da7d67e9e89d40f802211efd34a601c55076c726`, scheduling grouped weekly npm and GitHub Actions dependency update PRs with a five-PR limit per ecosystem. No auto-merge was enabled.
- Sent a Vercel project settings update request for Git Fork Protection and protected source maps; the available project readback omitted these flags, so final state remains UNVERIFIED pending authoritative confirmation.
- Overall launch readiness estimated at approximately 50% based on release gates. This is a human operational estimate, not a test metric.
- No Supabase SQL/DDL/DML, migration, grants, Auth/Storage change, backup/restore, deployment, hosting-plan/billing change, DNS change or secret decryption was performed.

---

## 2026-12-23 — Repository documentation and file-hygiene pass

- Consolidated `docs/README.md` into one navigation index that points to `AGENTS.md` and the single current operational snapshot in `docs/SESSION_STATE.md`; it now classifies logs, dated audits, migrations, rollback stubs, seed stubs and retired compatibility pages as historical rather than competing instructions.
- Replaced contradictory old run/cleanup guidance in `docs/seeds/README.md` with a direct owner-policy stop notice. The existing SQL files remain fail-closed and were not deleted or re-enabled.
- Removed duplicate ignore patterns from the root `.gitignore` while preserving distinct secret, framework, backup, database-dump and local-tool exclusions.
- Reconciled the QA runbook, QA index and canonical session status with successful backup run `51440302867`, artifact `17707423188`, owner-side decryption and SHA-256 verification. Restore remains NOT VERIFIED; RLS/pgTAP remains SKIPPED / NOT RUN.
- Added a reusable AGENTS guard against asking the owner to install local database servers or containers on the limited-resource workstation.
- Tree audit at the reviewed base found 1,575 tracked entries and 257 files under `docs/`. Identical SQL blobs were reviewed and retained where the names are explicit fail-closed/compatibility paths; identical loading/error components were retained where they serve distinct route-level fallback paths; pointer/retired docs were retained to preserve inbound links. No mass file deletion or rename was performed.
- All changes in this pass are documentation or ignore-rule cleanup and were committed with `[skip ci] [skip netlify]`; no app/runtime source, migration SQL, database, hosting, secrets, billing or DNS was changed.

---

## 2026-12-23 — QA encrypted backup completed and integrity-verified

- Owner dispatched corrected QA-only workflow run [51440302867](https://github.com/NExB7R/EAH/actions/runs/51440302867) on `main`; export, PostgreSQL 17 validation, age encryption, encrypted artifact upload and runner plaintext cleanup all completed successfully.
- Artifact [eah-qa-encrypted-backup-51440302867](https://github.com/NExB7R/EAH/actions/runs/51440302867/artifacts/17707423188), ID `17707423188`, contains only the encrypted archive and checksum. GitHub reports 4,154 bytes and expiry 30 December 2026 21:20 UTC.
- Owner downloaded and decrypted the archive locally. The encrypted-file checksum passed, the archive listed exactly `roles.sql`, `schema.sql`, `data.sql` and `manifest.json`, manifest project/version checks passed, and all three per-file SHA-256 values and byte counts matched.
- Restore remains `NOT_VERIFIED`. Per owner direction, no PostgreSQL Server, Docker or Podman will be installed locally because the workstation has limited resources. Any later restore drill must use an explicitly approved remote isolated disposable PostgreSQL 17 target.
- No QA/Production DDL, DML, migrations, grants, extension changes, fixtures, seed/cleanup or deployments occurred. The seven-day GitHub artifact is a transfer copy, not the sole permanent backup.

---

## 2026-12-23 — QA backup owner runbook

- Added docs/operations/QA_BACKUP_AND_RESTORE.md with a terminal-first sequence to create the local age private key, configure the dedicated GitHub Environment and required reviewer, set the two Environment secrets through stdin, dispatch the QA-only export, download the encrypted artifact, verify checksums and decrypt locally.
- The runbook documents that the GitHub Environment must be created and reviewed by the owner. It contains no DB URL or key value. It explicitly keeps the restore drill as NOT VERIFIED and prohibits dispatching the schema-mutation workflow until the restore and baseline gates are met.
- No Environment, secret, backup, restore, DB connection, provider setting or deployment was changed.

---

## 2026-12-23 — QA backup data export exclusions completed

- Tightened the QA-only data dump exclusions to include `storage.buckets_analytics` alongside `storage.buckets_vectors` and `storage.vector_indexes`, following current Supabase restore guidance.
- Updated the isolated backup regression expectation and QA runbook. This is a source-only change; no backup workflow was dispatched and no database was queried or changed.

---

## 2026-12-23 — QA backup workflow context validation correction

- The first workflow declaration commit `29626448` received GitHub workflow-file check `51394425747` as FAILED with no jobs; the manual workflow did not execute and no DB/backup operation occurred.
- Root cause was use of `runner.temp` in job-level `env`. GitHub's context matrix excludes `runner` from `jobs.<job_id>.env` but permits it for step-level `env`. The value is now set only on the export and cleanup steps.
- Corrected workflow commit: `79d5dee6bc72c40bfa6dc6a253375545f225d550`. Quality Gate [51394623456](https://github.com/NExB7R/EAH/actions/runs/51394623456), CodeQL [51394623484](https://github.com/NExB7R/EAH/actions/runs/51394623484), Invariants [51394623379](https://github.com/NExB7R/EAH/actions/runs/51394623379), and Full Git History Secret Scan [51394623258](https://github.com/NExB7R/EAH/actions/runs/51394623258) all SUCCESS. The original tooling commit [29626448](https://github.com/NExB7R/EAH/commit/29626448b3b2895176affd8d382454f7af2f6e3e) also passed Quality Gate [51394428558](https://github.com/NExB7R/EAH/actions/runs/51394428558) and Public UI Smoke [51394428608](https://github.com/NExB7R/EAH/actions/runs/51394428608).
- The manual QA backup workflow remains undispatched. No environment secrets/reviewers were configured, no database connection attempted, no backup/restore performed, and no hosting/database setting changed.

---

## 2026-12-23 — QA-only encrypted backup path added

- Added `web/scripts/backup-qa.mjs` and regression tests. The exporter is hard-coded to QA Project Ref `qtuiklyvlboazwcgyvoz`, rejects Production/mismatched URLs, requires TLS and port 5432, verifies the live server is PostgreSQL 17, writes separate roles/schema/data dumps with private permissions, and records per-file SHA-256 in a manifest.
- Added the manual `.github/workflows/qa-encrypted-backup.yml`. It requires the exact `BACKUP-EAH-QA-ONLY` input and a dedicated `eah-qa-backup` GitHub Environment with separate QA database URL and age recipient. It encrypts before artifact upload; only the encrypted archive and checksum are uploaded (7-day retention); plaintext is removed from the ephemeral runner.
- Added `qa:backup:isolated` and included the new test file in `qa:test`, which is already executed by Quality Gate.
- Scope is limited: the Supabase CLI dump excludes managed Auth/Storage schemas and extension schemas; Storage bytes, Edge Functions, project settings and Vault secrets are also excluded. The manifest explicitly records `restore_drill: NOT_VERIFIED`.
- No secrets or GitHub Environment settings were created or edited; the workflow has not been dispatched. No database queries, SQL writes, migrations, backup, restore or deployment was performed. The backup tooling remains source-only until the owner configures and reviews the dedicated environment.

---

## 2026-12-23 — QA bootstrap lineage and database-workflow preflight review

- The owner fast-forwarded local `main` from `20af7a40` to `39ab8687`; terminal output confirmed a clean worktree, `origin/main` 0 ahead / 0 behind, and `session-start --check CURRENT`.
- Rechecked Supabase metadata and catalogs read-only: Production contains 86 application relations (85 in `public`, one in `private`) and 104 recorded migrations ending at `20261211110948`; isolated QA is ACTIVE_HEALTHY but has no EAH application relations or application migration records.
- Reconciled the current Git tree: 197 SQL files (112 historical migration-path files, 31 timestamped migrations, 35 SQL tests and 19 ancillary fail-closed files). The first timestamped migration and the curated 47-file QA patch sequence assume a pre-existing EAH schema; neither is a clean-install bootstrap. Generated TypeScript types do not preserve triggers, RLS policies, privileges or indexes and cannot substitute for a schema dump.
- Found a fail-closed gap in `.github/workflows/quality.yml`: the four manual Boolean acknowledgements and `EAH_RLS_TESTS_ENABLED` gate the database job, and the target guard validates the QA project ref, but `confirm_qa_schema_baseline` is not backed by a checked-in baseline manifest or checksum verifier. The job installs pgTAP before applying the 47 patches. QA currently has no application schema, so manual dispatch remains prohibited.
- Added the finding to `QA-BOOTSTRAP-ATTESTATION-GUARD-01`. The safe next order is a QA-specific encrypted backup, verified restore drill, provenance-backed clean-install schema baseline, QA default-ACL correction, and a manifest/hash verifier placed before any DDL.
- `netlify.toml` selects `web/` and configures `npm run build` for branch deploys; `main` is the designated private preview branch. Dashboard privacy and environment scopes remain unverified, so no source/workflow push or Netlify deployment was initiated. No database, Auth, Storage, provider secret, billing, DNS or hosting setting was changed.

---

## 2026-12-23 — Session bootstrap false-stale correction

- The owner terminal check at `7f47dbee` reported `Session state: STALE` because a policy-only update to the root `AGENTS.md` was included in the source freshness comparison.
- Added an explicit `:(exclude)AGENTS.md` pathspec to both freshness comparisons and a regression test proving that a root policy-document commit does not advance application/source freshness. The initial patch was followed by a formatting-only correction; final source commits are `63868e1` and `bff38de`.
- Quality Gate [51381120145](https://github.com/NExB7R/EAH/actions/runs/51381120145), CodeQL [51381120130](https://github.com/NExB7R/EAH/actions/runs/51381120130), Invariants [51381119999](https://github.com/NExB7R/EAH/actions/runs/51381119999), Context Map [51381120091](https://github.com/NExB7R/EAH/actions/runs/51381120091), and Full Git History Secret Scan [51381120124](https://github.com/NExB7R/EAH/actions/runs/51381120124) completed **SUCCESS** on `bff38de`. The subsequent ACL-test source commit `3db3b39` is now the recorded source/tooling checkpoint. Local sync is still pending; no local terminal state is inferred.

---

## 2026-12-23 — Order-expiry concurrency review

- Read-only source review of web/lib/data/orders-expire.ts (blob a51ad977870239949fd9534b4140769c4cb2b252) found that expireStaleOrders() runs a status-guarded UPDATE without returning the affected IDs, then continues using the pre-update candidate list for reaction insertion, missed-order counters/suspension, and merchant notifications.
- The function can be called concurrently from global admin-order work, business-scoped merchant-order work, and unawaited admin-dashboard housekeeping. A competing call whose guarded UPDATE matches zero rows can still proceed because the code checks only for an error, not the number of updated rows. Its separate reaction SELECT/INSERT is not an atomic idempotency claim. This is a plausible duplicate-side-effect race; no actual duplicate Production rows or notifications were inspected or claimed.
- A follow-up inspection of web/lib/notifications/server.ts (blob 141406d4670e11cba0e32bf92e8cba176ced9999) confirms createNotification() inserts a fresh notifications row without a dedupe key; pushTag is passed only to the push payload and is not stored/checked for database idempotency. This confirms duplicate in-app notification rows are possible on the stale-batch path, although no live duplicates were queried.
- Source correction committed on `main`: `4ca567bfc7735b12c8b5b3e35a5a53000b30d9d5` captures returned IDs from the guarded UPDATE and limits post-update reactions, counters/suspension and notifications to confirmed transitions. The mocked lost-race regression was added in `web/lib/data/orders-auto-core.test.ts` by `5946186ba6b138b474c673b95ab2ec2c18861bc2`. Quality Gate [51374274638](https://github.com/NExB7R/EAH/actions/runs/51374274638) completed **SUCCESS** on `5946186`, so that regression test is included in a successful run. Public UI Smoke [51374274541](https://github.com/NExB7R/EAH/actions/runs/51374274541) passed 24/24 public no-database checks. Context Map, CodeQL, Invariants and Full Git History Secret Scan also succeeded on `5946186`. No live database concurrency test or historical duplicate-row/notification audit was performed because QA has no EAH schema. No QA/Production SQL, rows, Auth, Storage, environment secrets, billing or DNS were changed.
- No QA/Production SQL, data, Auth, Storage, hosting, secrets, billing or DNS were changed.

---

## 2026-12-23 — QA/Production Default ACL parity and Supabase-managed owner boundary

- Read-only catalog comparison confirmed QA `eah-qa` is ACTIVE_HEALTHY on PostgreSQL 17.12 but has no EAH relations/functions in `public`/`private` and no applied EAH migrations. Supabase-managed system schemas remain present.
- QA's `postgres` default ACL for public tables grants all eight table privileges to anon/authenticated; Production's corresponding default grants only MAINTAIN/TRUNCATE/TRIGGER to those browser roles. QA is more permissive for future app tables even though no EAH application table currently exists there.
- Both projects show the platform-managed `supabase_admin` default ACL. Supabase documentation states that `postgres` cannot change these internal defaults; the grants affect only objects owned by that role. The read-only audit found zero public relations and zero public functions owned by `supabase_admin` in either project. The test now checks this supported ownership boundary instead of expecting an impossible default-ACL revoke.
- QA lacks `pgtap` and `fuzzystrmatch`; `supabase_vault` is 0.3.2 in QA and 0.3.1 in Production. No extensions were installed, removed or upgraded.
- The catalog remains at **111 assertions**. Quality Gate [51386110962](https://github.com/NExB7R/EAH/actions/runs/51386110962), CodeQL [51386111017](https://github.com/NExB7R/EAH/actions/runs/51386111017), Invariants [51386110959](https://github.com/NExB7R/EAH/actions/runs/51386110959), Context Map [51386111048](https://github.com/NExB7R/EAH/actions/runs/51386111048), and Full Git History Secret Scan [51386111382](https://github.com/NExB7R/EAH/actions/runs/51386111382) succeeded on `d1de9f8`. DB companion was NOT RUN; RLS/pgTAP was SKIPPED.
- Supabase Free has no automatic daily backup. The existing `qa:backup:prelaunch` command targets Production, not QA. No QA backup/restore or schema baseline is available. No database writes, extension changes, ACL/default changes, migrations, secrets, provider settings, billing, network restrictions or deployments occurred.

---
## 2026-12-23 — Preview environment scope audit and chat eligibility review

- Rechecked GitHub main: review base `18fe3caf8eab9658172e2a41e14d0df24b978c2e`; the 24 commits after source/tooling checkpoint `09de07a5598f142d89c23afc35bb077eada4bdd4` are documentation-only. The last owner-confirmed local checkpoint `b4f560748e8761eaa04d5775dd797aa548339992` is 31 commits behind this review base.
- Read-only Vercel metadata review (`decrypt=false`) confirmed Preview has the QA Supabase URL/publishable key/ref plus Cloudinary, OpenRouter, Upstash and Turnstile integration records; `NEXT_PUBLIC_APP_VERSION` is shared across Development/Preview/Production. Those integration variable names also have Production records. No environment values were decrypted or compared, so provider provenance and value equality are unknown; this is not a confirmed leak. `SUPABASE_SERVICE_ROLE_KEY` is Production-only and absent from Preview, matching the existing fail-closed Preview build error. No deployment, environment edit or credential copy occurred.
- Rechecked isolated Supabase QA: project remains ACTIVE_HEALTHY but has zero application tables in `public`/`private` and zero migration records. No backup/restore or canonical baseline was created.
- Reviewed the staged `start_chat` function in `20261211115000` and `20261216123000`: publication and non-QA slug validation are present in source, and concurrent first-contact reuse is idempotent, but the parent business row is not locked during eligibility validation. Recorded a P2 source-only TOCTOU follow-up; no SQL was executed and the migrations remain unapplied.
- Updated the canonical session state, Error Register, security/hosting instructions and release checklist to correct stale scope claims and preserve the new review evidence. Documentation-only changes; no application code, database, secrets, provider settings, billing, DNS or deployments changed.

---

## 2026-12-22 — Cross-role mobile UX and public discovery verification

- Consolidated responsive refinements across the admin workspace, seller workflows and insights, buyer account/loyalty/preferences, and public discovery/business-detail surfaces. The reviewed source span includes commits `0e140586` through `b388c586`; the latest application source checkpoint is `b388c586ae4e3687a281c096c96cd61e2f26b387`.
- Reviewed and corrected the moderation navigation/filter class collision: the three section tabs now use `sectionTabs`, while the four status filters use `filterTabs` and retain horizontal scrolling on narrow screens. Public business cards now include container-width-specific typography adjustments; fixed activity CTAs are offset above the shared mobile dock and safe area.
- Quality Gate [50963219179](https://github.com/NExB7R/EAH/actions/runs/50963219179) completed **SUCCESS**: **149/149 test files and 871/871 unit tests**; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack, QA fixture safety, database-target guards, read-only SQL scanner/RLS-test inventory checks, production-only npm audit (**0 vulnerabilities**), Knip and jscpd passed.
- CodeQL [50963219127](https://github.com/NExB7R/EAH/actions/runs/50963219127), Invariants [50963219116](https://github.com/NExB7R/EAH/actions/runs/50963219116), Context Map [50963219119](https://github.com/NExB7R/EAH/actions/runs/50963219119), and Full Git History Secret Scan [50963219289](https://github.com/NExB7R/EAH/actions/runs/50963219289) completed **SUCCESS**.
- Public UI Smoke (no database) [50963219183](https://github.com/NExB7R/EAH/actions/runs/50963219183) completed **SUCCESS — 24/24 Playwright tests**. Coverage includes public routes, PWA behavior, no horizontal overflow from 320px through desktop, navigation labels and 44px touch targets across the configured phone/tablet/desktop widths. The harness intentionally uses a closed local Supabase endpoint and no user/service credentials.
- Verification boundary: this does not authenticate admin, seller or buyer accounts, does not validate protected role journeys or the fixed CTA against a real published activity, and does not prove Production RLS/RPC behavior. Database security job status is explicitly **NOT RUN**; RLS/pgTAP is **SKIPPED** because isolated QA has no EAH application schema.
- Informational debt remains: full dependency-tree audit reports two High findings — direct `jsdom` and transitive `parse5` (fix proposal requires major `jsdom@31.3.0`; dry-run proposed zero changes); production dependency audit remains clean. Repository-wide Prettier still reports legacy style issues in 440 files; all changed files passed. No broad formatting rewrite was applied.
- No Production SQL, migration, QA schema write, Auth account, synthetic persisted fixture, provider secret, deployment, DNS, or billing setting was changed.

---

## 2026-12-22 — Mobile moderation tab CSS cascade correction

- Reviewed the mobile admin filters and workspace tabs introduced in `d31dcc091ceb095cbed445efb96bef4cc7857a45`. The moderation stylesheet has two `.tabs` declarations; the later base declaration changes the container to `display: flex`, so the new max-640px `grid-template-columns` override alone did not activate CSS Grid.
- Corrected the final mobile rule in `web/app/admin/moderation/moderation.module.css` with an explicit `display: grid` in commit `00cd035f66914c60af5a3328802f6bbc266c35f0`. The change is CSS-only and does not alter routes, role checks, data access or database state.
- At the time of this note, Invariants, Context Map and Full Git History Secret Scan on `00cd035f` had passed; Quality Gate, CodeQL and Public UI Smoke were still running. Protected authenticated admin visual QA remains unverified, and RLS/pgTAP remains SKIPPED because isolated QA has no application schema.

---

## 2026-12-22 — Mobile admin navigation and responsive workspace actions

- Added a dedicated mobile admin navigation destination set: Home, Activities, Users and Orders. The Users destination uses the already-exported `UserIcon`; the ads page remains available elsewhere in the admin workspace and was removed only from this four-slot mobile shortcut set.
- The first UI commit `0e140586ccf7fa4c3ed027d177dbd948ee984c83` introduced the `UserIcon` reference without importing it. GitHub Quality Gate caught the exact TypeScript error `TS2304: Cannot find name 'UserIcon'`. Follow-up commit `d1cb953a71eaf1e35ce326f1ceb68034005a221e` added the existing icon to the import list; no new icon asset was created.
- Follow-up responsive changes: `2cc0b9ede0ba9d730ac3e500373cf5314b0605cd` moves new-business wizard actions into normal document flow at widths up to 768px, preventing collision with the shared app dock. `977d2ddd9937bc6db33a1643ab7a20d03e1a990c` brings admin quick-control groups above the long main feed, using two groups per row on normal phone/tablet widths and a single group column at 380px and below.
- Source files were reviewed: `UserIcon` is exported from `web/components/icons/index.tsx`; the mobile navigation tests were updated for the four admin destinations; wizard markup contains the expected `navRight`, back, next and create action classes used by the responsive CSS.
- Latest source commit at this record: `b06fa33346e6efed251e3950431af6f221a0f2f7`. Quality Gate [50959215341](https://github.com/NExB7R/EAH/actions/runs/50959215341) completed **SUCCESS**: 149/149 test files and 871/871 unit tests; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack, QA fixture safety and target guards, SQL scanner/RLS inventory checks, production npm audit (**0 vulnerabilities**), Knip and jscpd passed. CodeQL [50959215394](https://github.com/NExB7R/EAH/actions/runs/50959215394), Invariants [50959215295](https://github.com/NExB7R/EAH/actions/runs/50959215295), Context Map [50959215285](https://github.com/NExB7R/EAH/actions/runs/50959215285), and Full Git History Secret Scan [50959215455](https://github.com/NExB7R/EAH/actions/runs/50959215455) completed **SUCCESS**. Public UI Smoke [50959215250](https://github.com/NExB7R/EAH/actions/runs/50959215250) completed **SUCCESS — 24/24 Playwright tests** in 2.5 minutes, including responsive shell/no-horizontal-overflow coverage from 320px through desktop widths. This suite is no-database public-route coverage; it does not authenticate an admin or verify the protected admin workspace visually. The full dependency-tree audit remains informational with 2 high-severity findings; the repository-wide Prettier baseline retains legacy debt, while changed-file Prettier passed.
- RLS/pgTAP remains **SKIPPED**, and the companion database security job explicitly records **NOT RUN** because isolated QA has no EAH application schema. No Vercel/Netlify deployment, database write, secret change or billing action was performed.

---

## 2026-12-22 — Production migration delta and server-only data ACL recheck

- Re-read the live Production Supabase migration list: it still ends at 20261211110948. Confirmed exactly nine later timestamped application migrations in Git are not recorded in the live history. Reviewed all nine source files and separated the non-timestamped docs/migrations/2026-12-02-public-search-definer-hardening.sql patch from that count; the split migration lineage still prevents treating the timestamp list as a safe stand-alone execution plan.
- Confirmed by read-only privilege checks that badge_catalog and standing_events have RLS enabled, zero policies and no SELECT grants to anon, authenticated or service_role. Current code reads badge definitions through a caller-scoped service client after identity/target validation and reads standing history through createAdminServiceClient(); the missing service_role grants therefore block the intended server-only reads. Source migration 20261211113000 grants SELECT only to service_role and includes no-write assertions; its 14-assertion test is read-only catalog coverage but was not run against an application DB.
- Confirmed the three additive index names from 20261211114000 are absent: idx_business_subscriptions_approved_by, idx_standing_events_admin_id and idx_standing_events_user_id. The separate 3-assertion test is catalog-only and remains unexecuted against isolated QA.
- Reviewed source migrations for the business direct-read boundary, branch/location parent scope, chat/partner state transitions, replay-safe promo approval, bounded merchant reports, RPC-only chat writes and concurrent start_chat. All nine are Git-only and remain unapplied in Production. Their exact prerequisites and the separate docs/migrations patch sequence require full QA schema lineage and backup/restore before any application.
- Supabase Production remains ACTIVE_HEALTHY / PostgreSQL 17.6.1.166. No Production or QA SQL/DDL/DML, grants, indexes, migrations, test data, Auth/Storage writes, backups/restores, hosting, secrets or deployment changes were made.

- Follow-up source-order reconciliation: compared all 30 current `web/supabase/migrations/*.sql` version prefixes with the live 104-record Production ledger. **21 versions are recorded and nine remain absent**; the already-applied helper migration `20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` is confirmed as the prerequisite for the branch/location policy migration. The Quality workflow's curated security segment orders that helper before the nine later fixes, and applies the concurrency-safe `start_chat` definition after its earlier QA/partner guard.
- Reviewed the current CI test map: 55 SECURITY DEFINER/RPC boundary assertions, 14 server-only read-grant assertions, three FK-index assertions and 87 read-only catalog assertions cover the intended metadata/function-definition contracts. The two row-visibility tests that create synthetic business/branch/location fixtures remain explicitly **DO NOT EXECUTE**; row-level behavior is still unverified. No QA DDL or pgTAP was run.
- Focused caller review covered public discovery/detail, seller ownership, admin business operations, reviews, activities, contact/action tracking, sitemap and AI discovery. Those paths use server-side service clients or owner-filtered session reads as intended; review/activity/tracking endpoints also reject QA/demo slugs. This is source inspection only, not exhaustive runtime proof.
- Owner local sync was verified: local `main` is clean and matches `origin/main` at `8515df03e1009ef5a7051505c39928707c06352c`; `node scripts/session-start.mjs --check` reports CURRENT. The current documentation updates are source-control records only.

---
## 2026-12-22 — Session freshness semantics and child-policy security recheck

- Reconciled the bootstrap's checkpoint meaning. The canonical state now keeps source/tooling and application/UI runtime checkpoints separate: d2272f6 is the newest source commit in the bootstrap comparison scope (RLS scanner/catalog-test tooling), while 126f07e remains the last verified UI runtime. This avoids reporting a tooling commit as an application release without hiding it from freshness checks.
- Updated scripts/session-start.mjs to accept the canonical Latest source/tooling checkpoint heading and retain compatibility with both former application/UI labels. Updated scripts/session-start.test.mjs with coverage for all three heading forms.
- Verification on parser SHA 9ef5a78284266ea675fff6b2da84ee146601bfe3: Quality Gate [50954181540](https://github.com/NExB7R/EAH/actions/runs/50954181540), CodeQL [50954181517](https://github.com/NExB7R/EAH/actions/runs/50954181517), Context Map [50954181431](https://github.com/NExB7R/EAH/actions/runs/50954181431) and Invariants [50954181471](https://github.com/NExB7R/EAH/actions/runs/50954181471) all SUCCESS. Verification on test SHA 159d59ea5429c1912405dd82bfc1fc1e94590809: Quality Gate [50954189632](https://github.com/NExB7R/EAH/actions/runs/50954189632) SUCCESS (149 test files / 871 unit tests, TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack, QA/static SQL guards, production-only npm audit, Knip and jscpd); CodeQL [50954189522](https://github.com/NExB7R/EAH/actions/runs/50954189522), Invariants [50954189529](https://github.com/NExB7R/EAH/actions/runs/50954189529), Context Map [50954189490](https://github.com/NExB7R/EAH/actions/runs/50954189490) and Full Git History Secret Scan [50954189506](https://github.com/NExB7R/EAH/actions/runs/50954189506) all SUCCESS. The database security job explicitly reported NOT RUN and RLS/pgTAP remained SKIPPED.
- A fresh Production catalog comparison found zero exact duplicate permissive RLS policy definitions. The 114 Supabase Advisor overlap warnings represent overlapping policy scopes, not 114 identical duplicates; no blanket policy removal is appropriate.
- Rechecked business_branches and business_locations: anonymous column-level SELECT grants exist, but both tables have zero rows and no child-row disclosure was established. Their current public read policies still lack the non-QA parent helper; migration 20261211121000_scope_branch_and_location_reads_to_public_businesses.sql remains source-only. Its fixture-writing behavioural test remains excluded; no test data was created.
- Focused live definition review confirmed server-managed review/moderation fields, one-time owner replies to approved reviews, order-state restrictions on buyer/seller updates, and a unique constraint on referrals.referred_id. These are catalog/definition findings only; the corresponding live tables had zero rows and behavioural pgTAP was not run.
- No application/UI runtime, Supabase row, schema, privilege, Auth/Storage setting, hosting configuration, secret, deployment, billing, domain or DNS change was made. No fake accounts or persisted fixtures were created.

---
## 2026-12-22 — Production boundary recheck, catalog assertion repair, and scanner regression guard

- A fresh read-only Production inspection confirmed the database migration ledger ends at `20261211110948`; later source security migrations are not live. The public `businesses_public_select` policy still targets `anon, authenticated` with only `is_published = true`. Both browser roles have selected-column SELECT grants, and a read-only count found **50 published QA/demo-prefixed activities**. This is a confirmed P1 direct-row exposure separate from the already-filtered `search_businesses` RPC.
- Production `authenticated` still has direct INSERT/UPDATE grants on `chats` and `messages`, with permissive participant policies outside the validated `start_chat` path. `chats`, `messages`, `promo_posts` and `business_reviews` each had 0 rows at inspection time; this is reachable-path evidence, not evidence of past use. Relevant source migrations for the businesses policy, chat write ACL, chat concurrency, promo replay, partner invitation locks, review reply and report-period cap remain unapplied to Production.
- The 22 December Production Advisor check returned zero Critical findings but still warns of 5 anon / 43 authenticated SECURITY DEFINER functions, 114 multiple-permissive-policy combinations and disabled leaked-password protection. The `private` schema remains a conditional exposure gate: catalog grants exist for authenticated helper calls, but the hosted API → Exposed schemas list is not accessible through the connected tools. No blanket revoke was performed.
- Repaired 15 duplicate `ILIKE` predicates in `web/supabase/tests/security-boundary-catalog.test.sql` so the assertions now check independent facts (approved state, caller identity, anonymous status, root-comment linkage, roles, active/time windows and parent helper scope). Added `scanDuplicatePolicyCatalogPredicates` to `web/scripts/verify-rls-tests-read-only.mjs`, with two regression cases that reject repeated identical `qual/with_check` predicates and accept independent ones. The standard Quality Gate now applies this check specifically to the catalog suite.
- Source/tooling SHA `d2272f699144e7563e3cab71a32e8fc915514090`: Quality Gate [50948906378](https://github.com/NExB7R/EAH/actions/runs/50948906378) SUCCESS (149 test files / 871 unit tests; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack, QA fixture and target guards, 13 SQL scanner tests, read-only scan of 27 SQL files, 34-test SQL inventory, production npm audit **0 vulnerabilities**, Knip and jscpd). CodeQL [50948906348](https://github.com/NExB7R/EAH/actions/runs/50948906348), Invariants [50948906493](https://github.com/NExB7R/EAH/actions/runs/50948906493), Context Map [50948906435](https://github.com/NExB7R/EAH/actions/runs/50948906435) and Full Git History Secret Scan [50948906395](https://github.com/NExB7R/EAH/actions/runs/50948906395) all SUCCESS. RLS/pgTAP remains SKIPPED / NOT RUN because QA has no EAH application schema.
- Quality Gate still reports the full dependency-tree audit as informational with 2 high-severity findings, while the production-only audit remains at 0 vulnerabilities. The repository-wide Prettier baseline reports 439 legacy files; changed files passed strict formatting. These are tracked debt, not concealed as full-repository zero warnings.
- Latest verified UI runtime remains `126f07eac806953dcbd631984bbb8e6bf15f012d`; the 34 commits since that checkpoint touch documentation, the session bootstrap, SQL catalog tests and the read-only SQL guard/tests, not application UI/runtime routes.
- The owner-directed no-cost-first plan remains in force. No Production/QA SQL, migration, DDL/DML, grants, Auth setting, secret, deployment, billing, hosting, domain or DNS changes were made. No fake Auth accounts, fixtures or application rows were created.
- At the current main checkpoint before this docs update `8989c8e340144501571c3eabff99bf9d732471a9`, owner-confirmed local HEAD `41e29fb5d46ac7feec9a1cd84df1e549e188fecb` was 19 commits behind with no local-only commits. PR #72 remains Draft and is 144 ahead / 200 behind; PR #73 remains non-mergeable.

---

## 2026-12-22 — Session checkpoint parser fix and fresh Supabase advisor review

- Owner-supplied terminal output after sync to `41e29fb5` showed `Session state freshness: UNAVAILABLE` while the canonical session file recorded `Latest application/UI source checkpoint`. Root cause: the bootstrap regex accepted only the legacy `Latest application/UI code` heading. Updated `scripts/session-start.mjs` to support both labels and changed the fixture to use the exact current heading while retaining a legacy compatibility test.
- Verification on source/tooling SHA `53b5e25291774451cea01577befd47ce2cab7af1`: Invariants [50939859363](https://github.com/NExB7R/EAH/actions/runs/50939859363) SUCCESS (8 native Node bootstrap tests); Quality Gate [50939859187](https://github.com/NExB7R/EAH/actions/runs/50939859187) SUCCESS (149 test files / 871 unit tests, Webpack, TypeScript, ESLint, Prettier, Stylelint, QA/static guards, production audit with 0 vulnerabilities, Knip and jscpd); CodeQL [50939859131](https://github.com/NExB7R/EAH/actions/runs/50939859131), full-history secret scan [50939859206](https://github.com/NExB7R/EAH/actions/runs/50939859206) and Context Map [50939859099](https://github.com/NExB7R/EAH/actions/runs/50939859099) all SUCCESS. RLS/pgTAP remains SKIPPED because isolated QA has no application schema.
- Fresh read-only Supabase checks on 22 December: primary EAH project ACTIVE_HEALTHY / PostgreSQL 17.6.1.166; Supabase Issues reports 0 Critical findings but warns of 5 anon-executable SECURITY DEFINER functions, 43 authenticated-executable SECURITY DEFINER functions, 114 multiple-permissive-policy combinations and disabled leaked-password protection. These findings require per-function and table/action review; no blanket EXECUTE or policy revocation. The QA project eah-qa remains ACTIVE_HEALTHY / PostgreSQL 17.12.0.002, with zero application tables in `public/private`, zero migrations, and no Advisor findings because there is no application schema to assess.
- Updated `docs/ERROR_REGISTER.md` with OPS-SESSION-STATE-PARSER-01 and PROD-SUPABASE-ADVISOR-WARNINGS-01, and `docs/SECURITY.md` with the current Production Advisor snapshot. `docs/SESSION_STATE.md` remains the single operational status source.
- The owner asked to defer all paid subscriptions/credits/hosting changes until the last launch stage. No purchases, deployments, secrets, database writes, migrations, Auth settings, DNS or hosting changes occurred.
- At the verified main checkpoint `e38fe403e9300049c69f5909cb06e7ba05a37b80`, the owner-confirmed local HEAD `41e29fb5` was 6 commits behind main with no local-only commits; all intervening changes were scripts/docs/context map. PR #72 remained Draft (144 ahead / 187 behind), and PR #73 remained non-mergeable.

---
## 2026-12-21 — Seasonal design polish, full engine coverage and current UI verification

- Localized all seven seasonal campaign eyebrow labels to natural Arabic, added a regression guard against Latin-letter campaign copy, and checked the Egyptian 2027 date windows against NRIAG's 1448 AH guide / local calendar reporting (all dates remain forecasts pending official announcements).
- Kept campaign and admin-season surfaces inside the existing EAH purple/gold palette and shared surface tokens; changed the automatic-mode indicator from the semantic success teal to primary purple; improved the readability of admin quick-group and season option labels.
- Extended seasonal unit coverage to all seven manual overrides, inclusive start/end boundaries, all seven preview IDs, `super_admin` acceptance, customer/merchant/null rejection and invalid preview rejection. An initial authorization test accidentally exercised the current automatic season after rejecting a preview; it was corrected to set `mode: 'off'`, isolating authorization from automatic date resolution.
- Exact source SHA `126f07eac806953dcbd631984bbb8e6bf15f012d`: Quality Gate [50823566490](https://github.com/NExB7R/EAH/actions/runs/50823566490) SUCCESS — 149 test files / 871 unit tests; TS, ESLint, Prettier, Stylelint, Webpack, SQL/QA static guards, Knip, jscpd and production npm audit (0 vulnerabilities). Public UI Smoke [50823566471](https://github.com/NExB7R/EAH/actions/runs/50823566471) SUCCESS — 24/24 responsive Playwright. CodeQL [50823566698](https://github.com/NExB7R/EAH/actions/runs/50823566698), Invariants [50823566474](https://github.com/NExB7R/EAH/actions/runs/50823566474), Context Map [50823566416](https://github.com/NExB7R/EAH/actions/runs/50823566416) and full-history secret scan [50823566581](https://github.com/NExB7R/EAH/actions/runs/50823566581) all SUCCESS.
- Re-reviewed PR #72 against current main. Its branch is deeply diverged (144 ahead / 168 behind at main 1062f6e); the staged business-review ACL migration would break current-main session-client writes until the PR's server-action refactor is reconciled. Duplicate predicates in the branch's new SQL catalog test also require cleanup. Kept Draft/unmerged and recorded the dependency in `docs/operations/PR_72_STATIC_REVIEW_2026-12-21.md` and `docs/ERROR_REGISTER.md`.
- Seasonal admin/home integration remains incomplete and is documented as P1: stored `seasonal_edition_mode` is not read by the public resolver, admin links use `?season=` but the route reads `campaignPreview`, and session checks cover only two of seven editions. `web/app/page.tsx` is protected; no edit was made without owner approval.
- No QA or Production database writes, migrations, cleanup, backup/restore, Auth/Storage changes, deployment, billing/DNS or environment/secret changes occurred.

---
## 2026-12-21 — Seasonal UI verification and automated session-state freshness

- Fixed the seasonal banner's CSS-module selector typing, replaced dynamic component creation with a stable icon component, and corrected the 320px public mobile dock label. Updated its four stale role/navigation assertions and increased section-label type from 0.68rem to 0.7rem to satisfy the 11px no-truncation Playwright threshold.
- Reconciled all seven seasonal accent values and their banner CSS with the existing EAH purple/gold brand tokens. Added a unit regression test that rejects unapproved seasonal accent colors; no second campaign palette was introduced.
- Verified the seasonal/UI source checkpoint `89bcbd73477d7edbc2f5bf38e3a0a93172f21163`: Quality Gate [50819303096](https://github.com/NExB7R/EAH/actions/runs/50819303096) SUCCESS (149 test files / 868 unit tests, Webpack build and production dependency audit with 0 reported vulnerabilities); Public UI Smoke [50819303151](https://github.com/NExB7R/EAH/actions/runs/50819303151) SUCCESS (24/24, including 320–1280px responsive shell); CodeQL [50819303087](https://github.com/NExB7R/EAH/actions/runs/50819303087), Invariants [50819303026](https://github.com/NExB7R/EAH/actions/runs/50819303026), Context Map [50819303127](https://github.com/NExB7R/EAH/actions/runs/50819303127) and Full Git History Secret Scan [50819303015](https://github.com/NExB7R/EAH/actions/runs/50819303015) all SUCCESS.
- Extended the read-only `scripts/session-start.mjs` bootstrap to compare the recorded application/UI checkpoint in `docs/SESSION_STATE.md` with the latest application/source commit already present locally. It reports CURRENT, STALE, CHECK REQUIRED or UNAVAILABLE; freshness is a warning only, never a network call or a failed sync gate. Documentation-only commits and the bootstrap's own implementation/test files are excluded from the source-change count.
- Added two regression cases for current and stale snapshots, and updated AGENTS.md / NEW_SESSION_BRIEF.md to require evidence refresh when stale. CI caught the Markdown-bold checkpoint syntax and a count that initially included an intervening docs-only commit; both were corrected. Invariants [50820278956](https://github.com/NExB7R/EAH/actions/runs/50820278956) SUCCESS on `9030d872897149fa30206d2676860794ef20ceb2`; Context Map [50820278992](https://github.com/NExB7R/EAH/actions/runs/50820278992) and Full Git History Secret Scan [50820278996](https://github.com/NExB7R/EAH/actions/runs/50820278996) also SUCCESS. Quality Gate [50820278961](https://github.com/NExB7R/EAH/actions/runs/50820278961) and CodeQL [50820278895](https://github.com/NExB7R/EAH/actions/runs/50820278895) subsequently completed SUCCESS; Quality Gate confirmed 149 test files / 868 unit tests, Webpack build, production audit (0 vulnerabilities), Knip and jscpd.
- The admin seasonal setting remains disconnected from the public resolver because the home page `web/app/page.tsx` is protected by SACRED.md and requires exact owner approval. See `docs/SEASONAL_EDITION_2027.md`.
- No Supabase database was mutated, no backup/restore was performed, no test accounts or persisted synthetic records were created, and no deployment/provider/secret/billing/domain setting was changed.

---

## 2026-12-21 — Egyptian seasonal editions, admin command center, and mobile/surface polish

- Expanded `web/lib/seasonal-edition.ts` into a shared 7-edition Egyptian calendar (`christmas-newyear-2027`, `ramadan-2027`, `eid-fitr-2027`, `sham-nessim-2027`, `eid-adha-2027`, `mawlid-2027`, `back-to-school-2027`) with Cairo-local dates, Arabic metadata catalog, `isSeasonalEdition`, and `normalizeSeasonalEditionMode`. Updated `web/lib/seasonal-edition.test.ts` with regression coverage for all seven seasons, overrides, and the `super_admin`-only preview guard.
- Upgraded `web/components/seasonal-edition-banner.tsx` and `.module.css` with custom minimal SVG artwork and tonal color palettes for every Egyptian season, preserving RTL layout, touch targets, and reduced-motion compliance.
- Wired `seasonal_edition_mode` into the existing `app_settings` JSONB key `'site'` via `web/lib/data/site-settings.ts` and `web/app/admin/settings/actions.ts` (`zod` enum validation + `requireAdmin()` + existing audit log), with no DB migration required.
- Upgraded `web/app/admin/settings/settings-form.tsx` and `.module.css` with a responsive Egyptian Seasons control section (`#seasonal-editions`) and direct `/?season=...` preview links; removed the empty `<label>إيميل الدعم الرسمي</label>` bug with no input.
- Reorganized `web/app/admin/page.tsx` and `.module.css` quick actions into 4 clear operational groups (الأنشطة والمحتوى، التشغيل والمتابعة، المواسم والتواصل، النظام والتحكم).
- Polished Material-3-inspired tonal surfaces, active icon pill, tactile `:active` press feedback, and fine-pointer hover guards in `web/components/mobile-app-navigation.module.css` (preserving the remote `var(--bg-surface)` opaque compositing optimization and readable `0.7rem` labels), `web/components/dashboard/stat-card.module.css`, and `web/components/dashboard/panel.module.css`. No `transition: all`, no looping/overlong animations, and `prefers-reduced-motion` preserved.
- Fixed a real JSON-LD double-escape bug in `web/app/businesses/[slug]/page.tsx` (`'\\\\u003c'` → `'\\u003c'`), matching `web/app/page.tsx`, so structured data renders valid `\u003c` escapes instead of literal backslashes.
- Centered the RTL toggle thumb vertically (`top: 3px`) with symmetric travel (`translateX(-20px)`) in `web/app/admin/settings/settings.module.css`.
- `web/app/page.tsx` was left untouched per the Sacred home page boundary; reading `seasonal_edition_mode` from `app_settings` on the home page awaits separate owner approval.
- Verified locally: Node runtime assertion suite passed for all 7 seasonal editions and guards; repo-wide CSS scan confirmed zero `transition: all` / `infinite` animations; TS static scan found zero `any` introductions; zero `TODO`/`FIXME`/`console.log(` in `web/app`, `web/components`, `web/lib`. Full `vitest`, `tsc`, ESLint, Prettier, Stylelint, and Next.js build run in GitHub Actions CI.

---

## 2026-12-21 — Mobile dock readability and compositing refinement verified

- Refined `web/components/mobile-app-navigation.module.css`: mobile labels now use a readable 0.7rem scale (0.69rem at very narrow widths), and the fixed dock uses the existing opaque surface token instead of a 22px backdrop blur. This reduces continuous compositing work on mobile while retaining EAH's dark visual surface, spacing, focus and short transitions.
- Extended the no-database Playwright responsive-shell test to check the five public mobile-dock controls at 320, 360, 390, 430 and 768 CSS-pixel widths: each target is at least 44px, each label is at least 11px and fits without horizontal clipping, the dock remains within the viewport, and it is hidden at 1280px.
- Corrected the product-spec description of shell visibility: mobile dock is hidden on /auth and /businesses/*; activity details use FixedCta at the bottom and EAH AI remains available above it; role-aware admin and seller destinations remain in their respective workspaces.
- Verified on `61f776e17f9605548fc7e1ee4202e817e8ebab9d`: Quality Gate [50815223604], Public UI Smoke [50815223385] (**24/24**), CodeQL [50815223476], Invariants [50815223429], Context Map [50815223605] and Full Git History Secret Scan [50815225371] all succeeded.
- Quality Gate reported **148 test files / 862 unit tests passed**, Webpack production build success and zero reported dependency vulnerabilities. The five session-bootstrap tests also remained green in Invariants.
- RLS/pgTAP remained **SKIPPED / NOT RUN**. No database writes, deployments, environment/secret, hosting, billing, domain or DNS changes occurred.

---

## 2026-12-21 — Verified session continuity, responsive shared UI and LCP priority

- Established docs/SESSION_STATE.md as the single live operational snapshot and node scripts/session-start.mjs as a read-only local Git bootstrap. The helper checks branch, HEAD, cleanliness and last-fetched upstream divergence without network access, mutation or secret-file reads.
- Added five native Node regression tests for the bootstrap and wired them into the Invariants workflow. Invariants passed on afd1584 (run 50811260576) and again on UI code checkpoint ac60ad7 (run 50813694030).
- Reconciled old competing onboarding paths across AGENTS.md, AI_PLAYBOOK.md, BRAIN.md, AI_HANDOFF.md, AI_ONBOARDING.md, NEXT_SESSION.md, WORKFLOW_CONSTRAINED.md, DEVELOPER_HANDBOOK.md, PROJECT_CONTINUITY.md, OWNER_WORKING_GUIDE.md, SESSION_LOG.md, MASTER_BRIEF.md and DEVELOPMENT_GUIDE.md. Historical evidence is preserved; only the status authority and first-step instructions were changed.
- Refined the shared PageHeader, SectionNav and SectionTitle styling: clearer hierarchy, consistent EAH palette, better touch targets, mobile labels, focus-visible states and reduced-motion handling. Sacred brand files remained untouched.
- Added a no-database Playwright check for the shared section nav at 320/360/390/430/768/1280 CSS-pixel widths. Public UI Smoke on ac60ad7 passed 24/24.
- Fixed the recurring above-the-fold /eah-word.webp lazy-load warning by enabling the existing Logo component's highPriority mode only in the shared page header. Added assertions for eager loading and fetchpriority=high; the no-DB browser suite passed.
- Quality Gate on ac60ad7 passed: 148 test files / 862 unit tests, TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack production build, Knip, jscpd and production dependency audit (0 reported vulnerabilities). CodeQL, Context Map and full-history secret scan also passed.
- RLS/pgTAP remained SKIPPED because isolated QA has no application schema. No Supabase writes, migration, cleanup, storage upload, test Auth account, deployment, plan/billing/secret/DNS/hosting change occurred.
- The UI work is a verified shared foundation, not completion of the full redesign of every route family. Remaining design work is tracked in SESSION_STATE.md.

---

## 2026-12-21 — Canonical session continuity and modern UI standard

- Confirmed latest GitHub main at 6086c72d9214db824a765a63c8e3627509072ef6. Its 14 commits after source-validation SHA 2bca238 were documentation-only; the latest Full Git History Secret Scan [50810757157](https://github.com/NExB7R/EAH/actions/runs/50810757157) succeeded on the current main history.
- Identified the operational root cause of repeated session restarts: current-looking state was copied into multiple brief/handoff/progress files, while historical onboarding documents remained discoverable and sometimes contradicted newer evidence.
- Added a single operational status source (docs/SESSION_STATE.md), a read-only local Git bootstrap utility with regression tests, a mandatory session-bootstrap skill, and a common instruction path through AGENTS.md.
- Converted NEW_SESSION_BRIEF.md into a short entry pointer; clarified HANDOFF.md and PROGRESS.md as historical evidence archives; updated the AI contract, quick start, documentation index and limitations.
- Replaced the outdated September 2026 design guide with a 2026/2027 implementation standard that preserves SACRED.md identity values while defining a restrained, fast, accessible and locally Egyptian UI direction.
- Added a regression test for the bootstrap utility to the Invariants workflow. The new commit's own Quality Gate and Invariants results remain pending until GitHub Actions completes.
- No UI component or Sacred source file was changed in this continuity/design-system change. No database, secret, billing, provider, hosting, domain or deployment operation occurred.
- No fake accounts or synthetic persisted test data were created.

---

## 2026-12-21 — Correct retired SQL block terminators and final CI

- Reviewed all 20 fail-closed SQL stubs (19 ancillary QA/rollback/seed files plus the historical one-off profile migration). The DO blocks raised an exception but lacked a semicolon after END; all 20 now use a syntactically complete END; before the dollar-quote delimiter.
- Extended web/scripts/seed-qa-accounts.disabled.test.mjs to require the explicit END; $eah_...$; terminator for each of the eight targeted retired SQL paths.
- Quality Gate [50808005297](https://github.com/NExB7R/EAH/actions/runs/50808005297): SUCCESS — 147 files / 859 tests, QA fixture safety 61/61, DB target guard 8/8, SQL scanner 11/11, and production npm audit 0 vulnerabilities.
- CodeQL [50808005254](https://github.com/NExB7R/EAH/actions/runs/50808005254), Invariants [50808005352](https://github.com/NExB7R/EAH/actions/runs/50808005352), Context Map [50808005234](https://github.com/NExB7R/EAH/actions/runs/50808005234), and Gitleaks [50808005347](https://github.com/NExB7R/EAH/actions/runs/50808005347): SUCCESS; 4,991 commits / 14.06 MB scanned without leaks.
- RLS/pgTAP remains SKIPPED / NOT RUN. No SQL file was executed and no QA/Production database write, backup, restore, migration or schema change occurred.

---
## 2026-12-21 — Full SQL inventory and migration-lineage reclassification

- Fresh complete recursive Git tree (`truncated=false`) at `0dce3e02fb4ba24c5ea1a29318347dafe7b8c53d` found 196 tracked SQL files: 112 `docs/migrations`, 30 `web/supabase/migrations`, 35 `web/supabase/tests`, and 19 ancillary files across QA/rollback/seeds.
- Inspected all 19 ancillary SQL files: each is fail-closed and contains no executable DDL/DML/GRANT/REVOKE after stripping comments and quoted literals.
- Added a complete path/size/Git-blob manifest at `docs/operations/SQL_BASELINE_INVENTORY_2026-12-21.md`, and updated the migration ledger, QA bootstrap, test-environment notes, launch readiness, PR #72 review and handoff index.
- The 142 migration-path files do not form a verified clean-install sequence. The curated 46-file CI patch list and 11-step QA security sequence are not full schema bootstrap manifests. QA backup/restore and canonical baseline remain blockers.
- Read-only Git inventory only; no SQL executed, no DB writes/DDL/DML, no migration, backup, restore, secret, provider or deployment changes.

---

## 2026-12-21 — Final QA-safety CI and Vercel metadata recheck

- Latest source/test checkpoint covered by Quality Gate: d51a0aa91e23bdda3fa8befb4a4dab663115c0fe. Subsequent main updates are docs-only.
- Quality Gate [50802710958](https://github.com/NExB7R/EAH/actions/runs/50802710958): SUCCESS. Vitest 147 files / 859 tests; QA fixture safety 61/61; DB target guard 8/8; SQL read-only scanner 11/11; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack Build, production npm audit (0 vulnerabilities), Knip and jscpd all passed.
- CodeQL [50802710893](https://github.com/NExB7R/EAH/actions/runs/50802710893), Invariants [50802710705](https://github.com/NExB7R/EAH/actions/runs/50802710705), Context Map [50802710942](https://github.com/NExB7R/EAH/actions/runs/50802710942), and Full Git History Secret Scan [50804422514](https://github.com/NExB7R/EAH/actions/runs/50804422514): SUCCESS. Gitleaks scanned 4,971 commits / 14.01 MB with no leaks.
- The RLS/pgTAP database job remained SKIPPED / NOT RUN. No QA or Production DDL/DML/migrations were run.
- Vercel metadata-only recheck: team still Hobby/free; project live=false; zero Preview deployments; old READY Production deployment dated 14 Nov 2026 remains. Preview has QA URL/publishable key/ref only; no QA Service Role key. No environment value was decrypted.
- No deployment, service secret, billing, Vercel setting, domain/alias, network restriction or database data/schema was changed.

---

## 2026-12-21 — Retire legacy verification queries and security-downgrade rollbacks

- Found two active historical launch-verification SQL files that expected synthetic Auth accounts, demo businesses, delivered orders and reviews. They were not run. Both are now fail-closed exception-only stubs; their original read-only queries remain in Git history.
- Found five active rollback SQL files that would restore weaker policies or grants, including public activity/profile reads, anonymous businesses SELECT, and nullable order identity. None was run. All five are now fail-closed exception-only stubs; original statements remain in Git history.
- Extended `web/scripts/seed-qa-accounts.disabled.test.mjs` so `qa:test` asserts all seven retired files raise an exception and contain no executable DDL/DML/GRANT/REVOKE statements.
- Updated the QA runbook and launch/handoff records to identify these paths as retired and prohibit using them for launch validation or rollback.
- First CI attempt (`50802177831`) reported a false positive in the new scanner because `grant` appeared only inside a quoted exception message. The regression scanner was tightened to strip comments and SQL string literals before checking for executable DDL/DML/privilege statements.
- No database was queried for writes, and no SQL file was executed. No production/QA schema or data, secrets, settings, billing, branches, PR metadata or deployments were changed.

---

## 2026-12-21 — Conditional private-schema API exposure gate

- Read-only Production inspection found authenticated schema USAGE and EXECUTE grants on two helper functions in schema `private` that accept caller-supplied user IDs. Their current internal callers pass a trusted identity; direct API reachability is not established.
- Supabase documentation confirms custom schemas must be explicitly added to **API → Exposed schemas**; `private` is not exposed by default. The actual Production dashboard configuration was not visible to the connected integration.
- Recorded a conditional pre-launch gate: verify `private` is absent from exposed schemas. If present, review direct helper execute privileges before launch. No grants or project settings were changed.
- Reference: https://supabase.com/docs/guides/api/using-custom-schemas

---

## 2026-12-21 — Gitleaks false-positive correction and final CI verification

- Full-history scan `50797954499` initially failed on three Markdown references that were Git commit object IDs, not credentials. Added three exact fingerprint entries to `.gitleaksignore` and expanded the existing test to assert all seven exact entries with no wildcard or broad rule exceptions.
- Follow-up Gitleaks run `50798374655` scanned 4,948 commits / 13.96 MB and completed SUCCESS with no leaks.
- Quality Gate `50798368419`: SUCCESS, 147 test files / 859 tests. TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack build, QA safety/target guards, SQL read-only scanners, production dependency audit, Knip and jscpd passed. RLS/pgTAP was explicitly SKIPPED / NOT RUN.
- CodeQL `50798368360`, Invariants `50798368468`, and Context Map `50798368530` completed SUCCESS.
- Additional Production SELECT-only SECURITY DEFINER review confirmed the legacy `reply_to_review` definition remains behind the hardened source migration `2026-12-02-public-search-definer-hardening.sql`; the live function lacks approved/single-reply/published-non-QA predicates. The migration is already in the curated workflow sequence but is not applied to Production. Invitation acceptance/rejection transition hardening is also staged, not live.
- No application runtime code, DB schema/data, secrets, provider settings, billing, network restrictions or deployment state changed.

---

## 2026-12-21 — Static source review of Draft PR #72

- Reviewed all four staged SQL migrations for business media, chat/message column grants, business-review server-only projections, and authenticated-only branch owner policy; also traced review submission/reply/moderation and public reviewer display projection.
- Verified the existing review trigger computes transaction verification and quality score after checking dimensions, comment length and a delivered order for the same business/customer.
- A fresh Production SELECT-only privilege check confirmed browser `business_media` permissions currently still include authenticated INSERT/UPDATE/DELETE/MAINTAIN; anon has SELECT and MAINTAIN but no DML; PUBLIC has no effective table privileges. The staged migration targets the current write/maintenance gap. Nothing was applied.
- GitHub compare: PR head `fb7a97e` and current main are diverged; PR is 39 commits behind current main from merge base `a38d9a7`. Keep Draft, reconcile later, and rerun CI on the resulting head.
- Existing PR Quality Gate/CodeQL/Invariants runs succeeded on the previously reviewed head (147 files / 861 tests), but database RLS/pgTAP was skipped. Do not treat source/catalog assertions as a live database pass.
- Evidence and next gates: [PR #72 static review](./operations/PR_72_STATIC_REVIEW_2026-12-21.md).
- No code, PR metadata, branch, database, secret, provider, billing or deployment changes were performed in this review.

---

## 2026-12-21 — QA local TCP connectivity recheck and Supabase read-only fallback

- Local PostgreSQL TCP checks from the owner’s workstation returned NOT REACHABLE for both shared pooler ports 5432 and 6543. DNS resolves; HTTPS 443 returns 401; Supabase Network Restrictions allow all IPs. The timeout occurs before PostgreSQL password authentication.
- The connected Supabase integration successfully ran explicit read-only catalog checks against `eah-qa`: PostgreSQL 17.12; no public application objects or RLS policies, no migration ledger; zero Auth users/identities and Storage buckets/objects; no applied migrations.
- Production recheck was read-only: 50 businesses, 10 offers, 50 contact methods, 3 business subscriptions and 10 audit logs. Latest migration record remains `20261211110948`; no DDL/DML was executed.
- Fresh Production advisor scan still lists 5 anon-executable and 43 authenticated-executable SECURITY DEFINER functions, 114 permissive-policy overlaps, 8 RLS-enabled/no-policy tables, 3 unindexed foreign keys and 65 unused-index notices. These require item-level review, not bulk revocation/deletion.
- Confirmed script boundary: `qa:backup:prelaunch` only accepts the primary EAH project ref; it is not a QA backup utility. No backup or restore was created.
- No schema, policy, data, extension, secret, network restriction, billing, hosting or deployment changes occurred. QA RLS/pgTAP remains NOT RUN.
- Evidence: [QA connectivity recheck](./operations/QA_CONNECTIVITY_RECHECK_2026-12-21.md).

---

## 2026-12-16 — Vercel business-image payload mitigation

- Kept the 5 MiB source-image selection contract while adding shared browser-side WebP compression for selected images over 3.75 MiB. Dimensions are bounded to 2048 px; re-encoding removes EXIF/GPS metadata.
- Admin single image, admin menu/gallery and merchant logo/cover paths use the helper. Server file limit is 4 MiB, multipart cap 4.25 MiB (under Vercel's 4.5 MB Function body limit). URL-paste image ingestion stays server-to-server with its own 5 MiB limit.
- Added compression success/failure tests and route-level file/request-size rejection tests; canvas test mocks are restored after each test to avoid cross-test pollution.
- Latest source commit a7a81c4a5385d29adcb9f152105b9342eafac690: TypeScript, ESLint, Prettier, Stylelint, webpack build, fixture safety and 147 files / 838 Vitest tests PASS; Public UI Smoke 23/23 PASS; CodeQL, Invariants and Context Map PASS.
- RLS/pgTAP remains skipped, not passed. No Vercel deployment or live upload test occurred; larger order/comment/transcription/voice uploads still need separate compatibility work.

---

## 2026-12-16 — Vercel-first private Preview isolation and validation

- Owner selected Vercel as the primary intended private Preview host; Netlify remains temporary fallback only.
- Production Supabase URL, publishable key, Service Role key and canonical site URL are Production-only. Preview has its own QA URL, publishable key and exact allow-listed Project Ref. The QA Service Role key is not yet configured in Vercel; a build guard now refuses Preview until the owner adds that QA-only secret directly in Vercel.
- Fail-closed URL/ref and Service Role presence guards run at build/runtime. CSP, Next.js image remote host and Service Worker public-image host are dynamic from the QA URL. Preview Server Actions allow only the current Vercel deployment host; `SITE_URL` and Admin Settings show the Preview origin; noindex and fixture host/ref gates remain enabled.
- Latest source SHA `902cfcac87dec8a58bd20cb36b6c0dfada5a57b3`: Quality Gate PASS (TypeScript, ESLint, Prettier, Stylelint, webpack build, QA fixture safety, 146 test files / 830 Vitest tests, production audit threshold, Knip and jscpd); Public UI Smoke 23/23 PASS; CodeQL, Invariants, Context Map PASS.
- The RLS/pgTAP workflow subjob skipped because the QA project has no EAH application schema and no dedicated CI connection. This is not a security test pass.
- Moderate dependency advisory remains: nested semver 7.8.5 via `@serwist/next`, fixed in 7.8.6. `npm audit fix --force` proposes a breaking downgrade; no automatic dependency or lockfile change was made.
- No Vercel/Netlify deployment, production database mutation, secret-value read/change, DNS or billing action occurred.

---

## [2026-12-15] EAH-039 — Vercel return recheck and migration gates

- Read-only Vercel inventory confirms the linked team remains Hobby and the latest returned Production deployment is READY from 14 November 2026 at SHA `62e152d3a1d834416a4a307a279a9403298fb18f`; current main is `dd5e62950621b9b5d00fec113a5c33aa9f77444d`.
- Hobby is not an approved public/commercial EAH target under current Vercel Terms/Fair Use. No plan change, trial, spend or deployment was initiated.
- Environment metadata only: 35 records / 20 unique names. `SUPABASE_SERVICE_ROLE_KEY` targets Production, Preview and Development; values were not decrypted or compared, so non-production isolation is unverified. Preview remains blocked without a dedicated Supabase QA project/key.
- Confirmed upload contracts exceed Vercel's 4.5 MB Function body limit on order, comment, activity-image and transcription routes. The 20 MiB beta requires 4 GB Performance memory and Node runtime; it is not a Hobby workaround. No body-size limits or providers were changed.
- Identified request-triggered global order housekeeping and a non-atomic reminder send/mark race as separate runtime risks. No behaviour was removed without a scheduler/atomic QA replacement.
- Updated `web/.env.example` to use a provider-neutral `NEXT_PUBLIC_SITE_URL` placeholder. No actual provider variables were read/modified.
- Full decision and gates: `docs/operations/VERCEL_MIGRATION_READINESS_2026-12-15.md`.
- No Vercel deploy/Preview/build, project/env/billing/alias/DNS change, Supabase write/migration, Cloudinary operation, or production release occurred.

---

## [2026-12-14] EAH-038 — confirm ambiguous business-media writes

- Hardened `POST /api/admin/upload-business-image` and `POST /api/merchant/upload-business-image`: update existing canonical rows using compare-and-set on the previously read pointer and row scope.
- After an ambiguous update/insert response, read back the exact business/category/new URL reference. A confirmed reference is treated as success; if the read is unavailable, return 503 and retain the object; cleanup occurs only after a successful read confirms absence.
- Added eight regression cases across the two route suites (four per route): committed-but-ambiguous updates, unavailable confirmation, safe cleanup after confirmed absence, and committed-but-ambiguous first inserts. DB/provider dependencies are mocked.
- Corrected TypeScript narrowing of the already-validated merchant category in `34b0a47f6560815a3aa0695143a4134cee22553c`.
- Quality Gate `49287047400`: PASS — **144 Vitest files / 817 tests**; TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture-safety tests, production npm audit (**0 vulnerabilities**), Knip and jscpd passed.
- CodeQL `49287047408`, Invariants `49287047246`, Context Map `49287047348`, and Public UI Smoke `49287047261`: PASS; Playwright public-route suite **23/23**.
- The repository-wide informational Prettier baseline still reports style differences in **427 files**; the blocking check for changed files passed.
- RLS/pgTAP was skipped because no dedicated non-production Supabase database is configured. This is not an RLS pass. Tests use mocks; no live DB or provider object was changed.
- Residual: simultaneous first inserts into an empty media set still need DB-level serialization. Old-object retirement and a durable cleanup outbox remain blocked on global reference accounting. RLS remains unverified until isolated non-production Supabase QA exists.

---

## [2026-12-14] EAH-037 — reject incomplete canonical business-media lookup batches

- Updated admin and merchant logo/cover POST routes to request exact row counts, fetch at most 1000 published rows in deterministic trigger order, and require count/result equality before any `business_media` insert, update or duplicate cleanup.
- Unknown count/result returns 503; truncated, mismatched or over-cap result returns 409 without DB media mutations. Newly uploaded unreferenced assets continue through the best-effort cleanup helper.
- Added six regression cases across `web/app/api/admin/upload-business-image/route.test.ts` and `web/app/api/merchant/upload-business-image/route.test.ts`: truncated results, unknown counts, and complete 1000-row batches.
- First commit `d1d3950` failed TypeScript because the admin test fixture did not expose the lookup mock used by assertions. Fixed the fixture in `49851db`; corrected Quality Gate `49257426608` passed with **144 test files / 809 tests**.
- TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit (0 vulnerabilities), Knip and jscpd passed. CodeQL `49257426534`, Invariants `49257426462`, Context Map `49257426439`, and Public UI Smoke `49257426445` (23/23) passed.
- RLS/pgTAP was explicitly skipped due no dedicated non-production DB. No real DB/provider object or deployment was involved.
- Follow-up: this preflight is not a transaction and cannot prevent a concurrent writer changing the row set after lookup. DB-level serialization/uniqueness, durable cleanup retries and old-object retirement remain open.

---
## [2026-12-14] EAH-036 — enforce uploader ownership for public comment-image references

- Added `web/lib/comment-image-ownership.ts`; it reuses the strict Cloudinary image URL parser and requires each comment URL to belong to the exact configured cloud and the authenticated user's `eah/comments/{userId}/` public-ID namespace.
- Updated `web/app/comments/actions.ts` to reject foreign-user media, arbitrary HTTPS links, other public media namespaces and authenticated order assets before inserting `business_comments.image_urls`.
- Added 9 helper regressions and 7 action-level cases. The successful action test confirms the current-user upload flow still persists the accepted URL.
- Quality Gate `49255727964` passed with **144 test files / 803 unit tests**. TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit (0 vulnerabilities), Knip and jscpd passed. CodeQL `49255727896`, Invariants `49255727986`, Context Map `49255727892`, and Public UI Smoke `49255727975` (23/23) passed.
- RLS/pgTAP was explicitly skipped due the absence of a dedicated non-production Supabase DB. No live DB, old comment reference, Cloudinary object, secret, hosting setting or deployment was changed.
- Follow-up: abandoned comment upload cleanup and soft-deleted comment media retention remain open; no deletion without global reference accounting and durable retryable cleanup.

---
## [2026-12-14] EAH-035 — avatar upload compare-and-set and safe failure cleanup

- Updated web/app/api/upload/avatar/route.ts: read prior profile URL before upload; conditional pointer update against that URL or IS NULL; exact-URL read-back before considering a failed update; cleanup only when read-back confirms the new object is not referenced.
- A concurrent pointer change returns 409. An ambiguous write confirmed by read-back is treated as success. If verification itself fails, return 503 and retain the upload. Successful replacement does not delete the previous avatar.
- Added seven POST regression scenarios in web/app/api/upload/avatar/route.test.ts, preserving the five DELETE regression cases. Service/provider behavior is mocked.
- Quality Gate 49246124545 passed: 142 test files / 787 unit tests, including TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit, Knip and jscpd. CodeQL 49246124554, Invariants 49246124613, Context Map 49246124537, and Public UI Smoke 49246124522 passed.
- RLS/pgTAP was explicitly skipped due missing dedicated non-production Supabase DB. No production DB, Cloudinary object, setting, secret, billing, DNS, hosting or deployment was changed.
- Follow-up: previous-avatar retirement and durable provider-object cleanup remain blocked on global asset reference accounting and a retryable registry/outbox.

---
## [2026-12-14] EAH-034 — fail closed on truncated admin media deletion batches

- Updated admin logo/cover DELETE: fetch exact row count and up to 1000 matching `business_media` rows; require exact count equality before clearing cover mirror or deleting any media row. Missing/truncated results return 409 and no DB mutation.
- Added `web/app/api/admin/upload-business-image/route.delete.test.ts` verifying complete 23-row deletion, refusal of a truncated 1001-row result, and cover update only after complete validation.
- Quality Gate `49244362405` passed with **142 files / 780 unit tests**. CodeQL `49244362392`, Invariants `49244362398`, Context Map `49244362458`, and Public UI Smoke `49244362442` (23/23) also passed.
- RLS/pgTAP skipped due absent isolated QA. The delete tests use mocked Supabase clients; no live database or provider object was touched. No deployment occurred.
- Provider objects remain outside the scope of this endpoint until global URL reference accounting and durable cleanup are designed.

---
## [2026-12-14] EAH-033 — align admin logo/cover selection with media-sync trigger

- Updated `web/app/api/admin/upload-business-image/route.ts` to filter published media and order canonical candidates by `sort_order`, `created_at`, `id`, matching `private.refresh_business_media_image_column()`.
- Added `web/app/api/admin/upload-business-image/route.test.ts` asserting published-only selection, exact trigger ordering and canonical update ID.
- Quality Gate `49243224972` passed with **141 test files / 777 tests**, plus TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit, Knip and jscpd. CodeQL `49243225059`, Invariants `49243225114`, Context Map `49243224952`, and Public UI Smoke `49243225221` also passed.
- RLS/pgTAP operations remained skipped due no isolated QA database. No database or provider object was touched and no deployment occurred.
- This aligns row selection but does not add old-object retirement or change admin DELETE storage lifecycle.

---
## [2026-12-14] EAH-032 — preserve merchant upload when duplicate cleanup fails

- Updated `web/app/api/merchant/upload-business-image/route.ts`: select published canonical media in the same `sort_order`, `created_at`, `id` order used by the DB trigger.
- Fixed a data-integrity issue: after the primary row points to the new upload, failure to delete secondary duplicate rows no longer calls `discardUnpersistedImage()` on that referenced object. The route preserves the object, returns success with `duplicateCleanupPending: true`, and emits a generic warning. Primary database write failure still discards the unpersisted upload.
- Added `web/app/api/merchant/upload-business-image/route.test.ts` for cleanup failure after save, primary-write failure and clean success.
- First CI run on `e7656645f7297124d1eea176543e42efe521bb2b` failed three new tests before route logic because Node `Request.formData()` returned a File from another realm than jsdom. The test now uses a mocked same-realm `formData()` in `ccafc771`; the production `instanceof File` check was not relaxed.
- Quality Gate `49242104392` passed with **140 test files / 776 unit tests**, plus TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit, Knip and jscpd. CodeQL `49242104263`, Invariants `49242104369`, Context Map `49242104327`, and Public UI Smoke `49242104293` also passed.
- No database, Cloudinary API/object, secrets, provider settings, billing, DNS or deployment action. RLS/pgTAP skipped because isolated QA is unavailable.

---
## [2026-12-14] EAH-031 — make avatar deletion database-first and concurrency-safe

- Changed `DELETE /api/upload/avatar`: clear the exact prior `avatar_url` with a conditional `id + avatar_url` update before calling Cloudinary. DB errors stop before provider deletion; a concurrent avatar upload causes a 409 and no deletion; only after successful detach does the route attempt provider cleanup.
- Provider deletion is best-effort after detach. A failed deletion is logged generically while the profile remains detached; there is no durable retry queue yet. This fixes broken-pointer ordering, not general orphan collection.
- Added `web/app/api/upload/avatar/route.test.ts` to verify DB-before-provider order, no provider delete on DB failure or concurrent replacement, best-effort provider failure and no-avatar behavior.
- Verified SHA `86f788bc7d583a46056290a11a28ff20dbe06798`: Quality Gate `49240522607` PASS (**139 test files / 773 tests**), including TypeScript, ESLint, changed-file Prettier, Stylelint, build, fixture tests, production audit, Knip and jscpd. CodeQL `49240522567`, Invariants `49240522532`, Context Map `49240522648`, Public UI Smoke `49240522496` PASS.
- No real Cloudinary call, database mutation, secret/storage setting change or deployment. RLS/pgTAP remained skipped without isolated QA.

---
## [2026-12-14] EAH-030 — authenticated order upload proof-failure cleanup

- Added `deleteAuthenticatedOrderAsset()` to the server-only Cloudinary module. It validates the configured cloud, authenticated delivery signature, expected image/voice kind, resource type and `eah/orders` namespace before signed provider deletion.
- Wired order image and voice upload routes to attempt cleanup when `createOrderAttachmentProof()` throws after upload. Cleanup failure emits a generic server log and leaves the request response unchanged; a durable retry queue is not implemented.
- Added a mocked-provider unit suite covering valid image/video delete endpoints, exact object ID, invalidation flag, public/forged/foreign/wrong-kind rejection and upstream failure.
- First code commit `067bac2` failed ESLint because the test helper used the local name `module`; corrected to `cloudinaryModule` in `e3c75ae7d2c4019992cf99387d15079fd726ed8d`. No lint suppression or unrelated code change.
- Quality Gate `49239491057` passed with **138 test files / 768 unit tests**, plus TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture safety, production npm audit, Knip and jscpd. CodeQL `49239491114`, Invariants `49239491059`, Context Map `49239491124` and Public UI Smoke `49239491168` also passed.
- No real provider API call, database mutation, secret/provider setting change or deployment. RLS/pgTAP skipped because isolated QA is unavailable.

---
## [2026-12-14] EAH-029 — harden Cloudinary public image deletion boundary

- Source change: `web/lib/cloudinary.ts` now calls the pure `extractCloudinaryImagePublicId()` parser in `web/lib/cloudinary-delete-url.ts`. The parser binds deletion to the configured Cloudinary cloud, exact HTTPS host, `image/upload` resource, and EAH public media namespaces; it rejects URL credentials, non-default ports, query/fragment, encoded paths, traversal, unknown formats and private/non-image resources.
- Added `web/lib/cloudinary-delete-url.test.ts` with 10 regression cases for valid versioned/unversioned/transformed URLs and invalid/foreign inputs.
- Initial commit `1f9555152801a707ba2604c2be1ed5adefea0424` failed TypeScript with TS2538 because `noUncheckedIndexedAccess` correctly required guarding the version-index lookup. Fixed in `de4be8084b009a4260528805bee7ef2f9e50118a`. The intervening Context Map workflow commit `5b73a052209d4dbfd6053daa27d54b4efad43c0f` was preserved; no force push or history rewrite.
- Verification on corrected SHA: Quality Gate run `49238462314` PASS; 137 test files / 764 Vitest tests PASS; build PASS; changed-file formatting PASS; CodeQL `49238462243`, Invariants `49238462343`, Context Map `49238462400`, Public UI Smoke `49238462352` PASS.
- RLS/pgTAP database steps were skipped because no dedicated isolated QA DB was configured. The legacy full-repository Prettier baseline remains non-blocking debt; the modified files passed the blocking check.
- No database, Cloudinary API/object, bucket, secret, provider setting, billing, DNS or deployment action was run. No public Production deployment.
- Related asset lifecycle and Cloudinary replacement remain separate open tasks; this patch hardens only the public image deletion input.

---

## [2026-12-14] EAH-028 — encrypted backup scope and CLI compatibility audit

- Read-only review of `backup-prelaunch.mjs`, `backup-prelaunch.test.mjs`, the manual encrypted-backup workflow and its fixture guards.
- Confirmed the script emits roles/schema/data dumps and a SHA-256 manifest under private file permissions; the workflow encrypts before artifact upload and keeps ciphertext/checksum for seven days only.
- Official Supabase CLI documentation confirms that `db dump` excludes managed `auth` and `storage` schemas. Auth users/factors and Storage objects/bucket configuration are therefore outside the current backup scope; no complete restore is proven.
- Recorded future CLI compatibility: the workflow deliberately pins Supabase CLI `v2.stable`; the script uses `--db-url`, deprecated in CLI v3 and removed in v4. The setup action tag v3.2.0 is distinct from the installed CLI major version.
- Updated recovery runbook, continuity checklist, error register, progress and hand-off. No backup workflow, DB access/export, secret, account setting, test, deploy or billing action was executed.

---

## [2026-12-14] EAH-027 — storage/media architecture and lifecycle audit

- Baseline `main`: `97e0734141a2164364440eb5bdab02ebe5c08cab`.
- Added `docs/STORAGE_AND_MEDIA_ARCHITECTURE.md` mapping business media, profile avatars, comment images, private order attachments and transient transcription uploads, with auth, validation, transformations, CSP, service-worker cache and Vercel payload constraints.
- Source review found old-object orphan paths on avatar/business replacement and media deletion; avatar DELETE removes the remote object before clearing its database pointer; comment upload is separate from comment persistence and soft delete retains image URLs; order proof-issuance failure can leave an uploaded object.
- Recorded a Cloudinary delete-input parser hardening concern: current parsing is not bound to the configured cloud namespace/resource type. Exploitability was not established; this is not recorded as a confirmed exploit.
- Updated maintainer index, handbooks, progress, handoff, error register and security record. Documentation-only commit uses `[skip ci] [skip netlify]`.
- Verification: static/read-only source review only. No application tests, build, workflow, provider API, object listing, database read/write, credential, setting, DNS, billing or deployment was performed.
---

## [2026-12-14] EAH-026 — developer hand-off, migration ledger and continuity baseline

- Added docs/DEVELOPER_HANDBOOK.md with product roles, source-of-truth order, repository map, request/data boundaries, local commands, security rules, test truth and task hand-off contract.
- Added docs/DATABASE_MIGRATION_LEDGER.md after read-only tree/workflow inspection: 111 historical SQL files under docs/migrations, 26 timestamped files under web/supabase/migrations, 42 explicit CI migration entries, 11-step QA security sequence. Fresh-project bootstrap lineage remains unresolved.
- Added docs/PROJECT_CONTINUITY.md covering Git/provider custody, MFA/recovery, secret/key custody, incomplete backup coverage, restore drill, business-role succession and release/cost controls.
- Updated AGENTS.md, root README, docs index, DEVELOPMENT_GUIDE and DATABASE_RULES to route new maintainers to current source-of-truth documents.
- Marked AI_ONBOARDING and MASTER_BRIEF as historical references where their instructions/content can conflict with current operations; removed personal owner email/WhatsApp from current public docs. Did not change public founder branding or the VAPID subject default.
- No app code, migrations, remote database, secrets, provider settings, workflow execution, build/deployment, billing or DNS changed.

---

## [2026-12-13] EAH-025 — commercial plan and Vercel upload compatibility audit

- Identified Vercel Hobby Terms/Fair Use restriction to personal/non-commercial deployments. EAH's planned ads/paid packages make Hobby an unapproved public/commercial target without written confirmation; no plan upgrade or spend authorized. Netlify Free officially allows commercial projects within 300 monthly credits/no auto-recharge, but current account balance not inspected.
- Confirmed Vercel Function request body cap 4.5 MB versus current app limits: orders 5 MiB +256 KiB; comment image 5 MiB/5.2 MiB; merchant/admin image 5 MiB +512 KiB; transcription 10 MiB/11 MiB. 20 MiB Beta requires 4 GB Performance memory and isn't an available Hobby workaround.
- Candidate architecture: server-signed direct Cloudinary uploads with strict per-user/business folder, format/size/time scope, provider response verification, ownership and preservation of order HMAC proof/authenticated media. No code change until QA and implementation are reviewed.
- `middleware.ts` is still Edge-based, no Proxy route exists; Next.js 16 transition requires a deliberate Node runtime/Netlify compatibility decision, not rename-only. `.env.example` has stale Netlify URL placeholder. Deployment-info route reviewed, no secret exposure.
- Documentation-only commit with `[skip ci] [skip netlify]`; no builds/deployments, secret reads, settings changes, billing, DB/auth/storage writes or workflow runs.

---


## [2026-12-13] EAH-023 — stale hosting/runbook correction and QA-origin preflight

- Replaced `docs/operations/HOSTING_POLICY.md` with the verified 13 Dec state for private Netlify branch QA, Vercel project pause/locks, deployment quotas, environment scopes, unverified dashboard settings, test limitations and deployment prohibition.
- Marked `docs/MIGRATION_GUIDE.md` (last updated 24 Sep) as a historical reference because it still claimed Vercel Production was live, auto-deploy ran on every push and Preview should be created for every push.
- Corrected `docs/SECRETS_MANAGEMENT.md` from the stale `netlify-qa` scope to the private `main` branch-deploy context and documented Preview/Development isolation risk without exposing values.
- Recorded `HOST-VERCEL-QA-PREVIEW-ORIGIN-01`: ordinary buyer/merchant QA fixture preview is hard-coded to the Netlify host; Vercel Preview remains closed until isolated QA is approved. `NEXT_PUBLIC_SITE_URL` overrides Vercel system URLs and its value was not read.
- The first documentation assembly hit a non-matching heading before creating a tree/commit; no partial repo change occurred. The corrected bundle uses a full file replacement plus appended records.
- Docs-only commit; `[skip ci] [skip netlify]`. No build, deploy, secret, database or provider setting change.
## [2026-12-13] EAH-022 — Vercel migration preflight and quota-safety review

- **الهدف:** تجهيز النقل من Netlify إلى Vercel مع منع Production/Preview التجريبي وحماية حصة Hobby. هذه مراجعة مصدر وMetadata فقط، وليست تجربة نشر.
- **Baseline:** المستودع `NExB7R/EAH`, `main` قبل هذا التحديث على `ece4c0afa509ca48d0918916495083400a23c8ad`; أحدث كود تطبيقي مؤكد `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526`.
- **حواجز Vercel:** `web/vercel.json` يحتوي `git.deploymentEnabled=false` و`github.enabled=false`. آخر سجل Deployment تمت مراجعته يعود إلى 14 نوفمبر 2026؛ لم يتم إنشاء أي deployment في هذه المراجعة أو تغيير إعدادات الحساب. الحاجزان محفوظان.
- **حالة الحساب:** لقطة المالك أظهرت إيقاف Hobby منذ 15 نوفمبر
- **تاريخ استنزاف Deployments منفصل:** يسجل `docs/AI_PLAYBOOK.md` تجاوزًا سابقًا لحد Hobby بعد نحو 100 branch previews و20 تحديثًا إلى `main`، مع حجب Production 24 ساعة؛ كما يسجل `ERROR_REGISTER.md` في 3 نوفمبر خطأ HTTP 402 `api-deployments-free-per-day` مع `retryAfter=86400` عند طلب Preview. هذه الحادثة ليست سبب Fluid Active CPU الحالي. لا CLI/Preview/redeploy/hooks كاختبار، وتظل جميعها بموافقة صريحة فقط. بسبب Fluid Active CPU fair-use حتى 15 ديسمبر 2026 الساعة 00:00 بتوقيت القاهرة. موعد العودة إعادة قراءة Usage/الحالة، لا إذن نشر.
- **Environment metadata:** أُعيد جرد 35 متغيرًا دون فك التشفير. سجل `SUPABASE_SERVICE_ROLE_KEY` يستهدف Production وPreview وDevelopment. لم تُقرأ القيم؛ لذلك سُجل نطاق الاستهداف كمانع عزل قبل Preview، لا كدليل على تسرب مثبت.
- **CPU risk:** تتسبب زيارات صفحات الطلبات في تشغيل بعض عمليات الصيانة العابرة للأنشطة باستخدام Service Role. صُنّف ذلك كخطر Active CPU محتمل لا كسبب مثبت للتوقف. لا تُزل العمليات قبل بديل يحفظ تسليم الطلبات والتذكيرات ويختبر idempotency والتزامن على QA معزولة.
- **Cron correction:** يوجد 7 تعريفات يومية في `web/vercel.json`; ثلاث تعريفات مستقلة لمسار review-reminder عند 10/15/20 UTC. لم يُثبت تعارض Hobby؛ لا تغيير في الجدول. لا تخلط بين حد 100 تعريف وبين قيد once-per-day لكل تعريف.
- **Netlify CI efficiency:** أُصلح commit التوثيق الآلي في `.github/workflows/context-map.yml` ليشمل `[skip netlify]` مع `[skip ci]`؛ commit `ece4c0afa509ca48d0918916495083400a23c8ad`. لم يُشغّل بناء أو نشر.
- **CI evidence:** على SHA `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526`: Quality Gate `49039658651`, Public UI Smoke `49039658636`, CodeQL `49039658644`, Invariants `49039658659`, Context Map `49039658614` كلها success. RLS job تخطت Supabase CLI/Postgres/pgTAP/migrations/RLS regression لعدم وجود QA DB مستقلة؛ **SKIPPED/BLOCKED وليست PASS**.
- **Open gates:** Vercel dashboard Root Directory وIgnored Build Step لم يُتحقق منهما؛ لا Preview حتى مراجعة scopes والعزل. Netlify private browser/visual QA لم يكتمل. Auth/RLS/الأدوار ودورة النشاط والطلب ورفع الملفات لم تُختبر على قاعدة مستقلة.
- **لم يحدث:** لا Vercel/Netlify Deploy أو Preview Build، لا تشغيل workflows يدوي، لا Secret changes، لا Supabase DB/Auth/Storage mutation، لا migrations أو fixtures، ولا اختبار حمل.
- التفاصيل والمخاطر والحواجز في `docs/ERROR_REGISTER.md` و`docs/RESOURCE_BUDGET.md` و`docs/HANDOFF.md`.

---

## [2026-12-13] EAH-021 — إغلاق مسار كشف هوية الهاتف عبر API عام

- **الاكتشاف:** `/api/find-by-phone` كان يستدعي RPC قديمًا `find_by_phone(text)` باستخدام service role. رغم أن قاعدة البيانات لا تسمح لـanon/authenticated بتنفيذ الدالة مباشرة، فإن API العام كان يعمل كوكيل مميز بعد CAPTCHA، والدالة القديمة لا تطبق إعدادات خصوصية البحث بالهاتف.
- **التصحيح:** إضافة تحقق جلسة `auth.getUser()` ورفض الحساب غير المسجل/anonymous، وتمرير هوية البحث من جلسة الخادم فقط إلى `search_customer_by_phone(text, uuid)`. هذا هو RPC الحالي الذي يحترم `phone_lookup_mode` و`display_name_mode` و`hide_avatar` وحدود البحث لكل حساب.
- **تقليل الاستجابة:** schema allowlist، no-store، حذف premium/phone/role/profile ID/bio/trust fields، وعرض رسالة عامة عند missing privacy mode. واجهة البحث تعرض ملاحظة وضع الخصوصية ورابط تسجيل الدخول لمن لا يملك جلسة.
- **الاختبارات:** 8 حالات API تغطي المصادقة، anonymous، session-derived ID، الحقول الآمنة، anonymous/trust-only، privacy-mode غائب، rate limiting، وأخطاء قاعدة البيانات. تم إصلاح خطأ في helper الاختبار كان يخلط بين payload `error` وخطأ RPC transport.
- **نتيجة CI:** SHA `5377f3e2a0cb8f157d96366ad8891e037e32bfc4`; Quality Gate [49036164878] PASS (135 ملفات / 749 اختبار)، Playwright [49036164841] PASS (23/23)، CodeQL [49036164935], Invariants [49036164843], Context Map [49036164880] PASS.
- **تنبيه:** لا تزال دالة DB القديمة موجودة بصلاحية EXECUTE لـservice_role فقط؛ الكود لم يعد يستدعيها. إزالتها مؤجلة لترحيل معزول بعد التأكد من عدم وجود مستهلك آخر. لا تغييرات SQL/DB على المشروع الأساسي.
- **أعمال مرتبطة:** `/api/track-action` أصبح يرفض الأنشطة غير المنشورة وFixtures قبل تسجيل engagement events، واختباراته ضمن Quality Gate.

## [2026-12-13] EAH-020 — مراجعة تنبيه RLS لجدول مفاتيح HMAC الخاص بالبحث بالهاتف

- أداة Supabase سجلت advisory بدرجة critical لأن private.phone_search_hmac_keys لا يفعّل RLS.
- التحقق read-only من ACL أظهر أن المالك postgres وحده يملك صلاحيات الجدول؛ لا توجد صلاحية SELECT/INSERT/UPDATE مباشرة لـanon أو authenticated أو service_role. صلاحية USAGE على schema private لا تمنح صلاحية على الجدول.
- الدالة الوحيدة التي عُثر عليها تشير إلى الجدول هي public.search_customer_by_phone(text, uuid). الدالة SECURITY DEFINER مع search_path ثابت، وEXECUTE محصور في postgres/service_role.
- Server Action يتحقق من user عبر auth.getUser()، يرفض anonymous، ويمرر user.id المستخرج من الجلسة إلى RPC عبر الخدمة. لذلك لم يثبت تسرب مباشر من Data API إلى anon/authenticated.
- النتيجة: إبقاء advisory مفتوحًا كمراجعة تقوية RLS؛ لم يتم تطبيق ALTER TABLE أو policy أو أي grant. لا تمنح client roles وصولًا إلى المفتاح السري. لا بد من مراجعة owner/SECURITY DEFINER/BYPASSRLS قبل قرار التغيير.
- لا SQL writes، ولا قراءة قيمة HMAC secret، ولا migration أو تغيير في Supabase الأساسي.

## [2026-12-13] EAH-019 — إصلاح دلالات صفحات العرض والبحث واستكمال 23 اختبار UI

- **SHA:** f1e02f2e6a0b57ca841aaaf613299ce47819abcf.
- **الملاحظات من التشغيل الموسّع:** Public UI Smoke run 49033099005 مرر 21 اختبارًا وكشف نقصًا حقيقيًا في /about/presentation (لا يوجد main landmark) و/find (عنوان القسم مفقود لأن SecondaryHero يتطلب Icon مع title).
- **تغيير التطبيق:** web/app/about/presentation/presentation-client.tsx استبدل wrapper الخارجي من div إلى main دون تغيير قواعد CSS أو سلوك التفاعل. web/app/find/page.tsx يمرر SearchIcon إلى SecondaryHero لإظهار heading «ابحث برقم».
- **تغيير الاختبارات:** .github/eah-public-no-db.spec.ts يتحقق من heading صفحة البحث صراحةً.
- **نتيجة UI النهائية:** Public UI Smoke run [49033566237](https://github.com/NExB7R/EAH/actions/runs/49033566237) **PASS — 23 passed in 2.2m**. الاختبارات تغطي 23 سيناريو: الصفحة الرئيسية، 20 route عامة/ثابتة أو no-DB fallback، PWA manifest، responsive overflow على خمسة عروض. لا توجد حسابات أو DB/Storage writes.
- **CI على SHA نفسه:** Quality Gate [49033566313](https://github.com/NExB7R/EAH/actions/runs/49033566313) **PASS**: TypeScript، ESLint (0 errors / 28 warnings)، changed-file Prettier، Stylelint، Webpack Build، QA fixture safety، 133 test files / 736 Vitest tests، production npm audit (0 vulnerabilities)، Knip وjscpd. CodeQL [49033566302](https://github.com/NExB7R/EAH/actions/runs/49033566302)، Invariants [49033566281](https://github.com/NExB7R/EAH/actions/runs/49033566281) وContext Map [49033566253](https://github.com/NExB7R/EAH/actions/runs/49033566253) كلها PASS.
- **Database:** RLS job اكتملت فقط عبر guard ثم تخطت اتصال Supabase CLI/Postgres/pgTAP والمigrations وRLS regression/audit بسبب غياب QA DB معزولة. الحالة SKIPPED/BLOCKED وليست PASS. لم يحدث تغيير في قاعدة EAH أو Auth أو Storage أو fixtures.
- **الخطوة التالية:** متابعة مراجعة/تطوير المسارات العامة ثم مسارات الأدمن والبايع والمشتري من المصدر واختبارات الوحدة، مع بقاء اختبارات الدور والكتابة وRLS معلّقة حتى توفر بيئة DB مستقلة دون تكلفة؛ لا تستخدم قاعدة الإنتاج كبديل.

## [2026-12-13] EAH-018 — إنشاء وتشغيل Public UI Smoke معزول بلا Supabase

- **الهدف:** توسيع تحقق الواجهة دون طلب Docker أو موارد من جهاز المالك، ودون الاتصال بقاعدة بيانات EAH أو إنشاء مشروع/فرع Supabase مدفوع.
- **التنفيذ:** أضيف `.github/workflows/public-smoke.yml` و`.github/eah-public-no-db.spec.ts`. يعمل الاختبار على GitHub-hosted runner باستخدام Node 24 وChrome. عنوان Supabase مضبوط على `http://127.0.0.1:9` المغلق ومفاتيح placeholder؛ لا Secrets أو Project Ref أو DB writes. ينسخ Workflow ملف السيناريو مؤقتًا إلى `web/e2e/` أثناء التشغيل ثم يحذفه عبر trap.
- **التشغيل الأول:** commit `c1cc60a55d6668ab14d2a76de7aca18454e23bec`، run `49032042783` فشل 4/7 assertions بسبب المحددات وتكرار page.goto في الاختبار؛ تم تسجيل الأسباب في Error Register (`QA-PUBLIC-SMOKE-HARNESS-01`). لم يتغير كود التطبيق.
- **التصحيح وإعادة التشغيل:** commit `2d1b1e43a40b669a2e2f04b2b3b2a80523c656cb`؛ run `49032478836` نجح **7/7 في 40.8 ثانية**: Home fallback، about/privacy/terms/support-palestine، PWA manifest، responsive widths 320/360/390/768/1280.
- **Quality Gate على SHA نفسه:** run `49032480573` **PASS**. TypeScript، ESLint (0 errors / 28 warnings)، Prettier المعدل، Stylelint، Webpack Build، QA fixture safety، **736 Vitest tests / 133 files**، production npm audit (0 vulnerabilities)، Knip وjscpd كلها اكتملت دون فشل. CodeQL `49032478739` وInvariants `49032478922` وContext Map `49032478741` PASS.
- **حد البيانات:** وظيفة RLS اكتملت فقط لأن guard رفض DB URL غير متوفر، ثم تخطت كل خطوات Supabase CLI/Postgres/pgTAP/migrations/RLS tests/audit. تُسجل SKIPPED/BLOCKED لا PASS. لا DB writes، Auth/Storage mutations، migrations، Registry، seed أو cleanup.
- **الاستضافة:** التغييرات في `.github/` وسجلات Markdown فقط؛ لم يتغير أي ملف داخل `web/`، ولم يحدث Production deploy أو تغيير إعدادات استضافة.
- **المتبقي:** اختبارات DB/RLS وأدوار الأدمن والبايع والمشتري ودورة إنشاء وربط ونشر النشاط والطلبات والرفع والإعلانات ما زالت غير مثبتة. فحص المتصفح على Netlify private preview والـmanifest response headers وService Worker ما زال مفتوحًا.

# DEVLOG — EAH

## [2026-12-13] EAH-017 — تأكيد نشر Netlify الخاص ومراجعة تحذيرات Next/PWA

- **الفرع والسياق:** Netlify `branch-deploy` على `refs/heads/main`. Build ID `6b1dbd9292c0f358d66a3b11`؛ Deploy ID `6b1dbd9292c0f358d66a3b13`. سجل المالك أكد `Site is live` ونجاح بدء النشر.
- **البناء:** Node `22.24.0`، npm `10.9.9`، Next.js `16.5.0`، Netlify Next.js Runtime `5.16.10`. `next build --webpack` compiled successfully، TypeScript انتهى، 22 صفحة static ولّدت، وكل App routes عُرضت في route manifest. Next build 33.1s وNetlify build 50.9s.
- **الأمان/النشر:** Secret scan مر على 4,099 ملفًا بلا أسرار؛ 5 ملفات جديدة و1 function رُفعت. السياق `branch-deploy` وليس Production، وحواجز Production/Deploy Preview في `netlify.toml` باقية. السجل المرسل لا يتضمن commit SHA صريحًا.
- **المراجعة:** تحذير middleware convention مرتبط بوجود `web/middleware.ts`؛ لم نُجر rename إلى `proxy.ts` لأن Proxy في Next 16 يعمل افتراضيًا بـNode runtime، بينما Netlify يوثق Middleware كـEdge Function. يلزم اختبار adapter/runtime قبل الهجرة، لا codemod أعمى.
- **PWA:** `register: false` يفسر رسالة Serwist عن تعطيل auto-registration. `SwRegister` في root layout موجود ويستدعي native `navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' })`. هذا يثبت وجود مسار التسجيل في المصدر فقط، لا أن العامل أصبح active/controlling في المتصفح بعد النشر.
- **Plugin:** سجل Netlify وصف `@netlify/plugin-nextjs@5.16.10` بأنه أقدم من `5.16.11`. أبقينا lockfile كما هو في هذه المهمة؛ التحديث غير عاجل بعد نجاح النشر، ويجب اختباره مستقلًا.
- **حدود التحقق:** لا يوجد حتى الآن Browser/visual QA لأن web browser لا يستطيع الوصول إلى نطاق المعاينة الخاصة. `/manifest.webmanifest` السابق كان 401 في تجربة قديمة، ولم تصل ترويسات Response/Request ID لإثبات السبب أو إعادة الاختبار بعد هذا النشر. RLS/pgTAP لا تزال SKIPPED لعدم وجود QA Supabase منفصلة؛ لم تحدث DB writes/migrations، ولا Production deployment.
- **القرار:** النشر ناجح حسب سجل Netlify؛ لا نعيد البناء لمجرد التحذيرات. المرحلة التالية smoke test في متصفح المستخدم: manifest، service worker، home/explore/detail، ثم مسارات الأدمن والبايع مع الحماية الخاصة مفعلة.

## [2026-12-12] EAH-016 — استكمال التحقق وتأكيد حدود Netlify skip

- اكتملت جودة commit التطبيق `8702044a9f22c718c85bd8375f1c7f70214cc384`: Quality Gate `49028981604`, CodeQL `49028981525`, Invariants `49028981566`, Context Map `49028981625` كلها PASS.
- Quality Gate نجحت TypeScript وESLint وPrettier للملفات المعدلة والشامل (informational) وStylelint وWebpack Build وQA fixture safety وUnit Tests وproduction npm audit وKnip وjscpd.
- RLS job تخطت Supabase CLI وPostgres وpgTAP وتطبيق migrations واختبارات/audit قاعدة البيانات لغياب QA project مستقل. هذا SKIPPED وليس PASS؛ لم تحدث DB writes أو migrations.
- تم تصحيح خطأ skip-marker في commit `3706bb2c` بإنشاء commit `8702044` غير موسوم؛ Netlify توثق أن commit التالي بلا marker يستأنف deploy ويتضمن التغييرات التي تم تخطيها. مع ذلك لا توجد قراءة من لوحة Netlify تثبت أن Deploy أصبح Ready؛ آخر Ready مثبت يظل `6b1c8b2532dcd33497230163`.
- GitHub combined status يعرض Vercel failure account-level فقط. لا يُخلط هذا مع نجاح Quality Gate أو حالة Netlify.
- **التحقق المتبقي:** Netlify private Branch Deploy، browser/runtime/visual QA، والتحقق من manifest 401 عبر Network headers/Request ID. Site Protection تبقى مفعلة؛ لا Production deploy.

## [2026-12-12] EAH-015 — توافق تقارير البايع مع RLS للأنشطة العامة

- النوع: RLS read-path compatibility + service-side projection + unit regression coverage.
- الفجوة: getCategoryComparison كان يستعلم عن الأنشطة المنافسة عبر جلسة المستخدم نفسها. عقد RLS المرحلي يجعل قراءة جدول businesses العامة المباشرة مقتصرة على anon، مع إبقاء صف النشاط المستهدف متاحًا للمالك والأدمن؛ لذلك كانت مقارنة الفئة لدى البايع ستصبح فارغة بعد تطبيق الترحيل.
- الإصلاح: يتحقق المسار أولًا من إمكانية جلسة المستخدم قراءة النشاط الهدف عبر RLS، ثم يستخدم Service Client من الخادم لقراءة ثلاثة حقول عامة فقط من الأنشطة المنشورة غير التجريبية. إذا فشل التحقق لا يُنشأ Service Client أصلًا؛ وإذا فشل استعلام المنافسين يُرجع مقارنة فارغة آمنة.
- الملفات: web/lib/data/insights.ts، web/lib/data/insights.test.ts، وسجلات ERROR_REGISTER.md وPROGRESS.md.
- الاختبارات المضافة: تغطي تفويض قراءة النشاط أولًا، عدم إنشاء Service Client عند رفض RLS، حالة عدم وجود منافسين، استبعاد الأنشطة غير المنشورة والبادئات demo-/qa-test-/eah-qa-test-، حساب المتوسط، والتعامل الآمن مع فشل القراءة. احتُفظ باختبار hasPublishedMenu السابق.
- تصحيح Netlify: commit `3706bb2c` حمل `[skip netlify]` بالخطأ مع أنه لمس ملفًا داخل `web/`. يوضح توثيق المزود أن الوسم على آخر commit في دفعة متعددة يتخطى كل الدفعة؛ الـcommit التالي غير الموسوم يعيد تفعيل Deploy لكل التغييرات المتخطاة. لا تغيير في إعدادات Netlify.
- CI على `3706bb2c`: Invariants `49028792026` وContext Map `49028791975` نجحا؛ Quality Gate `49028791978` وCodeQL `49028792066` كانا قيد التشغيل عند آخر فحص. RLS/pgTAP تخطيا لغياب DB QA مستقلة.
- حالة التنفيذ: Source + regression test staged together on main. CI وNetlify Branch Deploy ما زالا pending وقت التسجيل؛ لم يُشغّل الاختبار محليًا في هذه البيئة. ترحيل قاعدة البيانات لم يُطبق، والمعاينة لم تُراجع بصريًا.
- السلامة: لا DB writes أو migrations أو seed/cleanup، لا تعديل Auth/Storage/Secrets، ولا Production deploy.

## [2026-12-12] EAH-014 — تشخيص Netlify no-content-change وتثبيت تسجيل الحوادث

- **النوع:** Hosting/deployment diagnosis + incident documentation policy.
- **العَرَض:** Netlify ألغى Branch Deploy في مرحلة فحص تغييرات المحتوى برسالة `Canceled build due to no content change` و`No changes detected in base directory`.
- **السبب:** `netlify.toml` يحدد `base = "web"`، بينما commit `7705cf64` عدّل ملف توثيق خارج `web/` فقط. Netlify تخطى بناءً لا يحتوي على تغييرات في مصدر التطبيق؛ لم يحدث فشل في compiler أو Next.js.
- **التجربة المحدودة:** أضيف `ignore = "false"` مؤقتًا في سياق `branch-deploy` فقط في `3fa073cc` لإجبار أول تحقق فعلي للمعاينة. Netlify سجّل Deploy ID `6b1c8b2532dcd33497230163` بحالة Ready واكتمال كل مراحل البناء والنشر والتنظيف والمعالجة اللاحقة، دون اكتشاف أسرار مكشوفة.
- **إرجاع الإعداد الطبيعي:** أزيل التجاوز المؤقت في `78477ad5`. سياقا Production وDeploy Preview ظلا محميين، ولم يحدث نشر إنتاجي.
- **التحقق وحدوده:** نجاح Netlify يثبت مسار Build/Deploy فقط. الفحص البصري وRoutes/Auth/Uploads/Manifest لم يكتمل؛ وRLS/pgTAP ما زالت SKIPPED لغياب قاعدة QA منفصلة. على commit `78477ad5` اكتملت Quality Gate `48900725566` وCodeQL `48900725547` وInvariants `48900725588` وContext Map `48900725598` بنجاح. شملت Quality Gate TypeScript وESLint وPrettier للملفات المعدلة وStylelint وWebpack Build وQA fixture safety وUnit Tests وproduction npm audit وKnip وjscpd. RLS job تخطت كل اختبارات قاعدة البيانات لغياب QA مستقلة. التحديثات اللاحقة على `main` توثيقية فقط ولا تغير `web/`؛ اسحب أحدث `origin/main` قبل العمل المحلي.
- **قاعدة مستقبلية:** لا يُعامل `No changes detected in base directory` كفشل تطبيق. افحص diff مقابل `web/` أولًا. لا تستخدم force-build مستمرًا ولا commits فارغة. لاختبار استضافة أولي فقط، يجوز تجاوز مؤقت ومحصور في Branch Deploy، ثم يُزال مباشرة بعد نجاح التحقق. التفاصيل في `docs/ERROR_REGISTER.md` و`docs/DEVELOPMENT_GUIDE.md`.
- **تكرار مؤكد في 2026-12-12:** اللوج الجديد على `main` أظهر نفس `No changes detected in base directory`. مقارنة commit `78477ad5` مع `215e9aa1` أثبتت أن commits التوثيق الأربعة غيّرت `AGENTS.md` وملفات `docs/` فقط؛ لا توجد تغييرات تطبيق تستدعي Deploy. لا يُعد هذا فشل Build.
- **منع التكرار:** أضيفت قاعدة `[skip netlify]` إلى `AGENTS.md` و`docs/DEVELOPMENT_GUIDE.md` و`docs/ERROR_REGISTER.md`، لاستخدامها في commits التوثيقية فقط. توثيق Netlify يذكر أن هذا الوسم يتخطى Branch/Production deploy للـcommit؛ commits التطبيق لا تستخدمه.
- **قاعدة توثيق أوسع:** أضيفت إلى `AGENTS.md` و`docs/DEVELOPMENT_GUIDE.md` تعليمات تلزم كل مساعد/مطور بتسجيل الحوادث الجوهرية والأسباب الجذرية والمحاولات الفاشلة والتغييرات الوقائية في سجلات المشروع تلقائيًا، دون انتظار طلب مستقل من المالك.

## [2026-12-11] EAH-013 — إصلاح CSP وتحديث Service Worker لصور المعاينة

- **النوع:** CSP hardening + PWA runtime cache rollout + regression coverage.
- **السبب:** سياسة `img-src` كانت تسمح بعرض صور `images.unsplash.com`، لكن `connect-src` لم يسمح بطلبات `fetch()` التي ينفذها Service Worker لتخزين الصور؛ نتج عن ذلك رفض الطلبات وأخطاء Workbox من نوع `no-response`.
- **الإصلاح:** أضيف النطاق الدقيق `https://images.unsplash.com` إلى `connect-src` فقط، دون wildcard أو فتح نطاقات أخرى. رُفع مخزن صور PWA من `eah-public-images-v2` إلى `v3` لضمان تغيّر حزمة العامل وإعادة تثبيته تحت سياسة CSP الجديدة، مع حذف المخزن السابق عند التفعيل.
- **الاختبار:** أضيف اختبار قبول صريح لرابط Unsplash ضمن قائمة الصور العامة المسموح بتخزينها في `service-worker-policy.test.ts`.
- **الملفات:** `web/middleware.ts`، `web/app/sw.ts`، `web/lib/offline/service-worker-policy.test.ts`، `web/components/sw-register.tsx`.
- **تحسين التحديث:** تسجيل العامل يستخدم `updateViaCache: 'none'` لإعادة التحقق من ملف العامل والموارد المستوردة دون الاعتماد على نسخ CDN/HTTP القديمة.
- **Commits:** `6e72dab7`، `ad378a16`، `da67c199`، `c0d06fbb`.
- **CI على الكود SHA `c0d06fbbcd3330a41ed4b2455bd9892a02a9b408`:** Quality Gate [48787439627] ✅؛ 730/730 اختبارًا عبر 133 ملفًا، TypeScript، ESLint (0 أخطاء / 28 تحذيرًا)، Prettier للملفات المعدلة، Stylelint، Webpack build، QA fixture safety، production npm audit (0 vulnerabilities)، Knip وjscpd. CodeQL [48787439606] ✅، Invariants [48787439675] ✅، Context Map [48787439605] ✅.
- **دين الجودة والتحقق المتبقي:** فحص Prettier الشامل رصد 409 ملفات قديمة غير منسقة؛ فحص الملفات المعدلة نجح. jscpd رصد 99 clone ضمن الفحص غير الحاجب. وظيفة RLS/pgTAP تخطّت إعداد قاعدة QA المستقلة وتطبيق الهجرات والاختبارات؛ SKIPPED وليس PASS.
- **حدود المعالجة:** لم تتغير حماية Netlify ولم يُفتح الموقع للعامة. مسار manifest عام في Middleware ولا يطلب مصادقة Supabase؛ مصدر `401` لم يُحسم دون Response Headers/Request ID، ويُفحص عبر `Netlify-Site-Protection-Expires-In`. لا يوجد تأكيد لظهور Branch Deploy بعد هذه التغييرات، ولم يُفحص بصريًا. لا نشر Production ولا تغييرات DB/Auth/Storage.

## [2026-12-10] EAH-012 — مزامنة حالة قائمة More في تنقل الهاتف

- **النوع:** Mobile navigation accessibility + state synchronization + regression test.
- **الخلل:** زر «المزيد» في الشريط السفلي كان يرسل حدث فتح القائمة، لكنه لا يعكس حالة الحوار الفعلية في `aria-expanded`، كما كان يعلن `aria-controls` حتى عندما تكون القائمة غير مركبة في DOM.
- **الإصلاح:** `FloatingCapsule` ينشر حالة القائمة عبر حدث داخلي `eah:menu-state` عند الفتح والإغلاق. `MobileAppNavigation` يستمع للحالة ويحدّث `aria-expanded`، ولا يضع `aria-controls` إلا عند فتح القائمة.
- **اختبار الانحدار:** تمت إضافة تغطية لحالات collapsed/open/closed في `mobile-app-navigation.test.tsx`.
- **الملفات:** `web/components/floating-capsule.tsx`، `web/components/mobile-app-navigation.tsx`، `web/components/mobile-app-navigation.test.tsx`.
- **التنفيذ:** على `main`، commits: `4db4006e`، `0c0f3f3b`، `9058f89f`.
- **CI على HEAD `9058f89ffa0f73c909179a2278bdc65a62ffc296`:** Quality Gate `48640379638` ✅؛ 635/635 اختبارًا عبر 113 ملفًا، TypeScript، ESLint، Prettier للملفات المعدلة، Stylelint، Webpack build، QA fixture safety، production npm audit (0 vulnerabilities)، Knip وjscpd. CodeQL `48640379525` ✅، Invariants `48640379999` ✅، Context Map `48640379515` ✅.
- **حدود التحقق:** RLS/pgTAP انتهى بتخطي خطوات إعداد قاعدة الاختبار والهجرات والاختبارات؛ SKIPPED وليس PASS لغياب قاعدة QA مستقلة. فحص Vercel الخارجي ما زال يعرض account deployment blocked؛ لا يعني فشل البناء. معاينة Netlify الخاصة لم تُفحص بصريًا هنا.
- **الاستضافة والبيانات:** لا نشر Production أو Preview، ولا تغيير إعدادات Netlify/Vercel، ولا كتابة على Supabase أو تطبيق Migration.

> سجل تغييرات شامل لكل العمل على `main`.
> الترتيب: الأحدث فوق. معرّف كل تغيير: `EAH-NNN`.
>
> **الوضع الحالي:** المشروع في مرحلة **pre-launch**. مفيش مستخدمين حقيقيين.
> الشغل على `main` مباشرة **مسموح** لحد أول مستخدم Beta.
> بعد كده: أي تغيير على قاعدة البيانات لازم يعدي على QA منفصلة أولاً.

## القواعد الثابتة
1. قبل أي migration على قاعدة البيانات: نسخة احتياطية في `backups/` + ملف تراجع في `docs/rollback/`.
2. أي تغيير يتسجل هنا **قبل** التنفيذ، ويتحدث **بعد** التحقق.
3. الفروع المؤقتة تتحذف بعد الدمج. `main` هو المصدر الوحيد للحقيقة.
4. `web/package-lock.json` هو الوحيد المعتبر. ممنوع `package-lock.json` في الجذر.
5. كل عطل جوهري أو إنذار مضلل أو فشل/تخطٍ في CI أو البناء/النشر أو قرار تشغيلي مؤثر يُسجل تلقائيًا في `ERROR_REGISTER.md` و`DEVLOG.md`، وتُحدّث حالة `PROGRESS.md` والتسليم عند الحاجة؛ لا تنتظر طلب المالك.

---


## [2026-12-09] EAH-009 — توثيق حالة قاعدة EAH وتعطيل RPC إعلانات قديم

- **النوع:** Security audit + staged SQL hardening + pgTAP coverage.
- **السبب:** القراءة الحية أثبتت أن `get_active_ad(text,text,uuid,uuid)` دالة SECURITY DEFINER قديمة، بلا callsite في التطبيق الحالي، وتستخدم `ad_slots.slot_key/cooldown_seconds` غير الموجودين في المخطط الحي؛ كما بقيت قابلة للاستدعاء من أدوار API.
- **التغيير في Git:** أضافت `docs/migrations/2026-12-02-public-search-definer-hardening.sql` خطوة مشروطة تثبت search_path وتسحب EXECUTE من PUBLIC وanon وauthenticated وservice_role إن كانت الدالة موجودة. أضيف Assertion في `web/supabase/tests/public-qa-fixture-boundary.test.sql` وارتفعت الخطة من 85 إلى 86.
- **حالة التنفيذ:** ملفات SQL واختبارها فقط؛ لم تُطبق على Supabase. لا تغييرات على قاعدة البيانات أو البيانات أو Auth/Storage أو الاستضافة.
- **CI:** على commit `3e7988df` نجحت Quality Gate `48383740460` وCodeQL `48383740401` وInvariants `48383740446` وContext Map `48383740299`. وظيفة RLS انتهت بنجاح تشغيليًا لأنها تخطّت إعداد Supabase CLI وpgTAP وmigrations واختبارات RLS لعدم وجود قاعدة QA مستقلة؛ هذا **SKIPPED وليس PASS**. pgTAP لم يُنفذ.
- **حالة قاعدة EAH منفصلة:** إصلاحات EAH-003 إلى EAH-008 مؤكدة بالقراءة فقط. حدود ظهور QA عبر RPC البحث والموارد التابعة ما زالت P1 مفتوحة؛ التفاصيل في `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.



## [2026-12-09] EAH-011 — تضييق قراءة إعدادات الطلبات في Migration المرحلية

- **النوع:** Read-privacy audit + staged RLS policy removal + pgTAP coverage.
- **النتيجة الحية:** `merchant_order_settings` تحتوي سياسة `mos_select_authenticated USING (true)` تسمح لأي مستخدم مسجل بقراءة كل صفوف الإعدادات، بما فيها missed counters وsuspension reason. عدد صفوف الجدول في EAH وقت الفحص = 0؛ لم تُقرأ أي قيم صفوف.
- **توافق التطبيق:** صفحات إعدادات البايع تمر عبر `getMyBusiness(session.userId)` قبل قراءة صف النشاط، والأدمن يتطلب requireAdmin. حساب الأهلية العام وإجراء إرسال الطلب يستخدمان service client؛ لا يوجد buyer browser callsite يحتاج هذه السياسة.
- **التغيير في Git:** أضيف `DROP POLICY IF EXISTS mos_select_authenticated ON public.merchant_order_settings` إلى child-boundary migration. السياسة `mos_select_own` للمالك/الأدمن تبقى كما هي. أضيف Assertion لإزالة السياسة الواسعة وAssertion لبقاء policy المالك/الأدمن؛ ارتفع `public-qa-fixture-boundary.test.sql` من 86 إلى 88 assertion.
- **الحالة:** staged فقط، لم تُطبق على Supabase. pgTAP غير مثبت ولا توجد قاعدة QA مستقلة أو Backup متحقق منه. لا تغييرات بيانات/Schema/RLS live.
- **مراجع:** `docs/orders-system-v2.md` و`docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

## [2026-12-09] EAH-010 — توحيد صلاحيات جدول الإعلانات مع حدود الخادم

- **النوع:** Security boundary alignment + ad workflow reliability + test infrastructure.
- **السبب:** فحص صلاحيات قاعدة EAH أثبت أن `anon` و`authenticated` لا يملكان SELECT/INSERT/UPDATE/DELETE على جدول `ads`، وهي حدود مقصودة. لكن بعض قوائم البايع/الأدمن، إجراءات الطلب والمراجعة، مؤشرات الجلسة والتصدير كانت لا تزال تستخدم عميل المتصفح، ما يؤدي إلى فشل أو قوائم فارغة.
- **الإصلاح:** نقل كل عمليات الإعلانات إلى service client بعد `requireMerchantBusiness` أو `requireAdmin`، مع إعادة فحص دور البايع وملكية النشاط، وقصر قراءة البايع على `business_id + owner_profile_id`. تم إصلاح قراءة الأهلية داخل الجلسة وتفاصيل المستخدمين وتصدير CSV. لا GRANT أو تغيير RLS في هذه الدفعة.
- **دقة الواجهة:** تمييز فشل القراءة عن القائمة الفارغة، وإيقاف نموذج طلب إعلان جديد عند تعذر تحميل سجل إعلانات البايع، وإخفاء أرقام الأدمن عند تعذر القراءة. أضيف reschedule + resume آمن للإعلانات المتوقفة مع compare-and-set وسجل المواعيد السابقة/الجديدة. تم إظهار وقت العرض بتوقيت القاهرة وتصحيح وصف موضع trend banner والمخزون النشط.
- **حماية الاختبار:** أضيف alias خاص بـVitest/JSDOM لـ`server-only`؛ تطبيق Next.js الحقيقي يحتفظ بالحزمة الأصلية. هذا يعالج فشل استيراد `offers-page.test.tsx` بعد إضافة حارس server-only لقارئ الجلسة.
- **CI على `49b6507b4e9fff33664266357f36e04a29d7b7c6`:** Quality Gate `48389096118` ✅ (589/589 اختبارًا عبر 102 ملفًا، TypeScript، ESLint، Prettier الشامل والمتغير، Stylelint، Webpack، QA fixture safety، production audit 0 vulnerabilities، Knip، jscpd). CodeQL `48389095688` ✅، Invariants `48389095717` ✅، Context Map `48389096090` ✅.
- **حدود التحقق:** وظيفة RLS في Quality Gate تخطّت Supabase CLI وpgTAP وmigrations واختبارات DB وRLS Audit لغياب قاعدة QA مستقلة؛ الحالة SKIPPED وليست PASS. جداول ads الحية فارغة؛ دورة تشغيل طلب/اعتماد فعلية غير مختبرة. لا تغييرات DB/Auth/Storage/Secrets ولا نشر.
- **المرجع:** `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

## [2026-12-09] EAH-001 — تنظيف المستودع (فرع/ملفات)

- **النوع:** Cleanup
- **السبب:** إزالة `package-lock.json` الجذري (فاضي، 82 بايت، مصدر لبس). حذف فروع مدمجة في main لتقليل الفوضى.
- **الملفات:** `package-lock.json` (root) — حُذف
- **الفروع المحذوفة من remote:** `feature/launch-prep`, `netlify-prod-lock`, `netlify-qa` (كلها مدمجة في main عبر `git branch -r --merged`)
- **الفروع تحت المراجعة (مش هتتحذف قبل فحص):**
  - `fix/public-discovery-qa-fixtures-2026-12-02` (56 كوميت)
  - `ux/2027-homepage-business-detail` (27 كوميت)
  - `ux/home-visual-polish-dec-2026` (7 كوميت)
- **التراجع:** `git checkout d312d7ea -- package-lock.json` (لاسترجاع الملف)، والفروع تُستعاد من GitHub لو لزم.
- **الحالة:** ✅ تم (2026-12-09)


## [2026-12-09] EAH-002 — أرشفة وحذف الفروع الثلاثة القديمة

- **النوع:** Cleanup
- **السبب:** فحص 3 فروع غير مدمجة. النتيجة: محتواها موجود بالفعل في main (عبر SHAs مختلفة) أو بيتعارض مع قرارات تصميم لاحقة.
- **التحقق:** cherry-pick رجع `EMPTY` للـ 6 كوميتات = تغييراتها موجودة. `git show origin/main:...` أكدت وجود القيم المفتاحية.

- **الفروع المؤرشفة كـ tag ومحذوفة من remote:**
  - `fix/public-discovery-qa-fixtures-2026-12-02` → `archive/2026-12-09-discovery-qa`
    - كل ملفاته موجودة في main (comm -23 رجعت فاضي). main متقدم في الـ migrations (470 سطر vs 99).
  - `ux/2027-homepage-business-detail` → `archive/2026-12-09-ux-2027`
    - يعدّل `how-to-use-eah.tsx` اللي main حذفه عمدًا (5471244c, 4b1253b8). اتجاه تصميم مختلف.
  - `ux/home-visual-polish-dec-2026` → `archive/2026-12-09-ux-visual-polish`
    - 6 من 7 كوميتات cherry-pick رجعت EMPTY. السابع `b9a3bbd5` (horizontal category slider) بديل تصميمي للـ grid — قرار **deferred** ومحفوظ في الأرشيف.

- **التراجع:** `git checkout archive/2026-12-09-ux-visual-polish` (أو أي تاج آخر)
- **الحالة:** ✅ تم (2026-12-09)


## [2026-12-09] EAH-003 — تطبيق ads_insert requires-merchant-role على الإنتاج

- **النوع:** Security Migration — تطبيق مباشر (pre-launch، لا يوجد مستخدمون)
- **الملف المرجعي:** `docs/migrations/2026-12-06-ads-insert-requires-merchant-role.sql`
- **السبب:** إغلاق ثغرة P1 — أي مستخدم مسجل عنده نشاط كان يقدر يكتب إعلان مباشرة عبر PostgREST متجاوزًا Server Action guard. السياسة الجديدة تتحقق من `user_roles.role = merchant` على مستوى قاعدة البيانات.
- **قبل التطبيق:** Supabase manual backup (`backups/2026-12-09-pre-ads-insert.sql` أو Supabase Dashboard backup)
- **طريقة التطبيق:** Supabase SQL Editor → لصق محتوى migration → Run
- **التحقق:** استعلام pg_policies أظهر `has_merchant_check = true` و`has_admin_bypass = true`
- **التراجع:** ملف `docs/rollback/2026-12-09-ads-insert-down.sql` (يُعاد إلى سياسة `2026-10-29-legacy-ads-rls-hardening.sql`)
- **الحالة:** ✅ تم (2026-12-09) — تحقق pg_policies أكد التطبيق


## [2026-12-09] EAH-004 — تطبيق profiles_self_read (إغلاق LIVE-PROFILES-AUTH-DIRECTORY-01)

- **النوع:** Security Migration — تطبيق مباشر (pre-launch، 1 profile فقط)
- **الملف المرجعي:** `docs/migrations/2026-12-05-profiles-self-only-read.sql`
- **السبب:** إغلاق ثغرة P1 — `profiles_authenticated_read USING (true)` كانت تسمح لأي مستخدم مسجل بقراءة كل صفوف الحسابات عبر PostgREST (بما فيها avatar, display_name, trust, premium flags). السياسة الجديدة تقصر SELECT على `auth.uid() = id`.
- **قبل التطبيق:** Supabase manual backup (`pre-profiles-self-read`)
- **التحقق من الكود قبل التطبيق:** كل `from('profiles')` الأخرى إما `createAdminServiceClient()` (service role يتخطى RLS) أو self-update. لا مسار مكسور.
- **التحقق بعد التطبيق:** pg_policies أظهر `profiles_self_read` مع `qual=(SELECT auth.uid()) = id`، و`profiles_authenticated_read` اختفت.
- **التراجع:** `docs/rollback/2026-12-09-profiles-read-down.sql` (يعيد profiles_authenticated_read)
- **اختبار pgTAP:** مؤجل للـ QA DB (pgTAP غير مثبت على الإنتاج، والاختبار transactional — يحتاج QA)
- **الحالة:** ✅ تم (2026-12-09) — pg_policies أكدت: profiles_authenticated_read اختفت، profiles_self_read مع qual=(SELECT auth.uid()) = id


## [2026-12-09] EAH-005 — منع الطلبات المجهولة (order_requests_customer_insert)

- **النوع:** Security Migration — تطبيق مباشر (pre-launch)
- **الملف المرجعي:** `docs/migrations/2026-12-06-orders-require-customer-identity.sql`
- **السبب:** إغلاق ثغرة P1 — السياسة القديمة كانت `(customer_profile_id = auth.uid()) OR (customer_profile_id IS NULL)`، وده يسمح لأي مستخدم مسجل بإنشاء طلب بدون ربط بحساب. الكود (`submitOrder` في `order-actions.ts`) دايماً بيعيّن `customer_profile_id` من `auth.uid()`. الاتفاق: مفيش guest checkout.
- **قبل التطبيق:** Supabase manual backup
- **التحقق من الكود قبل التطبيق:** `submitOrder` بيرفض غير المسجلين (`user.is_anonymous`)، بيعمل rate limit، وبيمرر `customer_profile_id` من الـ session. لا مسار مكسور.
- **التحقق بعد التطبيق:** pg_policies أظهرت `with_check = (customer_profile_id IS NOT NULL) AND (customer_profile_id = auth.uid())`. الـ NULL allowance اختفى.
- **التراجع:** `docs/rollback/2026-12-09-orders-identity-down.sql`
- **الحالة:** ✅ تم (2026-12-09) — pg_policies أكدت: with_check = (customer_profile_id IS NOT NULL) AND (customer_profile_id = auth.uid())


## [2026-12-09] EAH-006 — دمج 6 dependabot branches

- **النوع:** Dependency updates — merges آمنة
- **السبب:** تحديثات أمنية ومكتبات مستحقة (لا breaking changes).
- **المدمج:**
  - `actions/setup-node 7.0.0 → 7.2.0`
  - `github/codeql-action/{analyze,autobuild,init} 4.39.1 → 4.39.5` (3 branches)
  - `supabase/setup-cli 3.0.1 → 3.2.0`
  - npm `minor-and-patch`: next 16.4.6→16.5.0, supabase-js 2.119→2.120, serwist 9.5.15→9.6.0, upstash-ratelimit 2.2.1→2.2.4, react-turnstile 1.6.3→1.6.4 + dev (commitlint, playwright, knip, lefthook, prettier, vitest) — كلها patch/minor.
- **فروع مؤجلة post-launch (stale، لن تندمج):**
  - `otplib-13.6.0` — بيرجع serwist/playwright/serviceworker ويحذف scripts QA
  - `eslint-10.15.0` — بيرجع eslint-config-next ويحذف `@netlify/plugin-nextjs` (سيكسر Netlify)
  - `jsdom-31.0.1` + `testing-library/jest-dom-8.0.0` — بيرجعا vitest 5.1.2→5.1.0
- **التحقق:** typecheck عدى على pre-push. Netlify build تلقائي بعد push.
- **التراجع:** `git reset --hard 27dadafa` + `git push --force` (لا يُنصح — يفقد 6 merges).
- **الحالة:** ✅ تم (2026-12-09) — ينتظر تأكيد Netlify build


## [2026-12-09] EAH-007 — تقييد Column Grants على businesses (إغلاق تسريب 9 أعمدة داخلية)

- **النوع:** Security Migration — Column Grants hardening
- **السبب:** `authenticated` عنده table-level SELECT على `businesses` مع column grants على 9 أعمدة داخلية: rejection_reason, rejected_at, rejected_by, verified_by, claimed_by_user_id, claimed_at, trial_used, source, business_type_approved_at. مكشوفة لأي مستخدم مسجل عبر PostgREST.
- **ملاحظة تقنية:** REVOKE على column-level لم يؤثر — الحل الصحيح: `REVOKE SELECT ON table` ثم `GRANT SELECT (columns) ON table`.
- **التحقق من الكود قبل التطبيق:** لا استعلام يستخدم الأعمدة التسعة. `admin-business.ts` يستخدم `createServiceClient()` (service role). `isBusinessOwner` يحتاج `owner_profile_id` (مُبقى)، `businesses.ts` تحتاج `business_type_status` (مُبقى).
- **التطبيق:** REVOKE + GRANT SELECT (57 عمود) TO authenticated + GRANT SELECT (41 عمود) TO anon.
- **التحقق بعد التطبيق:**
  - Column counts: anon=41, authenticated=57 ✓
  - الأعمدة التسعة الحساسة: 0 صفوف ✓
  - rejection_reason → permission denied ✓
  - الأعمدة المسموحة تعمل (بما فيها owner_profile_id و business_type_status) ✓
- **التراجع:** `docs/rollback/2026-12-09-businesses-grants-down.sql` (يعيد table-level SELECT — يعيد التسريب)
- **متابعة post-launch:** تحويل `isBusinessOwner` لـ RPC `SECURITY DEFINER` ثم إزالة `owner_profile_id` و`business_type_status` من authenticated grants.
- **الحالة:** ✅ تم (2026-12-09) — 4 P1 مغلقين في هذه الجلسة


## [2026-12-09] EAH-008 — تقييد قراءة business_activities للمستخدم نفسه

- **النوع:** Security Migration — RLS policy tightening
- **السبب:** `activities_select_public USING (true)` كانت تسمح لأي authenticated بقراءة كل صفوف activities كل المستخدمين (من عمل favorite/follow/comment على أي نشاط). تسريب خصوصية عبر PostgREST.
- **التحقق من الكود:** كل قراءات `business_activities` تستخدم `.eq('user_id', userId)` فقط (`business-detail.ts:601`). مفيش استخدام عام. `metadata` آمن (`{review_id}` / `{comment_id}`). `activity_type` قيم بسيطة.
- **التطبيق:** استبدال `activities_select_public USING (true)` بـ `activities_select_self USING (auth.uid() = user_id)`.
- **التحقق بعد التطبيق:** pg_policies يعرض `activities_select_self` مع qual صحيح. الاختبار العملي كـ authenticated على user آخر يرجع 0 صفوف.
- **التراجع:** `docs/rollback/2026-12-09-activities-self-read-down.sql`
- **الحالة:** ✅ تم (2026-12-09) — activities_select_public اختفت، activities_select_self مع qual صحيح، اختبار user آخر رجع 0 صفوف

## [2026-12-11] EAH-009 — إعادة تنظيم تنقّل الهاتف والقائمة

- الشريط السفلي أصبح أربع وجهات تتغير حسب مساحة المستخدم: التصفح العام، أو مساحة البايع، أو لوحة الأدمن.
- عند تفعيل `ai_agent_enabled` تظهر EAH AI كخانة خامسة ذهبية؛ وعند إيقافها تختفي الخانة ويتمدد الشريط إلى أربعة أعمدة.
- زر الهامبرغر في الهيدر هو المدخل الوحيد للقائمة الجانبية. أزيل زر «المزيد» المكرر من الشريط، وأُخفي زر EAH AI العائم على الهاتف لتجنب التداخل.
- فتح المساعد من الشريط يستخدم حدثًا واضحًا، وحالته متزامنة مع `aria-expanded` و`aria-controls`.
- اختبارات تغطي وجهات الزائر/المشتري والبايع والأدمن، إيقاف AI، فتح المساعد من الشريط، وحالة الوصول للحوار.
- Commit: `dadb07f2a943ac464c659d8b002b6d838495fe65`.
- Quality Gate `48746521657` و`48747022311` ✅؛ CodeQL `48746521695` و`48747022317` ✅؛ Invariants `48746521707` و`48747022209` ✅؛ Context Map نجح.
- RLS/pgTAP تخطّى لغياب قاعدة QA مستقلة غير إنتاجية؛ لا يُسجل ذلك كاختبار قاعدة بيانات ناجح. لا توجد كتابة DB أو تغييرات صلاحيات.

## [2026-12-11] EAH-010 — حصر أولوية تحميل الشعار في الهيرو

- أضيف `highPriority` إلى مكوّن `Logo`. الوضع الافتراضي صار تحميلًا كسولًا مع `fetchPriority="auto"`، وتُستخدم الأولوية العالية فقط في الشعارات الرئيسية في Home Hero وAbout وPresentation.
- أزيل استخدام خاصية Next Image `priority` القديمة من المكوّن، لتجنب طلب preload مرتفع لكل نسخ الشعار الصغيرة في الهيدر والفوتر والقائمة.
- Commit: `3382f439ae9151ff515d34b4a78aa39478bd3353`.
- Quality Gate `48747022311` ✅؛ CodeQL `48747022317` ✅؛ Invariants `48747022209` ✅؛ Context Map نجح.
- التحذيرات المتبقية لا تُعتبر مغلقة قبل مراجعة Network/Console في معاينة Netlify الخاصة بعد تحديثها. لا يوجد تحقق بصري من هذه المعاينة بعد.

## [2026-12-11] متابعة PWA-MANIFEST-401-01

- أعاد Chrome الإبلاغ عن `GET /manifest.webmanifest → 401` على `main--eah-app.netlify.app`.
- كود EAH يولد الـmanifest في `web/app/manifest.ts`، والـmiddleware يفرض المصادقة فقط على بادئات `/account` و`/merchant` و`/admin` و`/notifications`؛ طلب الـmanifest لا يدخل مسار المصادقة.
- مصدر 401 ما زال غير مؤكد دون Response Headers/Request ID. انتهاء جلسة Netlify SSO احتمال موثق من المزود، وليس سببًا مثبتًا لهذه الاستجابة.
- تظل المعاينة Private. لا تُعطّل Site Protection ولا تضف استثناء مصادقة قبل فحص ترويسات Network، خصوصًا `Netlify-Site-Protection-Expires-In`.

## [2026-12-13] EAH-024 — Vercel Git guard not yet empirically verified; workflow audit

- Vercel config history shows git.deploymentEnabled=false committed 5 Dec 19:55 UTC and github.enabled=false at 20:00 UTC. Latest Vercel deployment was 14 Nov 22:02 UTC, SHA 62e152d3a1d834416a4a307a279a9403298fb18f; no deployment after these guard commits. Project API did not expose Root Directory or Git auto-deploy dashboard state. Treat the repository guard as configured source, not proven live barrier.
- Current main adds the admin-health daily Cron at the 5 Dec config commit; it was not part of the last Vercel deployment. Current repository lists 7 daily Crons, while active deployment Cron inventory remains unverified.
- Workflow audit: Dependabot weekly Monday 03:00 UTC, CodeQL weekly Monday 06:00 UTC; E2E, encrypted backup and dependency remediation are manual-only. E2E rejects primary Supabase; backup requires exact confirmation and produces encrypted read-only output; dependency remediation opens a PR and does not auto-merge. No workflow was manually triggered.
- GitHub repo currently has no open PRs and main is unprotected (API protected=false). No ruleset/branch-protection change made. Reviewed workflow files contain no direct vercel deploy command.
- No provider setting, deployment, CI run, secret or DB mutation performed.


## [2026-12-19] Read-only launch/security recheck

- Verified the latest code checkpoint and its successful Actions runs; current main is one docs-only commit ahead of that source SHA.
- Read-only production catalog inspection reconfirmed the already documented direct-read and chat-write boundary findings. The live migration history still ends at `20261211110948`; later application migrations in Git remain unapplied/unverified.
- Current Advisor categories/counts and QA connector-access limitations are recorded in `docs/operations/READ_ONLY_LAUNCH_SECURITY_RECHECK_2026-12-19.md`. SECURITY DEFINER and no-policy notices are explicitly classified; no blanket grant or policy changes were proposed.
- The repository remains Public; the GitHub integration could not inspect branch-protection settings. Owner-side Settings review remains required.
- No production/QA DB write, migration, synthetic account/fixture, secret/configuration change or deployment occurred. First real activity remains NO-GO.


## [2026-12-19] Vercel read-only hosting recheck

- Connected Vercel team remains Hobby; project `eah` is still linked to EAH GitHub repository.
- Latest returned deployment is READY/Production from 14 Nov 2026 using old source SHA `62e152d`; project metadata reports `live=false`. Password protection is disabled; SSO excludes custom domains, so domain-level private-preview access must be verified before use.
- Current official Vercel Terms §4 and Fair Use Guidelines restrict Hobby to personal/non-commercial use and require Pro/Enterprise for commercial use. EAH's planned ads/paid packages are commercial intent.
- No deployment, project setting, secret, DNS, billing or promotion action occurred. See `docs/operations/READ_ONLY_LAUNCH_SECURITY_RECHECK_2026-12-19.md`.


## [2026-12-19] Vercel Preview credential-scope recheck

- Metadata-only variable inventory (decryption disabled) shows Preview has the QA URL, publishable key and allow-list, but no QA Service Role key. The only `SUPABASE_SERVICE_ROLE_KEY` record is Production-only.
- `preview-safety.ts` and `next.config.ts` deliberately reject Preview builds without the QA-only server key. Keep this fail-closed guard. Add a QA key only after QA bootstrap, directly in Preview scope; never copy the Production key.
- Other provider secret names exist across scopes, but values were not decrypted/compared, so separation is unverified. No variable was changed or decrypted.


## [2026-12-19] Live migration and pgTAP data-safety correction

- Re-read the production migration ledger through Supabase: 104 recorded versions, latest `20261211110948`. Exactly nine later timestamped application migrations in Git remain absent from that ledger.
- Static code review found public discovery and AI public projections use the server-only service client; owner/admin direct reads remain scoped. The staged anon-only parent policy is consistent with these callsites, but runtime/QA verification remains outstanding.
- Two staged pgTAP tests insert synthetic business/branch/location rows inside rollback transactions. Under the owner's no-fixture/no-fake-activity prohibition they must not be executed as written; redesign without application data writes before any approved QA run.


## [2026-12-19] No-data RLS/pgTAP source refactor

- Reconciled the CI migration order so `private.is_public_non_qa_business(uuid)` is created before the parent/child boundary patches; both patches now use the private function and do not create a public RPC duplicate.
- Added `security-boundary-catalog.test.sql` (83 assertions) and a Quality Gate guard that checks the 19 selected pgTAP files plus `rls-audit.sql` for DML/DDL, privilege changes and dynamic execution.
- Excluded and marked seven fixture-writing/attempting tests as LEGACY/DO NOT EXECUTE. Their data-dependent behavior remains not verified.
- Replaced the active QA README with the current no-fixture policy and archived the retired fixture plan under an explicit DO NOT USE filename.
- Source-only changes. No QA or production DDL/DML, no Auth/profile/business/offer/order fixture, no secret/provider setting change, no Vercel/Netlify deployment. QA backup/restore and schema baseline still block enabling the RLS workflow.


## [2026-12-19] Corrected SQL mutation guard — verified

- Review caught an over-escaped regex in the first `verify-rls-tests-read-only.mjs` implementation. The earlier scanner success was not counted as proof. Corrected it in `d69adb79723ed150d903246727713182d4468d1f`.
- Direct positive/negative pattern checks confirmed INSERT, UPDATE, DELETE, GRANT, CREATE and EXECUTE are rejected while SELECT and ROLLBACK are allowed.
- Quality Gate [50475262973](https://github.com/NExB7R/EAH/actions/runs/50475262973) succeeded and printed: `Verified 20 RLS/pgTAP files contain no application-row writes, fixture creation, or schema/permission mutations.`
- The same source checkpoint passed CodeQL [50475262974], Invariants [50475262984], Context Map [50475263024] and full-history secret scan [50475262972]. Vitest: 859/859 across 147 files; production npm audit: 0 vulnerabilities; ESLint: 0 errors / 33 warnings.
- The actual database RLS/pgTAP job remained SKIPPED because QA backup/restore, schema baseline and owner DDL approval are still missing. No database writes/migrations, fake data, secrets, settings or deploys occurred.


## [2026-12-19] Expanded SQL test inventory verified in CI

- Added seven additional read-only/catalog pgTAP tests to the automatic command, raising the selected suite from 19 to 26.
- Added `verify-rls-test-coverage.mjs` to Quality Gate. It proves the repository's 34 `.test.sql` files partition exactly into 26 read-only CI, 7 blocked legacy fixture-writing tests, and 1 deferred behavioral SECURITY DEFINER test, and checks the separate `rls-audit.sql`.
- Marked all 7 excluded tests with `LEGACY — DO NOT EXECUTE` headers and the behavioural RPC test with `DEFERRED — DO NOT EXECUTE`.
- Quality Gate [50476445016](https://github.com/NExB7R/EAH/actions/runs/50476445016), CodeQL [50476445012], Invariants [50476444985], Context Map [50476445010] and full-history secret scan [50476445020] all succeeded.
- CI log: 27 SQL files passed the read-only mutation scan; inventory confirmed `34 = 26 + 7 + 1`; 859/859 Vitest tests across 147 files; production npm audit reported 0 vulnerabilities; ESLint had 0 errors / 33 warnings.
- The live RLS/pgTAP database job remained SKIPPED / NOT RUN. No database DDL/DML, fixtures, Auth/Storage changes or deployments occurred.


---

## 2026-12-19 — Business-media catalog boundary and launch-security refresh

- Read-only production catalog check: `business_media` has 0 rows and 0 duplicate published logo/cover groups. Its sync trigger and public SELECT policy exist, but the partial unique index `business_media_one_published_primary_per_business` is absent. `authenticated` retains table-level INSERT/UPDATE/DELETE grants; `anon` has no DML grants. No DB writes were made.
- Expanded `security-boundary-catalog.test.sql` from 83 to **87 planned catalog assertions**: required media unique index, browser-role DML grant boundary, public media SELECT policy, and SECURITY DEFINER sync trigger with empty search_path. Updated the inventory guard to require those assertion labels.
- Quality Gate [50528658700](https://github.com/NExB7R/EAH/actions/runs/50528658700), CodeQL [50528658719](https://github.com/NExB7R/EAH/actions/runs/50528658719), Invariants [50528658691](https://github.com/NExB7R/EAH/actions/runs/50528658691), Context Map [50528658732](https://github.com/NExB7R/EAH/actions/runs/50528658732), and Full Git History Secret Scan [50528658708](https://github.com/NExB7R/EAH/actions/runs/50528658708) all succeeded on `43b54851089deaa8880ef28d77e775654cb3a4e6`.
- RLS/pgTAP remains SKIPPED / NOT RUN; the 87 catalog assertions were not executed against any database. The Supabase CLI needed to generate the corresponding QA migration was unavailable; no migration file was fabricated or applied.
- Supabase Advisors showed no critical security/performance issues or health warnings at the queried thresholds. Warnings remain for 5 anon SECDEF functions (reviewed as required RLS/admin booleans and scoped public discovery RPCs), 43 authenticated SECDEF functions requiring individual review, 114 multiple-permissive-policy overlaps, and disabled leaked-password protection. No blanket revokes or setting changes were made.
- Repo privacy, Vercel Hobby/commercial eligibility, missing QA Preview Service Role key, QA backup/restore and clean schema baseline remain launch blockers. No deployment, credentials, Auth data, application rows or Storage objects were changed.


---

## 2026-12-19 — Authenticated chat and RPC boundary recheck

- Fresh read-only production check: authenticated has direct INSERT/UPDATE grants on chats/messages. Existing RLS policies let registered participants create their own chat against any supplied business_id, insert messages in that chat, and update chat/message rows in conversations they participate in. 50 published demo/QA-prefixed businesses remain in Production; the direct chat insert policy does not check publication or QA state. Anonymous DML grants are absent.
- The live start_chat RPC only checks is_published and uses SELECT-then-INSERT; valid unique chat key exists but concurrent first contact may return a uniqueness error. It also lacks the QA/demo prefix guard from 20261211115000 and the ON CONFLICT reuse in 20261216123000.
- The live review_promo_post RPC can replay a prior approval and extend active subscriptions by another 15 days; 20261216120000 makes the pending-state transition single-use. Live partner invitation accept/reject functions lack row locks; 20261211115000 locks and rechecks pending. merchant_business_report has no upper p_days bound; 20261216121000 clamps to 365.
- The read-only catalog assertions for these contracts already exist in security-definer-rpc-boundaries.test.sql; no duplicate assertions were added. The CI source check passed on 43b5485 but database RLS/pgTAP remains SKIPPED / NOT RUN. No rows were created or changed.


## 2026-12-21 — Vercel free-plan and Preview-only request recheck

- Read the connected Vercel team/project, deployment history, deployment protection summary, domains and environment-variable scopes without decrypting any secret.
- Confirmed the EAH Vercel team is already on Hobby/free; no downgrade is needed. Project `eah` reports `live=false`, SSO protection enabled, no Preview deployments, and an old Production deployment dated 14 November 2026.
- Confirmed `web/vercel.json` in remote main disables all Git deployments using `git.deploymentEnabled=false` and `github.enabled=false`. Kept the guard unchanged.
- Preview contains QA Supabase URL, publishable key and allowed Project Ref, but no QA Service Role key. Production Service Role remains Production-only. Separate Preview records for third-party providers are not value-verified.
- Rechecked official Vercel Terms: Hobby is limited to personal/non-commercial use. No Preview exception for this future commercial project is stated; no Hobby deployment was triggered. A written Vercel exception or eligible plan is required before Preview.
- Found owner local SHA `ed2206cc` is an ancestor of current remote main `a38d9a7` and 111 commits behind; the local `origin/main` tracking ref needs fetch.
- No deployment, plan/billing, project setting, environment/secret, DNS/domain or database change was performed.



## 2026-12-21 — Owner local repository synchronization verified

- Owner completed `git fetch origin --prune` and a clean `git pull --ff-only origin main`.
- The local branch fast-forwarded from `ed2206cc` to `a53a95d`; final `git status -sb` showed `main...origin/main` with no divergence and `git log -1` confirmed the new HEAD.
- No reset, force-push, stash, local edits or conflict resolution was required.

## 2026-12-21 — Vercel Hobby eligibility clarified from current policy

- Current ToS (last updated 19 October 2026) limits Hobby to personal/non-commercial use. Current Pricing repeats this classification.
- A Vercel staff accepted community answer distinguishes non-commercial prototyping (permitted on Hobby) from commercial use, including intending to charge users, which requires Pro.
- EAH has intended ad and paid-package monetization; a private Preview label alone does not establish eligibility. Written Vercel confirmation for this exact pre-launch use or a commercially eligible plan is required before deployment.
- No Vercel settings, plan, deployment, secrets, domains, billing or database state were changed.


## 2026-12-21 — Final local sync, CI result and Vercel alias inventory

- Verified owner terminal fast-forward from `ed2206cc` to `a53a95d7` with final clean status.
- Main follow-up secret scan [50708342691] succeeded.
- Draft PR #72 head `fb7a97e`: Quality Gate, CodeQL and Invariants all succeeded; Quality Gate reports 147/861 tests and production npm audit zero vulnerabilities. RLS/pgTAP remains skipped.
- Vercel still lists one old READY Production deployment from 14 Nov 2026 (SHA `62e152d`) and three aliases pointing to it; project API reports `live=false` and SSO protection enabled for all except custom domains. No Preview deployment exists and no new deployment was created.
- Current Vercel Terms/Pricing and official staff clarification distinguish non-commercial prototyping on Hobby from commercial use or intended monetization. EAH has planned ads/paid packages, so require written approval for exact private staging use or an eligible plan before a deployment.
- No DB, deployment, alias, plan, billing, secret or DNS changes.



## 2026-12-21 — Consolidated owner workflow, QA blocker and Vercel preflight

- Published a clear terminal-first owner guide, updated Quick Start and project documentation index, and added a single current launch-readiness report.
- Rewrote the session brief as a concise current hand-off and added terminal-first rules to AGENTS.md. Historical Progress and Handoff records remain preserved below their current summaries.
- Recorded the owner-confirmed local Git fast-forward to `a53a95d7`; subsequent documentation-only commits require one final local pull.
- PR #72 head `fb7a97e`: Quality Gate, CodeQL and Invariants passed; 147 test files / 861 tests; production npm audit zero vulnerabilities; 439-file repository-wide Prettier baseline remains informational. RLS/pgTAP was skipped.
- Recorded the QA PostgreSQL `28P01` authentication blocker; the attempt was read-only and no database changes occurred.
- Vercel team is Hobby/free, no Preview deployment exists, project SSO is enabled, and one old Production deployment from 14 November 2026 retains three aliases. No deploy or alias action was taken.
- Clarified current Hobby prototype/commercial policy using Vercel Terms, Pricing and staff guidance: EAH's planned ads and paid packages require written approval for exact Hobby staging use or a commercially eligible plan before deployment.
- No database, deployment, plan/billing, secret, environment, alias, domain, DNS or provider-setting changes were made.



## 2026-12-21 — Production security debt and repository controls documented

- Consolidated known read-only Production findings into the launch-readiness report: public business parent/child access, direct chat/message writes, promo/invitation/report bounds, business-media uniqueness/ACL, and review projections.
- Clarified 104 Production migration records ending at `20261211110948`, nine later source migrations not recorded in Production, and four additional staged PR #72 migrations.
- Recorded that the 88 catalog assertions are source-only and RLS/pgTAP remains SKIPPED / NOT RUN.
- Reconfirmed Supabase Advisor warning classes: 43 authenticated SECURITY DEFINER functions still need body review, 114 policy overlaps need careful classification, leaked-password protection disabled, plus performance notices. No blanket grants or policies are proposed.
- GitHub reports `main` unprotected with no required checks; added an owner configuration task. The repository remains Public and visibility is an owner decision.
- No DDL, DML, migration, secret, GitHub settings, hosting setting or deployment was changed.


## 2026-12-21 — Disable archived one-off demo cleanup SQL

- Found a historical SQL draft under `docs/migrations/` containing direct DELETE statements for demo activities, test Auth accounts and operational logs.
- Repository search found no current application or workflow reference to the file. It is not a Supabase migration and no applied-state evidence exists.
- Replaced the current file contents with an exception-only PostgreSQL block and documented its status in the database migration ledger and error register.
- This was a repository-file change only. No SQL was executed; no QA/Production data, accounts, logs, settings or credentials were changed.
- Historical Git commits were preserved; the original destructive draft remains accessible in repository history and must not be restored or executed.


## 2026-12-21 — Public documentation privacy cleanup and remaining owner decisions

- Replaced personal identifiers and owner-directed skill language in current documentation with professional project terminology. Removed a historical phone number from the current session log copy.
- Preserved the Palestinian support initiative as an EAH product intention while clarifying that any 2% financial allocation must be backed by an approved beneficiary, transfer method and reporting policy before it is publicly presented as a commitment.
- Current `docs/migrations/2026-11-14-cleanup-demo-data.sql` was converted to an exception-only archived stub; no database execution occurred.
- The Public repository's historical Git commits were not rewritten. The app's named signature remains in UI components pending explicit brand direction. No force-push or repository visibility change occurred.
- GitHub main branch remains unprotected. No branch rules or required status checks were changed.


## 2026-12-21 — Final main CI and secret-scan verification

- Quality Gate on main commit `3250529` completed SUCCESS: 147 test files / 859 tests, TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack Build, fixture/DB-target/SQL scanner guards and production npm audit with 0 vulnerabilities.
- Full Git History Secret Scan on current main documentation checkpoint `0267bab` completed SUCCESS (run 50709938540).
- PR #72 remains Draft/unmerged; its separate Quality Gate/CodeQL/Invariants succeeded on head `fb7a97e`, 147 files / 861 tests. RLS/pgTAP remains SKIPPED / NOT RUN.
- No database, Vercel, Netlify, plan, billing, DNS, environment or credential mutation occurred.



## 2026-12-22 — Read-only Production RLS and browser DML surface sweep

- Reviewed public base-table RLS flags, anon/authenticated table and column DML grants, write-policy definitions, and selected review/order trigger bodies using catalog-only queries. The sweep did not select application row contents. No public base table with browser-role INSERT/UPDATE/DELETE grants was found with RLS disabled.
- business_media and business_contact_methods retain authenticated DML grants but have no live INSERT/UPDATE/DELETE policies in the inspected policy catalog; the current RLS definitions therefore block direct browser writes. For business_media, the separate partial unique primary-media index is also absent. This is catalog evidence, not a behavioural RLS test.
- business_partners has no anon/authenticated DML grants. user_roles exposes authenticated SELECT only and keeps writes behind super-admin policies. profiles updates are self-scoped to an explicit column allowlist; notifications updates are self-scoped; merchant_order_settings updates are owner/admin-scoped, with a trigger protecting the admin-only order-enable flag. business_follows and user_preferences are self-scoped.
- Review and order definitions include additional guards: non-admin review content/moderation fields are trigger-protected, a merchant reply is limited to one reply on an approved review, and order triggers restrict buyer feedback and seller state transitions/managed fields. These function/policy inspections do not prove runtime behavior; no RLS/pgTAP or authenticated-role behavioral test ran.
- Existing exceptions remain open: businesses_public_select still permits direct reads of published QA/demo-prefixed activities to browser roles, and chats/messages still expose authenticated direct INSERT/UPDATE grants with participant policies outside the intended RPC-only path. Existing remediation migrations remain unapplied in Production.
- No Production or QA data, schema, grants, indexes, policies, functions, Auth/Storage objects or provider settings were changed. No DDL/DML, fixture, account, deployment, secret or billing operation was performed.


## 2026-12-22 — Conditional private-schema Data API exposure review

- Read-only Production catalog queries confirmed anon and authenticated have USAGE on schema private; neither has CREATE. pg_db_role_setting contains no pgrst.* settings, but this is not proof of the Supabase Dashboard's API Exposed schemas value.
- information_schema.routine_privileges shows anon can execute private.is_public_non_qa_business(uuid). authenticated can execute private.admin_set_business_permission(...), private.authorize(...), private.has_business_permission(...), private.has_role(...), and private.is_admin(...). The inspected functions are SECURITY DEFINER. The permission setter checks private.is_admin(auth.uid()); boolean helpers accept caller-supplied user IDs and could form a role/permission oracle if private were exposed through PostgREST.
- Supabase documentation states that public is exposed by default; a custom schema must be added under Dashboard API → Exposed schemas and separately granted USAGE. Reference: https://supabase.com/docs/guides/api/using-custom-schemas. The connected tools cannot inspect that dashboard setting, so actual API reachability of private remains UNVERIFIED; no exposure or exploit is asserted.
- Required check: inspect the Production project's API → Exposed schemas and ensure private is absent unless it is explicitly required and its RPC surface has been reviewed. Do not blanket-revoke schema USAGE or routine EXECUTE: internal policies and functions depend on these helpers, and any changes require a dependency-reviewed migration on an isolated QA baseline first.
- No Production/QA DDL, DML, GRANT/REVOKE, API setting change, or request against a private RPC was performed.


## 2026-12-22 — Additional SECURITY DEFINER caller and volatility review

- Continued read-only inspection of every sampled Production SECURITY DEFINER routine executable by anon/authenticated. Current-user profile/privacy/loyalty/referral RPCs are scoped to auth.uid(); `can_interact` rejects requests to inspect another user; `is_business_owner` prevents caller-selected cross-user ownership checks except service/admin; referral list/stats require self/admin/service; badge/verification RPCs enforce self/admin/service; admin profile/owner/standing/review/change-management functions use admin checks; partner invitation and role operations validate recipient/owner/manager relationships. Public `search_businesses` and follower-count RPCs cap inputs and exclude the QA/demo slug prefixes. This is function-definition/grant inspection, not a runtime authorization test.
- **New live drift:** Production `public.get_my_referral_summary()` is marked `STABLE` while its PL/pgSQL body conditionally updates `profiles.referral_code`. A catalog-only aggregate found 0 profiles without a code and 1 with a code at the check; no profile contents were read. The failing branch was therefore not observed on current rows, but legacy/future rows without a code can cause the RPC to fail. The historical patch `docs/migrations/2026-12-19-referral-summary-volatility.sql` sets the function `VOLATILE` and hardens its search_path; it is absent from the live applied-migration list and had not been applied. A read-only static catalog assertion exists in `security-definer-rpc-boundaries.test.sql`, but it has not run against an EAH application schema on isolated QA.
- `save_customer_location` remains self-bound to `auth.uid()` and authenticated-only, but its live function has no latitude/longitude range validation and the table has no corresponding CHECK constraints. This matches the lower-priority data-integrity follow-up already noted in the 16 December security review; no new cross-user write path was found.
- **Existing security deltas remain unchanged:** business direct reads still lack QA/demo parent exclusion; chat/message direct browser writes remain outside the guarded RPC; partner invitation transitions, promo review replay, reply-to-review gates and merchant report upper bound remain behind unapplied reviewed source patches. Do not blanket-revoke SECURITY DEFINER grants: the reviewed routines include current-user, owner and super-admin guards, and source definitions alone do not prove runtime behavior.
- No Production/QA DDL or DML, function call, migration, grant/revoke, Auth/Storage change, backup/restore, provider setting or deployment was performed during this review.


## 2026-12-22 — SECURITY DEFINER search-path and schema CREATE privilege sweep

- A catalog-only sweep of the Production SECURITY DEFINER functions executable by anon/authenticated found no routine in the sampled set without an explicit per-function `search_path` setting. The inventory included 43 public and six private routines; public functions use fixed paths such as `public`, `pg_catalog, public`, or explicitly qualified empty paths, while private helpers use fixed `search_path` values.
- `has_schema_privilege` confirmed anon/authenticated have USAGE but not CREATE on `public` or `private`; service_role has no USAGE/CREATE on `private`. Thus ordinary browser roles cannot create shadow objects in either schema to exploit a function's fixed search path. `public` remains an exposed schema by design; `private` API exposure remains a separate Dashboard configuration check because `USAGE` alone does not establish PostgREST exposure.
- This does not close the conditional private-schema RPC concern: authenticated can execute the reviewed private boolean helpers and anon can execute the public/non-QA predicate helper if the schema is exposed. Do not blanket-revoke grants or change search paths without dependency-aware review.
- These results are catalog-level only; no Data API calls, function invocations, RLS/pgTAP, SQL writes, DDL, grants/revokes, secrets or provider settings were changed.


## 2026-12-22 — Public view exposure and invoker-mode check

- Read-only Production catalog inventory found one public-schema view, `businesses_missing_location`, owned by `postgres` with no `security_invoker` reloption (default owner-rights view semantics). Its projection contains only business ID/name/slug/type/area and it filters to published rows missing coordinates.
- Direct privilege checks returned `SELECT=false` for `anon`, `authenticated` and `service_role`; the current view therefore has no client/server API read grant and no current exposure path was confirmed. No other public views or materialized views were found in the inventory.
- Treat any future SELECT grant as a separate review: prefer `security_invoker=true` and re-check non-QA parent filtering before making a view reachable. No SELECT or application data was queried through the view; no grant or database change was made.


## 2026-12-22 — Anonymous SECURITY DEFINER routine review

- Re-read the exact five Production SECURITY DEFINER routines flagged as anon-executable by Supabase Advisor. `auth_is_admin()` and `is_admin()` only compare the current `auth.uid()` against `user_roles` and return a boolean; anonymous `auth.uid()` is NULL, so they do not expose arbitrary account-role lookups.
- `get_business_follower_count(uuid)` returns only an aggregate count when `private.is_public_non_qa_business()` is true, otherwise zero. `get_follower_counts(uuid[])` accepts at most the first 100 distinct non-null IDs and joins only published businesses whose slugs do not start with the three QA/demo prefixes. `search_businesses(...)` caps query text at 120 chars, clamps limit to 1–100 and offset to 0–5000, returns an explicit public projection, and excludes unpublished plus QA/demo-prefixed businesses.
- These sampled anon-executable functions have fixed explicit `search_path` values. Their grants are intentional public/boolean/count/search surfaces as currently defined; the Supabase Advisor warning is a review signal, not evidence of an authorization bypass in these five bodies. The separate P1 direct-table business policy remains open and is not cured by the safe search RPC.
- No Data API function invocation, row-level data read, grant/revoke, migration, Auth setting or database mutation was performed.


## 2026-12-22 — Authenticated SECURITY DEFINER delegation and invitation-state review

- Read-only function-body review covered the authenticated-executable SECURITY DEFINER RPC inventory, prioritizing state-changing functions and those accepting external identifiers. Admin-only operations (`admin_manage_standing`, `approve_pending_change`, `reject_pending_change`, `publish_release`, `set_business_feature`) check the caller's current super-admin role; state-changing pending-change review paths lock rows and reject non-pending requests. `admin_get_profiles` and `admin_get_business_owners` expose their selected administrative projections only when `private.is_admin()` for the current JWT caller returns true.
- Delegated wrappers were traced to their private callees: `admin_review_business_change_request` delegates to `private.apply_business_change_request`, which checks `auth.uid()`/admin, locks the request row and permits only pending requests; `submit_business_change_request` delegates to a private helper requiring authenticated identity plus `business.edit` for that business; `admin_set_business_permission` delegates to a private helper that checks the current caller is admin and restricts permission names to a fixed allow-list. The private callees are not directly granted to `authenticated` in the inspected routine ACL; the public wrappers provide the guarded entry points.
- Partner operations `invite_partner`, `remove_partner` and `update_partner_role` enforce owner/manager scope and role allow-lists. Live invitation decision functions contain a more specific P2 state-transition gap: accept checks pending but does not lock or condition the update on pending; reject checks invitee identity but neither requires pending nor locks. Thus accept/reject can race, and an invitee can change their own already accepted invitation to rejected. Source migration `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` adds `FOR UPDATE` and pending-only updates to both. The ERROR_REGISTER wording was corrected to preserve this distinction.
- Confirmed current functions also retain the independently documented issues in `reply_to_review` (no approved/single-reply/parent non-QA gate), `review_promo_post` (repeatable approval/15-day subscription extension), `request_promo_post` (row-lock present, but published/non-QA parent gate absent), `start_chat` (published guard but no QA exclusion or concurrency-safe reuse), and `merchant_business_report` (no upper bound on `p_days`).
- `award_daily_login` binds to the caller's profile and locks it; `claim_referral` excludes anonymous users and self-referrals and is backed by the unique `referrals.referred_id` constraint; `redeem_reward` locks reward inventory and the caller's profile; `save_customer_location` is self-bound but lacks geocoordinate range validation. No new cross-user mutation path was found in these inspected functions.
- This was static catalog/function-definition inspection only. No RPCs were invoked, no user records selected, no SQL mutation/migration/grant change was performed, and RLS/pgTAP behavior remains unverified on a complete isolated QA schema.


## 2026-12-22 — Order request direct-PostgREST eligibility boundary recheck

- Read-only Production catalog review distinguished the already-fixed nullable customer identity issue from the remaining order-eligibility boundary. EAH-005 was applied on 9 December; current `order_requests_customer_insert` requires `customer_profile_id IS NOT NULL AND customer_profile_id = auth.uid()`, and a restrictive registered-account policy remains. The old `ORDER-RLS-NULL-CUSTOMER-01` is therefore closed in live RLS.
- A separate live gap remains: authenticated has table-level INSERT on `public.order_requests`; this allows direct inserts across writable fields including `business_id`, `customer_profile_id`, buyer details, items, payment method and attachments. The live column-privilege inventory did not show separate per-column INSERT grants. The current PERMISSIVE INSERT policy checks only customer identity; the restrictive policy checks registered/non-anonymous identity. Neither verifies that the target business is published, non-QA, merchant-owned, accepts online orders, or has `merchant_order_settings.orders_enabled` and an operational window. The existing INSERT triggers force `status='sent'`, clear server-managed confirmation/delivery/feedback fields, and prevent self-orders, but do not enforce those parent eligibility checks or a database rate limit.
- The application Server Action `web/app/businesses/[slug]/order-actions.ts` rejects QA fixture slugs; requires a registered, non-anonymous session; uses a fail-closed strict limiter at 5 attempts per 15 minutes; verifies the exact business is published and merchant-owned; and checks online-order settings and operational windows before writing through the session client. A direct PostgREST insert does not invoke these Server Action checks. This is a confirmed RLS/grant boundary gap by catalog + source comparison, not evidence of a successful abuse attempt; no direct REST request or order write was made.
- Aggregate-only context query found 50 published businesses, all QA/demo-prefixed, and no published row with `accepts_online_orders=false`. No order/customer row contents were selected. This strengthens the concern that direct REST could create unwanted activity on fixture businesses, but does not prove any unauthorized order exists.
- The issue is recorded as `ORDER-RLS-BUSINESS-ELIGIBILITY-01` (P1) and the historical nullable-identity issue is closed. Preferred remediation is to revoke direct authenticated INSERT and route order creation through a narrow server-authorized operation, or add an equivalent DB-side eligibility guard. Any implementation and behavior tests require full isolated QA schema, backup/restore and migration lineage first, then separate exact owner approval before touching Production.
- No Production/QA SQL mutation, INSERT, fixture, authenticated RPC invocation, migration, grants/revokes, Auth/Storage changes or provider settings were performed. RLS/pgTAP remains SKIPPED / NOT RUN.


## 2026-12-22 — Server-only order creation and database eligibility boundary

- Added `web/supabase/migrations/20261222160000_restrict_order_requests_to_validated_server_writes.sql` as a source-only, dependency-ordered migration. It revokes the live table-level INSERT grant from `PUBLIC`, `anon` and `authenticated`, and also revokes column-level INSERT on 52 explicitly named columns as defense-in-depth; these are not 52 current per-column grants. The pre-existing service-role write capability is preserved. It adds a SECURITY DEFINER `BEFORE INSERT` trigger with fixed `search_path`, locks the target business/owner-role/settings rows `FOR SHARE`, rejects anonymous or mismatched customer identity, unpublished/QA parents, unlinked/non-merchant owners, disabled online orders, missing/incomplete settings and active offline/suspension windows, and derives lifecycle state/deadlines from the locked settings. No DDL was applied to Production or QA.
- Updated `web/app/businesses/[slug]/order-actions.ts` to insert through the already-created server-only service client, only after `auth.getUser()`, anonymous rejection, fail-closed 5-per-15-minute rate limit, exact business/slug publication and owner-role checks, order-settings/operational checks, Zod validation and attachment proof validation. A code search found this as the only current `order_requests` INSERT callsite; remaining callsites read/update orders or write reactions. The database trigger rechecks eligibility at insert time. This closes the source-level direct PostgREST path once the migration is applied; Production remains open until then.
- Added 20 read-only catalog assertions to `security-boundary-catalog.test.sql`; the catalog plan is now 107. Assertions cover absence of browser table/column INSERT, service-role capability, trigger enabled/order, fixed SECURITY DEFINER path, no direct function EXECUTE, identity/published/non-QA/merchant/order-setting/window checks, row locks, state reset and server-derived deadlines. No order or other fixture rows are created by the catalog tests.
- Added the new migration to the final position of the existing-schema **manual-only QA DDL sequence**; the workflow still requires all four false-by-default dispatch confirmations, `EAH_RLS_TESTS_ENABLED=true` and `eah-qa-ddl`. This list is not a fresh-install schema baseline and was not executed.
- Initial Quality Gate on `01328eb` failed only at `Verify complete RLS test inventory and coverage matrix`: the guard still required `SELECT plan(87)` after the catalog file had moved to 107. The guard's regex escaping was corrected; its plan check now matches 107, all 20 order assertions are explicit requirements, and the migration path is required in the manual QA sequence. The source/coverage documentation and migration ledger were updated to the 107-assertion target and ten pending Production source migrations.
- **Corrected CI result:** Quality Gate [51066942523](https://github.com/NExB7R/EAH/actions/runs/51066942523) **SUCCESS** — 149/149 test files and 871/871 unit tests; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack build, QA fixture safety, QA DB target guards, 27-file read-only SQL scanner, full RLS coverage matrix, production-only npm audit (**0 vulnerabilities**), Knip and jscpd all passed. The full dependency-tree audit still reports two High dev-tree findings; the dry-run proposes zero package changes. Repository-wide Prettier legacy debt remains informational; changed-file formatting passed.
- CodeQL [51066942432](https://github.com/NExB7R/EAH/actions/runs/51066942432), Invariants [51066942402](https://github.com/NExB7R/EAH/actions/runs/51066942402), Context Map [51066942439](https://github.com/NExB7R/EAH/actions/runs/51066942439) and Full Git History Secret Scan [51066942417](https://github.com/NExB7R/EAH/actions/runs/51066942417) all **SUCCESS** on the corrected source. The database-security companion explicitly records **NOT RUN** and RLS/pgTAP is **SKIPPED** because isolated QA has no EAH schema, verified backup/restore or canonical migration baseline. No order probe, authenticated RPC invocation, synthetic record, QA/Production SQL mutation, grant/revoke, deployment, secret or provider setting was changed.

## 2026-12-23 — QA encrypted backup workflow: checkout working-directory failure and correction

- Owner configured the dedicated GitHub Environment `eah-qa-backup`, restricted deployment branches to `main`, added required reviewer `NExB7R`, and saved only the two Environment secret names `EAH_QA_BACKUP_AGE_RECIPIENT` and `EAH_QA_DATABASE_URL`. The private age identity remains on the owner's machine.
- Manual workflow run [51438735547](https://github.com/NExB7R/EAH/actions/runs/51438735547) was approved, then failed before export. Job [158950270287](https://github.com/NExB7R/EAH/actions/runs/51438735547/job/158950270287) reported Bash could not start because its configured working directory `.../EAH/web` did not yet exist. Checkout had not run; the `always()` cleanup also inherited the same invalid working directory.
- Review also found that the backup-root environment variable was step-scoped to export but was consumed by encryption without being re-declared.
- Corrected `.github/workflows/qa-encrypted-backup.yml`: removed the job-wide `web` working directory, restricted it to the post-checkout export step, and explicitly passed the backup-root path to encryption. Cleanup now runs from the workspace root.
- The failed attempt did not reach `psql`, Supabase CLI dump, encryption or upload. No database query/write, export, artifact or restore drill occurred. The failure is a workflow orchestration defect, not a QA authentication or database failure.
- Validation on correction commit `3479348ae859`: Quality Gate [51439484592](https://github.com/NExB7R/EAH/actions/runs/51439484592), CodeQL [51439484519](https://github.com/NExB7R/EAH/actions/runs/51439484519), Invariants [51439484660](https://github.com/NExB7R/EAH/actions/runs/51439484660), and Full Git History Secret Scan [51439484840](https://github.com/NExB7R/EAH/actions/runs/51439484840) all **SUCCESS**. Quality Gate included successful unit tests, webpack build, static guards, production-only npm audit, Knip and jscpd. Database security companion = **NOT RUN**; RLS/pgTAP = **SKIPPED**. The corrected manual backup workflow has not yet been dispatched. Restore remains NOT VERIFIED; no QA DDL/RLS/pgTAP or Production operation is authorized.


## 2026-12-23 — Dependabot automation verification and Netlify PR-preview status discrepancy

- Owner fast-forwarded local `main` from `5b897fea` to `61d27f9f960fa57397ccadb82208a4b106370524`; the terminal bootstrap reported `CURRENT`, a clean working tree and `origin/main` 0 ahead / 0 behind.
- GitHub Dependabot workflow runs for the npm and GitHub Actions update groups on source/config commit `da7d67e9e89d40f802211efd34a601c55076c726` completed SUCCESS: [npm update run 51445524160](https://github.com/NExB7R/EAH/actions/runs/51445524160) and [Actions update run 51445524295](https://github.com/NExB7R/EAH/actions/runs/51445524295).
- Newly opened Dependabot PRs #77, #78 and #79 completed Quality Gate, verification and CodeQL successfully. Their database-security and RLS/pgTAP jobs were explicitly SKIPPED; this is not database validation. No PR was merged. #78 is an ESLint major upgrade (9→10), and #79 is a jsdom major upgrade (25→31).
- **New hosting discrepancy:** despite root `netlify.toml` explicitly skipping the `deploy-preview` context, GitHub received `netlify/eah-app/deploy-preview = success` statuses for PRs #77, #78 and #79. Netlify deploy dashboard IDs were `6b2c41b9157101e3138fe2ee`, `6b2c41c69cef2d51eab3021a` and `6b2c41f1d13445101bdd90d8`, respectively. The Netlify dashboard/logs are not accessible through the current connector, so actual build/publication and audience visibility remain UNVERIFIED; status success alone is not proof of public exposure.
- Recorded as `HOST-NETLIFY-PR-DEPLOY-PREVIEW-STATUS-2026-12-23` in the Error Register. No Netlify settings, environment variables, deploys, Supabase settings or database state were changed. No PR was merged.
- **Next control:** inspect those exact deploy records in Netlify and verify they were ignored/skipped with no public deployment. Keep Netlify Production and Deploy Preview disabled until confirmed. Do not create a new deployment merely to test the guard.
