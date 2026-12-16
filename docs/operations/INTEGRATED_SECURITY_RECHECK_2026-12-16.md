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

### P1 — Direct chat/message writes bypass the validated RPC

Live catalog inspection found `authenticated` had direct `INSERT` and `UPDATE` privileges on both `public.chats` and `public.messages`. RLS was enabled, but the permissive policies still allowed a registered customer to insert a chat by setting `customer_id = auth.uid()` without requiring the parent activity to be public/non-QA. A participant could also update their chat row while keeping their own `customer_id`, including changing its `business_id`. The message insert policy only tied `sender_id` to the caller and required chat participation; it did not enforce the business visibility rule or the validation contract in `start_chat`.

No direct `chats`/ `messages` table-write callsite was found in application source; the intended writer is `public.start_chat(uuid,text)`.

Prepared fix:
- `web/supabase/migrations/20261216122000_make_chat_writes_rpc_only.sql` revokes `INSERT` and `UPDATE` from `PUBLIC`, `anon`, and `authenticated` on both tables, retaining participant `SELECT` and trusted `service_role` writes.
- `web/supabase/tests/security-definer-rpc-boundaries.test.sql` adds 12 privilege assertions (targeted test plan is now 51).
- The QA workflow allowlist applies this only after `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`, which adds the non-QA parent guard to the RPC.

This is source-only. The current production ACLs still allow direct writes until a separately approved migration is applied; no production privilege was changed. An additional migration, `web/supabase/migrations/20261216123000_make_start_chat_idempotent_under_concurrency.sql`, now uses the unique `(business_id, customer_id)` constraint plus a row lock to reuse the same chat when two first-contact requests race; one pgTAP assertion covers the behavior. The targeted test plan is now 52.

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


---

## 7. Follow-up source repairs and verification — 16 December 2026

### Admin/merchant business-image upload hardening

The source now makes the two upload routes consistent around the first published logo/cover write and delayed duplicate cleanup:

- The admin path confirms the canonical insert/update before attempting secondary duplicate-row cleanup. If only that cleanup fails, it keeps the newly saved object and returns a successful save with `duplicateCleanupPending: true`; it does not undo the valid image or delete a possibly referenced asset.
- Both admin and merchant paths map PostgreSQL `23505` to the specific image-conflict response only when the error identifies the intended future index name `business_media_one_published_primary_per_business`. A different unique-constraint error is not mislabeled as a logo/cover race.
- When a database write returns an ambiguous error, the routes read back the exact business + storage URL. A confirmed saved URL is treated as success. A confirmed absence permits cleanup of only the newly uploaded losing object. If the read-back itself is unavailable, the route returns `503` and retains the object rather than risking deletion of a referenced image.
- Regression tests cover the named conflict, unrelated `23505`, successful exact read-back, ambiguous verification, and admin secondary-cleanup failure.

Relevant code/test state:
- Tested application SHA: `b66240650b37acbcfe3ea7d4e1219d551b255280`.
- The preceding route changes are in the history of that SHA; the final two test commits add the unrelated-constraint regression case.
- Quality Gate: PASS — 147 test files / 847 tests; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack build, QA fixture safety, Unit Tests, production npm audit (0 vulnerabilities), Knip and jscpd succeeded: https://github.com/NExB7R/EAH/actions/runs/49773635458
- CodeQL: PASS: https://github.com/NExB7R/EAH/actions/runs/49773635496
- Invariants: PASS: https://github.com/NExB7R/EAH/actions/runs/49773635489
- Context Map: PASS: https://github.com/NExB7R/EAH/actions/runs/49773635486
- Public UI Smoke without Supabase: PASS: https://github.com/NExB7R/EAH/actions/runs/49773635479

**Important remaining database dependency:** the live primary `business_media` schema still has only its primary-key index and `business_id` index. The named partial unique index itself has not been created in PostgreSQL. Therefore the app's conflict handling is prepared and unit-tested, but the actual first-insert concurrency race is **not closed** until the matching index migration is reviewed, applied to a backed-up QA schema, and exercised with concurrent PostgreSQL sessions. No speculative migration was created or applied in this follow-up.

### Current profile-read boundary correction

A new read-only inspection of the primary database's `pg_policies` and grants confirmed that the old `profiles_authenticated_read USING (true)` finding is stale:
- The only live profile SELECT policy is `profiles_self_read`, for `authenticated`, with `auth.uid() = id`.
- No `anon` SELECT policy or broad authenticated SELECT policy remains on `profiles`.
- Authenticated column-level SELECT grants still include several profile/trust/display fields, but the current row policy limits direct reads to the caller's own row. The two-account adversarial RLS test still belongs in QA before treating the entire profile privacy contract as end-to-end proven.

