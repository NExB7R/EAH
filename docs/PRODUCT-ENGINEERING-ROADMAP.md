# EAH — Product and engineering roadmap
> Updated: 5 December 2026. This document is the working sequence, not a claim that every phase is complete.

## Product contract

The platform has exactly three registered roles: الأدمن (`super_admin`), البايع (`merchant`) and المشتري (`customer`). Visitor is an unauthenticated access state, not a stored role. Ownership, verification, account standing, subscription, publication, and order eligibility remain independent checks. The role matrix and product specification are authoritative.

The experience is Arabic-first, RTL and mobile-first. The public journey prioritizes finding a place, understanding it, and contacting it. The seller journey prioritizes managing the linked activity, offers, orders and visibility. The admin journey prioritizes platform operations, activity publishing, moderation, pricing and campaign oversight.

## Sequence and acceptance gates

### Phase 1 — Public discovery and activity detail
**Code work completed on main; visual approval still pending.**
- Homepage hero hierarchy tightened; the Shibin location badge is separated from the logo.
- Circular activity images replaced with responsive rounded-rectangle cards containing the activity name, hook and rating.
- Activity cards rotate without duplicate IDs; the rotation helper has regression tests.
- Categories are icon-led and compact; the “other activities” category has a short explanatory hint.
- “اكتشف / اعرف / تواصل” moved into the hero as a compact three-step explanation.
- “EAH المميز” is one responsive row (2 cards on small phones, 3 on tablets, 4 on desktop).
- “إنت مين في EAH؟” now presents three genuine journeys: buyer → explore, seller → add an activity, advertiser → /advertise. It uses swipeable cards on small screens and three columns on wider screens.
- The business-detail breadcrumb and its reserved space were removed.
- **Acceptance still needed:** compare screenshots at 320/390/tablet/desktop, inspect a real activity with valid images, one without cover image, and one with/without contact channels. Verify no layout shift or horizontal overflow. The user’s newest activity-detail screenshot still shows an old “رجوع الأنشطة” control; that control is absent from the current main source and must be rechecked after local sync.

### Phase 1.5 — Subscription trial and conversion integrity
- The seller trial is a one-time entitlement on the existing `featured_monthly` plan. Its duration comes only from the persisted `subscription_plans.trial_days` value (currently 30 days), and it is available once per published business after a merchant owner is explicitly linked, whether the seller or admin created the listing. Unowned listings are never trial-eligible.
- The trial starts only when the linked owner explicitly starts it; the public launch date never shortens the plan's configured `trial_days`.
- Trial feature access must use the same plan-feature and date checks as paid subscriptions. A trial receives only features actually present on its plan.
- Basic visitor/engagement indicators are part of the free Basic experience; the subscription catalogue is normalized to show `basic_stats` only on Basic, with a staged data migration to reconcile the stored feature arrays. The trial's incremental benefits are offers, featured badge, trend eligibility and review replies.
- Verification remains independent of subscription: no plan grants a verified badge before admin approval.
- The current `featured_monthly` trial does not include `full_stats` or `featured_home`. Do not promise advanced reports or guaranteed homepage placement during this trial.
- At expiry, the atomic expiry path restores a non-expiring free Basic subscription (`expires_at = NULL`). New seller onboarding also creates Basic without an expiry date. No auto-charge, card capture, paid conversion, review incentive or data deletion is part of the trial.
- Admin approval of a pending paid-plan request is paid-only. Trials are granted only through the dedicated owner-checked `start_business_trial` path; manual admin grants remain one-time and require a linked owner.
- Runtime activation is fail-closed through `app_settings.subscription_trial_runtime` with `atomic_rpc_version=3`; an older RPC with the same name is not sufficient.
- The live EAH database still has an older `start_business_trial` definition and no runtime marker; seller/admin trial controls remain hidden until the reviewed atomic migration is reconciled, applied and verified.
- Acceptance: plan-entitlement unit tests; publish/owner/trial eligibility checks; offer creation during trial; expiry-to-basic verification; reminder copy and duplicate-notification checks; runtime-marker and RPC-grant pgTAP checks.

