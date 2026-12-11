# EAH — Live database, repository and hosting audit

**Audit date:** 9 December 2026  
**Purpose:** Establish the actual pre-launch state after the latest project-editing session. This is a read-only audit record, not approval to deploy or mutate Supabase.

> **Superseded operational note — read-only follow-up 11 December 2026:** This file remains the 9 December historical snapshot. Current live evidence differs in key places: `search_businesses` now excludes the three QA/demo prefixes and an anon call returned zero QA rows; `profiles_authenticated_read` is absent and `profiles_self_read` limits SELECT to `auth.uid() = id`; however, direct column-scoped reads of `businesses.slug` still returned all 50 published `qa-test-*` rows for both anon and an authenticated non-owner. A corrective anon-only policy migration and pgTAP coverage are staged in Git/CI but not applied. The primary EAH database is categorically forbidden as a QA target; no dedicated QA project is configured. See current evidence in `docs/HANDOFF.md`, `docs/SECURITY.md`, `docs/ERROR_REGISTER.md` and `docs/PROGRESS.md`. Do not use unresolved statements below as current verification without rechecking those records.

## Executive status

- EAH remains **pre-launch**. The platform is not open to public customers or sellers.
- `main` is the only application source branch. One orphaned Dependabot branch remains (`dependabot/npm_and_yarn/web/testing-library/jest-dom-8.0.0`); it is 1 commit ahead and 1,485 behind, has no open PR, and was not merged or deleted because its dependency snapshot is stale. The owner confirmed the local working tree was clean and matched `origin/main` at baseline commit `0d606fc733c545a9cada42b4a16c1a6d2fb454ba`.
- Two follow-up SQL source/test commits were subsequently added to `main`: `5a49ee77` and `3e7988df`. The owner’s local checkout is therefore behind and must pull before any local work or push.
- On baseline `0d606fc`, Quality Gate, CodeQL, Invariants and Context Map all completed successfully. Vercel's external status was `failure` with the account-deployment-blocked help target; it is not evidence of a TypeScript or Next.js build failure.
- The new SQL source/test changes are committed but were not applied to Supabase. CI evidence: [Quality Gate 48383740460](https://github.com/NExB7R/EAH/actions/runs/48383740460), [CodeQL 48383740401](https://github.com/NExB7R/EAH/actions/runs/48383740401), [Invariants 48383740446](https://github.com/NExB7R/EAH/actions/runs/48383740446), [Context Map 48383740299](https://github.com/NExB7R/EAH/actions/runs/48383740299). On `3e7988df`, Quality Gate, CodeQL, Invariants and Context Map all passed. The RLS job completed by intentionally skipping Supabase CLI setup, pgTAP, migrations, regression tests and RLS audit because no dedicated non-production database was configured. This is not an RLS pass.
- No Production deploy, promotion, alias, DNS change, Vercel setting change, Netlify dashboard change, database write, migration application, seed, cleanup, Storage write, Auth write or secret change was performed in this audit.

## Verified repository and hosting state

### Git and CI

The owner ran:

```text
## main...origin/main
0d606fc7 (HEAD -> main, origin/main, origin/HEAD) revert(netlify): restore production lock after accidental unlock
```

This proved the local tree was clean and synchronized at that point. The audit then added the following reviewed repository changes directly to `main`:

- `5a49ee77` — disable the stale legacy ad-serving RPC through the staged database hardening migration.
- `3e7988df` — add a pgTAP assertion for that RPC lockdown and raise the test plan from 85 to 86 assertions.

Do not push from the old local checkout until it has pulled the latest `main`.

Latest observed baseline workflow results on `0d606fc`:

| Workflow | Result |
|---|---|
| Quality Gate | Success |
| CodeQL | Success |
| Invariants | Success |
| Context Map | Success |
| Vercel external deployment check | Failure — account-level deployment block |

For the follow-up SQL commits, the latest observed CI state at the time of this record was:
- On `3e7988df`: Invariants and Context Map passed; Quality Gate and CodeQL were still running.
- The RLS/pgTAP job must be inspected independently. When `SUPABASE_DB_URL` is absent it intentionally skips database work; that is **SKIPPED, not PASSED**.

### Hosting guardrails

Source configuration confirms:
- `web/vercel.json` has Git deployments disabled and the GitHub deployment integration flag disabled.
- Root `netlify.toml` skips the `production` and `deploy-preview` contexts and allows the branch-deploy context to build the app.
- Netlify's configured canonical URL for the main branch preview is `https://main--eah-app.netlify.app`.
- The Netlify Next.js plugin is configured for branch deploys.

The repository files do not prove the current Netlify dashboard state, Private visibility, selected branch allowlist, or whether a successful Branch Deploy exists. An external browser fetch of the expected `main--eah-app.netlify.app` URL was not accessible in this session; this is not proof that the preview is absent, only that runtime/browser QA could not be confirmed. No dashboard change or deploy was attempted. Keep Production locked, previews private, `main` as the only intended Branch Deploy, and do not press Publish. Vercel's 15 December pause ending is a review point, not permission to deploy or migrate.

## Supabase live audit — read-only

Project:
- Name: `EAH`
- Project ref: `npmpiivmdksdirrumbmt`
- Region: `eu-central-1`
- PostgreSQL: 17.6.1.166
- Project status: `ACTIVE_HEALTHY`

### Protections verified live

Catalog inspection confirmed the following changes are present in the live database:

| Area | Live evidence | Status |
|---|---|---|
| Ad insertion | `ads_insert` requires activity ownership, pending state, no rejection reason, and `user_roles.role = merchant`, with an admin bypass | Verified |
| Profile reads | `profiles_self_read` uses `auth.uid() = id`; broad `profiles_authenticated_read` is absent | Verified |
| Order insertion | `order_requests_customer_insert` requires non-null `customer_profile_id = auth.uid()` | Verified |
| Business internal columns | The nine reviewed internal columns have no SELECT privilege for `anon` or `authenticated` | Verified |
| Personal activity feed | `activities_select_self` limits SELECT to the caller's `user_id` | Verified |
| Core RLS | RLS remains enabled on `profiles`, `businesses`, `business_activities` and `order_requests` | Verified; policy-level review is still required |

These were read-only catalog/privilege checks. pgTAP and full cross-role runtime tests were not executed.

### Confirmed unresolved public QA exposure

The live database still exposes historical QA rows through public database surfaces:

- `public.businesses` contains 50 published rows; all 50 have the historical `qa-test-*` prefix.
- `public.offers` contains 10 published rows; all 10 belong to those QA businesses.
- A direct call to `public.search_businesses('', NULL, NULL, 'relevance', 100, 0)` returned 50 QA business rows.
- The live `businesses_public_select` policy still allows published rows to both `anon` and `authenticated`, without either QA-prefix exclusion.
- Live public policies for offers, media and branches are not yet tied to the reviewed `is_public_non_qa_business` helper.

This is a **confirmed database/API exposure**, even though the Next.js application filters those rows from its public discovery pages. Hiding rows in the web UI does not secure a directly callable SECURITY DEFINER RPC or PostgREST table policy.

Prepared repository files already contain the intended parent/child/RPC boundary:
1. `docs/migrations/2026-11-20-can-interact-scope-authenticated-user.sql`
2. `docs/migrations/2026-12-02-public-business-qa-boundary.sql`
3. `docs/migrations/2026-12-02-public-child-qa-boundary.sql`
4. `docs/migrations/2026-12-02-public-search-definer-hardening.sql`

The RPC hardening migration now also disables the dormant `public.get_active_ad(text,text,uuid,uuid)` SECURITY DEFINER endpoint for API roles. The function has no active application call site in the current source search and references `ad_slots.slot_key` and `cooldown_seconds`, while the live `ad_slots` schema uses `code` and `max_concurrent`. The test file `web/supabase/tests/public-qa-fixture-boundary.test.sql` includes the legacy RPC lockdown and order-settings read-boundary assertions; it now declares 88 assertions.

**None of these pending boundary/hardening SQL changes were applied to the live database.**

### Additional broad authenticated read — merchant order settings

A read-only catalog check found a separate permissive policy on `public.merchant_order_settings`:

- `mos_select_authenticated`: `SELECT TO authenticated USING (true)`.
- The row contains operational seller settings, including `auto_accept`, missed-order counters, `last_missed_at`, `suspended_until` and `suspension_reason`, as well as delivery/availability configuration.
- The live table currently contains **0 rows**. Therefore this is a broad policy exposure with no current row payloads in the table; it is not evidence that personal settings values were read or leaked in this audit.
- Legitimate application access has a narrower path: seller settings pages first resolve the seller's own business and rely on `mos_select_own`; admin business pages first require admin and use the admin predicate; public availability checks and order submission already use a server-only service client. No buyer browser callsite requires the broad policy.

The staged child-boundary migration now drops `mos_select_authenticated` while retaining `mos_select_own`. The pgTAP suite now declares **88 assertions**, including checks that the broad policy is absent and the owner/admin scoped policy remains. This change is Git-only and has **not** been applied to Supabase. The database row count remains unmodified.

### Remaining live SECURITY DEFINER and Auth findings

The live Advisor snapshot returned:
- 14 SECURITY DEFINER functions executable by `anon`.
- 69 SECURITY DEFINER functions executable by `authenticated`.
- 5 functions with mutable `search_path`.
- 149 multiple-permissive-policy performance findings.
- 4 RLS auth-initplan performance findings.
- Leaked Password Protection disabled.
- No critical-severity Advisor finding in this snapshot.

Direct function-definition and privilege checks confirmed:
- `can_interact(uuid)` still accepts an arbitrary UUID for browser roles and can return another account's standing, reason and expiry.
- `expire_standings()` remains executable by `anon` and `authenticated`, mutates profile standing state, and has no fixed search_path.
- `check_trigger_status(text,text)` remains executable by browser roles and exposes trigger metadata.
- `admin_manage_standing(...)` is executable by `anon` at the ACL layer; its body has an admin check, but the staged migration should still restrict the RPC grant.
- `get_active_ad(...)` is a dormant, schema-drifted SECURITY DEFINER endpoint; the source migration now disables API-role execution.

Do not blanket-revoke SECURITY DEFINER grants. Review each function's intended caller and dependencies. The reviewed migration chain and pgTAP tests must be run on an approved non-production target before a separately authorized change to the EAH database.

### Database-test and backup gate

- pgTAP is not installed; `public.plan(integer)` is unavailable.
- The CI RLS job intentionally refuses the EAH primary database and skips when a dedicated non-production `SUPABASE_DB_URL` is absent.
- The local backup route has not produced a verified private backup/manifest.
- The encrypted remote backup workflow is prepared in the repository but has not been run; no encrypted backup artifact is evidenced.
- No Registry DDL, Seeder, Cleanup, pgTAP execution, migration application or database mutation is authorized by the pre-launch fixture workflow alone.

The 9-assertion `can-interact-scope.test.sql` and 86-assertion `public-qa-fixture-boundary.test.sql` must pass on an approved isolated/authorized target before any corresponding mutation or fixture seeding.

## Application ads access correction — 2026-12-09

A direct privilege inspection showed that browser roles intentionally have no table or column privileges on `public.ads`: `anon` and `authenticated` cannot SELECT, INSERT, UPDATE or DELETE; the server's `service_role` can. This is a valid server-only boundary; the application must not compensate by granting browser access.

The application source had nevertheless used browser clients for some seller/admin ad reads and mutations. Those paths were aligned with the existing boundary in code only:

- Public ad serving continues through a server-only service client and validates any linked activity against the public, non-QA business boundary.
- Seller list reads require `requireMerchantBusiness()` and are filtered by exact `business_id` and `owner_profile_id`.
- Seller request/cancel actions require a valid merchant context, re-check `user_roles.role = merchant` and the exact business owner through the service client, and constrain the ad write to that business/user/status.
- Admin list reads and moderation/price writes require `requireAdmin()`; moderation also applies its rate limit before using the service client.
- Session ad-entitlement reads first resolve the authenticated user with `auth.getUser()`, then filter the server-side query by that exact `owner_profile_id`. The user session data module is marked `server-only`.
- Admin user enrichment and CSV export use the existing admin-guarded service-client path.
- Seller/admin ad list reads now distinguish an unavailable/error result from a successful empty list. The seller request form is hidden when the ad history cannot be loaded, preventing duplicate requests that the seller cannot see. Admin counts and slot-capacity summaries are hidden on read failure rather than displaying false zeroes.
- A paused ad can be rescheduled and resumed through the admin form. The server validates the new Cairo-local schedule, compares the previously stored schedule and paused state before updating, and records both previous and new dates in moderation audit metadata. Resuming an expired schedule without a valid extension is rejected.
- Seller schedule cards now display both date and time in Cairo. Public advertiser copy says “المشترين” and distinguishes active configured slots from confirmed date availability. The trend slot description now matches its actual banner location at the top of the trends page.

A Vitest-only alias maps `server-only` to a minimal test stub for jsdom tests. Production Next.js continues to resolve the real `server-only` package. No Supabase table privilege, RLS policy, schema, data, Auth, Storage or secret was changed.

**Runtime limits:** the live ads-related tables currently have zero rows, and no dedicated QA DB is configured. The app access correction is therefore statically and automatically tested, but a live seller/admin request-to-approval runtime journey remains unverified. Atomic slot-capacity reservation for concurrent approvals remains open.

## Verified code quality — current main 2026-12-09

Current code commit: `49b6507b4e9fff33664266357f36e04a29d7b7c6`.

| Gate | Run | Result |
|---|---:|---|
| Quality Gate | [48389096118](https://github.com/NExB7R/EAH/actions/runs/48389096118) | Success |
| CodeQL | [48389095688](https://github.com/NExB7R/EAH/actions/runs/48389095688) | Success |
| Invariants | [48389095717](https://github.com/NExB7R/EAH/actions/runs/48389095717) | Success |
| Context Map | [48389096090](https://github.com/NExB7R/EAH/actions/runs/48389096090) | Success |

Quality Gate details: TypeScript, ESLint, changed-file Prettier, repository-wide Prettier, Stylelint, Webpack build, QA fixture safety, **589 Vitest tests across 102 files**, production npm audit (0 vulnerabilities), Knip and jscpd all passed. The full dependency audit and dry-run audit plan also reported 0 vulnerabilities and 0 planned package changes; no dependency update was applied in this audit.

The RLS job completed operationally but intentionally skipped Supabase CLI setup, PostgreSQL setup, pgTAP enablement, migration application, RLS regression tests and comprehensive RLS audit because no dedicated non-production database was configured. This is **SKIPPED, not PASSED**.

## Advertising inventory — live read-only facts

Four active ad slots are configured:

| Slot | Weekly base price | Concurrent capacity |
|---|---:|---:|
| `home_banner` — بانر الرئيسية | 400 EGP | 3 |
| `home_feed` — إعلان بين الأقسام | 200 EGP | 3 |
| `category_banner` — بانر تصنيف | 300 EGP | 2 |
| `trend_pin` — إعلان ترند | 400 EGP | 1 |

Current row counts were zero for `ads`, `ad_campaigns`, `ad_creatives`, `ad_events`, `ad_stats_daily` and `ad_slot_pricing`. The pricing table has only its base columns and has no review metadata columns. Do not display duration pricing, impression/click analytics, or active ad inventory as available until the real records and runtime paths exist. Existing app documentation describes manual payment confirmation; no online payment integration was established by this audit.

The current app code serves ads from the legacy `ads` table. The separate campaign RPC is stale and must not be treated as the active serving path. Capacity counts in the admin UI are informative; atomic concurrent capacity reservation remains an explicit open engineering task.

## Next work — in safe order

1. Wait for and inspect Quality Gate and CodeQL on the two new SQL source/test commits. Keep the pgTAP result distinctly marked skipped if no QA database is configured.
2. Complete the private encrypted backup setup and verify receipt/decryption/checksum on the owner's trusted machine. Backup coverage excludes managed Auth/Storage and is not PITR.
3. Select an approved QA target or obtain explicit approval for the exact same-project operation after reviewing the backup manifest. Do not infer approval from pre-launch status.
4. Apply and test the reviewed SQL chain on the approved target; require all 97 assertions (9 + 88) and post-migration catalog/RLS review before any production-target operation.
5. Separately review the remaining SECURITY DEFINER functions, leaked-password protection, and performance findings. No blanket grants/revokes.
6. Confirm Netlify dashboard privacy/branch settings and a successful private Branch Deploy before any browser QA. Never publish Production.
7. Resume visual/mobile QA of home, ad placement, activity details, admin and seller journeys using actual screenshots and real-device widths. No E2E journey is considered passed without an execution report.
8. Continue the user's priority order: role/privacy/data isolation → admin-created activity with optional owner, media and publish/search → orders, ads and subscriptions.

## No-write declaration

This audit used catalog, policy, function, grant, schema and row-count reads only. It made no database/schema/policy/GRANT/Storage/Auth change, ran no migration or pgTAP, created or deleted no fixture, and triggered no hosting deployment. Repository changes now include staged legacy ad-RPC hardening, the staged merchant-order-settings SELECT policy removal, matching pgTAP coverage, and documentation. These migrations/tests remain Git-only; their CI RLS job will skip without an isolated database.