The historical P1 entry in `docs/LAUNCH_AUDIT.md` has been marked superseded by this live check; it now asks for a two-user QA regression test instead of describing the old policy as still present.

### Admin activity / owner path recheck

Source review reconfirmed:
- Admin-created activities are forced to start unpublished; owner is optional and does not make the activity public.
- The owner candidate is resolved server-side, must be an eligible existing customer/merchant account, and the database's one-owner-per-account unique index remains valid.
- Owner linking, account-role promotion and publication are separate steps. The legacy auto-trial trigger/function are absent and the owner-link runtime marker is present on the primary DB.
- Merchant create/update resolves the current activity through the authenticated owner context; form input cannot select another activity or owner.
- Parent deletion cascades to branch/contact child rows. The create flow checks required writes and attempts rollback on partial failure.

This is source review plus catalog evidence—not a complete QA journey. No owner link, account role, activity, order or real media was created.

### CI interpretation and release state

The completed GitHub RLS job for the tested SHA still skipped:
- Supabase CLI and PostgreSQL client setup;
- pgTAP installation;
- reviewed migrations on a QA database;
- RLS/admin regression tests;
- comprehensive RLS audit.

That job's overall `success` means the skip guard worked; the database assertions were not run. Keep the classification **BLOCKED — QA DATABASE / MIGRATION BASELINE**, not RLS PASS.

The primary EAH database, Cloudinary account, Vercel settings, Netlify settings and deployment state were not changed. Vercel Preview remains closed until the empty `eah-qa` project has a verified backup/restore, complete migration baseline and dedicated service-role key, and the commercial hosting plan/provider prerequisites are resolved.

## 8. Final decision after this follow-up

**NO-GO for the first real activity and NO-GO for Vercel Preview activation today.**

The image-route application changes are covered by CI, but the matching database uniqueness rule and QA concurrency proof remain open. The parent/child RLS migrations are also still pending isolated QA application and pgTAP tests. Do not create the first real activity, start real uploads, or treat the old production deployment as a preview until those gates are completed.


---

## 9. Admin observability and data-query hardening — 16 December 2026

This follow-up closes several false-empty/false-zero states in the administrative interface. It changes application code only; no production database or hosting settings were modified.

### Launch-readiness checks

- Count-query errors and null counts are now represented as **unverified**, not zero.
- Published-activity totals are distinguished from real, non-demo activity totals instead of counting the same filtered set twice.
- The pre-launch demo inventory includes all known synthetic prefixes: `demo-%`, `qa-test-%`, and `eah-qa-test-%`.
- Contact-privacy, review, merchant, orphan-branch and activity checks no longer report a false green when their database count cannot be read.
- Added unit coverage for valid zero, positive, missing, failed and invalid counts.

### System-health dashboard and AI diagnostics

- Summary counters now preserve unknown values as `null`; the UI renders an em dash and a warning instead of a misleading zero.
- A failed filtered error-log query now displays an unavailable state, not the "no errors" empty state.
- The critical-pulse endpoint responds with HTTP 503 when it cannot verify the critical-error count.
- The admin AI diagnostic snapshot carries the availability flag and nullable counts, so it cannot invent a clean error count from a failed query.
- Tests cover the unknown-metric path.

### Admin activity feed and analytics

- The live activity feed now returns HTTP 503 when the audit-log query fails; its client already renders that as an explicit load failure.
- Profile-name lookup failure does not fabricate names or hide valid audit events.
- Admin business lists, owner lookups, featured-business lists and audit logs now propagate read failures to the admin error boundary rather than presenting an empty result.
- Analytics and audit aggregates now check every underlying query before producing counts, page rankings, device/referrer summaries or period comparisons.
- Added a count-aware query guard and unit tests that preserve the difference between exact zero and unavailable count.

### Verified source state and CI

- Source commit under test: `c46bf57a38876f5678f2b296ddf62b1c74718f11`.
- Quality Gate: **PASS** — TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture safety, **147 test files / 859 tests**, production dependency audit (**0 vulnerabilities**), Knip and jscpd completed successfully: https://github.com/NExB7R/EAH/actions/runs/49778110079
- CodeQL: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49778109900
- Invariants: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49778110035
- Context Map: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49778109942
- Public UI Smoke without a database: **PASS — 23/23 Playwright checks**: https://github.com/NExB7R/EAH/actions/runs/49778110006
- The repository-wide legacy Prettier baseline still reports pre-existing formatting debt; the changed-file Prettier gate passed. jscpd reported 115 clone groups (1.90% duplicated lines / 2.00% duplicated tokens); the configured non-blocking threshold did not fail the gate.

