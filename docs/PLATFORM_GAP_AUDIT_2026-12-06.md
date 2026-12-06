# EAH — Platform Gap Audit
**Snapshot:** 2026-12-06  
**Branch:** `main`  
**Latest source SHA verified:** `c4c9d76991d05eccb2aa2bbf5fad1b6094caa91a`  
**Status:** `IN PROGRESS — PLATFORM COMPLETENESS NOT VERIFIED`

This audit separates four different conditions:
1. A route or component exists in source.
2. The user journey is connected end-to-end.
3. The required data and account state exist.
4. The journey has been verified in a real, isolated browser/QA environment.

A successful build proves none of items 2–4 by itself.

## 1. Source inventory

- The current App Router tree contains **80 UI page routes** and **32 API route handlers** under `web/app/api`.
- This is a route inventory, not a feature-completion count.
- Public, buyer, merchant and admin route groups exist. The existence of pages does not mean their data, integration or acceptance tests are complete.
- The public drawer previously omitted direct links to `/find` (phone lookup) and `/help` (help center). Both links were added to the public navigation in the current code stream; test coverage was added in `web/components/menu-drawer.test.tsx`. The footer already linked to `/help`.

## 2. Live data and account readiness — read-only Supabase inspection

Connected project: `npmpiivmdksdirrumbmt` (EAH). The inspection was read-only. No inserts, updates, deletes, migrations, RLS changes, auth changes, or storage changes were made.

### Accounts and business catalogue

| Check | Current result | Product impact |
|---|---:|---|
| Registered role rows | 1 super_admin | No buyer or merchant account exists for role-based E2E journeys |
| Businesses | 50 total / 50 published | All records are QA fixtures |
| Published non-QA businesses | 0 | Public discovery correctly hides the entire current catalogue |
| Businesses with cover image URL | 50 | QA records have cover URLs |
| Businesses with logo URL | 0 | No real logo examples for validating cards/details |
| Offers | 10 published, all linked to QA activities | No public offer should leak into the real catalogue |

### Supporting product data

| Data area | Rows |
|---|---:|
| Business media | 0 |
| Branches | 0 |
| Business locations | 0 |
| Menu items | 0 |
| Reviews | 0 |
| Comments | 0 |
| Orders | 0 |
| Notifications | 0 |
| Page-view events | 0 |
| Ad campaigns | 0 |
| Ad creatives | 0 |
| Ad events | 0 |
| Business insights | 0 |
| Monthly reports | 0 |
| Referrals | 0 |
| Coupons | 0 |
| Active additional ad-duration pricing rows | 0 |

The platform feature setting read from `app_settings.features` has the principal discovery, nearby, offers, reviews, orders, QR, push, assistant and announcements flags set to true. Therefore, empty public sections are not explained by those main feature flags being switched off: they are primarily explained by the lack of eligible public businesses and supporting records. `live_stats_enabled` defaults to false in code and remains intentionally hidden until there is meaningful traffic.

### What this means in the preview

- Discovery, featured, trends, new and offers can render empty states because there are zero eligible non-QA businesses/offers.
- Activity-detail functions such as galleries, branches, map pins, menus, reviews and comments have no live records to demonstrate them.
- Buyer/merchant account pages, notifications, orders, rewards, referrals and insights have no real role-specific data to display.
- The sole existing role row is the platform admin. Merchant ownership, buyer privacy, non-owner denial, order and review eligibility cannot be certified by the present live dataset.
- QA fixtures must remain excluded from public routes. Do not remove the QA filter or relabel fixtures as real businesses to make the preview look populated.

## 3. Confirmed implementation gaps

These are implementation gaps, not merely empty-data states.

