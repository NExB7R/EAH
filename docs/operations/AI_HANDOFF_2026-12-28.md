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
| `develop` | `f7e9ae3abb886ff8dfbdf76f19fa8e66414b24e5` |
| `main` | `ed47039ed19b940731df2715673eb4a89469d111` |
| `production-release` | `f92a5b50b627660ef4036adff4fec152583530bc` |
| `integrate/1227-041731` | `a475ffa8521eacab1de2fd0e8244fb91d1dc330c` |
| `batch/1228-035955` | `53cb9fa2d629e35c0bfadfe6add0f285671b2796` |
| `fix/quiet-expected-guest-session-20261228` | `7e59fcaf9b92184afda3389338c3dd82e83d7435` |
| `chore/auto-preview` | `39d06e00edf9b0872ab44a9227e17cf0c4048b41` |

- `batch/1228-035955` is 80 commits ahead of `develop`, and 11 commits ahead of `integrate/1227-041731`. It contains 348 changed files (6,671 additions / 3,790 deletions) in PR #172. Keep the branch intact.
- `integrate/1227-041731` is 69 commits ahead of `develop`; it is part of the batch lineage.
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
| [#170](https://github.com/NExB7R/EAH/pull/170) | EAH 2027 visual refresh | Open; five source checks now passed after Public UI Smoke rerun; still needs owner visual acceptance |
| [#172](https://github.com/NExB7R/EAH/pull/172) | Validation-only PR for the existing Claude batch | Open / Draft; five source CI checks passed; **do not merge this large PR** |
| [#173](https://github.com/NExB7R/EAH/pull/173) | Expected guest-session logging fix | Open / Draft; five source CI checks passed |
| [#174](https://github.com/NExB7R/EAH/pull/174) | Automatic Vercel Preview from `develop` only | Open / Draft; Secret Scan and Invariants passed at this snapshot; Quality Gate and CodeQL were still running |

Other historical drafts that still matter: #151 PWA/account, #156 database remediations (stale/non-mergeable), and #166 QA restore drill (not dispatched). Do not dispatch #166 without separate owner opt-in; its workflow moves an encrypted QA export through temporary plaintext files on an ephemeral runner.

### Exact CI evidence

- PR #172, head `53cb9fa2d629e35c0bfadfe6add0f285671b2796`: Quality Gate, CodeQL, Invariants, Full Git History Secret Scan, and Public UI Smoke all succeeded. Quality Gate reported 158 test files / 911 tests and 0 production-dependency npm audit vulnerabilities. It also reported non-blocking lint warnings. RLS/pgTAP and database-security jobs were **SKIPPED / NOT RUN**.
- PR #173, head `7e59fcaf9b92184afda3389338c3dd82e83d7435`: all five source checks succeeded. Quality Gate reported 155 test files and 0 production-dependency npm audit vulnerabilities. RLS/pgTAP and database-security jobs were **SKIPPED / NOT RUN**.
- PR #170, head `49d011c60d292e43ad60a444a3fb947c089fd327`: Quality Gate, CodeQL, Invariants, Secret Scan, and Public UI Smoke all succeeded after retrying the cancelled smoke job.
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
- Excessive/default browser-role ACLs and permissive-policy findings require per-object review after QA baseline verification. Do not apply blanket revokes.
- Leaked-password protection remains disabled. Supabase currently reports Free; the feature requires Pro or above. No plan or Auth setting was changed.
- RLS/pgTAP and live DB-security CI remain **SKIPPED / NOT RUN**.
- No Supabase SQL writes, migrations, Auth or Storage mutations were performed in this review.

## Vercel — read-only verification

- Project: `eah`, team `eah-74a0`, project ID `prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`.
- Plan: Hobby. The owner wants to defer Pro until the final commercial launch stage; no billing change made. Hobby is not suitable for EAH's planned commercial activity.
- A READY Preview deployment was observed from branch `batch/1228-035955`, commit `53cb9fa2`: `https://eah-3z2er3ylz-eah-74a0.vercel.app`. The owner alias `https://eah-qa-74a0.vercel.app` pointed to that deployment in runtime logs. Deployment protection remains enabled.
- GitHub integration is connected, but `web/vercel.json` on `develop` currently disables all Git deployments. Existing `chore/auto-preview` contains exactly the one-file config `{ "**": false, "develop": true }`; PR #174 proposes applying it to develop only. It does not change dashboard settings or enable main/feature branches. Vercel docs: https://vercel.com/docs/project-configuration/git-configuration#gitdeploymentenabled
- Keep `main` / Production deployment manual and approval-gated. No `vercel --prod`, Vercel settings, aliases, domains, secrets, or environment variables were changed in this pass.
- Preview has a QA-targeted service-role environment entry in earlier inspection, but the secret value was not decrypted and its QA provenance has not been certified. Never copy Production secrets into Preview.

## Product/runtime observations

- A guest request naturally has no Supabase session. PR #173 suppresses only the typed `AuthSessionMissingError` from optional global-session logging; other auth/network failures remain logged. This changes no auth policy or role guard.
- The previous Vercel Preview sample also showed `TypeError: fetch failed` for DB-backed reads in the no-database GitHub smoke harness. Those harness errors are not proof of a live Preview outage. Use actual authorized Preview sessions to validate runtime reads.
- Legacy `QaBusinessInteractions` content has local-only fake reviews/comments/contact simulations. Its rendering gate `canPreviewQaHomepage()` and local demo inclusion helper both return false, so the feature is disabled. Several `qaPreview` props remain threaded through the application. Do not remove those files/props until all 48 call sites and dependencies have been audited in a dedicated cleanup PR.
- Use public terminology consistently: `صاحب النشاط`, `المستخدم`, `الزائر`, `الإدارة`; keep technical role keys unchanged.

## Required next sequence

1. Preserve all existing Claude/owner branches and commits. Review PRs #172–#174; do not merge #172 as a unit.
2. Complete PR #174 exact-head checks, then owner-review its one-line develop-only Preview config. Keep main/Production manual.
3. Review and integrate the small PR #173 after its code review; use a real authorized session to check account/admin paths as needed.
4. Independently review PR #168 and complete signed-in user, صاحب النشاط, and super-admin acceptance on QA Preview. Do not merge/deploy solely on public smoke results.
5. Inventory the four remaining `business-media` objects and preserve the 10 audit rows, the one super-admin account, its profile/statistics, and order counters.
6. Make the repository Private only when the owner explicitly chooses that launch step. After Private, approve a safe backup/restore design and verify a canonical QA baseline/migration chain before running RLS/pgTAP.
7. Reconcile the Production order-request migration ledger/source discrepancy. Validate the current write path on restored QA; only then decide whether any additional DB work is needed. Do not reapply the already-recorded Production trigger migration.
8. Individually review SECURITY DEFINER functions, ACL/default privileges, Auth hardening, storage policies and signed upload lifecycle.
9. Run end-to-end QA flows with existing/owner-approved accounts: registration/login, account, admin, owner approval/publishing, uploads, orders, chat, notification, search/filter/map, mobile, accessibility, performance, offline/PWA install/update. No fake persisted users or activities.
10. Only after technical acceptance, add real businesses with owners' consent; then the owner can approve Supabase Pro/Vercel Pro, final domain, repository privacy, and an explicitly approved manual Production release.

**Final status:** the source/CI baseline is substantial, and the Production order-request direct INSERT issue has been corrected live. EAH is still **NO-GO for commercial launch** because QA lineage/restore/RLS proof, live role acceptance, remaining DB security review, storage orphan classification, branch protection, commercial hosting, and real listings are not all verified.

**Actions during this handoff:** GitHub-only read operations, two new isolated code/config branches and Draft PRs #173/#174, and this documentation branch. No original Claude branch was modified; no PR was merged; no Production/QA database or Storage object was written/deleted; no Vercel deployment, billing, DNS, environment, or hosting setting was changed.
