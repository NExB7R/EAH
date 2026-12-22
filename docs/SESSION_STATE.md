# EAH — Canonical Session State

> **The only current operational status snapshot.** Refresh this file whenever verified status, evidence, blockers, hosting, database, ownership or the next safe action changes. Do not create parallel session summaries.

**Snapshot date:** 22 December 2026  
**Snapshot basis:** GitHub main `00cd035f66914c60af5a3328802f6bbc266c35f0` (latest source commit at this refresh). The owner last confirmed local `main` clean and aligned at `8515df03e1009ef5a7051505c39928707c06352c`; GitHub main is 24 commits ahead / 0 behind that local checkpoint. The previous UI source checkpoint `b06fa333` passed Quality Gate and 24/24 public UI Smoke; the latest CSS-cascade correction is under fresh CI on `00cd035f` (Invariants, Context Map and full-history secret scan passed; Quality Gate, CodeQL and public UI Smoke are still running).  
**Release decision:** **NO-GO** — no first real activity, Production migration, public launch or successful Vercel Preview. One manual Preview attempt failed closed; see the hosting section.

The current repository HEAD is dynamic. Start with node scripts/session-start.mjs; never assume this snapshot SHA remains current.

## 1. Product and working contract

EAH is a pre-launch Egyptian local discovery and marketing platform, starting from Shebin El-Qanater and nearby villages. It is Arabic-first, RTL, mobile-first and covers local activities beyond restaurants.

The only registered user roles and display names are:

| Display name | Stored role |
|---|---|
| الأدمن | super_admin |
| البايع | merchant |
| المشتري | customer |

A visitor is an access state, not a fourth role. Activity ownership, account standing, verification, subscription, publication and order eligibility are separate facts. Admin-created activities may be ownerless; linking an existing account is optional.

## 2. Latest verified source and CI snapshot

