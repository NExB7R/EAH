# EAH — Integrated Security and Release Recheck — 2026-12-16

**Repository:** `NExB7R/EAH`  
**Branch:** `main`  
**Main HEAD at recheck:** `cf0cec1a7ceb24162eda4226cffd083f65153b5a` (documentation-only hosting recheck; `[skip ci]`)  
**Latest application-code SHA with verified CI:** `8d38b9256b538563ddf7f85bfe67b6503bf431fd`  
**Primary Supabase project:** `npmpiivmdksdirrumbmt` — read-only inspection  
**Dedicated QA Supabase project:** `qtuiklyvlboazwcgyvoz` (`eah-qa`)  
**Vercel project:** `eah` / `prj_Wat1k5gK0vWXRi0n9bMhpQD20j9T`

## Decision

**NO-GO for creating the first real activity, uploading real media, or starting public launch through the current release path.**

The repository contains source migrations for several confirmed production gaps, but these migrations are not yet recorded as applied in the primary database and have not been tested against an initialized, backed-up QA database. The new QA project exists and is healthy, but it is currently an empty PostgreSQL project—not an application test environment.

This document records a read-only recheck. It does not authorize production changes.

## 1. Confirmed production database findings

### P0 — Direct parent-table visibility is wider than the application contract

The live `public.businesses_public_select` policy is:

- command: `SELECT`
- roles: `anon, authenticated`
- predicate: `is_published = true`

It does not exclude the synthetic `qa-test-*`, `demo-*`, or `eah-qa-test-*` prefixes.

The authenticated role also has column-level SELECT grants that include `owner_profile_id`. The dedicated owner/admin policies exist, but the additional broad public policy currently grants every authenticated user a second route to published parent rows.

The live database currently has 50 business rows; all 50 are published and use the `qa-test-*` prefix. There are no other slug prefixes in the current aggregate. These are legacy fixtures, not real activities. All 50 retain legacy `cover_image_url` values; the `business_media` table is empty.

**Do not delete, republish, claim, rename, or bulk-update these rows. Preserve all legacy cover pointers.**

Source migration already present in Git:
- `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql`
- Corresponding pgTAP test: `web/supabase/tests/business-direct-read-role-boundary.test.sql`

The intended migration narrows direct public SELECT to `anon` and excludes all synthetic prefixes while retaining the dedicated owner/admin policies. It is not recorded as applied in the primary database.

### P1 — Branch and location child reads do not inherit the synthetic-data boundary

Read-only catalog inspection found:

- `business_branches.branches_public_read` checks active branch + published parent, but not the non-QA parent helper.
- `business_locations.bl_read_public` checks published parent only.
- `business_locations.bl_read_owner_admin` also allows any published parent for authenticated callers, as well as owner/admin access.

This permits child-row visibility for published QA fixtures even when other public child tables use the non-QA helper.

Source migration:
- `web/supabase/migrations/20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
- Corresponding pgTAP test: `web/supabase/tests/branch-location-qa-visibility.test.sql`

The reviewed replacement uses `private.is_public_non_qa_business(business_id)` for public child reads and preserves dedicated owner/admin access. The existing `registered_account_only_*` policies inspected for branches, favorites, follows, reviews, chats, and related tables are `RESTRICTIVE`, not `PERMISSIVE`; they must not be misreported as cross-user write bypasses.

### P1 — `start_chat` can target published QA fixtures

The live `public.start_chat(uuid,text)` is a `SECURITY DEFINER` RPC callable by authenticated users. Its current parent lookup checks publication but does not exclude QA/demo slug prefixes. That can create chat/message activity against the 50 published legacy fixture rows.

Source migration:
- `web/supabase/migrations/20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
- Corresponding test: `web/supabase/tests/start-chat-qa-boundary.test.sql`

The source migration adds the non-QA parent predicates and also serializes partner invitation accept/reject transitions with row locks and pending-state rechecks. It is not recorded as applied in the primary database.

### P1 — First published logo/cover uniqueness is not atomic yet

The live `business_media` table currently has a primary-key index and a `business_id` index, but no unique partial index enforcing one published `logo` and one published `cover` per activity. The first-record concurrency race remains open.

