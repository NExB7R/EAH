# EAH — New Session Brief

## Live follow-up audit — 2026-12-11

**Current code SHA checked:** `f47a617a84954b416b6237a00ba11ab593bc1af3`. Quality Gate `48861982533`, CodeQL `48861982620`, Invariants `48861982448` and Context Map `48861982637` have all completed successfully. The RLS job skipped database execution as no dedicated QA database is configured.

- The live public search RPC now excludes `demo-*`, `qa-test-*` and `eah-qa-test-*`; an anon RPC count returned zero historical QA businesses.
- **Confirmed P1 still open:** direct column-scoped reads of `public.businesses.slug` returned all 50 published `qa-test-*` rows to both `anon` and an authenticated non-owner. Table-level SELECT privilege checks alone were misleading because column-level grants exist. The live `businesses_public_select` policy still includes both roles and lacks QA-prefix filters.
- Staged fix: `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql` narrows the public policy to anon only, excludes all three synthetic prefixes and preserves owner/admin policies. Coverage: `business-direct-read-role-boundary.test.sql` (7 assertions), plus 2 direct-read checks in `public-qa-fixture-boundary.test.sql` (95 total). The migration and tests are wired into the RLS CI job, but have **not** been applied or executed because no dedicated non-production QA project is configured.
- Profiles are now self-readable only: live catalog shows `profiles_self_read` with `auth.uid() = id`, no `profiles_authenticated_read`, anon SELECT denied; `registered_account_only_profiles_update` is RESTRICTIVE. The old cross-account raw-profile read finding is fixed in live RLS. Live `merchant_order_settings` has no broad authenticated read policy, only owner/admin scope, and the table is empty.
- The primary EAH database is prohibited as a QA target. No standalone QA project is verified. Do not run Seed/Cleanup/E2E/pgTAP or QA migrations there. No DB mutation, deployment, host setting, Auth/Storage setting or secret change occurred.
- Live data snapshot: 50 historical published `qa-test-*` activities, 10 related published offers, one `super_admin`, no merchant/customer accounts and no Fixture Registry. Historical rows were not changed.
- Other Git-only migrations staged in this review cover server-only reads for badge catalog/standing history, three FK indexes, chat/partner invitation hardening, direct business-read isolation, and branch/location parent visibility. The branch/location tables currently contain zero rows and no exposure was confirmed. The branch owner `ALL` policy is narrowed to authenticated callers while retaining owner/admin checks. All staged changes require isolated QA and separate approval before any primary-database application.
- CI RLS job still skips Supabase CLI, Postgres, pgTAP, migration application, regression tests and comprehensive RLS audit. **SKIPPED is not PASS.** Netlify preview and manifest 401 are not re-verified in a browser; no Production deployment was triggered.

See `docs/HANDOFF.md`, `docs/SECURITY.md`, `docs/ERROR_REGISTER.md` and `docs/PROGRESS.md` for current evidence.

---

## Historical verified code snapshot — 2026-12-09 (superseded by live follow-up above)