| Area | Confirmed gap | Priority / acceptance |
|---|---|---|
| Password recovery | `/auth/recover` now clearly states that self-service recovery is unavailable and that no OTP was sent or password changed; the non-functional action/form were removed. No SMS/OTP or verified-email reset flow exists yet. | P1 — choose and configure an approved recovery channel/provider, implement non-enumerating responses and abuse controls, then verify the full recovery journey. The copy fix is not a completed recovery capability |
| Account privacy rights | The privacy page states there is no self-service account deletion or full data export. No complete verified privacy-request execution path or final data-retention matrix is available. | P1 — implement an authenticated request workflow, identity verification, approval/audit trail, export format, retention and deletion rules |
| Advertising campaigns | The new `ad_campaigns`, `ad_creatives` and `ad_events` schema is not the application's integrated campaign create/edit/serve/measure lifecycle. The older `ads` flow remains separate. | P1/P2 — finish the reviewed lifecycle in isolated QA, including draft, creative preview, targeting, scheduling, moderation, events, deduplication, bot controls and reporting |
| Advertising measurement | No verified impression/click event pipeline, deduplication/bot protection or unified campaign report is complete. Legacy impression/click counters must not be advertised as measured performance. | P1 before selling performance-based inventory |
| Ad-duration pricing | `ad_slot_pricing` is empty and the 14/30/90-day pricing path remains dependent on a reviewed isolated-DB migration and tests. | P1 before exposing those duration choices |
| Payments and billing | Online payment, invoices, refunds, auto-renewal and saved-card billing are not active. Subscription approvals are not proof of payment collection. | Deferred product integration; define provider, legal/accounting rules and test billing lifecycle before activating |
| AI actions | AI can assist/diagnose but does not have authorized write tools for activity creation, campaigns, account changes or admin actions. | Keep read-only behavior until each narrow tool has server authorization, confirmation, audit and tests |
| Native mobile apps | iOS/Android native applications, driver dispatch and live driver tracking are future roadmap work; PWA is not a native app. | Future phase; do not present as current functionality |

## 4. Verification blockers

- There is no approved isolated EAH QA database connected. The GitHub RLS/pgTAP job skips its actual database checks when no dedicated non-production target is configured. It is not a pass.
- No real buyer or merchant account exists in the connected dataset. Direct role journeys and ownership-isolation tests remain unverified.
- No populated non-QA activity exists for validating end-to-end publish → discovery → detail → contact journeys.
- The private Netlify URL could not be inspected through the available browser connector. Netlify Function/Edge logs and the deployed commit SHA were not available through a connected Netlify management tool in this session.
- GitHub CI success validates code quality/build only; it does not prove visual acceptance, role journeys, RLS or the deployed Netlify runtime.

## 5. Priority execution sequence

### Gate A — Make the preview representative without contaminating live data
1. Keep the private Netlify preview and production guard.
2. Establish an approved non-production test-data target with known rollback/backup.
3. Create buyer and merchant test identities and a controlled non-QA fixture batch there.
4. Populate one complete activity: logo, cover, gallery, primary location, branch, hours, menu, contact options and one approved offer.
5. Verify the admin create/link/publish flow and buyer discovery/detail flow against that fixture.

### Gate B — Prove the three role journeys
1. Visitor: home → explore/search/filter → activity detail → public contact.
2. Buyer: signup/login → profile/security → favorites/follows → order eligibility → notifications → review/rewards.
3. Merchant: application or linked owner → activity editing → media/branches/hours → offer/order/ads → insights/subscription/trust.
4. Admin: create without owner → optional owner link → draft/review/publish → moderation → users/subscriptions/ads → audit.
5. Repeat critical routes as a non-owner, anonymous visitor and restricted account.

### Gate C — Complete explicitly missing product capabilities
1. Phone-based account recovery.
2. Privacy request / export / deletion workflow and retention policy.
3. Campaign management and trustworthy ad measurement.
4. Billing only after a payment-provider and accounting decision.
5. AI write actions only after tool-level authorization and confirmation design.

## 6. Guardrails

- Do not expose QA fixtures to public discovery.
- Do not seed, delete, mutate, migrate, or alter RLS on the connected EAH database as a shortcut.
- Do not change Auth, Storage, production deployment, DNS, paid services or secrets as part of this audit.
- A UI card or route is not marked complete until its data contract, permissions, empty/error states and end-to-end journey are verified.
- Keep the three platform role labels exactly: الأدمن، البايع، المشتري.

---


## 7. Live Supabase security audit — 2026-12-06 (read-only)

Connected EAH project `npmpiivmdksdirrumbmt` was inspected through the Supabase Advisor and PostgreSQL catalog. These are live findings, not source-code lint results. No SQL writes or policy changes were made.

### Current Advisor snapshot

| Finding | Current count / status | Required handling |
|---|---:|---|
| SECURITY DEFINER executable by `anon` | 14 warnings | Review each function body and caller; retain only intentionally public read contracts |
| SECURITY DEFINER executable by `authenticated` | 69 warnings | Review each function body, admin/owner checks, data exposure and caller contract |
| Mutable function `search_path` | 5 functions | Pin safe paths in reviewed migration and test trigger/function execution |
| Leaked Password Protection | Disabled | Review Auth UX/provider impact, then enable deliberately |
| Multiple permissive RLS policies | 149 findings | Consolidate only after reviewing policy truth tables and role behavior |
| RLS auth init-plan inefficiency | 4 findings | Optimize policies with init-plan-safe wrappers and regression tests |
| Critical-severity Advisor findings | 0 returned in this check | This does not mean the warnings are resolved or that a full security certification passed |

