# EAH — AI handoff and verified operating state

**Snapshot:** 28 December 2026 (Cairo)  
**Purpose:** Preserve a verified handoff for the owner and the next Claude/ChatGPT session. This document is a read-only status record, not authorization to deploy, mutate databases, clean data, change billing, or merge large branches.

## Non-negotiable owner instructions

- Preserve all work created by Claude and the owner. Do not delete branches, rewrite history, force-push, reset, or discard commits.
- Do not merge the 348-file batch directly. Split it into small, reviewed functional groups first.
- Do not write to Production or QA, apply migrations, create/delete Auth users, mutate Storage, or clean data without the required evidence and explicit approval.
- No Production deployment, domain/DNS, repository visibility, Vercel/Supabase plan, billing, or hosting-setting change without owner approval.
- Real business listings are added only after the platform gates are closed and each owner has consented. Keep synthetic/demo data out of public discovery.

## Current Git baseline

| Branch | Verified head |
|---|---|
| `develop` | `a2ec2896e86d7faf28677e9829706298539c8dae` |
| `main` | `ed47039ed19b940731df2715673eb4a89469d111` |
| `production-release` | `f92a5b50b627660ef4036adff4fec152583530bc` |
| `integrate/1227-041731` | `a475ffa8521eacab1de2fd0e8244fb91d1dc330c` |
| `batch/1228-035955` | `53cb9fa2d629e35c0bfadfe6add0f285671b2796` |
| `fix/quiet-expected-guest-session-20261228` | `7e59fcaf9b92184afda3389338c3dd82e83d7435` |
| `chore/auto-preview` | `39d06e00edf9b0872ab44a9227e17cf0c4048b41` |

- `batch/1228-035955` is 80 commits ahead and 1 commit behind the current `develop` head. It is 11 commits ahead of `integrate/1227-041731`. It contains 348 changed files (6,671 additions / 3,790 deletions) in PR #172. Keep the branch intact.
- `integrate/1227-041731` is 69 commits ahead and 1 commit behind current `develop`; it is part of the batch lineage.
- PR #168's exact head is an ancestor of the batch (the batch is 32 commits ahead); all 22 files changed in #168 are also part of the batch diff. PR #170's exact head is also an ancestor (the batch is 71 commits ahead); all 19 files changed in #170 are part of the batch diff. Avoid duplicating these changes when splitting the batch.
- `design/1228-032537` is an ancestor of the batch. However, `design/1228-032033` is divergent: its unique commit `4e1715f94bfbb5f8b3c53959042db8d8fc46cfe3` (`feat: unified neon glass theme with gold borders`) is not in the batch and carries a broad CSS/theme change across many pages. Preserve this branch/commit and review it separately during the dedicated UI phase.
- `main` and `develop` are divergent. The current comparison shows `main` 7 commits ahead and 43 behind `develop`. Do not merge/rebase either long-lived branch automatically.
- GitHub Rulesets API returned an empty list. The current GitHub connection cannot read branch-protection endpoints (403); an earlier owner-side review also recorded no protection. Verify in GitHub settings before release.
- Repository visibility remains **Public**. The owner said to make it Private near the final launch stage; do not change it without the owner's approval.

## Open and relevant PRs