Any eventual design must:
- enforce uniqueness only for published `logo` and `cover` rows;
- leave gallery/list media multi-row by design;
- translate a PostgreSQL unique violation (`23505`) into a stable conflict response (`409`) in admin and merchant flows;
- preserve ambiguous-save handling and never delete an asset unless the absence of all references is proven;
- use real PostgreSQL concurrent-insert tests on QA.

Do not create the index on production before a complete QA test and a separately reviewed rollout/rollback plan. Do not backfill legacy cover URLs automatically.

## 2. Supabase QA status and migration gap

The dedicated project `eah-qa` (`qtuiklyvlboazwcgyvoz`) is `ACTIVE_HEALTHY` (PostgreSQL 17.12, `eu-central-1`). It currently has:
- no application tables, views, functions, or policies;
- zero application migrations recorded;
- pgTAP available as an extension but not installed;
- no verified private QA backup or restore drill.

The primary database migration ledger currently ends at `20261211110948`. The following repository migrations are later than that recorded version and are pending/unverified on the primary project:

1. `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
2. `20261211114000_index_reviewed_foreign_key_columns.sql`
3. `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
4. `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
5. `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`

Do not apply these to the primary database as a test.

The repository migration inventory contains 137 SQL files across `docs/migrations/` and `web/supabase/migrations/`. CI applies an explicitly curated sequence of 42 migration files; it does not automatically discover and apply every SQL file. The runbooks also contain a separate QA sequence, not a complete canonical clean-install baseline.

**Required before any QA DDL/DML:** reconcile the migration ledger and bootstrap order, create a private backup of the QA project, verify its integrity, and complete a restore drill. The Supabase connector exposed no backup export or database-password retrieval capability during this recheck. Keep connection strings and service-role keys in a secure owner-controlled secret store; never paste them into chat or commit them.

Supabase documents that database backups do not include Storage objects and that CLI dumps have schema/data/managed-schema scope limitations. Treat a logical DB dump as a database backup, not as a full Auth/Storage/platform recovery.

## 3. SECURITY DEFINER and Advisor review

Current database Advisor catalog counts:
- 5 public `SECURITY DEFINER` functions executable by `anon`;
- 43 executable by `authenticated`;
- 114 multiple-permissive-policy performance warnings;
- leaked-password protection is disabled in Auth.

The five anon-callable functions were inspected:
- `auth_is_admin()` and `is_admin()` expose only a boolean check for the current authenticated identity;
- `get_business_follower_count(uuid)` uses the public non-QA helper;
- `get_follower_counts(uuid[])` caps input at 100 and filters published non-QA parents;
- `search_businesses(...)` clamps query/limit/offset and filters all known synthetic prefixes.

Several authenticated RPCs were inspected for caller, owner, permission, or admin checks, including profile, referral, partner, analytics, review, reward, and admin functions. The six functions not containing an obvious inline guard marker delegate to reviewed private helpers or implement a scoped public query. This is not a claim that all 43 have a complete adversarial test suite; finish a signature-by-signature contract review and pgTAP coverage on QA.

The 114 multiple-permissive-policy findings are currently a performance/maintainability audit item, not automatically 114 security vulnerabilities. Preserve their current semantics while reviewing indexes, query plans, and policy composition. The inspected `registered_account_only_*` rules were restrictive policies.

Enable Supabase Auth leaked-password protection as a separately reviewed hardening action after checking the intended signup/reset UX and user impact.

## 4. Vercel readiness

The current connected Vercel team is on Hobby. EAH is designed as a commercial discovery/marketing platform with paid packages and advertising. Vercel's current Terms and Fair Use guidance limit Hobby to personal/non-commercial use; commercial use requires Pro or Enterprise. Do not use Hobby as the commercial EAH deployment target.

No plan change, billing action, preview deployment, production deployment, promotion, unpause, or DNS change was performed.

Vercel Preview environment metadata currently contains:
- QA `NEXT_PUBLIC_SUPABASE_URL`;
- QA publishable key;
- `EAH_QA_ALLOWED_PROJECT_REF=qtuiklyvlboazwcgyvoz`;
- separate Preview records for Cloudinary, Upstash, Turnstile, and OpenRouter.

The Preview `SUPABASE_SERVICE_ROLE_KEY` is absent; the primary service-role variable is scoped to Production only. The source guard in `web/lib/supabase/preview-safety.ts` and `web/next.config.ts` correctly fails closed when Preview lacks a QA-only service-role key. Do not weaken this guard. Configure a key generated by the dedicated QA project in Vercel Preview only after the QA bootstrap is complete.

Encrypted/sensitive external-provider values were not decrypted or compared. The presence of separate Preview records does not prove that Cloudinary, Upstash, or Turnstile resources are isolated. Confirm the account/project/site-key identity in the provider dashboards before enabling uploads or challenge verification. No secret values should be copied into Git or chat.

Vercel's latest deployment returned by the connected project inventory is an old READY production deployment from 14 November 2026, based on an older commit. It is not a preview of current `main`. Automatic Git and GitHub-hook deployment triggers remain disabled in `web/vercel.json`; preserve that gate until explicit approval.

### Upload compatibility

Vercel's default Function request-body limit is 4.5 MB. The 20 MiB request-body Public Beta requires Node.js/Python/Bun, Fluid Compute, Performance 4 GB memory, and `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1`. Edge remains at 4.5 MB; opting in also changes the body available to Routing Middleware.

EAH's order attachments, comment-image, and transcription paths exceed the default cap. Do not silently lower their existing size contract or enable the beta without checking middleware behavior and the plan/runtime prerequisites. The preferred durable route is a signed direct-upload adapter that preserves server-side signatures, ownership, file validation, private order attachment proof/HMAC, rate limits, idempotency, and orphan-cleanup safety. Activity images are client-compressed to a smaller target, but still require an actual Vercel QA smoke test.

## 5. CI status

The most recent application-code commit with verified CI in this recheck is `8d38b9256b538563ddf7f85bfe67b6503bf431fd`:
- Quality Gate: PASS, 146 Vitest files / 830 tests;
- Public UI Smoke: PASS, 23/23 Playwright checks;
- CodeQL, Invariants, and Context Map: PASS;
- production npm audit: zero vulnerabilities on that checked code state.

The database/RLS/pgTAP job skipped its migration, pgTAP, RLS, and audit steps because a dedicated QA `SUPABASE_DB_URL` was not configured. That is **SKIPPED / BLOCKED — INFRA**, not a database pass.

Current `main` HEAD `cf0cec1` is a documentation-only hosting recheck marked `[skip ci]`; do not attribute the code commit's CI result to this later docs-only SHA as though a fresh test ran on HEAD.

## 6. Safe execution order

1. Keep the primary EAH project read-only.
2. Complete private backup + restore drill for `eah-qa`.
3. Build a deterministic QA baseline from the migration ledger; reconcile the curated CI list with the runbook before applying anything.
4. Apply the reviewed 2026-12-11 migration sequence to QA only.
5. Run pgTAP/RLS under `anon`, authenticated non-owner, owner, super-admin, and trusted server roles. Include parent, child, RPC, storage-metadata, and private-order-attachment boundaries.
6. Implement and test the partial unique index + `23505 -> 409` behavior for published logo/cover, using concurrent PostgreSQL sessions.
7. Run the complete QA admin/seller journey: create an ownerless draft, create with one eligible owner, media upload, publish, public details, search, owner permissions, and verify no QA fixture escapes public discovery. Keep all fixtures registered and reversible; no external messages or real Cloudinary uploads in the first DB test pass.
8. Complete the Vercel paid-plan and secret-isolation prerequisites. Only then create a private Vercel Preview manually under owner approval; do not publish Production.
9. After the QA journey and all gates pass, request explicit owner approval before inserting the first real activity.

## Actions explicitly not performed in this recheck

- No production SQL mutation, migration, GRANT/REVOKE, RLS change, Auth setting change, or fixture seed/cleanup.
- No write, migration, seed, or cleanup in `eah-qa`; it remains empty.
- No legacy business cover migration or Cloudinary upload/delete.
- No Vercel plan/billing/DNS/environment change or deployment.
- No Netlify setting change.
- No application-code edit or untested patch.

This report is an audit supplement, not a release approval.