**Database-test interpretation:** the RLS job's skip guard still skips Supabase CLI setup, PostgreSQL client setup, pgTAP, QA migration application, RLS/admin regression tests and comprehensive RLS audit because no dedicated QA database baseline is configured. Its overall workflow success is not an RLS pass.

## 10. Release gate — unchanged

**NO-GO for the first real activity and NO-GO for Vercel Preview activation remain in effect.**

The source-level CI is green, but it does not prove database isolation or concurrent writes. Required gates remain:

1. Restore/backup and establish a complete, ordered migration baseline for the empty `eah-qa` project; do not use an unreviewed `db push`.
2. Apply the reviewed business, branch/location and SECURITY DEFINER boundary migrations on QA, then run pgTAP/RLS regressions with at least two distinct authenticated users and adversarial role cases.
3. Add and test the partial unique index `business_media_one_published_primary_per_business`, including concurrent first cover/logo inserts and ambiguous write verification.
4. Complete the Vercel commercial-plan/provider prerequisites before enabling the intended preview/production workflow.

No first real activity, test account, real order, owner link, real image upload, production SQL change, Supabase migration, Vercel deployment, production publish or billing change was performed in this follow-up.


---

## 11. SECURITY DEFINER RPC review and promo approval replay — 16 December 2026

### Live function inventory

The primary database catalog exposed 43 `public` SECURITY DEFINER functions executable by `authenticated`; five are also executable by `anon`:

- `auth_is_admin()` and `is_admin()` return only the current caller's authorization state.
- `get_business_follower_count(uuid)` and `get_follower_counts(uuid[])` return public aggregate counts; the batch helper caps the number of requested business IDs.
- `search_businesses(...)` clamps query/limit/offset inputs and excludes the known demo/QA slug prefixes.

The five anonymous entry points were inspected as public-read/identity helpers; no arbitrary profile or private-row read was found in those definitions. The authenticated set was reviewed by authorization class: admin/super-admin functions, self-scoped loyalty/verification/referral functions, activity-owner/partner functions, and business-scoped merchant analytics. This is catalog and definition review, not a substitute for adversarial two-account pgTAP.

Specific safeguards reconfirmed include:
- Admin profile/owner/standing/feature/moderation functions check the admin identity inside the function; standing changes lock the target profile and protect the caller and super-admin targets.
- Self-service loyalty, daily-login and verification functions derive the target from `auth.uid()` or explicitly restrict targets to self/admin/service role.
- Referral list/stats restrict cross-account access to admin/service-role, and list output is capped.
- Reward redemption locks both reward stock and the caller's profile balance before stock/balance checks and updates.
- Partner invitation checks owner/accepted-manager authority and prevents inviting the current owner; partner table RLS limits reads to the subject, business owner or super-admin. The public owner helper prevents authenticated callers from probing arbitrary target identities.

### Confirmed live gap: replayable promo-post approval

The live `public.review_promo_post(uuid, boolean, text)` function checked for a super-admin, but its update matched the post ID without requiring `status = 'pending'`. Replaying an approval could therefore extend an active subscription by another 15 days each time. This is a confirmed integrity/entitlement defect in a privileged admin RPC.

Prepared source remediation:
- `web/supabase/migrations/20261216120000_make_promo_post_review_transition_idempotent.sql` now performs a conditional `pending`-only state transition and exits unless a row was actually transitioned; subscription extension is performed only after the successful transition.
- `web/supabase/tests/security-definer-rpc-boundaries.test.sql` now has five additional assertions for anonymous EXECUTE denial, authenticated wrapper availability, pending-only transition, no-row exit, and the subscription extension ordering (plan changed from 33 to 38).

This is a **prepared migration**, not a live database fix: neither primary nor QA has received it, and the pgTAP assertions have not run. Do not describe the production replay risk as closed until isolated QA migration + pgTAP + concurrent/replay test pass, then separately approved production migration.

### Other live direct-RPC gaps remain staged

The live definitions still need the existing reviewed migration chain before release:
- `start_chat(uuid,text)`: published parent check is present, but the live function lacks the three synthetic QA/demo slug exclusions.
- `request_promo_post(uuid,text,text)`: owner and pending/approved checks exist, but the live function does not enforce the published/non-QA parent boundary.
- `reply_to_review(uuid,text)`: the live function checks caller and ownership, but lacks approved-status, no-existing-reply, and published/non-QA checks. The current application server action separately enforces these checks and uses a compare-and-set update; the direct RPC remains the weaker path.
- `accept_partner_invitation(uuid)` and `reject_partner_invitation(uuid)`: row-lock and pending-state transition hardening exists in the staged `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`, but is not applied to the primary project.