| PR | Scope | Current verified status |
|---|---|---|
| [#167](https://github.com/NExB7R/EAH/pull/167) | Read-only launch-state documentation | Open / Draft |
| [#168](https://github.com/NExB7R/EAH/pull/168) | Account points and server-only Admin reads | Open / Draft; five source checks passed on exact head; signed-in acceptance still open |
| [#170](https://github.com/NExB7R/EAH/pull/170) | EAH 2027 visual refresh | Open; five source checks passed; 1 commit behind current `develop`; still needs owner visual acceptance |
| [#172](https://github.com/NExB7R/EAH/pull/172) | Validation-only PR for the existing Claude batch | Open / Draft; five source CI checks passed; 1 commit behind current `develop`; **do not merge this large PR** |



**Recently merged:** [#174](https://github.com/NExB7R/EAH/pull/174) — enables automatic Vercel Preview deployments from `develop` only; exact-head Quality Gate, CodeQL, Invariants and Secret Scan passed. Merge commit: `bd754c9211ea20e3b2e78e03d009290a490c2a35`. [#173](https://github.com/NExB7R/EAH/pull/173) — treats only Supabase's typed `AuthSessionMissingError` as normal guest state; all five exact-head source checks passed; merge commit: `a2ec2896e86d7faf28677e9829706298539c8dae`. The original `chore/auto-preview` and `fix/quiet-expected-guest-session-20261228` branches remain intact.\n\nOther historical drafts that still matter: #151 PWA/account, #156 database remediations (stale/non-mergeable), and #166 QA restore drill (not dispatched). Do not dispatch #166 without separate owner opt-in; its workflow moves an encrypted QA export through temporary plaintext files on an ephemeral runner.

### Exact CI evidence

- PR #172, head `53cb9fa2d629e35c0bfadfe6add0f285671b2796`: Quality Gate, CodeQL, Invariants, Full Git History Secret Scan, and Public UI Smoke all succeeded. Quality Gate reported 158 test files / 911 tests and 0 production-dependency npm audit vulnerabilities. It also reported non-blocking lint warnings. RLS/pgTAP and database-security jobs were **SKIPPED / NOT RUN**.
- PR #173, head `7e59fcaf9b92184afda3389338c3dd82e83d7435`: all five source checks succeeded. Quality Gate reported 155 test files and 0 production-dependency npm audit vulnerabilities. RLS/pgTAP and database-security jobs were **SKIPPED / NOT RUN**. Its three-file change was squash-merged to `develop`; this does not validate live auth journeys.
- PR #170, head `49d011c60d292e43ad60a444a3fb947c089fd327`: Quality Gate, CodeQL, Invariants, Secret Scan, and Public UI Smoke all succeeded after retrying the cancelled smoke job. Its branch is one commit behind current `develop`; no visual/role acceptance has been performed in this handoff.\n- PR #174, head `39d06e00edf9b0872ab44a9227e17cf0c4048b41`: Quality Gate, CodeQL, Invariants, and Full Git History Secret Scan succeeded. It was squash-merged as `bd754c9211ea20e3b2e78e03d009290a490c2a35`.
- Public UI Smoke is explicitly a no-database test. It does not validate live Supabase, authenticated role journeys, database RLS, uploads, real order creation, or PWA installation/update.
- Never report a skipped database test as passed.

## Supabase — read-only live verification

Projects:
- Production `EAH`: `npmpiivmdksdirrumbmt`, ACTIVE_HEALTHY.
- QA `eah-qa`: `qtuiklyvlboazwcgyvoz`, ACTIVE_HEALTHY.

### Production inventory observed 28 Dec

Counts were read-only:

- `businesses` 0; old `demo-/qa-test-/eah-qa-test-` business count 0.
- `offers`, branches, locations, business contact methods, business media, reviews, comments, follows, subscriptions, chats, messages, `order_requests`, and `order_reactions`: all 0.
- `audit_logs`: 10 (preserve).
- `auth.users`, `auth.identities`, `profiles`, and `user_roles`: one each; the role is `super_admin`. Preserve the account.
- `order_counters`: 2; `customer_order_stats`: 1, associated with the existing profile. Preserve unless a reviewed data model proves otherwise.
- Supabase Storage bucket `business-media`: 4 objects remain. None of their names visibly includes `qa` or `demo`; they have one owner and were created in September 2026. There are no business rows or `business_media` rows currently linking them. Treat them as unclassified orphan candidates, **not safe cleanup targets**. Inventory and backup them before any removal.
  - Exact remaining object paths: `new-1789349849859/gallery/1789349871316-s8szuj.jpeg` (40,099 bytes), `new-1789349849859/gallery/1789350040962-cy20zy.jpeg` (53,523 bytes), `biz-d2158409-ef22-4c3d-8d38-dcedf38d1176/gallery/1789351603137-18y6t6.jpeg` (53,523 bytes), and `biz-d2158409-ef22-4c3d-8d38-dcedf38d1176/gallery/1789351605658-8jiktx.jpeg` (40,099 bytes). All are JPEGs owned by the same existing account. The business UUID in two paths no longer exists in `public.businesses`; keep all four pending backup and owner classification.
- Therefore the 50 synthetic businesses described in older reports are no longer present in the live business table. The timing and method of their removal, and whether a Production backup was taken before that cleanup, are not proven by the records reviewed here. Do not repeat a cleanup.

### QA inventory

- QA currently has 0 businesses, 0 offers, 0 orders, and 1 Auth user.
- QA contains application tables (85 public plus one private in the last reviewed catalog) but has **zero recorded migration-ledger entries**. It is not a blank project. Canonical source lineage, baseline, restore, and clean PostgreSQL 17 replay are unverified.
- The successful encrypted backup run `51440302867` on 23 Dec was QA-only. A restore drill has not been verified.
- No successful Production backup run was verified in the GitHub Actions evidence inspected during this pass. Do not infer that no off-platform backup exists; ask the owner to verify before any data cleanup.

### Order-request boundary

- Production now has RLS enabled on `public.order_requests`.
- Live grants show **zero direct table-level INSERT grants to authenticated**.
- The live table has the `a_enforce_order_request_business_eligibility` BEFORE INSERT trigger. It checks registered self identity, published/non-demo business, owner merchant role, and live order settings under row locks; it derives server-controlled initial state/deadlines.
- The source migration in Git is `web/supabase/migrations/20261222160000_restrict_order_requests_to_validated_server_writes.sql`. The Production migration ledger records version/name `20261227022707 restrict_order_request_insert_to_server`. This version/name mismatch must be reconciled in source-controlled migration history and reviewed; **do not apply either migration again**.
- Database access is not yet validated by a real end-to-end order flow because there are no business records or orders to exercise.

### Remaining database/security gates

- Supabase Advisor reports 5 anon-executable and 43 authenticated-executable SECURITY DEFINER functions. The five anonymous entry points were previously reviewed as bounded public/aggregate/caller-scoped endpoints; the full authenticated function set still needs review. Do not blanket-revoke EXECUTE.
- `private.phone_search_hmac_keys` has RLS disabled and is flagged by the Advisor; direct SELECT grants were not found for browser roles or service_role in the earlier check, but Data API exposure was not verified. Do not blindly enable RLS or change grants.
- **Confirmed Production ACL/default-privilege finding (read-only catalog check, 28 Dec):** Production has 85 public tables. `anon` has the PostgreSQL 17 `MAINTAIN` privilege on 75/85; `authenticated` has it on 77/85. Both roles have table-level `TRUNCATE` and `TRIGGER` on 8 actual public tables: `ad_slot_pricing`, `area_requests`, `audit_events`, `customer_order_stats`, `order_reactions`, `phone_search_log`, `standing_events`, and `user_2fa`. A separate view `businesses_missing_location` also appears in information_schema grant rows for TRUNCATE/TRIGGER/REFERENCES, but is not counted among the 85 base/partitioned tables. These are not grantable to other roles, but they are unnecessary direct browser privileges.
- The `postgres` default ACL for new tables in `public` currently includes `anon=Dtm` and `authenticated=Dtm` (D=TRUNCATE, t=TRIGGER, m=MAINTAIN); `service_role=Dxtm`. Consequently, new tables created by `postgres` inherit the browser-role TRUNCATE/TRIGGER/MAINTAIN grants unless defaults are corrected. This is a forward-looking privilege leak, not just a cleanup of eight existing tables.
- The historical `docs/migrations/2026-10-08-security-hardening.sql` says it was applied and loops over current public tables to revoke TRUNCATE/TRIGGER/REFERENCES, but it does not change default privileges or revoke PostgreSQL 17 MAINTAIN. Its historical statement does not match the current live catalog; do not assume it remains fully effective. GitHub code search found no current `ALTER DEFAULT PRIVILEGES` migration in the reviewed source.
- Correct remediation must be prepared as a source migration: revoke only the unneeded privileges on existing application tables, fix default privileges for the actual table-creating role(s), add catalog/pgTAP guards for existing and future tables, and verify on a recovered canonical QA baseline before any Production approval. **No ACL/default-privilege change was applied in this pass.**
- Supabase Advisor reports 5 anon-executable and 43 authenticated-executable SECURITY DEFINER functions in `public`; direct ACL inspection confirms those counts. The five anon-executable functions are `auth_is_admin()`, `get_business_follower_count(uuid)`, `get_follower_counts(uuid[])`, `is_admin()`, and `search_businesses(...)`. Review definitions and bounded inputs/output on an individual basis; do not blanket-revoke EXECUTE.
- Leaked-password protection remains disabled. Supabase currently reports Free; the feature requires Pro or above. No plan or Auth setting was changed.
- RLS/pgTAP and live DB-security CI remain **SKIPPED / NOT RUN**.
- No Supabase SQL writes, migrations, Auth or Storage mutations were performed in this review.

## Vercel — read-only verification

- Project: `eah`, team `eah-74a0`, project ID `prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`.
- Plan: Hobby. The owner wants to defer Pro until the final commercial launch stage; no billing change made. Hobby is not suitable for EAH's planned commercial activity.
- A READY Preview deployment exists from branch `batch/1228-035955`, commit `53cb9fa2`: `https://eah-3z2er3ylz-eah-74a0.vercel.app`. It remains available as an older branch-specific Preview. Deployment protection remains enabled.\n- After PR #174 merged, Vercel built `develop` commit `bd754c9211ea20e3b2e78e03d009290a490c2a35` and reached **READY**. After PR #173 merged, Vercel built current `develop` commit `a2ec2896e86d7faf28677e9829706298539c8dae` and also reached **READY**: `https://eah-b601er794-eah-74a0.vercel.app`. The stable alias `https://eah-qa-74a0.vercel.app` has been reassigned and verified to point at this latest `develop` deployment. Its automatic branch alias remains `https://eah-git-develop-eah-74a0.vercel.app`. A five-minute sample of error/fatal/warning runtime logs on this deployment returned no matching records; this is a short sample, not a full operational acceptance test.
- GitHub integration is connected. PR #174 merged `{ "**": false, "develop": true }` in `web/vercel.json`, so Git commits to `develop` now automatically create Preview builds. `main`, `production-release`, and all other branches remain disabled by this repo config. It did not change dashboard settings. Vercel docs: https://vercel.com/docs/project-configuration/git-configuration#gitdeploymentenabled
- Keep `main` / Production deployment manual and approval-gated. No `vercel --prod`, dashboard settings, domains, secrets, or environment variables were changed. Only the existing stable Preview alias was reassigned to the verified `develop` Preview.
- Preview has a QA-targeted service-role environment entry in earlier inspection, but the secret value was not decrypted and its QA provenance has not been certified. Never copy Production secrets into Preview.

## Product/runtime observations

- A guest request naturally has no Supabase session. PR #173 suppresses only the typed `AuthSessionMissingError` from optional global-session logging; other auth/network failures remain logged. This changes no auth policy or role guard.
- The previous Vercel Preview sample also showed `TypeError: fetch failed` for DB-backed reads in the no-database GitHub smoke harness. Those harness errors are not proof of a live Preview outage. Use actual authorized Preview sessions to validate runtime reads.
- Legacy `QaBusinessInteractions` content has local-only fake reviews/comments/contact simulations. Its rendering gate `canPreviewQaHomepage()` and local demo inclusion helper both return false, so the feature is disabled. Several `qaPreview` props remain threaded through the application. Do not remove those files/props until all 48 call sites and dependencies have been audited in a dedicated cleanup PR.
- Use public terminology consistently: `صاحب النشاط`, `المستخدم`, `الزائر`, `الإدارة`; keep technical role keys unchanged.

## Required next sequence

1. Preserve all existing Claude/owner branches and commits. Review PR #172 and #175; do not merge #172 as a unit. PR #173 and #174 are merged. Verify the current `develop` Preview build and update the stable QA alias only after it reaches READY.
2. Review PR #175 after checking its base divergence; PR #170 visual acceptance remains separate. Keep main/Production manual.
3. Review and integrate the small PR #173 after its code review; use a real authorized session to check account/admin paths as needed.
4. Independently review PR #168 and complete signed-in user, صاحب النشاط, and super-admin acceptance on QA Preview. Do not merge/deploy solely on public smoke results.
5. Inventory the four remaining `business-media` objects and preserve the 10 audit rows, the one super-admin account, its profile/statistics, and order counters.
6. Make the repository Private only when the owner explicitly chooses that launch step. After Private, approve a safe backup/restore design and verify a canonical QA baseline/migration chain before running RLS/pgTAP.
7. Reconcile the Production order-request migration ledger/source discrepancy. Validate the current write path on restored QA; only then decide whether any additional DB work is needed. Do not reapply the already-recorded Production trigger migration.
8. Individually review SECURITY DEFINER functions, ACL/default privileges, Auth hardening, storage policies and signed upload lifecycle.
9. Run end-to-end QA flows with existing/owner-approved accounts: registration/login, account, admin, owner approval/publishing, uploads, orders, chat, notification, search/filter/map, mobile, accessibility, performance, offline/PWA install/update. No fake persisted users or activities.
10. Only after technical acceptance, add real businesses with owners' consent; then the owner can approve Supabase Pro/Vercel Pro, final domain, repository privacy, and an explicitly approved manual Production release.

**Final status:** the source/CI baseline is substantial, and the Production order-request direct INSERT issue has been corrected live. EAH is still **NO-GO for commercial launch** because QA lineage/restore/RLS proof, live role acceptance, remaining DB security review, storage orphan classification, branch protection, commercial hosting, and real listings are not all verified.

**Actions during this handoff:** GitHub read operations; created isolated PRs #172 (validation-only), #173 (guest-session logging), #174 (develop-only auto-preview), #175 (this documentation); merged only the minimal #173/#174 fixes after their exact-head source checks passed. Vercel automatically built a READY Preview from commit `bd754c…`, and the stable Preview alias was assigned to it. The automatic Preview from `a2ec289…` reached READY; the stable alias now points at it. No original Claude/owner branch was modified or deleted. No Production/QA database or Storage object was written/deleted; no Production deployment, billing, DNS, environment variable, or Vercel dashboard setting was changed.