**Remote main at verification:** `00cd035f66914c60af5a3328802f6bbc266c35f0`; the owner-provided local checkout last matched `8515df03e1009ef5a7051505c39928707c06352c`. The live local HEAD reported by `node scripts/session-start.mjs` always takes precedence.  
**Latest source/tooling checkpoint:** `00cd035f66914c60af5a3328802f6bbc266c35f0` (mobile moderation tab CSS cascade correction). **Latest session-bootstrap implementation/test checkpoint:** `159d59ea5429c1912405dd82bfc1fc1e94590809`; those two bootstrap files are intentionally excluded from the freshness comparison so the checker does not make itself stale.  
**Latest application/UI runtime checkpoint verified:** `b06fa33346e6efed251e3950431af6f221a0f2f7`. Quality Gate passed 149/149 test files and 871/871 unit tests; the no-database public responsive smoke passed 24/24. The subsequent mobile list/tab refinement (`d31dcc09`) and its cascade correction (`00cd035f`) await their own full verification; protected authenticated admin rendering/interactions remain unverified.  
**Latest continuity / SQL-test tooling checkpoint:** `d2272f699144e7563e3cab71a32e8fc915514090`.
**Mobile admin list/workspace follow-up — 22 December:** commits `d31dcc091ceb095cbed445efb96bef4cc7857a45` and `00cd035f66914c60af5a3328802f6bbc266c35f0` refine mobile filters/tabs on admin activities, moderation, notifications, orders, subscriptions and users; `00cd` adds the missing display:grid declaration for moderation section tabs. On latest `00cd`, Context Map, Invariants and Full Git History Secret Scan succeeded; Quality Gate [50960747412](https://github.com/NExB7R/EAH/actions/runs/50960747412), CodeQL [50960747364](https://github.com/NExB7R/EAH/actions/runs/50960747364), and Public UI Smoke [50960747427](https://github.com/NExB7R/EAH/actions/runs/50960747427) are still in progress. Review item: moderation.module.css shares the generic `.tabs` selector between the three section tabs and four status filters; the new 3-column mobile rule reaches both, so scope the rule before accepting the filter layout. Keep `b06fa333` as the last fully verified UI runtime checkpoint until the latest checks finish.

**Mobile-admin UI refinements — 22 December:** commits `0e140586ccf7fa4c3ed027d177dbd948ee984c83`, `d1cb953a71eaf1e35ce326f1ceb68034005a221e`, `2cc0b9ede0ba9d730ac3e500373cf5314b0605cd`, `977d2ddd9937bc6db33a1643ab7a20d03e1a990c`, and `b06fa33346e6efed251e3950431af6f221a0f2f7` add mobile admin Home/Activities/Users/Orders shortcuts, import the existing Users icon, prevent wizard action/dock overlap, surface quick-control groups across phone/tablet widths, and normalize admin touch form controls. The first UI commit's Quality Gate caught a missing `UserIcon` import; the follow-up added the existing export and the latest full suite passed. On source `b06fa333`, Quality Gate [50959215341](https://github.com/NExB7R/EAH/actions/runs/50959215341) succeeded (149/149 files, 871/871 tests; webpack, TypeScript, ESLint, changed-file Prettier, Stylelint, QA/static SQL guards, production npm audit 0 vulnerabilities, Knip and jscpd); Public UI Smoke [50959215250](https://github.com/NExB7R/EAH/actions/runs/50959215250) succeeded (24/24 public no-database Playwright tests); CodeQL [50959215394](https://github.com/NExB7R/EAH/actions/runs/50959215394), Invariants [50959215295](https://github.com/NExB7R/EAH/actions/runs/50959215295), Context Map [50959215285](https://github.com/NExB7R/EAH/actions/runs/50959215285), and Full Git History Secret Scan [50959215455](https://github.com/NExB7R/EAH/actions/runs/50959215455) succeeded. These smoke tests do not sign in as an admin; authenticated admin role flows remain unverified. The full dependency-tree audit still reports two informational High findings; full-repository Prettier baseline retains legacy debt while changed-file Prettier passed. RLS/pgTAP remains SKIPPED and the companion database security job records NOT RUN because the QA schema is empty.



**Latest mobile-admin follow-up — 22 December 2026:** source commit `d31dcc091ceb095cbed445efb96bef4cc7857a45` refines mobile admin filters/cards. A final CSS cascade review found that `moderation.module.css` had a later base `.tabs { display:flex }` declaration which meant the new mobile `grid-template-columns` alone did not activate grid layout. Commit `00cd035f66914c60af5a3328802f6bbc266c35f0` explicitly restores `display:grid` in the max-640px override. On that exact SHA, Invariants, Context Map and Full Git History Secret Scan succeeded; Quality Gate, CodeQL and Public UI Smoke were still running at this snapshot. The database-security companion job explicitly reports NOT RUN and RLS/pgTAP remains SKIPPED because QA has no EAH application schema. Style/build/runtime/admin-visual verification is not yet claimed.

### Application/UI verification — exact source SHA 126f07e

| Gate | Run | Result |
|---|---:|---|
| Quality Gate | [50823566490](https://github.com/NExB7R/EAH/actions/runs/50823566490) | **SUCCESS** — 149/149 test files, **871/871 unit tests**; TypeScript, ESLint, changed/full Prettier, Stylelint, Webpack production build, QA fixture/database-target guards, read-only SQL scanners and RLS-test inventory, Knip, jscpd; production npm audit: **0 vulnerabilities** |
| Public UI Smoke (no DB) | [50823566471](https://github.com/NExB7R/EAH/actions/runs/50823566471) | **SUCCESS — 24/24** Playwright tests, 320/360/390/430/768/1280px, 44px touch targets, 11px readable labels, no horizontal overflow, public routes and PWA checks without Supabase |
| CodeQL | [50823566698](https://github.com/NExB7R/EAH/actions/runs/50823566698) | **SUCCESS** |
| Invariants | [50823566474](https://github.com/NExB7R/EAH/actions/runs/50823566474) | **SUCCESS** |
| Context Map | [50823566416](https://github.com/NExB7R/EAH/actions/runs/50823566416) | **SUCCESS** |
| Full Git History Secret Scan | [50823566581](https://github.com/NExB7R/EAH/actions/runs/50823566581) | **SUCCESS** |

This source checkpoint includes the seasonal UI/admin polish: all seven campaign eyebrows are Arabic, seasonal colors/surfaces stay within the established EAH purple/gold token system, admin season option labels and quick-group headings meet the readability minimum, and the automatic-mode indicator uses the primary brand color rather than the success color. Seasonal engine tests now cover all seven manual overrides, inclusive start/end boundaries, all seven super-admin preview IDs, refusal for customer/merchant/null roles and invalid IDs, plus Arabic-only campaign copy and approved palette colors.

The responsive browser tests run in a no-database environment. Expected missing-auth/Supabase-fetch errors in that isolated harness are not a live Auth/RLS test; the assertions verify public UI fallback and responsive behavior. No owner phone, real device, fake account or persisted QA record was required.

### Session continuity / bootstrap verification

`scripts/session-start.mjs` compares the recorded `Latest source/tooling checkpoint` with the latest non-documentation source commit already present locally. It also accepts the prior `Latest application/UI source checkpoint` and legacy `Latest application/UI code` labels for backwards compatibility. The runtime UI checkpoint is recorded separately and must not be inferred from this tooling comparison. It reports CURRENT, STALE, CHECK REQUIRED or UNAVAILABLE. The warning is read-only and non-blocking; it does not fetch, alter refs, read environment files, access providers or fail `--check`. Documentation-only commits and the bootstrap implementation/test files themselves are excluded from the source-change comparison.

**Owner terminal finding on 22 December:** local checkout `41e29fb5d46ac7feec9a1cd84df1e549e188fecb` initially printed UNAVAILABLE because the parser accepted only the legacy label while this file used `Latest application/UI source checkpoint`. The parser and test fixture were corrected; after the two code/test commits the remaining changes were documentation only.

**Freshness-label reconciliation — 22 December:** after the owner fast-forwarded to `63e14b5`, the bootstrap correctly found `d2272f6` as the latest non-documentation source commit in its comparison scope (RLS scanner/catalog-test tooling); the recorded `126f07e` is the separate UI runtime checkpoint. The canonical `Latest source/tooling checkpoint` is therefore `d2272f6`, while `159d59e` records the bootstrap parser/test implementation and is deliberately excluded from its own freshness calculation. The parser accepts the canonical label plus both previous UI labels, and regression tests cover all three formats. This removes the semantic mismatch without hiding any application or SQL tooling source commit.

**Freshness parser and follow-up verification — 22 December:** the bootstrap parser now reads the canonical source/tooling label while preserving compatibility with both older UI checkpoint labels. Parser commit 9ef5a78 passed Quality Gate [50954181540](https://github.com/NExB7R/EAH/actions/runs/50954181540), CodeQL [50954181517](https://github.com/NExB7R/EAH/actions/runs/50954181517), Invariants [50954181471](https://github.com/NExB7R/EAH/actions/runs/50954181471) and Context Map [50954181431](https://github.com/NExB7R/EAH/actions/runs/50954181431). Regression-test commit 159d59e passed Quality Gate [50954189632](https://github.com/NExB7R/EAH/actions/runs/50954189632) (**149 test files / 871 unit tests**), CodeQL [50954189522](https://github.com/NExB7R/EAH/actions/runs/50954189522), Invariants [50954189529](https://github.com/NExB7R/EAH/actions/runs/50954189529), Context Map [50954189490](https://github.com/NExB7R/EAH/actions/runs/50954189490), and Full Git History Secret Scan [50954189506](https://github.com/NExB7R/EAH/actions/runs/50954189506). The database security job explicitly reported **NOT RUN** and RLS/pgTAP remained **SKIPPED**. The first history scan on 9ef5a78 was cancelled by the immediately following push; the replacement scan and a scan on documentation head both succeeded.

| Gate | SHA covered | Run | Result |
|---|---|---:|---|
| Invariants + bootstrap regression tests | 53b5e25 | [50939859363](https://github.com/NExB7R/EAH/actions/runs/50939859363) | **SUCCESS** — 8 Node tests including canonical source-checkpoint and legacy-heading compatibility |
| Quality Gate | 53b5e25 | [50939859187](https://github.com/NExB7R/EAH/actions/runs/50939859187) | **SUCCESS** — 149/149 test files, 871/871 tests; TypeScript, ESLint, Prettier, Stylelint, Webpack, QA/static SQL guards, production audit (0 vulnerabilities), Knip and jscpd |
| CodeQL | 53b5e25 | [50939859131](https://github.com/NExB7R/EAH/actions/runs/50939859131) | **SUCCESS** |
| Context Map | 53b5e25 | [50939859099](https://github.com/NExB7R/EAH/actions/runs/50939859099) | **SUCCESS** |
| Full Git History Secret Scan | 53b5e25 | [50939859206](https://github.com/NExB7R/EAH/actions/runs/50939859206) | **SUCCESS** |

The first bootstrap CI attempts caught and corrected two real issues: parsing the Markdown-bold checkpoint and excluding documentation-only commits from the stale-source count. The 22 December recheck found a separate label mismatch and added compatibility coverage for both canonical and legacy headings. No warning was suppressed.

### No-cost RLS catalog assertion guard — source/tooling SHA d2272f6

| Gate | Run | Result |
|---|---:|---|
| Quality Gate | [50948906378](https://github.com/NExB7R/EAH/actions/runs/50948906378) | **SUCCESS** — 149/149 test files, 871/871 tests; 13 SQL scanner unit tests, 27 SQL files scanned read-only, 34-test SQL inventory, Webpack and production npm audit (**0 vulnerabilities**) |
| CodeQL | [50948906348](https://github.com/NExB7R/EAH/actions/runs/50948906348) | **SUCCESS** |
| Invariants | [50948906493](https://github.com/NExB7R/EAH/actions/runs/50948906493) | **SUCCESS** |
| Context Map | [50948906435](https://github.com/NExB7R/EAH/actions/runs/50948906435) | **SUCCESS** |
| Full Git History Secret Scan | [50948906395](https://github.com/NExB7R/EAH/actions/runs/50948906395) | **SUCCESS** |

The catalog suite's 15 repeated identical parent-helper predicates were replaced with independent policy checks; the SQL guard now rejects future duplicate `qual/with_check ILIKE` predicates. This is source-level/catalog verification only. RLS/pgTAP remains **SKIPPED / NOT RUN**.

**Database security was not tested:** the companion database job records **NOT RUN**, and RLS/pgTAP is **SKIPPED**. Source tests, static SQL checks and no-database Playwright do not prove live RLS, grants, RPC boundaries, Auth or Storage behavior.

## 3. Database and data-protection state



- The isolated `eah-qa` Supabase project (ref `qtuiklyvlboazwcgyvoz`) is `ACTIVE_HEALTHY` in `eu-central-1` on PostgreSQL 17.12.0.002. Read-only catalog inspection confirms no application tables in `public` or `private`; the Supabase migration list is empty. The project has not been bootstrapped with the EAH application schema.
- Supabase Issues for QA report all check categories complete with no findings, but explicit `public` and `private` table inspection returns zero application tables and `list_migrations` is empty. This does not prove EAH RLS, grants, RPC boundaries or application behavior; RLS/pgTAP remains skipped.
- QA backup/restore is not verified. No canonical clean-install schema baseline or safe migration chain exists.
- The Git tree inventory contains 196 SQL files: 112 historical files under docs/migrations/, 30 timestamped source migrations, 35 SQL tests and 20 retired fail-closed stubs (19 ancillary QA/rollback/seed files plus one historical profile one-off). The 142 migration-path entries are **not** a clean-install order. Never execute them alphabetically or treat the curated CI list as a full bootstrap.
- All 20 retired SQL stubs have valid END; terminators and raise exceptions. Regression coverage checks eight targeted paths. None was executed; original statements remain in Git history only.
- Production has existing QA/demo-related records that must be preserved during any approved cleanup: 50 activities, 10 offers, 50 contact methods, 3 related subscriptions and 10 audit-log records. Cleanup is not authorized by this status note.
- A fresh read-only Supabase Issues check for Production (22 December, PostgreSQL 17.6.1.166) returned zero Critical findings and complete checks, but open warnings remain: 5 anon-executable SECURITY DEFINER functions, 43 authenticated-executable SECURITY DEFINER functions, 114 multiple-permissive-policy combinations, and leaked-password protection disabled. A separate catalog review confirmed anon/authenticated have USAGE on private; anon can EXECUTE private.is_public_non_qa_business, and authenticated can EXECUTE private.admin_set_business_permission, authorize, has_business_permission, has_role and is_admin. These SECURITY DEFINER helpers include boolean checks accepting explicit user IDs; the permission setter itself checks admin status using auth.uid(). No pgrst.* database-role settings were found, and Supabase docs say custom schemas require explicit Dashboard API → Exposed schemas configuration. The live Dashboard setting is unavailable to the connected tools, so private API exposure and actual RPC reachability remain UNVERIFIED, not confirmed. Inspect the Production Exposed schemas list; do not blanket-revoke helper grants.
- **Confirmed P1 direct business read exposure:** live `businesses_public_select` remains targeted to `anon, authenticated` with only `is_published = true`; both browser roles have selected-column SELECT grants. A read-only count found **50 published QA/demo-prefixed activities**. Source fix `20261211120000_restrict_direct_business_reads_to_public_anon.sql` is not recorded as applied; Production migration ledger ends at `20261211110948`.
- **P2 — server-only reads are blocked by missing grants:** `public.badge_catalog` and `public.standing_events` both have RLS enabled, zero policies, and no SELECT privilege for `anon`, `authenticated` or `service_role`. Current guarded server readers use the service client, so badge catalog and admin standing-history reads cannot succeed against this live ACL. Source migration `20261211113000_grant_server_reads_for_badges_and_standing_events.sql` grants SELECT only to `service_role` and asserts no browser read or service-role DML; it is not applied.
- **P2 — three foreign-key indexes are absent:** `idx_business_subscriptions_approved_by`, `idx_standing_events_admin_id`, and `idx_standing_events_user_id` were not found in the live Production catalog. Additive source migration `20261211114000_index_reviewed_foreign_key_columns.sql` and its three catalog assertions are not applied/run.
- **Production migration delta:** nine later timestamped source migrations are present in Git but absent from the live Production migration history ending at `20261211110948`. They cover the two items above, start-chat/partner transitions, direct business and branch/location read boundaries, promo approval idempotency, bounded merchant reports, chat/message browser-write revocations, and concurrent start-chat idempotency. The separate non-timestamped `docs/migrations/2026-12-02-public-search-definer-hardening.sql` is not part of those nine. Exact scope is recorded in `docs/DATABASE_MIGRATION_LEDGER.md`; this is an inventory, not an execution order.
- **Migration order/source reconciliation — 22 December:** a version-prefix comparison of all 30 current timestamped migration files found 21 IDs in the live 104-record Production ledger and the same nine missing files listed above. Prerequisite `20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` is already applied. The Quality workflow's relevant curated sequence was checked: helper first, then server-only grants, FK indexes, chat/partner guard, public-parent boundary, branch/location helper use, promo/report guards, RPC-only chat writes, and finally concurrent-safe `start_chat`. This documents one existing-schema patch segment, **not** a clean-install bootstrap or permission to apply it.
- **Focused source caller audit — 22 December:** public discovery/detail uses server-side data reads; seller ownership reads are scoped to the current owner; admin activity operations use authorized server clients; reviewed review/activity/tracking/contact paths reject QA/demo slugs. No obvious regular public-page dependency on the broad authenticated public-parent read was found in the reviewed callsites. This is source-only evidence, not exhaustive runtime proof.
- **Test boundary:** the 55 RPC, 14 server-only grant, 3 index and 87 catalog assertions are source-only until run on a bootstrapped QA database. The two row-visibility tests that insert synthetic business/branch/location rows remain **DO NOT EXECUTE**; row-level behavior is unverified. No QA/Production SQL or database test was run during this reconciliation.
- **Confirmed P1 direct chat/message write paths:** `authenticated` still has INSERT/UPDATE privileges on `public.chats` and `public.messages` with permissive participant policies outside the guarded RPC. Source fix `20261216122000_make_chat_writes_rpc_only.sql` remains unapplied. At the snapshot, chats/messages each had 0 rows; this is reachable-path risk, not evidence of prior abuse.
- **Child branch/location visibility recheck — 22 December:** live `business_branches.branches_public_read` and `business_locations.bl_read_public` still rely on a published-parent check without `private.is_public_non_qa_business`; anon also has column-scoped SELECT grants on those tables, although no table-wide SELECT grants exist. Both child tables contain **0 rows**, so no current branch/location data disclosure was confirmed. Source migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` remains unapplied; it adds the non-QA parent predicate and narrows branch owner-write from `PUBLIC` to `authenticated`. Its 12-assertion fixture test is among the seven DML-writing legacy tests and is explicitly **DO NOT EXECUTE**; no substitute live test was run.
- **RLS overlap recheck — 22 December:** a read-only catalog pair comparison found **zero exact duplicate permissive policy definitions** (same table, roles, command, `qual` and `with_check`). The 114 Advisor multiple-permissive-policy warnings therefore must not be treated as 114 duplicate policies; the observed pairs have distinct admin/owner/self/public scopes. Do not drop policies in bulk.
- **Focused SECURITY DEFINER/trigger review — 22 December:** read-only function-body inspection confirmed `business_reviews` content/moderation fields are server-managed for non-admin callers, owner replies are limited to one reply on an approved review, and buyer/seller order updates are constrained by the order-state trigger. `referrals.referred_id` has a live UNIQUE constraint/index. Current `business_reviews`, `order_requests` and `referrals` row counts were each zero. These are definition/catalog findings only; no behavioral RLS/pgTAP test was run.
- **Public-table browser DML/RLS sweep — 22 December:** a catalog-only sweep of public base-table RLS flags, anon/authenticated table/column DML grants and write policies found no browser DML grant on a table with RLS disabled. `business_media` and `business_contact_methods` retain authenticated DML grants but have no live write policies, so direct browser writes remain blocked by RLS; the business-media primary uniqueness index is still absent. `business_partners` has no browser DML grants; `user_roles` is SELECT-only for authenticated users with super-admin write policies; profile/notification/follow/preference access is self-scoped; merchant order settings are owner/admin-scoped; review and order triggers constrain protected fields and transitions. These are catalog/definition observations only, not behavioral RLS proof. The P1 direct business-read and chats/messages direct-write gaps remain open.
- **Further live RPC drift:** `start_chat` lacks QA-prefix and concurrency guards; `request_promo_post` lacks a published/non-QA parent guard; `reply_to_review` lacks approved/single-reply/parent constraints; `review_promo_post` can replay subscription extension; accept/reject partner invitations lack row locks; `merchant_business_report` has no upper period bound. Matching source migrations exist but are not recorded in Production.
- **Business media hardening:** `public.business_media` had 0 rows; `authenticated` still has INSERT/UPDATE/DELETE table grants, while the live policy inventory contained only owner/public SELECT policies. The partial unique index `business_media_one_published_primary_per_business` is absent. Treat this as a defense-in-depth/consistency gap; RLS write-policy behavior was not runtime-tested and no grant/index change was applied.
- **Business media:** 0 rows; authenticated still has INSERT/UPDATE/DELETE grants and the canonical partial unique primary-media index is absent. RLS currently exposes only read policies; retain as a hardening item pending QA and reviewed reconciliation.
- No application rows existed in chats, messages, promo_posts or business_reviews at the check; that does not make their write paths safe. No database or API changes were performed.
- No QA or Production DDL/DML, migrations, cleanup, backup, restore, seed, test account or Storage upload has been performed in this verification.

## 4. Security review and pull request state

- PR [#72](https://github.com/NExB7R/EAH/pull/72) remains **open and Draft**. Its head is `fb7a97ebe8ecb241a91c27f15d6d54dbeef3b14b`. Against main `2052071`, it is **144 commits ahead and 256 commits behind** (diverged; merge base `a38d9a729ce87110459d5837b90af3f8a46ed893`). It contains staged security migrations but must be reconciled and validated as a whole on isolated QA; do not merge or cherry-pick blindly.
- PR [#73](https://github.com/NExB7R/EAH/pull/73) remains an open grouped dependency update for 12 packages in `web/package.json` and `web/package-lock.json`; head `51d2f8b3`. Against main `2052071`, it is **1 commit ahead / 240 behind** (diverged; merge base `9b137b6a`). Do not merge from `mergeable=clean` alone; require a fresh base and complete validation.
- Dependabot PRs #74/#75/#76 were closed because all three CodeQL actions were updated to the same patched SHA in main and the CodeQL scan succeeded. No live Production security remediation is authorized by the existence of source migrations. First prove recovery, establish QA schema lineage, apply reviewed changes to isolated QA and execute RLS/pgTAP.

## 5. Hosting and release restrictions

- Owner direction on 22 December: complete all possible source, documentation, security-review and no-cost validation work first; defer paid subscriptions/credits/hosting changes to the final launch stage. No purchase, upgrade, auto-recharge or paid QA resource is authorized by that direction alone.
- The 22 December Vercel recheck confirms team `EAH` / `eah-74a0` remains on **Hobby**, project `eah` uses Next.js / Node 24.x, project API reports `live=false`, and SSO protection is enabled (`all_except_custom_domains`). The latest old READY Production artifact remains from 14 November 2026, source `main`, SHA `62e152d3a1d834416a4a307a279a9403298fb18f`; it is not current main.
- One owner-requested manual Preview attempt was created for main SHA `63e14b5c894db7842069074ba280361871960879`: deployment `dpl_J2NPHp7iXMPSMPNETHB7xFXnWSgk`, dashboard environment Preview, build duration 19 seconds, final state **ERROR**. The build failed closed at `assertVercelPreviewServiceRoleKeyIsConfigured` because the Preview-only `SUPABASE_SERVICE_ROLE_KEY` is absent. This is not a successful deployment or visual QA pass. Build details: https://vercel.com/eah-74a0/eah/J2NPHp7iXMPSMPNETHB7xFXnWSgk.
- Preview metadata contains the isolated QA Supabase URL, publishable key and `EAH_QA_ALLOWED_PROJECT_REF=qtuiklyvlboazwcgyvoz`, but no QA-only Service Role key. No secret was decrypted, copied, added or changed. Never reuse the Production Service Role key in Preview or Development.
- Read-only Supabase inspection on 22 December confirms QA project `eah-qa` is `ACTIVE_HEALTHY`, but `public` contains **0 application tables** and the migration ledger has **0 entries**. There is no verified QA backup/restore or canonical empty-database schema baseline. Do not add the QA Service Role key or retry Preview until those prerequisites are complete.
- The generated branch address `eah-git-main-eah-74a0.vercel.app` appeared in both failed Preview and historical Production deployment metadata. Because `main` has been used as the Production source, treat this alias as **routing-ambiguous**, not as the approved stable Preview link. Vercel documents branch URLs as following the latest deployment for that branch, but branch/domain assignment must be verified after a successful authorized Preview before circulation.
- Repository deployment locks remain: `web/vercel.json` has Git deployments disabled and `github.enabled=false`; `netlify.toml` continues to lock Production and Deploy Preview. Keep these locks; no automatic deployment should be enabled merely to obtain a preview.
- Vercel Terms restrict Hobby to personal/non-commercial use. EAH's planned ads and paid packages require written Vercel permission for this exact usage or an owner-approved commercially eligible plan before further EAH Preview use. No upgrade, billing change or credit purchase occurred.
- One Preview build attempt was made. No Vercel Production deployment/promotion, Netlify deployment, database write/migration/cleanup, environment-secret edit, alias/custom-domain/DNS change or other hosting-setting change occurred.

## 6. Repository collaboration state

- GitHub reports the repository is **Public** and main is **not protected**. Treat visibility and branch protection as owner decisions; do not change either silently.
- Work directly on main for routine tasks, per AGENTS.md. Do not create routine feature branches or multiple concurrent writers.
- **Owner local sync — verified 22 December:** local `main` was clean at `8515df03e1009ef5a7051505c39928707c06352c`, exactly matching `origin/main` (0 ahead / 0 behind); `session-start --check` reported CURRENT. GitHub main is 26 commits ahead / 0 behind at this snapshot. This state-record commit adds one more documentation-only commit, so the next fast-forward will be 27 commits unless new parallel commits land.
- Local full production builds previously hit SIGILL; prefer GitHub Actions for heavyweight validation and run focused local checks only.

## 7. Ordered next work

1. **Owner sync:** last confirmed local `main` is clean at `8515df03`; GitHub main was `2052071a2c376b7bbdaa9dc8eebdab79dc815cc4` and 26 commits ahead / 0 behind immediately before this state update. This update adds one documentation-only commit; expected fast-forward is 27 commits. Run `git fetch origin --prune`, `git pull --ff-only origin main`, `node scripts/session-start.mjs --check`, `git status -sb`, and `git log -1 --oneline`. Do not run a Vercel build or add secrets.
2. **Authenticated admin visual QA:** source and CI are verified and public responsive smoke passed, but the current smoke does not sign in or exercise protected admin routes. Keep the role-specific visual journey OPEN until a secure, owner-authorized existing admin session can be tested on an isolated QA-ready environment. Do not create a fake/disposable Auth account or synthetic app data.
3. **QA recovery and clean-install baseline:** the nine-file Production source delta and the relevant existing-schema CI order are now reconciled in `docs/DATABASE_MIGRATION_LEDGER.md`; source callers and test exclusions are documented. Keep every migration source-only. First establish a private QA backup/restore, reconcile all 142 migration-path files plus the separate hardening patch into a reproducible schema baseline, then obtain exact owner approval before any QA DDL. Run only the read-only/catalog tests on that baseline; do not run the two synthetic-row behavioural tests. Production remediation remains a separate later approval.
4. **Seasonal admin and preview wiring:** the saved `seasonal_edition_mode` is ignored by the public home resolver; admin links emit `?season=` while the page accepts `campaignPreview`; and session lookup is currently limited to Ramadan/Eid al-Fitr although seven previews are offered. Obtain the specific owner approval required by `SACRED.md` before editing protected `web/app/page.tsx`. Then correct the links, connect a narrow typed settings accessor, support all seven IDs through a verified `super_admin` session, and test role/override/cache/fallback behavior. Full evidence is in `docs/SEASONAL_EDITION_2027.md` and `docs/ERROR_REGISTER.md`.
5. **Design modernization:** the shared page header, section navigation, section-title foundation and mobile dock have been refined. Quality Gate passed 149/149 files and 871/871 unit tests, and Public UI Smoke passed 24/24 on the latest UI source checkpoint; this is not a full route-by-route redesign or authenticated role-flow sign-off. Continue bounded page-family work (public discovery, activity details, buyer, seller and admin), preserving SACRED files and adding automated responsive/accessibility evidence before each completion claim.
6. Establish a private, encrypted QA backup path and complete a verified restore drill.
7. Reconcile a reproducible clean-install schema baseline and migration lineage.
8. Apply reviewed migrations to isolated QA only and execute real RLS/pgTAP and catalog tests.
9. Review Production remediation and the exact QA-data cleanup separately, each with a recovery plan and explicit approval.
10. Resolve commercial hosting eligibility and QA-only Preview credentials; only then run an authorized private Preview.
11. Complete functional/visual role journeys, add the first real activity only after all gates pass, and make a separate launch decision.

## 8. Mandatory stop conditions

Never:
- create disposable Auth accounts or synthetic persisted activities, offers, orders, uploads or fixture batches;
- use the connected Production EAH project as QA, run random SQL, execute retired SQL files or delete existing QA/demo records;
- apply migrations, change RLS/grants/auth, expose private fields or perform destructive recovery without the exact approval and verified recovery path;
- reveal environment values, provider keys, cookies or credentials;
- change plans/billing, secrets, domains/DNS, hosting settings or deploy without separate explicit authorization;
- call a skipped, stale, source-only or static check a runtime/database pass.

## 9. Source-of-truth map

| Subject | Canonical reference |
|---|---|
| Operational state and next action | docs/SESSION_STATE.md |
| Rules, approvals and collaboration | AGENTS.md |
| Product and roles | docs/PRODUCT_SPEC.md, docs/ROLES_MATRIX.md |
| Security and database boundaries | docs/SECURITY.md, docs/DATABASE_RULES.md, docs/DATABASE_MIGRATION_LEDGER.md |
| Architecture and generated inventory | docs/ARCHITECTURE.md, docs/CONTEXT_MAP.md |
| Design and protected brand | docs/DESIGN_SYSTEM.md, docs/DESIGN_TOKENS.md, docs/SACRED.md |
| Test truth and QA constraints | docs/QUALITY_GATES.md, docs/TEST_ENVIRONMENT.md, docs/qa/README.md |
| Chronological decisions/evidence | docs/DEVLOG.md, docs/ERROR_REGISTER.md, docs/HANDOFF.md, docs/PROGRESS.md |
| Provider and release policy | docs/PALESTINE_POLICY.md, docs/operations/HOSTING_POLICY.md, docs/LAUNCH_CHECKLIST.md |