### Phase 2 — Advertising inventory, prices and campaigns
**Inventory and price UI foundations are in main; full campaign lifecycle is not yet integrated.**
- Existing legacy `ads` display path remains the live public-serving path.
- The homepage has placement components for the banner after trends and the mid-page slot. A pre-footer placement is wired in code but will render only after the dedicated `home_footer` slot exists in the database.
- Stable display identifiers are centralized: `EAH-HOME-01`, `EAH-HOME-02`, `EAH-HOME-03`.
- Admin can edit the weekly base rate after entering a market-review note. The server action verifies admin access, uses the service client server-side, performs a compare-and-set update and writes an audit record.
- The 7-day weekly rate remains the canonical `ad_slots.base_price_egp` value. Additional 14/30/90-day rates have staged UI and server actions. They remain disabled until the reviewed migration is applied and tested in isolated QA.
- **Not complete:** `ad_campaigns`, `ad_creatives` and `ad_events` exist in the database but are not yet the application's live campaign management, serving and analytics path. The old ads flow and new campaign schema must not be mixed or presented as one integrated system.
- **Acceptance still needed:** isolated QA migration + pgTAP; create/edit/draft/approve/pause/schedule/end lifecycle; creative preview and validation; impressions/clicks with deduplication and bot protection; merchant and admin reporting; payment/invoice/renewal rules; public placement rendering; explicit rollback and audit tests.
- Market rates are manually reviewed by the admin. Do not describe them as automatic or live market feeds unless a trusted data source is integrated.

### Phase 3 — EAH AI
**Identity and interaction improvements are in main; capabilities remain intentionally bounded.**
- The floating helper is named EAH AI and has guided task cards for discovery/offers/trends/account, a new-chat action, an improved welcome message, Escape handling, focus restoration, a keyboard focus trap, and a mobile full-height sheet that respects safe areas.
- The current agent can discover activities, return activity detail/category/trending/offer information and read the signed-in user's permitted statistics.
- **Not complete:** creating or editing activities, creating campaigns, changing account data, or performing admin actions. Each new capability needs an explicit server tool, authorization test, confirmation pattern for irreversible actions and audit record. The assistant must never claim an action it did not execute.

### Phase 4 — Role-aware navigation
**Grouped navigation is in main; role-by-role browser QA remains pending.**
- Public discovery, account, seller workspace and admin links are grouped into expandable sections.
- Buyer, seller and admin labels follow the product contract; guest sees public discovery and seller onboarding only.
- The admin navigation is grouped by platform health, activities, users/subscriptions, ads/announcements, trust/reports/fraud/audit, communications, and settings/profile. Direct routes replace nested query-tab shortcuts where dedicated pages exist.
- Native list margins/padding are reset and menu touch rows maintain at least 44px height.
- Public `/trust` is removed from “اكتشف المزيد” and placed under a dedicated “الثقة والمصداقية” menu section; the footer has a separate “الثقة والشفافية” column. Seller `/merchant/trust` remains inside the seller workspace because it is a different, role-specific surface.
- **Acceptance still needed:** test every link while signed in as each role and as a visitor, including direct URL denial, mobile menu scrolling, single-current-section behavior, keyboard focus and a native 390px screenshot.

### Phase 5 — Platform-wide product, logic, design and operational intelligence
**Full-platform pass not yet started. This is the required sequence; do not mark a phase complete without code, tests and evidence.**

The work is organized around complete user journeys and domain rules—not isolated page makeovers.

#### 5.1 — Product and route inventory
- Build one route inventory for public discovery, activity details, buyer account, merchant workspace and admin workspace.
- For each screen, document its primary user, goal, entry points, related data, permissions, loading/empty/error states and next action.
- Identify duplicate routes, overlapping labels, dead ends, repeated controls and inconsistent navigation destinations. Preserve stable route URLs unless a migration and redirect plan are reviewed.

#### 5.2 — Domain logic and single sources of truth
- Trace each core rule from UI through server action/data layer to database policy: role, ownership, account standing, verification, publication, subscription entitlements, branches, order eligibility and public visibility.
- Centralize reusable decisions in typed domain helpers; do not calculate the same eligibility differently in cards, pages, APIs and admin tools.
- Distinguish “no data” from “could not load”; never convert database failures into zeros, empty success states or fake completion.
- Keep public, buyer-private, seller-owned and admin-only data contracts explicit. Recheck cache boundaries and revalidation after every write.