The five anonymous RPCs reviewed above are not being blanket-revoked because their intended browser use and bounded public data were confirmed; no broad permission change was made.

### Read-only data snapshot

A separate aggregate-only inspection on 16 December found zero currently pending promo posts, zero currently approved promo posts, and therefore no business with multiple approved promo posts in the present data. Three active business subscriptions exist. This does **not** prove the historical replay path was never used; there are no approved promo-post rows in the current snapshot from which to infer such a history.

The same aggregate check found zero customer-location rows outside latitude/longitude bounds and zero rows with a null coordinate. The missing database range constraints remain a defense-in-depth follow-up, not evidence of currently malformed coordinates.

### Private-schema API exposure requires confirmation

The read-only catalog also found `USAGE` on schema `private` granted to both `anon` and `authenticated`. `authenticated` has EXECUTE on `private.has_role(uuid,app_role)`, `private.is_admin(uuid)`, and `private.has_business_permission(uuid,text,uuid)`; these SECURITY DEFINER helpers accept caller-supplied target IDs and return boolean role/permission results. `anon` has no EXECUTE on these three functions. The current project metadata available to this audit does not expose the PostgREST exposed-schema allowlist, so it is **not established** that these helpers are reachable over the Data API. Confirm that `private` is excluded from exposed schemas before release; if it is exposed, revoke browser EXECUTE or add explicit caller-scope guards, preserving required policy/function call paths. No ACL was changed.

### Lower-priority follow-ups

- `admin_get_profiles()` is super-admin guarded but returns an unpaginated profile set; add bounded pagination before platform scale.
- `save_customer_location(...)` is self-bound to `auth.uid()`; the live database function does not itself validate latitude/longitude ranges. Add database checks and input-range tests as a data-integrity follow-up.
- `cleanup_old_locations()` is not executable by anon/authenticated roles; the reviewed call path invokes it internally from the self-authenticated location-save function.

### CI for the prepared replay guard

- Intermediate source SHA before the 365-day merchant report bound: `e3e30847e66ea2ae4f29f6547c28050a5f90c92c`.
- Quality Gate: **PASS** — TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture safety, 147 test files / 859 tests, production npm audit (0 vulnerabilities), Knip and jscpd: https://github.com/NExB7R/EAH/actions/runs/49779145715
- CodeQL: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49779145749
- Invariants: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49779145669
- Context Map: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49779145817
- The public UI did not change after its preceding 23/23 smoke pass; the new commits add only database migration/test source.
- The RLS job remains **SKIPPED** for actual database work: QA CLI/Postgres/pgTAP setup, migration application, RLS/admin tests and comprehensive audit all skipped under the missing dedicated QA database guard.

## 12. Release decision — still NO-GO

**Do not add the first real activity, upload real business media, enable Vercel Preview or launch production yet.** Code CI is green; the release-blocking database baseline, QA policy tests, direct-RPC migration chain, promo replay migration, and business-media uniqueness/concurrency proof remain unapplied/unverified. No production SQL, user, activity, subscription, order, image, hosting, deployment or billing state was changed in this review.


### Merchant report range bound

The authenticated `merchant_business_report(uuid,integer)` RPC accepted an unbounded positive `p_days` value while scanning page views, sessions, referrers, devices and ad events. A caller who owns an activity could request an unnecessarily large historical window. A follow-up migration, `web/supabase/migrations/20261216121000_bound_merchant_business_report_period.sql`, clamps the requested period to 1–365 days, matching `merchant_business_analytics`. One additional pgTAP assertion was added (security-definer test plan 39). This is source-only and remains unapplied/unexecuted pending QA baseline setup.


### Final validation after both database guard migrations — 16 December 2026

- Latest code/test SHA: `cb6753d1e2951c9a1ac09cbe58fa4efee911ae0f`; subsequent commits update documentation only.
- Quality Gate: **PASS** — TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture safety, **147 test files / 859 tests**, production and full-tree npm audit (**0 vulnerabilities**), Knip and jscpd: https://github.com/NExB7R/EAH/actions/runs/49779991143
- CodeQL: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49779991277
- Invariants: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49779991141
- Context Map: **PASS**: https://github.com/NExB7R/EAH/actions/runs/49779991239
- The public UI smoke suite remains **23/23 PASS** from the immediately preceding application-source SHA; changes since that run are database migration/test source and documentation only.
- RLS/pgTAP: **SKIPPED, not passed**. The latest run skipped QA Supabase CLI, PostgreSQL, pgTAP, migration apply, RLS/admin regression tests and comprehensive RLS audit because the dedicated QA project still lacks its baseline/configuration.
- No database migrations or pgTAP tests were executed. The promo approval idempotency and merchant report range migrations remain staged source only.