The five mutable-search-path functions are `expire_standings`, `force_phone_whatsapp_private`, `handle_trust_event_autopilot`, `notify_merchant_on_review`, and `touch_2fa_updated_at`.

### Directly confirmed RPC exposure

| Function | Live access / behavior | Risk and Git-side remediation |
|---|---|---|
| `public.can_interact(uuid)` | SECURITY DEFINER; executable by `anon` and `authenticated`; accepts an arbitrary user UUID and returns standing, reason and expiry for restricted/suspended accounts | Confirmed cross-account privacy disclosure. Migration `2026-11-20-can-interact-scope-authenticated-user.sql` scopes the lookup to the caller or service role and has a pgTAP test, but is not applied to EAH |
| `public.expire_standings()` | SECURITY DEFINER; no fixed search_path; executable by `anon` and `authenticated`; updates expired standing rows and inserts standing events | Confirmed mutation endpoint exposed to browser roles. Migration `2026-12-02-public-search-definer-hardening.sql` pins the path, revokes browser/PUBLIC execution and grants service_role. Code review found no active application/cron caller; the application wrapper was removed. Migration remains unapplied |
| `public.check_trigger_status(text,text)` | SECURITY DEFINER; executable by `anon` and `authenticated`; accepts table/trigger names and returns trigger existence/enabled state | Operational metadata disclosure. The same migration restricts it to service_role after the app's server-side admin guard; unapplied |
| `public.get_user_badges(uuid)` | SECURITY DEFINER; executable by `anon` and `authenticated`; returns a user's badge names/categories/earned timestamps for an arbitrary UUID | Cross-account badge-history disclosure. The hardening migration revokes direct browser execution; no active app RPC call site was found. Unapplied |

Other functions such as `get_active_ad` and `search_businesses` have intentional public presentation use cases and must be audited by their actual output contracts rather than blanket-revoked. Admin RPCs with internal checks likewise require per-function review.

### Security disposition

- These exposures remain **live database risks** until the matching migrations are applied to a verified non-production database, pgTAP passes under `anon`, `authenticated` and `service_role`, a backup is verified, and a separately authorized production deployment is completed.
- The source repository already contains reviewed hardening proposals in `docs/migrations/2026-11-20-can-interact-scope-authenticated-user.sql` and `docs/migrations/2026-12-02-public-search-definer-hardening.sql`, plus regression coverage in `web/supabase/tests/public-qa-fixture-boundary.test.sql` and `web/supabase/tests/can-interact-scope.test.sql`.
- The current Quality Gate `64017f93af07ad4d7713f6aa6451a1dbb73ca85d` passed all source/build/unit/security-code checks, but its RLS job explicitly skipped database steps because no dedicated non-production database is configured. Do not treat it as a database security pass.
- No GRANT/REVOKE, DDL, migration, Auth configuration, backup, seed, cleanup or data write was performed during this audit.



## 8. Homepage empty-state hardening and current Netlify build blocker — 2026-12-06

- Homepage now has a deliberate directory-first empty state when no eligible public activities exist. It exposes the four configured activity categories plus /explore, /find, and /merchant/apply, without inventing businesses or relaxing the QA-fixture filter.
- Homepage optional reads now fail independently: session personalization, activity lists, offers, ads, ad slots, favorites and feature flags cannot take down the entire section when one promise rejects. A visible loading skeleton replaces the previous null Suspense fallback. App text settings fall back to the built-in text values if the optional CMS read fails.
- The loading placeholder respects reduced-motion preference and does not add an infinite animation to the repository's invariant baseline.
- Homepage implementation source SHA: d19cab75b652c1e14ccf6846ef39b3ea92914b3b. Direct UI tests were added afterward in web/components/home-directory-empty.test.tsx; these tests require the next CI run and are not included in the already-completed 412-test run.
- GitHub Quality Gate, CodeQL, Invariants and Context Map passed on d19cab75b652c1e14ccf6846ef39b3ea92914b3b. The Quality Gate reported 72 Vitest files / 412 tests passing, Webpack build and TypeScript success, QA fixture tests passing and 0 production dependency vulnerabilities. The RLS/pgTAP job skipped database tests due to the missing dedicated non-production database.
- A Netlify log supplied on 2026-12-06 explicitly shows main processed in production context and the [context.production].ignore command exiting 0; Netlify returned early before application installation/build. This is a hosting branch/context configuration blocker, not an application build failure. See docs/operations/NETLIFY_BUILD_SKIP_INCIDENT_2026-12-06.md.
- The previously recorded Netlify UI branch settings conflict with the actual log and must not be treated as confirmed until the live dashboard is checked and a new main Branch Deploy log shows branch-deploy context.
- No live Supabase or Netlify settings were changed during this pass. No database mutations, Auth/Storage changes, schema changes, RLS changes, migrations, or production publishing were performed.

