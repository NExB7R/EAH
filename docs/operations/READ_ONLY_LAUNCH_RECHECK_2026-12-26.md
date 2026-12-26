# EAH — Read-only launch readiness recheck

**Date:** 26 December 2026  
**Decision:** `NO-GO` for public/commercial launch.  
**Scope:** GitHub branches/PRs/Actions, live Supabase project catalogs and read-only SQL, and Vercel project/environment/runtime metadata.  
**Safety:** No Production/QA SQL writes, migrations, row changes, Auth/Storage mutations, secret decryption, deployments, billing, DNS, or hosting-setting changes were performed.

This report supersedes earlier observations only where this 26 December check directly re-verified the same item. It does not certify the whole platform or replace the QA restore/RLS/pgTAP gate.

## 1. Source and CI

- `main`: `edd5a4f6f1356fb5b7703dcd1f3ec8ca7bd6f92e`.
- `develop`: `f7e9ae3abb886ff8dfbdf76f19fa8e66414b24e5`.
- `production-release`: `f92a5b50b627660ef4036adff4fec152583530bc`.
- `main` and `develop` remain divergent; do not merge or rebase the long-lived branches automatically. Repository rulesets returned an empty list. Branch protection is still an owner-side task.
- The current `main` head has successful Quality Gate, CodeQL, Invariants, and Full Git History Secret Scan runs. That does not mean the database test suite ran.
- PR [#151](https://github.com/NExB7R/EAH/pull/151) remains Draft. Its exact head `073a785564f5d28458b5ffd221d4bb9171d4356d` has successful source CI, including 157 test files / 921 tests in the Quality Gate. The database/RLS checks were skipped. Authenticated buyer, seller and admin acceptance, installed desktop/mobile PWA tests, accessibility and performance acceptance remain open.
- PR [#156](https://github.com/NExB7R/EAH/pull/156) remains Draft and non-mergeable. Its database migrations are source proposals only; no migration was applied by this review.
- PR [#166](https://github.com/NExB7R/EAH/pull/166) remains Draft and its restore drill was not dispatched. The proposed recovery copies an encrypted QA export through a temporary GitHub-hosted runner workspace before restoring to a disposable PostgreSQL 17 target. The transfer needs explicit owner opt-in and GitHub environment approval.
- - PR [#168](https://github.com/NExB7R/EAH/pull/168) remains Draft and contains source-only fixes for confirmed Preview read-path failures. It routes signed-in account balance and points history through server-only owner-validated reads; updates the AI account-stats tool to reuse the guarded balance reader; moves Admin KPIs, recent stats, businesses/list/featured/top-business, reports/audit/analytics, user roles/details, business types, subscriptions, orders and insight detail reads behind a service client that rechecks the current super-admin session; fixes notification role queries to use `user_roles.user_id`; paginates recipient lists with stable 500-row keyset pages; excludes QA/demo slugs from Admin top-business analytics; and stops querying `public.user_2fa` while 2FA remains unavailable. State-changing writes continue through the authenticated Admin session to preserve RLS and triggers; only `order_reactions` uses the guarded server-side insert path because authenticated INSERT is not granted. Exact head `9678951e80aba60d55bb46c11b82803cbe76b585` passed all five source checks: Quality Gate (**157 test files / 907 tests**; TypeScript, ESLint, changed-file Prettier, Stylelint, webpack, Knip and jscpd; full dependency and production audit reported 0 vulnerabilities), CodeQL, Invariants, Full Git History Secret Scan, and Public UI Smoke (**24/24** Playwright checks, 2.2 minutes). Public smoke intentionally runs without Supabase and covers public routes, responsive shell/navigation, touch targets, Arabic RTL manifest and no horizontal overflow from 320px through desktop; it does not test authenticated role journeys or database operations. The repository-wide Prettier informational baseline still flags **452 existing files**; changed-file Prettier passed and no changed TypeScript/CSS/JSON file required formatting. RLS/pgTAP and database-security checks remain **SKIPPED / NOT RUN** because the verified QA baseline/restore gate is not enabled. Keep PR #168 Draft pending code review and real existing-session buyer/seller/super-admin acceptance; do not treat source CI as live database/runtime validation.

## 2. Supabase live state

Projects:

- Production `EAH` — `npmpiivmdksdirrumbmt`, `ACTIVE_HEALTHY`, PostgreSQL 17.6.1.166.
- QA `eah-qa` — `qtuiklyvlboazwcgyvoz`, `ACTIVE_HEALTHY`, PostgreSQL 17.12.0.002.

### Migration provenance

- Production has 113 recorded application migration entries; the latest recorded entry is `20261225031309_bound_merchant_business_report_period`.
- QA has **zero** recorded application migration entries despite containing 85 public application tables and one private application table. Its canonical source lineage, migration baseline, clean replay and restore evidence remain unverified.
- Every inspected public application table has RLS enabled in both projects. QA is not a blank database. Do not bootstrap, replay or delete data until the baseline/restore evidence is reviewed.
- RLS/pgTAP and database-security CI remain skipped/not run because the verified QA database gate is not enabled. Source-only SQL scanner tests are not proof of live RLS behavior.

### Confirmed order-request boundary drift — P0

- Production still grants `authenticated` direct table-level INSERT on `public.order_requests`. The INSERT policies require the caller's own non-null `customer_profile_id` and a registered, non-anonymous session, but do not enforce the full current business eligibility rule at the database boundary. The table also grants authenticated UPDATE, but the active `guard_order_update_state` trigger restricts buyers to one private feedback update after delivery and sellers to valid status transitions on their own business orders; it freezes identity and all other server-managed fields. This UPDATE path is constrained by RLS and the trigger and is not the same P0 as INSERT.
- QA has authenticated INSERT revoked and has the `a_enforce_order_request_business_eligibility` trigger. Production does not have that trigger in the live catalog.
- The staged source migration `20261222160000_restrict_order_requests_to_validated_server_writes.sql` is not recorded in Production. It must be validated against a verified QA baseline and receive separate explicit Production approval. Do not apply it directly from this review.
- Both projects currently report zero `order_requests` rows. No order data was created or changed in this review.

### Private phone-search key table

- Supabase flags `private.phone_search_hmac_keys` because RLS is disabled.
- The current read-only privilege check found no direct table SELECT privilege for `anon`, `authenticated` or `service_role`. Schema USAGE is granted to browser roles, but the PostgREST exposed-schema setting was not observable through the connected SQL session. Therefore actual Data API exposure is **not verified**; this check does not prove that the key table is publicly readable.
- Do not blindly enable RLS or add grants/policies: the server-only phone-search path must be reviewed first so a defensive change does not break the intended helper.

### SECURITY DEFINER review delta

- The high-risk functions checked live — `can_interact(uuid)`, `expire_standings()`, `check_trigger_status(text,text)`, and `get_user_badges(uuid)` — no longer have the broad anonymous execution described in older notes. `can_interact` is authenticated-executable but checks the caller against the requested user ID unless the JWT is a service-role token; the other three are not executable by browser roles in Production.
- The five currently anon-executable SECURITY DEFINER entry points are `auth_is_admin()`, `is_admin()`, `get_business_follower_count(uuid)`, `get_follower_counts(uuid[])`, and `search_businesses(...)`. Their inspected definitions return an admin boolean, public aggregate counts, or published non-QA business search results with bounded inputs/results.
- A subset of authenticated-executable functions was inspected and has self, owner, or admin checks in the function body or a guarded private helper. The Advisor still reports 43 authenticated-executable SECURITY DEFINER functions. That count is not, by itself, proof of a vulnerability; the full function-by-function review remains open. Do not apply blanket EXECUTE revocations.
- The Security Advisor also reports multiple permissive-policy, no-policy-on-RLS-enabled-table, unused-index and leaked-password-protection findings. Review each in context rather than deleting policies or changing grants to reduce a count.

### Two-factor table access

- `public.user_2fa` currently has zero rows in Production and QA.
- Production's `service_role` currently lacks SELECT on that table; QA grants it. Recent Preview logs contain two `permission denied for table user_2fa` messages from an older deployment. Treat this as a configuration/runtime diagnostic mismatch, not evidence that MFA is bypassed. Do not widen table grants without reviewing the current MFA feature state and intended access path.

## 3. Vercel and commercial readiness

- Vercel project `eah` is on the Hobby plan, reports `live=false`, and has SSO deployment protection enabled. Git-based deployments remain locked by repository configuration.
- Preview environment metadata contains the QA project ref allow-list and QA Supabase URL/publishable-key entries. A Preview-targeted service-key entry exists, but its secret value and source were deliberately not decrypted; QA provenance/validity is not certified here.
- The last inspected Preview deployment was READY but had no production target or public aliases. Runtime logs on the inspected Preview deployments showed admin KPI, account-summary, audience-count and business-count failures. The root causes identified in those reads are covered by PR #168; the fix has not been merged or deployed, so runtime remediation is not yet verified.
- Vercel's official Terms restrict Hobby to personal/non-commercial use. EAH's planned marketing/subscription model is commercial; use a commercially eligible plan before public/commercial hosting. See [Vercel Terms of Service](https://vercel.com/legal/terms) and [Vercel plans](https://vercel.com/pricing).
- The Supabase organization `EAH` currently reports plan `free` for both Production and QA. Supabase documents leaked-password protection as Pro-plan-and-above only, so this Advisor warning cannot be cleared on the current plan. Once the owner approves a paid plan, enable it in Supabase Auth settings; no billing or Auth setting was changed by this review. See [Supabase password security](https://supabase.com/docs/guides/auth/password-security) and [Supabase pricing](https://supabase.com/pricing).

## 4. Owner actions and release order

1. Review PR #168 after its exact-head checks finish; keep it Draft until code review passes. Do not merge automatically.
2. Protect `develop`, `main` and `production-release` with required PR/status checks, no force-push/deletion, and explicit Production promotion approval.
3. Review PR #166 and decide whether to approve the encrypted QA export to the isolated GitHub-hosted restore runner. Do not dispatch without that explicit decision.
4. Verify the QA source baseline, restore evidence, migration lineage and default ACLs; then run RLS/pgTAP on that recovered QA environment.
5. Validate the order-request server-only write boundary and remaining schema/ACL remediations against QA. Reconcile Production migration ledger/source in both directions before any future Production DDL.
6. Test the real Preview journeys with existing authorized sessions: buyer registration/login, seller ownership and workspace, admin tools, orders, chat, uploads, notification delivery, desktop/mobile responsive behavior, installed PWA install/update, accessibility and performance. Do not create fake Auth accounts or synthetic persisted activity.
7. Upgrade Vercel to a commercially eligible plan before public/commercial deployment. Separately approve the exact Production SHA, database migrations and Production deploy when all gates pass.

**Final gate:** the current source and CI baseline are substantial, and several earlier SECURITY DEFINER concerns have been corrected in the live catalog. The platform remains **NO-GO** until Production order-request writes are restricted, QA recovery/migration provenance and RLS tests are verified, the remaining DB ACL/security review is completed, the role/PWA/UI acceptance passes, branch protection is enabled, and commercial hosting is eligible.

No Production/QA data, Auth users, Storage objects or database policies were modified in this review.