- Current code SHA: `49b6507b4e9fff33664266357f36e04a29d7b7c6`.
- Quality Gate [48389096118](https://github.com/NExB7R/EAH/actions/runs/48389096118), CodeQL [48389095688](https://github.com/NExB7R/EAH/actions/runs/48389095688), Invariants [48389095717](https://github.com/NExB7R/EAH/actions/runs/48389095717), and Context Map [48389096090](https://github.com/NExB7R/EAH/actions/runs/48389096090) all passed on the same SHA.
- Quality Gate completed TypeScript, ESLint, changed/repository Prettier, Stylelint, Webpack build, QA fixture safety, **589 Vitest tests in 102 files**, production npm audit (0 vulnerabilities), Knip and jscpd.
- RLS job deliberately skipped Supabase CLI, PostgreSQL, pgTAP, migrations and RLS regression/audit because no dedicated non-production DB is configured. It is **SKIPPED, not PASSED**.
- The live ads table denies browser roles all direct SELECT/INSERT/UPDATE/DELETE privileges. Application ads readers/writers now use guarded server-only service access; seller operations re-check merchant role and exact ownership, admin operations require admin, and session entitlements are bound to the authenticated user's owner_profile_id. No database GRANT/RLS/schema/data change was made.
- Seller/admin ad list failures are no longer shown as empty lists/zero counts; new seller requests are paused when ad history cannot load. Paused ads can be safely rescheduled and resumed with compare-and-set and audit metadata.
- Next.js retains the real `server-only` package. Vitest has a test-only JSDOM alias so server-module unit tests can run.
- Netlify browser/runtime preview remains unverified; no Production deployment or preview deployment was triggered.

Full current findings: `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

---


**Last verified:** 9 December 2026  
**Primary branch:** `main` only  
**Current audit:** [LIVE_DATABASE_AUDIT_2026-12-09.md](./operations/LIVE_DATABASE_AUDIT_2026-12-09.md)

> This brief replaces stale operational notes below it in older handoff documents. For live database facts, hosting restrictions and next safe actions, the linked 9 December audit is authoritative. Re-check GitHub Actions on the exact current HEAD before describing CI as green.

## 1. Non-negotiable operating rules

- EAH is **pre-launch**. Do not describe it as launched or invent real buyers, sellers, activities, ads, orders or traction.
- Work directly on `main`. Do not create routine feature branches or PRs. Check `git status` before local edits and never overwrite another agent's work.
- Keep the local checkout synchronized before any push. The owner last confirmed a clean local tree at baseline `0d606fc7`; this session subsequently added commits to remote `main`. Pull before making local changes or pushing.
- **No Production deployment** to Vercel, Netlify or any provider. Do not publish, promote, alias, change DNS, add a custom domain, upgrade plans, buy credits or enable paid features without a separate explicit owner request.
- Vercel's pause ending after 15 December is a review point only. Re-check account status; do not auto-deploy or migrate back without explicit direction.
- Netlify is only a temporary private QA preview. Keep visibility Private, Branch Deploy allowlist to `main` only, and Production branch inert/locked. Never press Publish.
- Do not read, print, copy, commit or share secret values. Report only variable names and whether configured.
- Do not modify Supabase schema, RLS, GRANTs, Auth, Storage or data; do not run migrations, seeds or cleanup without the documented backup gate and explicit approval for the exact operation.
- RLS/pgTAP skipped is not a pass. Build/CI success is not proof of runtime, database or visual correctness.

## 2. Product contract

- Exactly three registered roles: **الأدمن** (`super_admin`), **البايع** (`merchant`) and **المشتري** (`customer`). Visitor is an access state, not a stored role.
- Keep stored role keys and existing routes stable.
- Separate role, activity ownership, account standing, verification, subscription, publication and order eligibility.
- Admin may create an activity without an owner. Linking an existing user is optional and must not require that user's personal phone.
- Draft/unpublished activities must not appear in public discovery or public details.
- EAH is a local discovery directory with contact and simple requests, not an online store. Avoid storefront/cart/shipping/online-payment claims.
- Buyer-first strategy; provide a clear seller journey.
- Preserve design contract: dark-only, purple + gold, Cairo + Tajawal, RTL, mobile-first from 320px, existing shared components/tokens, short micro-animations, accessible focus/touch targets/reduced motion. Do not modify Header/Footer/Hero without the required explicit approval.

## 3. Verified repository and CI baseline

Baseline commit `0d606fc733c545a9cada42b4a16c1a6d2fb454ba` had:
- Quality Gate: success
- CodeQL: success
- Invariants: success
- Context Map: success
- Vercel external status: failure due account-level deployment block, not a code-build failure

This session then committed:
- `5a49ee77` — harden the staged migration by disabling the stale legacy `get_active_ad` SECURITY DEFINER endpoint for API roles.
- `3e7988df` — add one pgTAP assertion for that protection; `public-qa-fixture-boundary.test.sql` now plans 86 assertions.

On code commit `3e7988df`, Quality Gate `48383740460`, CodeQL `48383740401`, Invariants `48383740446` and Context Map `48383740299` all passed. The RLS job skipped CLI, pgTAP, migrations and RLS regression because no dedicated non-production database was configured. Several documentation-only commits followed that code verification; pull the current `origin/main` rather than relying on an earlier short SHA. Always query Actions again for the current `main` SHA before claiming success.

## 4. Supabase state — historical 9 December snapshot (corrected by live follow-up above)

The connected EAH project is `npmpiivmdksdirrumbmt` in `eu-central-1` (PostgreSQL 17). It is the pre-launch working database, not a general-purpose QA database.

**Live controls verified by direct catalog reads:**
- `ads_insert` now checks `user_roles.role = merchant` and keeps an admin bypass.
- Profile SELECT is self-only through `profiles_self_read`.
- New order insertion requires non-null `customer_profile_id = auth.uid()`.
- Nine reviewed internal `businesses` columns are not selectable by `anon` or `authenticated`.
- `business_activities` SELECT is self-only.
- RLS is enabled on the reviewed core tables.

**Important open database blockers:**
- Public `search_businesses` still returns all 50 published historical `qa-test-*` activities. Ten published offers belong to the same QA data. The live public parent/child policies do not yet enforce the non-QA helper. UI filtering is not a database security boundary.
- `can_interact(uuid)` still allows cross-account standing lookup through browser-role execution.
- `expire_standings()` and `check_trigger_status(text,text)` remain executable by browser roles; `expire_standings` mutates standing and lacks a fixed search_path.
- `admin_manage_standing(...)` still has an anon EXECUTE grant at the ACL level, even though its body checks admin role.
- The legacy `get_active_ad(...)` function is stale, references columns absent from the current slot schema and has no current application callsite. A staged migration now disables API-role execution.
- Supabase Advisor reports 14 anon and 69 authenticated SECURITY DEFINER grants, 5 mutable search paths, 149 multiple-permissive-policy findings and 4 RLS initplan findings. Review function-by-function; no blanket REVOKE.
- Leaked Password Protection is disabled.
- pgTAP is not installed and no dedicated non-production database is configured. DB tests have not passed.

Do not apply the staged migration chain to EAH until a verified private backup exists, an approved test path is selected, and the owner explicitly approves the exact database operation. The remote encrypted-backup workflow is prepared but has not been run. Its archive excludes managed Auth/Storage and is not PITR.

## Additional read-privacy blocker — order settings

Live catalog inspection found `mos_select_authenticated USING (true)` on `merchant_order_settings`, which exposes all seller order settings to any authenticated user. The table currently has **0 rows**; no row values were read. Public eligibility and order submission use server-only service clients, while seller/admin pages have owner/admin-scoped policy paths. A staged migration now removes the broad policy and retains `mos_select_own`; pgTAP boundary suite is now 88 assertions, for 97 total with the 9 assertion standing suite. Not applied to Supabase.

## 5. Ads — current actual state

Four active slots are configured:
- Home banner: 400 EGP weekly, capacity 3.
- Home feed: 200 EGP weekly, capacity 3.
- Category banner: 300 EGP weekly, capacity 2.
- Trend pin: 400 EGP weekly, capacity 1.

Current row counts for `ads`, `ad_campaigns`, `ad_creatives`, `ad_events`, `ad_stats_daily` and `ad_slot_pricing` are all zero. The duration pricing table lacks review metadata columns. Do not claim ad campaigns, live ads, impressions/clicks analytics, or approved 14/30/90-day prices. Seller booking currently uses admin review and manual payment confirmation. Atomic concurrent capacity reservation and actual metrics remain open.

## 6. Hosting state

- `web/vercel.json` disables Git deployments and GitHub integration deployment.
- Root `netlify.toml` skips Production and Deploy Preview contexts and configures the `main` branch-deploy runtime.
- Repository configuration is not proof of the current Netlify dashboard settings or a successful deployed preview. No deployment was triggered in this audit.
- Never enable a public release while working on these tasks.

## 7. Required next sequence

1. Inspect Quality Gate and CodeQL for the latest SQL test/migration commits. Keep database-test status separate.
2. Complete and verify the encrypted private backup route; do not upload plaintext dumps.
3. On an approved isolated target, apply the reviewed migration chain and run `can-interact-scope.test.sql` (9 assertions) plus `public-qa-fixture-boundary.test.sql` (88 assertions). Require all 97 assertions.
4. Re-read policies, grants, helper/function definitions and Advisor results. Only then consider a separately approved live operation.
5. Confirm Netlify dashboard privacy/branch controls and a successful private Branch Deploy before browser QA.
6. Complete visual/mobile QA of home, ad placement, public activity detail, admin and seller flows using actual screenshots and E2E reports.
7. Continue end-to-end in the agreed order: roles/privacy/data isolation → admin activity creation/optional owner/media/publish/search → orders, ads and subscriptions.

## 8. Canonical references

- `AGENTS.md` — controlling developer instructions and approval boundaries.
- `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md` — current live audit facts.
- `docs/DEVELOPMENT_GUIDE.md` — architecture and quality loop.
- `docs/PRODUCT_SPEC.md` and `docs/ROLES_MATRIX.md` — product and role contracts.
- `docs/SECURITY.md` and `docs/DATABASE_RULES.md` — security/database rules.
- `docs/TEST_ENVIRONMENT.md` and `docs/qa/README.md` — controlled QA/backup workflow.
- `docs/QUALITY_GATES.md` and `.github/workflows/quality.yml` — automated quality gates.
- `docs/ERROR_REGISTER.md`, `docs/PROGRESS.md`, `docs/DEVLOG.md` — debt and history. Historical notes are superseded by the latest dated audit when they conflict.