## 9. Discovery, offer schedule and loading resilience — 2026-12-06

- The home empty directory is now a first-class, responsive state: four primary categories stay available; custom categories remain separate and appear only after approval plus a published non-QA activity. No fixture filter was relaxed and no fake activities were added.
- Optional home reads are isolated. Session personalization failure falls back to guest rendering; failed app-text reads use defaults; optional marquee and public chrome/announcement/live-stat reads degrade without taking down the page.
- Discovery pages distinguish a verified empty catalogue from a failed list query. An independently failed count no longer hides a successfully loaded list. This applies to `/explore`, `/new`, `/trends`, `/featured`, `/nearby` and `/offers`, with explicit Arabic messages and help destinations for failed reads.
- The published-business count now accepts typed section filters for approved custom types, new projects and featured activities. It respects publication state and excludes both QA slug families outside the local development demo.
- The active-offer data contract now checks both the inclusive start boundary and exclusive expiry boundary. The filter is one explicit PostgREST OR tree with four branches for nullable start/end combinations; the list query and exact count share this filter and public/QA eligibility rules.
- Authentication and exploration no longer use blank Suspense fallbacks for the auth form and filter controls. Their loading spaces are reserved with visible states. The existing account recovery page is explicit that self-service reset is not available; no false OTP or reset-success claim is made.
- Regression tests added for homepage empty/loading states, custom-category read failure, catalogue availability, section empty/error states and offer schedule boundaries.
- Verified source SHA: `c4c9d76991d05eccb2aa2bbf5fad1b6094caa91a`.
- GitHub Quality Gate `47678085207` passed on this SHA: 81 Vitest files / 442 tests passed; QA fixture-policy suite reported 58 tests, 0 skipped; Next.js Webpack build and TypeScript completed; ESLint, Stylelint, changed-file Prettier, Knip and jscpd passed; production npm audit reported 0 vulnerabilities. CodeQL `47678085192`, Invariants `47678085174` and Context Map `47678085160` also passed.
- The full-repository Prettier baseline remains informational and reported its historical backlog; changed-file Prettier passed. Build logs also include missing Upstash environment-variable warnings in the GitHub CI environment; successful CI build does not prove the runtime rate-limiter variables are present in Netlify.
- The RLS/pgTAP workflow explicitly skipped all database checks because `SUPABASE_DB_URL` is not configured for a separate non-production database. This is not an RLS pass.
- Netlify runtime remains unverified. The supplied log still proves `main` was treated as `production` and skipped by the guarded ignore command. No new Branch Deploy, visual browser check, Production Publish, Vercel deploy or hosting-setting change is claimed.
- No Supabase DDL/DML, migration, GRANT/REVOKE, RLS/Auth/Storage change, fixture seed/cleanup, or production publish was performed.
## 10. Two-factor authentication safety status — 2026-12-06

- The custom TOTP setup path previously stored an enabled state but `loginAction` did not challenge/verify TOTP before completing sign-in. The feature was therefore not an enforced login factor and must not be described as protecting account login.
- Both server actions `setupTwoFactor` and `verifyTwoFactor` are now closed with an explicit unavailable result, independent of UI visibility. The account UI explains the restriction and offers only the authenticated disable path for a legacy enabled record.
- A read-only Supabase query confirmed `public.user_2fa` exists and has 0 rows. No existing configured user is affected, and no DB writes or schema changes were made.
- A server-only AES-256-GCM envelope utility and tests were added in preparation for a future rollout. It requires a dedicated 32-byte hex `EAH_2FA_ENCRYPTION_KEY`; the key is not in Git or `NEXT_PUBLIC_` variables. This crypto utility does not make MFA available while the login challenge is missing.
- Closure requires integrating a trusted MFA challenge/verification step into login and protected-session elevation, reviewing session recovery and existing sessions, and passing isolated E2E and authorization tests. Until then, 2FA is deliberately disabled and launch-blocked as a feature.