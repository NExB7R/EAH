# EAH — Product and engineering roadmap
> Updated: 3 December 2026. This document is the working sequence, not a claim that every phase is complete.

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
- **Acceptance still needed:** test every link while signed in as each role and as a visitor, including direct URL denial, mobile menu scrolling, single-current-section behavior, keyboard focus and a native 390px screenshot.

### Phase 5 — Platform-wide design, performance and resilience
**Not started as a full-platform pass.**
- Inventory every public, account, merchant and admin route; establish shared tokens and responsive patterns.
- Audit cards, forms, tables, empty/error/loading states, image sizes and lazy/eager loading.
- Audit client bundle, data waterfalls, caching/revalidation, service-worker cache boundaries, offline queue and navigation transitions.
- Audit route/server-action authorization, RLS, RPC grants, contact privacy, upload paths, rate limits, audit trails and secrets.
- Add end-to-end QA for ownerless activity creation, optional owner linking, uploads, draft/publish, search, public detail, and role-permission boundaries.

## Development and release rules

1. Start from a clean `main`; create a short-lived branch per bounded feature. Do not use direct production edits as a normal workflow.
2. Run typecheck, lint, format check, Stylelint, unit tests, webpack build, dependency audit, dead-code scan, duplicate scan, invariants and CodeQL.
3. Open a PR and review the exact merge candidate. A UI PR must include screenshots at 320px, 390px, tablet and desktop, plus keyboard and reduced-motion checks.
4. Preview first. Merge only after review and required CI. Deploy only from the reviewed merge SHA; smoke-test production and keep the prior deployment available.
5. Roll back code with a revert commit or a provider rollback. Do not rewrite shared history or use hard reset as a release procedure.
6. Database migrations are separate release artifacts: additive, reviewed, applied and tested in a dedicated non-production database first. A code rollback does not reverse schema/data changes.
7. If the only connected database is production, or the preview provider is blocked, record the test as blocked and do not improvise writes or claim an end-to-end pass.

## Current environment blockers — 3 December 2026

- The connected Supabase project `npmpiivmdksdirrumbmt` is the EAH production database. All database inspections for this pass were read-only. No migrations, seed data, RLS changes or price updates were applied.
- No isolated EAH QA database is connected; the CI RLS/pgTAP job deliberately skips when no dedicated non-production URL is supplied.
- Vercel currently reports the account as blocked, so hosted preview and production deployment are unavailable. Local browser screenshots are required for visual acceptance.
