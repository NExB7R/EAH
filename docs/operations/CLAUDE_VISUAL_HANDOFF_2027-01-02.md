# EAH — Claude visual work handoff

**Prepared:** 2 January 2027 (Africa/Cairo)  
**Recovered source:** `brand/1230-223345`, final reviewed head `17107cb563154a61636b2654ad9c471388bc162b`  
**Integrated destination:** PR #233, `integration/hero-plus-visual-refresh-20270102`  
**Current integrated head:** `d4b29b8df97380afbe21ba4f1944e2e40d766c7a`

## 1. Source trail

The original Claude visual work was not limited to the three commits visible in the initial screenshot. The branch history included:
- `72aee684` — mobile-first admin dashboard layout.
- `fbf7f935` — intermediate engraved-hook/brand iteration.
- `024aa3c` — lamp hero iteration.
- Further commits refined the logo reveal, smoke/wordmark, icons, PWA assets and responsive interaction.
- Final branch head `17107cb` is the reviewed source of the shared lamp/smoke identity and latest Claude Preview. Its Vercel Preview was READY at https://eah-2zi5pas9a-eah-74a0.vercel.app .

The temporary engraved treatment and early standalone SVG `HeroLamp` prototype are not the final brand architecture and must not be restored in place of the final shared logo.

## 2. Final design behavior to preserve

- Reuse one shared logo component across homepage/header/workspaces; do not add a second independent logo implementation.
- The logo has two official image layers: `/eah-crown.webp` (lamp) and `/eah-word.webp` (smoke/wordmark).
- The lamp is visible by default; the smoke/wordmark reveals with opacity/transform on pointer hover, keyboard focus and touch. The touch interaction must not cancel the first link click or require a second tap.
- Honor `prefers-reduced-motion`; keep a meaningful static brand representation when transitions are disabled.
- Keep the current story-led hero: the hook, dynamic `HomeHeroMessages`, search, marquee and categories remain in their existing composition/order. Do not replace it with the earlier stacked hero layout from the initial lamp prototype, and do not re-add `HomeWishes`.
- Preserve EAH palette/font and existing hero placement unless subsequent visual acceptance explicitly identifies a defect.

## 3. Mobile admin dashboard

The Claude mobile-first hierarchy was restored in `web/app/admin/page.module.css` on top of current dashboard markup:
1. Welcome/context.
2. Priority work needing attention.
3. Quick admin controls.
4. Overview metrics.
5. Orders.
6. Remaining activity/details.

Keep the side operations area as a semantic `aside`; do not set that element itself to `display: contents`. On extra-narrow widths, KPI/order/admin-shortcut cards use two columns rather than squeezing three columns. The regression test `web/lib/admin-mobile-dashboard.test.ts` protects this contract.

## 4. What PR #233 carries forward

PR #233 combines the visual system (#170), lamp/smoke identity (#190), story-led hero and current homepage structure on synchronized `develop`. The original footer brand/legal strip (Palestine, signature and copyright) remains a separate bottom band. The footer conflict was reconciled with approved visible language:
- `للمستخدمين` (general user navigation).
- `لأصحاب الأنشطة`.
- Product role labels remain `الزائر`, `المستخدم`, `صاحب النشاط`, `الإدارة` where applicable; technical role keys and permission logic are unchanged.

PR #170 and #190 were closed as duplicate review paths only after file coverage was checked. Their branch refs are intentionally retained as recovery sources until visual acceptance and merge of #233. PR #229 was also closed because canonical `develop` already lacked the situational wishes section and its files; the branch is retained.

## 5. Current acceptance state

- PR #233 head: `d4b29b8df97380afbe21ba4f1944e2e40d766c7a`.
- CI: Quality Gate, Public UI Smoke, CodeQL, Invariants, Full Git History Secret Scan all **SUCCESS**.
- RLS/pgTAP and DB security jobs: **SKIPPED / NOT RUN**; no approved isolated QA database target is enabled.
- Review deployment: `dpl_2ps9KL3KMeDpLxjQAGF7KkgLZ4He`, READY: https://eah-mjrq8hfbe-eah-74a0.vercel.app .
- Still required before PR acceptance: visual review on desktop and real phones (including 320/360/390/414px), RTL, focus/keyboard and reduced motion; check menu/header/footer spacing, brand reveal on pointer and touch, hero hook/messages, search/category area and admin dashboard hierarchy. Visual screenshots/owner acceptance are not recorded yet.
- Still required before release: authenticated journeys for user / صاحب النشاط / الإدارة on an approved isolated target; QA/RLS/database evidence; branch protections; hosting eligibility and full recovery. A READY deployment is not Production approval.

## 6. Safe continuation rules

- Continue from current `develop` and use one short-lived task branch per integrated task.
- Do not merge the entire divergent `brand/1230-223345` history. Port only reviewed files/behavior after comparing against current develop.
- Keep original Claude branch refs until #233 is visually accepted and merged; then audit their unique commits before deleting anything.
- Never restore `HomeWishes`, the discarded SVG lamp prototype or intermediate engraved plaque just because those files exist in older history.
- No edits to Production DB, persistent QA schema, Auth/Storage data, secrets, Vercel settings, billing, domains or DNS without explicit owner approval.