#### 5.3 — Journey-led experience and navigation
- Public: discover → compare → understand the activity → contact or submit an eligible order.
- Buyer: identity/security → favorites/follows → orders → notifications → reviews and rewards, with clear privacy explanations.
- Merchant: one linked activity → profile and branches → availability/orders → offers/ads → insights → trust → subscription/settings.
- Admin: platform pulse → prioritized exception → evidence/context → permitted action → audit trail and follow-up.
- Keep exactly three registered role labels (الأدمن، البايع، المشتري); visitor remains a public-access state. A link being visible never grants permission.

#### 5.4 — Unified design system and responsive audit
- Define/verify shared tokens for typography, spacing, surfaces, borders, status colors, focus and motion; reuse existing primitives rather than introduce parallel visual systems.
- Audit cards, page headers, forms, tables, dialogs, filters, drawers, notifications and dashboards for consistent hierarchy and Arabic RTL.
- Make mobile the baseline. Verify 320/360/390px, tablet and desktop; preserve touch targets, keyboard access, visible focus, reduced motion and clear text contrast.
- Every data-driven screen must have intentional loading, empty, partial-data, permission-denied and retryable-error states.

#### 5.5 — Admin intelligence and safe assistance
- Give the admin one operational overview ordered by severity and urgency, not a wall of raw metrics.
- Group related alerts, explain impact and affected area, show what changed and when, and link to the exact screen/action.
- For a problem, show: plain-language summary, evidence, likely cause, safe recommended action, expected effect and rollback/verification step.
- AI may diagnose and suggest first. Read-only tools are the default; any write capability needs narrow server-side authorization, an explicit confirmation for consequential actions and an audit record. Never silently perform destructive or security-sensitive changes.
- Notifications must be deduplicated, severity-aware and actionable; avoid sending one alert for every repeated symptom.

#### 5.6 — Reliability, performance and security
- Review query waterfalls, server/client boundaries, bundle size, image loading, caching, service-worker rules, offline queue retries and route transitions.
- Review server actions/API routes, RLS/RPC grants, private contact data, upload ownership, rate limits, audit records, error reporting and secret handling.
- Keep mutations idempotent where possible, handle partial failure explicitly and never show success before the write is confirmed.

#### 5.7 — Release evidence and acceptance
- Run automated checks on the exact code SHA, then role-based browser journeys and responsive screenshots on an isolated non-production environment.
- Cover the admin activity lifecycle: create without owner, optionally link an existing platform user, add media, save draft, publish, find in search and open the public detail page.
- Cover buyer/merchant order boundaries, seller ownership isolation, notifications, trust signals and public/private contact visibility.
- Record the tested SHA, environment, viewport, fixture batch, result and remaining gaps. A skipped database or browser test remains unverified.

**Current blockers:** no isolated EAH QA database is approved/connected, so database mutation/RLS and live fixture journeys are blocked. The hosting account is reported blocked, so hosted Preview/deployment and remote visual checks are unavailable. Do not use production data as a substitute.

## Development and release rules

1. Work from the latest clean `main`. The owner-confirmed operating mode in `AGENTS.md` is direct work on `main` for routine tasks; do not create routine feature branches or PRs. Only one agent may write to the shared tree at a time.
2. Keep each change bounded and review its exact diff. Add regression coverage for the behavior being changed; preserve route, role, data and permission contracts unless a reviewed change explicitly requires otherwise.
3. Run the relevant TypeScript, lint, format, Stylelint, unit, build, audit, dead-code, duplication and invariant checks. Inspect CI for the exact commit SHA; an older green run does not validate new code.
4. Use only an approved isolated non-production database for seeding, migrations, RLS/pgTAP and live browser journeys. If it is unavailable, record the check as blocked; never improvise against Production.
5. Do not deploy, change hosting settings/secrets, create paid resources or apply database migrations without the owner's explicit approval and a reviewed rollback plan. A blocked Preview is not permission to route tests to Production.
6. Update `PROGRESS.md`, `ERROR_REGISTER.md` and relevant canonical specifications when project status or decisions change. Keep generated `CONTEXT_MAP.md` generated by its script.

## Current environment blockers — 5 December 2026

- The connected Supabase project `npmpiivmdksdirrumbmt` is the EAH production database. All database inspections for this pass were read-only. No migrations, seed data, RLS changes or price updates were applied.
- No isolated EAH QA database is connected; the CI RLS/pgTAP job deliberately skips when no dedicated non-production URL is supplied.
- Vercel currently reports the account as blocked, so hosted preview and production deployment are unavailable. Local browser screenshots are required for visual acceptance.
